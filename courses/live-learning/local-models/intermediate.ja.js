/* Small & Local Models track: Intermediate lessons (level 'mid'). Uses the stage kit window.TLM from core.js.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step paints its full end state (k.paint shows exactly the listed items), so jumping lands on the
 * same picture as playback. Every class and id starts with tlocalmodel- (CSS: intermediate.css).
 * All people, companies, devices and figures are fictional examples; a check throws if the numbers drift. */
(function () {
  'use strict';
  var TLM = window.TLM, S = [];

  /* ======================= 1. How quantization works ======================= */
  var QZ_W = [0.42, -1.05, 0.13, 0.88, -0.27, 1.40, -0.61, 0.05];
  var QZ_W2 = QZ_W.slice(); QZ_W2[5] = 6.0;              /* one outlier */
  var QZ_L = 7;                                          /* int4 symmetric: -7 .. +7 */
  /* rows of [w, q, restored, err, scale] for `blocks` equal blocks */
  var qzRun = function (ws, blocks) {
    var out = [], B = ws.length / blocks;
    for (var b = 0; b < blocks; b++) {
      var part = ws.slice(b * B, b * B + B);
      var s = Math.max.apply(null, part.map(Math.abs)) / QZ_L;
      part.forEach(function (w) {
        var q = Math.round(w / s), r = q * s;
        out.push([w, q, r, Math.abs(w - r), s]);
      });
    }
    return out;
  };
  var qzMae = function (rows) { return TLM.sum(rows.map(function (r) { return r[3]; })) / rows.length; };
  var QZ_A = qzRun(QZ_W, 1), QZ_B = qzRun(QZ_W2, 1), QZ_C = qzRun(QZ_W2, 2);
  var QZ_MAX = Math.max.apply(null, QZ_A.map(function (r) { return r[3]; }));
  if (QZ_A.map(function (r) { return r[1]; }).join() !== '2,-5,1,4,-1,7,-3,0' || !TLM.near(QZ_A[0][4], 0.2) ||
    !TLM.near(QZ_MAX, 0.08, 1e-6) || qzMae(QZ_A).toFixed(3) !== '0.044' || qzMae(QZ_B).toFixed(3) !== '0.167' ||
    qzMae(QZ_C).toFixed(3) !== '0.080' || QZ_B.filter(function (r) { return r[1] === 0; }).length !== 4 ||
    (32 * 4 + 16) / 32 !== 4.5) throw new Error('quantization: data drifted');
  var qzNames = ['lab0', 'lab1', 'lab2', 'lab3', 'n', 'div', 'bs0', 'bs1', 'moral'];
  for (var qr = 0; qr < 4; qr++) for (var qc = 0; qc < 8; qc++) qzNames.push('c' + qr + qc);
  var qz = TLM.kit('tlocalmodel-qz-', qzNames.join(' '));
  var QZ_ROWLAB = ['fp16 の重み', 'int4 の値 q', '復元値 q × s', '誤差'];
  var qzCells = function (upto) {
    var s = [];
    for (var r = 0; r < upto; r++) { s.push('lab' + r); for (var c = 0; c < 8; c++) s.push('c' + r + c); }
    return s.join(' ');
  };
  var qzFill = function (a, rows, upto, hot) {
    rows.forEach(function (row, c) {
      var vals = [row[0].toFixed(2), String(row[1]), row[2].toFixed(2), row[3].toFixed(2)];
      for (var r = 0; r < 4; r++) {
        var n = 'c' + r + c;
        qz.text(a, n + 'v', r < upto ? vals[r] : '');
        var m = r === 0 ? Math.min(1, Math.abs(row[0]) / 1.5) : r === 1 ? Math.abs(row[1]) / QZ_L : r === 2 ? Math.min(1, Math.abs(row[2]) / 1.5) : Math.min(1, row[3] / 0.3);
        a.css(qz.id(n), '--m', m.toFixed(2));
        qz.tone(a, n, r === 0 ? 'blue' : r === 1 ? 'purple' : r === 2 ? 'green' : (row[3] > 0.1 ? 'red' : 'amber'));
        if (r === 1 && row[1] === 0) a.add(qz.id(n), 'zero'); else a.rm(qz.id(n), 'zero');
      }
      if (hot && hot.indexOf(c) >= 0) a.add(qz.id('c0' + c), 'tlocalmodel-hot'); else a.rm(qz.id('c0' + c), 'tlocalmodel-hot');
    });
  };
  var QZ_X = function (c) { return 128 + c * 82; };

  S.push({
    level: 'mid', id: 'quantization', title: '量子化のしくみ', pillar: '圧縮', file: 'quantize.py',
    tag: '量子化は、各重みを<b>小さな整数</b>と1つの共有<b>スケール</b>で保存します。精度は少し失いますが、メモリの大半を節約できます。',
    code: [
      'w = [0.42, -1.05, 0.13, 0.88,',
      '     -0.27, 1.40, -0.61, 0.05]',
      'LEVELS = 7                 # int4: -7 .. +7',
      'scale = max(abs(x) for x in w) / LEVELS',
      '# 1.40 / 7 = 0.2',
      'q = [round(x / scale) for x in w]',
      '# 2 -5 1 4 -1 7 -3 0  (4 bits each)',
      '# 8 x 4 bits + one 16-bit scale = 6 bytes',
      'back = [v * scale for v in q]',
      'err = [abs(a - b) for a, b in zip(w, back)]',
      'print(max(err))            # 0.08 <= scale / 2',
      '',
      'w[5] = 6.0                 # one outlier',
      '# scale 0.857: small weights round to 0',
      'def quant(block):',
      '    s = max(abs(x) for x in block) / LEVELS',
      '    return [round(x / s) * s for x in block]',
      'blocks = [w[0:4], w[4:8]]  # own scale each',
      '# mean error: 0.167 -> 0.080'
    ].join('\n'),
    html:
      QZ_ROWLAB.map(function (t, r) {
        return qz.I('lab' + r, 14, 46 + r * 58, t, { w: 104, h: 44, cls: 'tlocalmodel-qzlab hidden' });
      }).join('') +
      (function () {
        var h = '';
        for (var r = 0; r < 4; r++) for (var c = 0; c < 8; c++) {
          h += qz.I('c' + r + c, QZ_X(c), 46 + r * 58, '<span id="tlocalmodel-qz-c' + r + c + 'v"></span>', { w: 74, h: 44, cls: 'tlocalmodel-cell blue hidden' });
        }
        return h;
      })() +
      qz.I('div', QZ_X(4) - 6, 34, '', { w: 2, h: 232, cls: 'tlocalmodel-qzdiv hidden' }) +
      qz.I('bs0', QZ_X(0), 10, '<span class="tlocalmodel-tag">ブロック 1・s = ' + QZ_C[0][4].toFixed(2) + '</span>', { cls: 'green hidden' }) +
      qz.I('bs1', QZ_X(4), 10, '<span class="tlocalmodel-tag">ブロック 2・s = ' + QZ_C[4][4].toFixed(3) + '</span>', { cls: 'amber hidden' }) +
      qz.note('n', 14, 288, 772) +
      qz.moral('moral', 392, '小さな整数 + ブロックごとのスケール：メモリの大半を節約し、精度は少しだけ失う'),
    steps: [
      { line: [0, 1], say: 'ある層の重み8個を、16ビット浮動小数点で保存しています。1つ <b>2 バイト</b>、合計 16 バイト。実際のモデルにはこれが数十億個あります。', run: function (a) {
        qz.paint(a, qzCells(1)); qzFill(a, QZ_A, 1);
      }, wait: 3200 },
      { line: [2, 3, 4], say: '4ビット整数には <b>−7 から +7</b> の整数が入ります。最大の重み 1.40 を 7 に対応させると、<b>スケール</b>は 1.40 ÷ 7 = <b>0.2</b> です。', run: function (a) {
        qz.paint(a, qzCells(1) + ' n'); qzFill(a, QZ_A, 1, [5]);
        qz.say(a, 'n', 'blue', '<b>scale = max |w| ÷ 7 = 1.40 ÷ 7 = 0.2</b>。整数の目盛り1つが 0.2 に相当します。');
      }, wait: 3600 },
      { line: [5, 6], say: '各重みをスケールで割って<b>丸め</b>ます：0.42 ÷ 0.2 = 2.1 → <b>2</b>、−1.05 ÷ 0.2 = −5.25 → <b>−5</b>。どれも 4 ビットに収まります。', run: function (a) {
        qz.paint(a, qzCells(2) + ' n'); qzFill(a, QZ_A, 2);
        qz.say(a, 'n', 'purple', '<b>q = round(w ÷ scale)</b> → 2, −5, 1, 4, −1, 7, −3, 0。ファイルに保存されるのはこの小さな整数です。');
      }, wait: 3600 },
      { line: [7], say: '保存量：8 × 4 ビット = 4 バイト、スケールに 2 バイトで、<b>16 バイトではなく 6 バイト</b>。数十億の重みでは、これが収まるかどうかの差になります。', run: function (a) {
        qz.paint(a, qzCells(2) + ' n'); qzFill(a, QZ_A, 2);
        qz.say(a, 'n', 'green', 'fp16：8 × 2 バイト = <b>16 バイト</b>・int4：8 × 0.5 + 2（スケール）= <b>6 バイト</b>。実際の形式では 32 個の重みのブロックごとにスケールを1つ共有します：(32 × 4 + 16) ÷ 32 = 重み1つあたり <b>4.5 ビット</b>。');
      }, wait: 3800 },
      { line: [8], say: 'モデルの実行時、各整数は数に戻されます：<b>q × scale</b>。2 × 0.2 = 0.4 で、元の 0.42 に近い値です。', run: function (a) {
        qz.paint(a, qzCells(3) + ' n'); qzFill(a, QZ_A, 3);
        qz.say(a, 'n', 'green', '<b>復元値 = q × scale</b> → 0.40, −1.00, 0.20, 0.80, −0.20, 1.40, −0.60, 0.00。正確ではありませんが近い値です。');
      }, wait: 3400 },
      { line: [9, 10], say: '重みごとの<b>誤差</b>は最大で目盛りの半分。ここでの最悪値は <b>0.08</b> で、0.2 ÷ 2 未満です。層全体に散らばるこの程度の誤差は、出力をほとんど変えません。', run: function (a) {
        qz.paint(a, qzCells(4) + ' n'); qzFill(a, QZ_A, 4);
        qz.say(a, 'n', 'amber', '最大誤差 <b>' + QZ_MAX.toFixed(2) + '</b> ≤ scale ÷ 2 = 0.1・平均誤差 <b>' + qzMae(QZ_A).toFixed(3) + '</b>.');
      }, wait: 3600 },
      { line: [12, 13], say: '今度は重みの1つが<b>外れ値</b>の 6.0 です。スケールは 0.857 に跳ね上がり、小さな重み4つがすべて<b>ゼロ</b>に丸められます。平均誤差は4倍です。', run: function (a) {
        qz.paint(a, qzCells(4) + ' n'); qzFill(a, QZ_B, 4, [5]);
        qz.say(a, 'n', 'red', 'scale = 6.0 ÷ 7 = <b>0.857</b>。0.42、0.13、−0.27、0.05 はすべて 0 になります。平均誤差 <b>' + qzMae(QZ_A).toFixed(3) + ' → ' + qzMae(QZ_B).toFixed(3) + '</b>.');
      }, wait: 3800 },
      { line: [14, 15, 16, 17, 18], say: '対策：<b>ブロック</b>ごとにスケールを持たせます。ブロック1には外れ値がないのでスケールは 0.15、重みはほぼ正確に戻ります。被害はブロック2の中にとどまります。', run: function (a) {
        qz.paint(a, qzCells(4) + ' n div bs0 bs1'); qzFill(a, QZ_C, 4, [5]);
        qz.say(a, 'n', 'green', 'ブロック2つ、スケール2つ：平均誤差 <b>' + qzMae(QZ_B).toFixed(3) + ' → ' + qzMae(QZ_C).toFixed(3) + '</b>。より良い形式では、影響を受けやすい重みを高い精度のまま残します。');
      }, wait: 4000 },
      { line: [14, 15, 16], say: 'ダウンロードする int8 や 4ビットのファイルの考え方はこれで全部です：小さな整数、ブロックごとのスケール、そして後からの品質チェック。', run: function (a) {
        qz.paint(a, qzCells(4) + ' div bs0 bs1 moral'); qzFill(a, QZ_C, 4, [5]);
      }, wait: 3400 }
    ]
  });

  /* ======================= 2. Tokens per second ======================= */
  var TP = { gb: 4, gb16: 16, eff: 0.7, prompt: 2000, prefill: 400, out: 300 };
  var TP_DEV = [['スマートフォン', 50], ['ノートPC', 120], ['デスクトップ GPU', 900]];
  var tpCeil = function (bw, gb) { return bw / gb; };
  var tpReal = function (bw, gb) { return bw / gb * TP.eff; };
  var TP_LAP = tpReal(120, TP.gb), TP_LAP16 = tpReal(120, TP.gb16);
  var TP_TTFT = TP.prompt / TP.prefill, TP_GEN = TP.out / TP_LAP, TP_TOTAL = TP_TTFT + TP_GEN;
  if (tpCeil(120, 4) !== 30 || !TLM.near(TP_LAP, 21) || tpReal(50, 4).toFixed(1) !== '8.8' || !TLM.near(tpReal(900, 4), 157.5) ||
    TP_LAP16.toFixed(1) !== '5.3' || TP_TTFT !== 5 || TP_GEN.toFixed(1) !== '14.3' || TP_TOTAL.toFixed(1) !== '19.3') throw new Error('tokens-per-second: data drifted');
  var tp = TLM.kit('tlocalmodel-tp-', 'mem chip out bw pk n m0 m1 m2 m3 moral', 'w');
  var TP_WORDS = ['The', 'lease', 'ends', 'in', 'May'];
  var tpOut = function (a, k) {
    tp.text(a, 'outs', TP_WORDS.slice(0, k).map(function (w) { return '<span class="tlocalmodel-word">' + w + '</span>'; }).join(' '));
  };
  var TP_MAX = 160;
  var tpMeters = function (a, list) {
    /* list: [[meter, label, tok/s, tone]] */
    list.forEach(function (m) {
      tp.text(a, m[0] + 'l', m[1]);
      tp.mset(a, m[0], m[2] / TP_MAX, m[2].toFixed(1) + ' tok/s', m[3]);
    });
  };
  var TP_BASE = 'mem chip out bw';

  S.push({
    level: 'mid', id: 'tokens-per-second', title: '毎秒トークン数', pillar: '速度', file: 'speed.py',
    tag: '新しいトークンを1つ書くたびに、チップは<b>すべての重み</b>を一度読む必要があります。そのため出力速度の上限は<b>メモリ帯域 ÷ モデルサイズ</b>で決まります。',
    code: [
      'WEIGHTS_GB = 4.0     # 8B model at int4',
      'EFF = 0.7            # real runs reach ~70%',
      '',
      'def decode_tps(bandwidth_gbs, gb):',
      '    # each token reads all weights once',
      '    return bandwidth_gbs / gb * EFF',
      '',
      'print(120 / WEIGHTS_GB)           # ceiling 30',
      'print(decode_tps(120, 4.0))       # laptop 21',
      'print(decode_tps(50, 4.0))        # phone 8.75',
      'print(decode_tps(900, 4.0))       # GPU 157.5',
      'print(decode_tps(120, 16.0))      # fp16 5.25',
      '',
      'prompt, prefill_tps = 2000, 400   # parallel',
      'ttft = prompt / prefill_tps       # 5.0 s',
      'gen = 300 / decode_tps(120, 4.0)  # 14.3 s',
      'print(ttft + gen)                 # 19.3 s'
    ].join('\n'),
    html: LL.svg(tp.W('w', 'M 236 82 L 324 82', { cls: 'tlocalmodel-wblue', marker: 'm-arrow' })) +
      tp.card('mem', 20, 30, 216, 'メモリ', '8B の int4・重み <b>4 GB</b>', 'blue', 96) +
      tp.card('chip', 326, 30, 170, 'チップ', '計算を実行', 'purple', 96) +
      tp.I('out', 530, 30, '<div class="hd">出力</div><div class="tlocalmodel-sub" id="tlocalmodel-tp-outs"></div>', { w: 250, h: 96, cls: 'card green hidden' }) +
      tp.I('bw', 238, 92, '<span class="tlocalmodel-tag">120 GB/s</span>', { cls: 'blue hidden' }) +
      tp.I('pk', 244, 52, '<span class="tlocalmodel-tag">4 GB / トークン</span>', { cls: 'amber hidden' }) +
      tp.note('n', 20, 142, 760) +
      ['m0', 'm1', 'm2', 'm3'].map(function (m, i) {
        return tp.meter(m, 20, 214 + i * 42, 760, '', { lw: 150, vw: 110, tone: 'gray' });
      }).join('') +
      tp.moral('moral', 392, '出力速度 ≈ 帯域 ÷ モデルサイズ：ファイルが小さいほどモデルは速い'),
    steps: [
      { line: [0], say: '言語モデルは<b>1トークンずつ</b>書きます。新しいトークン1つがモデル全体を1回通る処理で、次の処理はそれを待ちます。', run: function (a) {
        tp.paint(a, 'mem chip out'); tpOut(a, 1);
      }, wait: 3200 },
      { line: [3, 4, 5], say: '1回通るとは、メモリから<b>すべての重みを読み</b>チップへ運ぶことです。8B モデルの int4 なら、<b>1トークンごとに約 4 GB</b> を運びます。', run: function (a) {
        tp.paint(a, 'mem chip out pk', 'w'); tpOut(a, 2);
        a.send(tp.id('mem'), tp.id('chip'), '4 GB', 'ok');
      }, wait: 3600 },
      { line: [7], say: 'ノートPCのメモリは<b>毎秒 120 GB</b> を運びます。120 ÷ 4 = 上限は<b>毎秒 30 トークン</b>。チップの計算がどれだけ速くても同じです。', run: function (a) {
        tp.paint(a, TP_BASE + ' pk n m1', 'w'); tpOut(a, 3);
        tpMeters(a, [['m1', 'ノートPC・上限', 30, 'blue']]);
        tp.say(a, 'n', 'blue', '<b>tokens/s ≤ 帯域 ÷ トークンあたりのバイト数 = 120 ÷ 4 = 30</b>。デコードを制限するのは計算ではなくメモリです。');
      }, wait: 3800 },
      { line: [1, 8], say: '実際の実行では上限の約 <b>70%</b>、<b>毎秒 21 トークン</b>に届きます。たいていの人が読むより速い速度です。', run: function (a) {
        tp.paint(a, TP_BASE + ' n m1', 'w'); tpOut(a, 4);
        tpMeters(a, [['m1', 'ノートPC・120 GB/s', TP_LAP, 'blue']]);
        tp.say(a, 'n', 'blue', '120 ÷ 4 × 0.7 = <b>21 tok/s</b>。自分の端末で測りましょう。70% は大まかな例です。');
      }, wait: 3400 },
      { line: [9, 10], say: '同じモデルを別の端末で。50 GB/s のスマートフォンは毎秒 <b>8.8</b> トークン、900 GB/s のデスクトップ GPU は <b>157.5</b> です。', run: function (a) {
        tp.paint(a, TP_BASE + ' n m0 m1 m2', 'w'); tpOut(a, 5);
        tpMeters(a, [['m0', 'スマホ・50 GB/s', tpReal(50, 4), 'amber'], ['m1', 'ノートPC・120 GB/s', TP_LAP, 'blue'], ['m2', 'GPU・900 GB/s', tpReal(900, 4), 'green']]);
        tp.say(a, 'n', 'green', '決め手は帯域：端末はコア数ではなく <b>GB/s</b> で比べましょう。');
      }, wait: 3600 },
      { line: [11], say: 'ノートPCで <b>fp16</b> のファイル（16 GB）を動かすと、毎秒 <b>5.3</b> トークンに落ちます。量子化はメモリを節約する<b>うえに</b>、モデルを速くします。', run: function (a) {
        tp.paint(a, TP_BASE + ' n m0 m1 m2 m3', 'w'); tpOut(a, 5);
        tpMeters(a, [['m0', 'スマホ・50 GB/s', tpReal(50, 4), 'amber'], ['m1', 'ノートPC・120 GB/s', TP_LAP, 'blue'], ['m2', 'GPU・900 GB/s', tpReal(900, 4), 'green'], ['m3', 'ノートPC・fp16', TP_LAP16, 'red']]);
        tp.say(a, 'n', 'red', '120 ÷ 16 × 0.7 = <b>5.3 tok/s</b>：バイト数が4倍なら、速度は4分の1。');
      }, wait: 3800 },
      { line: [13, 14], say: '<b>プロンプト</b>の読み込みは別物です。2,000 トークンを並列に処理するので、計算量で制限されます。毎秒 400 トークンなら、最初の言葉まで <b>5 s</b> かかります。', run: function (a) {
        tp.paint(a, TP_BASE + ' n m1', 'w'); tpOut(a, 0);
        tpMeters(a, [['m1', 'ノートPC・120 GB/s', TP_LAP, 'blue']]);
        tp.say(a, 'n', 'purple', '<b>プリフィル</b>（プロンプト）は計算律速、<b>デコード</b>（回答）は帯域律速。最初のトークンまでの時間 = 2,000 ÷ 400 = <b>' + TP_TTFT + ' s</b>.');
      }, wait: 4000 },
      { line: [15, 16], say: '回答全体：プリフィル 5 s + 毎秒 21 で 300 トークン、約 <b>19.3 s</b>。プロンプトと回答を短くするのが、いちばん安い高速化です。', run: function (a) {
        tp.paint(a, TP_BASE + ' n m1', 'w'); tpOut(a, 5);
        tpMeters(a, [['m1', 'ノートPC・120 GB/s', TP_LAP, 'blue']]);
        tp.say(a, 'n', 'amber', TP_TTFT + ' s + 300 ÷ 21 = ' + TP_TTFT + ' + ' + TP_GEN.toFixed(1) + ' = <b>' + TP_TOTAL.toFixed(1) + ' s</b>。プロンプトを削る、回答の長さに上限を設ける、または小さいファイルを選びましょう。');
      }, wait: 3800 },
      { line: [3, 4, 5], say: 'ハードウェアを買う前、ファイルを選ぶ前に、帯域をモデルサイズで割りましょう。驚くほどよく速度を予測できます。', run: function (a) {
        tp.paint(a, TP_BASE + ' m0 m1 m2 m3 moral', 'w'); tpOut(a, 5);
        tpMeters(a, [['m0', 'スマホ・50 GB/s', tpReal(50, 4), 'amber'], ['m1', 'ノートPC・120 GB/s', TP_LAP, 'blue'], ['m2', 'GPU・900 GB/s', tpReal(900, 4), 'green'], ['m3', 'ノートPC・fp16', TP_LAP16, 'red']]);
      }, wait: 3400 }
    ]
  });

  /* ======================= 3. Running a model with a local runtime ======================= */
  var LR = { layers: 40, mbLayer: 200, gpuFreeMb: 5000, gpuBw: 400, cpuBw: 60 };
  var LR_GPU = Math.floor(LR.gpuFreeMb / LR.mbLayer), LR_CPU = LR.layers - LR_GPU;
  var lrTime = function (g) { return (g * LR.mbLayer / 1000) / LR.gpuBw + ((LR.layers - g) * LR.mbLayer / 1000) / LR.cpuBw; };
  var LR_T = lrTime(LR_GPU), LR_TPS = 1 / LR_T, LR_CPUONLY = 1 / lrTime(0), LR_GPUALL = 1 / lrTime(LR.layers);
  if (LR_GPU !== 25 || LR_CPU !== 15 || LR.layers * LR.mbLayer !== 8000 || !TLM.near(LR_T, 0.0625) || !TLM.near(LR_TPS, 16) ||
    !TLM.near(LR_CPUONLY, 7.5) || !TLM.near(LR_GPUALL, 50)) throw new Error('local-runtime: data drifted');
  var lrNames = 'file rt srv app strip gpu cpu n m0 m1 m2 moral';
  var lr = TLM.kit('tlocalmodel-lr-', lrNames, 'w1 w2 w3');
  var lrStrip = function (a, g, all) {
    for (var i = 0; i < LR.layers; i++) {
      var n = 'tlocalmodel-lr-l' + i;
      a.rm(n, TLM.TONES);
      a.add(n, all ? 'gray' : (i < g ? 'green' : 'amber'));
    }
  };
  var lrMeters = function (a) {
    lr.text(a, 'm0l', 'すべて CPU'); lr.mset(a, 'm0', LR_CPUONLY / 55, LR_CPUONLY.toFixed(1) + ' tok/s', 'amber');
    lr.text(a, 'm1l', 'GPU 25 + CPU 15'); lr.mset(a, 'm1', LR_TPS / 55, LR_TPS.toFixed(1) + ' tok/s', 'blue');
    lr.text(a, 'm2l', 'すべて大きな GPU'); lr.mset(a, 'm2', LR_GPUALL / 55, LR_GPUALL.toFixed(1) + ' tok/s', 'green');
  };

  S.push({
    level: 'mid', id: 'local-runtime', title: 'モデルをローカルで動かす', pillar: 'ランタイム', file: 'run_local.py',
    tag: 'ローカルの<b>ランタイム</b>は、モデルファイルを1つ読み込み、層を <b>GPU と CPU</b> に分け、ローカル API でアプリに提供します。',
    code: [
      '# one file: weights + tokenizer + settings',
      'MODEL = "notes-8b.Q4_K_M.gguf"  # fictional',
      'LAYERS, MB_PER_LAYER = 40, 200   # 8 GB',
      'GPU_FREE_MB = 5000',
      'GPU_BW, CPU_BW = 400, 60         # GB/s',
      '',
      'gpu = GPU_FREE_MB // MB_PER_LAYER  # 25',
      'cpu = LAYERS - gpu                 # 15',
      't = gpu * 0.2 / GPU_BW + cpu * 0.2 / CPU_BW',
      'print(1 / t)                     # 16 tok/s',
      '',
      'import json, urllib.request',
      'URL = "http://localhost:8080/v1/chat/completions"',
      'body = {"messages": [{"role": "user",',
      '        "content": "Summarise this memo"}],',
      '        "max_tokens": 200, "temperature": 0.2}',
      'req = urllib.request.Request(URL,',
      '    data=json.dumps(body).encode(),',
      '    headers={"Content-Type": "application/json"})',
      'print(json.load(urllib.request.urlopen(req)))'
    ].join('\n'),
    html: LL.svg(
      lr.W('w1', 'M 186 56 L 216 56', { cls: 'tlocalmodel-wblue', marker: 'm-arrow' }) +
      lr.W('w2', 'M 386 56 L 416 56', { cls: 'tlocalmodel-wblue', marker: 'm-arrow' }) +
      lr.W('w3', 'M 616 56 L 640 56', { cls: 'tlocalmodel-wblue', marker: 'm-arrow' })) +
      lr.card('file', 16, 16, 170, 'モデルファイル', 'notes-8b.Q4_K_M.gguf', 'blue', 84) +
      lr.card('rt', 216, 16, 170, 'ランタイム', '読み込み・分割・実行', 'purple', 84) +
      lr.card('srv', 416, 16, 200, 'ローカルサーバー', 'localhost:8080 · /v1/chat', 'green', 84) +
      lr.card('app', 640, 16, 144, 'あなたのアプリ', 'クラウドと同じコード', 'gray', 84) +
      (function () {
        var h = '';
        for (var i = 0; i < LR.layers; i++) h += '<i id="tlocalmodel-lr-l' + i + '"></i>';
        return lr.I('strip', 16, 122, h, { w: 768, h: 30, cls: 'tlocalmodel-strip hidden' });
      })() +
      lr.card('gpu', 16, 164, 374, 'GPU メモリ・空き 5 GB', '400 GB/s・速い', 'green', 64) +
      lr.card('cpu', 410, 164, 374, 'CPU メモリ（RAM）', '60 GB/s・遅い', 'amber', 64) +
      lr.note('n', 16, 244, 768) +
      lr.meter('m0', 16, 244, 768, '', { lw: 170, vw: 90 }) +
      lr.meter('m1', 16, 286, 768, '', { lw: 170, vw: 90 }) +
      lr.meter('m2', 16, 328, 768, '', { lw: 170, vw: 90 }) +
      lr.moral('moral', 392, 'ファイル1つ、ランタイム、ローカル API：GPU にできるだけ多くの層を載せる'),
    steps: [
      { line: [0, 1], say: '<b>llama.cpp</b>、Ollama、LM Studio などのローカルランタイムは、モデルファイルを1つ読み込みます。<b>GGUF</b> 形式は、重み、トークナイザー、設定をまとめて格納します。', run: function (a) {
        lr.paint(a, 'file n');
        lr.say(a, 'n', 'blue', 'ダウンロード1回、ファイル1つ。名前から、モデル、サイズ、<b>量子化</b>（ここでは <b>Q4_K_M</b>）が分かります。');
      }, wait: 3600 },
      { line: [1], say: '同じモデルにも多くのファイルがあります。<b>Q8_0</b> は重みあたり約 8 ビットで元に近く、<b>Q4_K_M</b> は人気のある 4 ビットの中間、2 ビットのファイルはとても小さい代わりに明らかに劣ります。', run: function (a) {
        lr.paint(a, 'file n');
        lr.say(a, 'n', 'amber', 'まず 4 ビットのファイルから始めて自社のケースでテストし、品質が足りずメモリに余裕があるときだけ 8 ビットに上げましょう。');
      }, wait: 3800 },
      { line: [2], say: 'ランタイムがファイルを開きます：約 200 MB の<b>層が 40</b>、合計 8 GB。空き 5 GB の GPU には大きすぎます。', run: function (a) {
        lr.paint(a, 'file rt strip gpu cpu n', 'w1'); lrStrip(a, 0, true);
        lr.say(a, 'n', 'purple', '40 × 200 MB = <b>8 GB</b> &gt; GPU メモリ 5 GB。ほとんどのランタイムはモデルを分割できます。');
      }, wait: 3400 },
      { line: [3, 6, 7], say: 'そこで、収まるだけの層を<b>オフロード</b>します：5,000 ÷ 200 = GPU に <b>25 層</b>、残りの <b>15</b> は通常の RAM に。1つの設定（「GPU レイヤー数」）で制御します。', run: function (a) {
        lr.paint(a, 'file rt strip gpu cpu n', 'w1'); lrStrip(a, LR_GPU);
        lr.say(a, 'n', 'green', '<b>' + LR_GPU + '</b> 層が GPU（緑）・<b>' + LR_CPU + '</b> 層が CPU（黄）。どのトークンも 40 層すべてを通ります。');
      }, wait: 3800 },
      { line: [4, 8, 9], say: '各トークンで 5 GB を 400 GB/s で（12.5 ms）、3 GB を 60 GB/s で（<b>50 ms</b>）読みます。遅い部分が支配的で、約<b>毎秒 16 トークン</b>です。', run: function (a) {
        lr.paint(a, 'file rt strip gpu cpu n', 'w1'); lrStrip(a, LR_GPU);
        lr.say(a, 'n', 'amber', '5 ÷ 400 + 3 ÷ 60 = 0.0125 + 0.05 = <b>' + LR_T + ' s</b> / トークン → <b>' + LR_TPS + ' tok/s</b>。CPU の 15 層だけで、GPU 部分の4倍の時間がかかります。');
      }, wait: 3800 },
      { line: [9], say: '比較：すべて CPU なら <b>7.5</b>、分割なら <b>16</b>、40 層すべてが載る GPU なら <b>50</b>。GPU に載せる層が1つ増えるごとに速くなります。', run: function (a) {
        lr.paint(a, 'file rt strip gpu cpu m0 m1 m2', 'w1'); lrStrip(a, LR_GPU); lrMeters(a);
      }, wait: 3800 },
      { line: [11, 12, 13, 14, 15], say: 'ランタイムはモデルを <b>localhost</b> で OpenAI 形式のチャット API として提供します。アプリが変えるのは<b>ベース URL</b> だけで、プロンプトはマシンから出ません。', run: function (a) {
        lr.paint(a, 'file rt srv app strip gpu cpu n', 'w1 w2 w3'); lrStrip(a, LR_GPU);
        lr.say(a, 'n', 'green', 'リクエストの形はクラウド API と同じなので、設定だけでローカルとクラウドを切り替えられます。');
        a.send(lr.id('app'), lr.id('srv'), 'POST /v1/chat', 'ok');
      }, wait: 3800 },
      { line: [15], say: '特に大事な設定は3つ：<b>コンテキスト長</b>（大きいほど KV キャッシュのメモリが増える）、<b>最大トークン数</b>（回答時間の上限）、<b>temperature</b>（事実には低く、アイデアには高く）。', run: function (a) {
        lr.paint(a, 'file rt srv app strip gpu cpu n', 'w1 w2 w3'); lrStrip(a, LR_GPU);
        lr.say(a, 'n', 'purple', '32k ではなく 8k のコンテキストなら数 GB 空くことも・max_tokens 200 で回答を速く・要約には temperature 0.2。');
      }, wait: 3800 },
      { line: [6, 12], say: 'ファイル、ランタイム、層の分割、ローカル API：これが1台のマシンのスタック全体です。', run: function (a) {
        lr.paint(a, 'file rt srv app strip gpu cpu moral', 'w1 w2 w3'); lrStrip(a, LR_GPU);
      }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'quantization': {
      facts: [
        ['スケール', '整数の目盛り1つに相当する数。ブロックごとに1回、通常は 16 ビット浮動小数点で保存します。'],
        ['対称 int4', 'ゼロを中心にした −7〜+7（または −8〜+7）の整数。重みをスケールで割って丸めます。'],
        ['ブロック単位', 'たとえば重み 32 個のブロックごとにスケールを持つので、外れ値があってもそのブロックだけが影響を受けます。'],
        ['重みあたりのビット数', '整数のビット + スケールの分：32 個の重みで 32 × 4 + 16 ビット = 4.5 ビット。']
      ],
      pitfalls: [
        '量子化モデルを一般的なベンチマークだけで判断する：損失が大きくなりうる自社のタスクや言語でテストしましょう。',
        '小さなモデルを 2〜3 ビットまで下げる：ごく低いビット数では、小さなモデルほど品質が早く落ちます。',
        '形式を確かめずにファイルサイズを比べる：方法の違う「4 ビット」ファイルは品質が同じではありません。'
      ],
      uses: [
        '8B モデルを 16 GB のノートPCに、3B モデルをスマートフォンに載せる。',
        'GPU サーバーのメモリ、つまりコストを半分にする。',
        'トークンあたりに読むバイト数が減るので、出力が速くなる。'
      ],
      interview: [
        { q: '外れ値の重みが量子化に悪影響を与えるのはなぜですか？', a: 'スケールはブロック内の最大値で決まるので、大きな重みが1つあると整数の目盛りが粗くなり、小さな重みがゼロに丸められます。ブロックを小さくする、外れ値を特別に扱う、混合精度にする、などで被害を抑えます。' },
        { q: '学習後に重みを量子化することと、量子化を考慮して学習することの違いは何ですか？', a: '学習後量子化は、完成したモデルを少量のキャリブレーションデータで変換します。速くて一般的です。量子化を考慮した学習は、学習中に丸めを模擬するのでモデルがそれに適応します。学習時間はかかりますが、低ビットでも品質を保ちやすくなります。' }
      ]
    },
    'tokens-per-second': {
      facts: [
        ['デコード', '回答を1トークンずつ書くこと。トークンごとにすべての重みを読むので、帯域律速です。'],
        ['プリフィル', 'プロンプトを読むこと。全トークンを一度に並列処理するので、計算律速です。'],
        ['最初のトークンまでの時間', 'ローカル端末では大部分がプリフィルの時間。プロンプトが長いほど増えます。'],
        ['帯域の上限', '毎秒トークン数 ≤ メモリ帯域 ÷ トークンあたりに読むバイト数。']
      ],
      pitfalls: [
        'チャット用途の端末をコア数や TOPS で比べる：出力速度はメモリ帯域に従います。',
        'プロンプトを忘れる：検索で取ってきた長いコンテキストがあると、最初の言葉まで数秒かかることがあります。',
        '短いプロンプトで一度だけ測り、長い文書でも同じ速度だと約束する。'
      ],
      uses: [
        'スマートフォン、ノートPC、GPU が十分速く感じられるかを、買う前に予測する。',
        '速度目標を満たすため、より小さな量子化ファイルを選ぶ。',
        '長いコンテキストの機能が、始まるまで遅く感じる理由を説明する。'
      ],
      interview: [
        { q: '量子化でモデルが小さくなるだけでなく速くなるのはなぜですか？', a: 'デコードは、トークンごとに読むバイト数で制限されます。4 ビットのファイルは fp16 の4分の1のバイト数なので、トークンごとのメモリ転送も4分の1で済みます。' },
        { q: '「最初の言葉まで 6 秒かかるが、その後はすらすら出る」とユーザーが言います。何が起きていますか？', a: '長いプロンプトのプリフィルがボトルネックです。プロンプトや検索結果を短くする、ランタイムが対応していれば固定のシステムプロンプトをキャッシュする、または計算能力の高い端末を使います。' }
      ]
    },
    'local-runtime': {
      facts: [
        ['GGUF', 'llama.cpp とその上に作られたツールが使う、1ファイルのモデル形式。重み、トークナイザー、メタデータを持ちます。'],
        ['層のオフロード', 'モデルが GPU に収まらないとき、一部の層を GPU メモリに、残りをシステム RAM に置くこと。'],
        ['ローカル API', '多くのランタイムは localhost で OpenAI 形式の HTTP エンドポイントを提供するので、アプリはベース URL を変えるだけで切り替えられます。'],
        ['量子化の名前', 'Q8_0 や Q4_K_M などのラベルは、ファイルの量子化方法とビット幅を表します。']
      ],
      pitfalls: [
        'ローカルサーバーを認証なしでネットワークに公開したままにする。',
        '「念のため」巨大なコンテキスト長を設定し、KV キャッシュでメモリ不足になる。',
        '2つのランタイムが同じ出力を返すと思い込む：サンプリングの既定値やチャットテンプレートが違います。'
      ],
      uses: [
        'クラウドモデルを使う前に、ノートPCでオフラインのままプロンプトを試す開発者。',
        'ワークステーション1台でプライベートなアシスタントを動かす小さな事務所。',
        '設定でローカルモデルとクラウドモデルを切り替えるアプリ。'
      ],
      interview: [
        { q: 'モデルは 8 GB ですが、GPU の空きは 6 GB です。どんな選択肢がありますか？', a: '大部分の層を GPU に、残りを CPU にオフロードする（遅くなる）、より小さな量子化を選ぶ、より小さなモデルを選ぶ、またはコンテキスト長を減らして層のためのメモリを空ける。' },
        { q: 'OpenAI 互換のローカルエンドポイントが便利なのはなぜですか？', a: '既存のクライアントコードやツールがそのまま動きます。設定だけでローカルとクラウドのモデルを比べたり切り替えたりでき、必要なときはデータをローカルに置いたままにできます。' }
      ]
    }
  });
})();
