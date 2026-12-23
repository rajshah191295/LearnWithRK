/* Fine-Tuning track — advanced lessons (builder B): QLoRA & memory math, evaluating a fine-tune,
 * synthetic data. Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every number on stage is computed from the fixed data below (with a check that throws if it
 * drifts), and every step sets its end state explicitly, so fast-forward (a.instant) lands on the
 * same picture as live playback. Logic never reads display text: rows carry short fixed keys.
 * CSS: advanced.css (every class and id prefixed ftn-b-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg;

  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var f1 = function (v) { return v.toFixed(1); };
  var f2 = function (v) { return v.toFixed(2); };
  var fmt = function (n) { return Math.round(n).toLocaleString('en-US'); };
  var pc1 = function (v) { return (100 * v).toFixed(1) + '%'; };

  var S = [];

  /* ======================= 1. QLoRA & memory math ======================= */
  /* A 7B model on one 24 GB GPU. Bytes per parameter while training; GB = 10^9 bytes. */
  var QM_GB = 1e9, QM_ACT = 4, QM_GPU = 24;        /* activations (GB, assumed) and GPU memory */
  var QM_BPP = [['重み（fp16）', 2], ['勾配（fp16）', 2], ['fp32 マスターコピー', 4], ['Adam m + v（fp32）', 8]];
  var QM_FULL = sum(QM_BPP.map(function (b) { return b[1]; }));      /* 16 B per trained param */
  var qmAdapter = function (r, d, mats, L) { return r * (d + d) * mats * L; };
  var qmModel = function (params, d, L) {
    var A = qmAdapter(16, d, 4, L), ad = A * QM_FULL / QM_GB, P = params / QM_GB;
    return {
      A: A, ad: ad,
      full: { w: P * 2, g: P * 2, o: P * 12, d: 0, x: QM_ACT },
      lora: { w: P * 2, g: 0, o: 0, d: ad, x: QM_ACT },
      qlora: { w: P * 0.5, g: 0, o: 0, d: ad, x: QM_ACT }
    };
  };
  var QM = qmModel(7e9, 4096, 32), QM13 = qmModel(13e9, 5120, 40);
  var QM_KEYS = ['full', 'lora', 'qlora'], QM_SEGS = ['w', 'g', 'o', 'd', 'x'];
  var qmTot = function (m, k) { return sum(QM_SEGS.map(function (s) { return m[k][s]; })); };
  var QM_T = QM_KEYS.map(function (k) { return qmTot(QM, k); });
  var QM_T13 = [qmTot(QM13, 'lora'), qmTot(QM13, 'qlora')];
  if (QM_FULL !== 16 || QM.A !== 16777216 || f1(QM_T[0]) !== '116.0' || f1(QM_T[1]) !== '18.3' || f1(QM_T[2]) !== '7.8' ||
    f2(QM.ad) !== '0.27' || (100 * QM.A / 7e9).toFixed(2) !== '0.24' || f1(QM_T13[0]) !== '30.4' || f1(QM_T13[1]) !== '10.9' ||
    QM_T[0] <= QM_GPU || QM_T[1] > QM_GPU || QM_T13[0] <= QM_GPU || QM_T13[1] > QM_GPU) throw new Error('qlora-memory: data');

  /* bar geometry: label 120 px + gap 8, then a 540 px track for 0–120 GB */
  var QM_X = 20, QM_X0 = QM_X + 128, QM_PX = 540 / 120;
  var QM_Y = function (i) { return 52 + i * 48; };
  var QM_NAMES = ['フルファインチューニング', 'LoRA', 'QLoRA'];
  var qmSeg = function (a, i, keys) {
    var m = QM[QM_KEYS[i]];
    QM_SEGS.forEach(function (s) {
      var on = keys.indexOf(s) !== -1 && m[s] > 0;
      a.css('ftn-b-qm-' + i + s, 'width', on ? Math.max(3, Math.round(m[s] * QM_PX)) + 'px' : '0px');
    });
    var tot = sum(keys.map(function (s) { return m[s]; }));
    a.set('ftn-b-qm-' + i + 'v', f1(tot) + ' GB');
  };
  var qmFit = function (a, i) { tone(a, 'ftn-b-qm-r' + i, QM_T[i] <= QM_GPU ? 'green' : 'red'); };
  var QM_CARDS = ['ftn-b-qm-ad', 'ftn-b-qm-q4', 'ftn-b-qm-13', 'ftn-b-qm-tr'];
  var qmCard = function (a, k) { a.hide(QM_CARDS); if (k) a.show(k); };
  var qmBpp = ids('ftn-b-qm-b', QM_BPP.length);

  S.push({
    level: 'adv', id: 'qlora-memory', title: 'QLoRA とメモリ計算', pillar: 'メモリ', file: 'memory_math.py',
    tag: 'GPU を借りる前に<b>パラメータあたりのバイト数</b>を数えましょう。フルファインチューニングは約 16、LoRA はベースを凍結して 2、QLoRA はベースを <b>4 ビット</b>で保持します。',
    code: [
      'P = 7_000_000_000         # base params',
      'GB = 1e9',
      'ACT = 4 * GB              # activations',
      '',
      '# bytes per param: weight, grad,',
      '# fp32 master copy, Adam m + v',
      'FULL = 2 + 2 + 4 + 8      # = 16',
      'LORA_BASE = 2             # frozen fp16',
      'QLORA_BASE = 0.5          # frozen 4-bit',
      '',
      'def lora_params(r, d=4096, mats=4, L=32):',
      '    return r * (d + d) * mats * L',
      '',
      'A = lora_params(16)       # 16.8M trainable',
      'full = P * FULL + ACT',
      'lora = P * LORA_BASE + A * FULL + ACT',
      'qlora = P * QLORA_BASE + A * FULL + ACT',
      '',
      'for name, b in [("full", full),',
      '                ("lora", lora),',
      '                ("qlora", qlora)]:',
      '    fits = b <= 24 * GB',
      '    print(name, round(b / GB, 1), fits)',
      '# full 116.0 False · lora 18.3 True',
      '# qlora 7.8 True'
    ].join('\n'),
    html: svg() +
      I('ftn-b-qm-m', 420, 6, 'モデル：<b>7B パラメータ</b>', { cls: 'chip blue hidden' }) +
      I('ftn-b-qm-gc', 612, 6, 'GPU：<b>' + QM_GPU + ' GB</b>', { cls: 'chip red hidden' }) +
      I('ftn-b-qm-gpu', QM_X0 + Math.round(QM_GPU * QM_PX) - 1, 44, '<span>' + QM_GPU + ' GB GPU</span>', { w: 2, h: 146, cls: 'ftn-b-gpu hidden' }) +
      QM_NAMES.map(function (n, i) {
        return I('ftn-b-qm-r' + i, QM_X, QM_Y(i), '<span class="ftn-b-bl">' + n + '</span><span class="ftn-b-trk">' +
          QM_SEGS.map(function (s) { return '<i class="ftn-b-s' + s + '" id="ftn-b-qm-' + i + s + '"></i>'; }).join('') +
          '</span><b class="ftn-b-bv" id="ftn-b-qm-' + i + 'v"></b>', { w: 760, h: 38, cls: 'ftn-b-row gray hidden' });
      }).join('') +
      I('ftn-b-qm-key', 148, 196, [['w', 'ベースの重み'], ['g', '勾配'], ['o', 'fp32 コピー + Adam'], ['d', 'アダプター（学習対象）'], ['x', '活性化']].map(function (k) {
        return '<span class="ftn-b-key"><i class="ftn-b-s' + k[0] + '"></i>' + k[1] + '</span>';
      }).join(''), { w: 620, cls: 'hidden' }) +
      I('ftn-b-qm-bp', 20, 226, '<div class="hd">学習するパラメータあたりのバイト数</div>' +
        QM_BPP.map(function (b, j) {
          return '<div class="ftn-b-kv hidden" id="ftn-b-qm-b' + j + '"><i>' + b[0] + '</i><b>' + b[1] + ' B</b></div>';
        }).join('') +
        '<div class="ftn-b-kv ftn-b-tot hidden" id="ftn-b-qm-bt"><i>合計 × 7B パラメータ</i><b>' + QM_FULL + ' B → ' + fmt(7 * QM_FULL) + ' GB</b></div>',
        { w: 370, cls: 'card purple hidden' }) +
      I('ftn-b-qm-ad', 410, 226, '<div class="hd">LoRA アダプター · ランク r = 16</div>' +
        '<div class="ftn-b-eq">行列ごと：r × (d + d) = 16 × 8,192</div>' +
        '<div class="ftn-b-eq">× 4 行列 × 32 層 = <b>' + (QM.A / 1e6).toFixed(1) + 'M</b></div>' +
        '<div class="ftn-b-eq">= ' + (100 * QM.A / 7e9).toFixed(2) + '%（7B 中）· ×16 B = <b>' + f2(QM.ad) + ' GB</b></div>' +
        '<div class="ftn-b-p">勾配と Adam の状態を持つのはこれらだけです。7B のベースは<b>凍結</b>されており、1 つ 2 B だけで、ほかには何も要りません。</div>',
        { w: 370, cls: 'card green hidden' }) +
      I('ftn-b-qm-q4', 410, 226, '<div class="hd">QLoRA：凍結したベースを 4 ビットで保持</div>' +
        '<div class="ftn-b-eq">7B × 0.5 B = <b>' + f1(QM.qlora.w) + ' GB</b>（以前は ' + f1(QM.lora.w) + ' GB）</div>' +
        '<div class="ftn-b-p">各層は、使われている間だけ 16 ビットの数値に戻されます。勾配は 4 ビットのベースを<b>通って</b> 16 ビットのアダプターへ流れます。</div>',
        { w: 370, cls: 'card blue hidden' }) +
      I('ftn-b-qm-13', 410, 226, '<div class="hd">同じ 24 GB GPU · 13B モデル</div>' +
        '<div class="field ftn-b-bad"><i>LoRA · 26 + ' + f2(QM13.ad) + ' + 4</i><b>' + f1(QM_T13[0]) + ' GB ✗</b></div>' +
        '<div class="field ftn-b-good"><i>QLoRA · 6.5 + ' + f2(QM13.ad) + ' + 4</i><b>' + f1(QM_T13[1]) + ' GB ✓</b></div>' +
        '<div class="ftn-b-p">条件をそろえて比べるため、活性化は 4 GB に固定しています。</div>',
        { w: 370, cls: 'card amber hidden' }) +
      I('ftn-b-qm-tr', 410, 226, '<div class="hd">「学習」を押す前に</div>' +
        '<div class="ftn-b-li">活性化は<b>バッチ × 系列長</b>に応じて増えます。勾配チェックポイントを使うか、バッチを小さくします。</div>' +
        '<div class="ftn-b-li">QLoRA のステップは<b>遅く</b>なります。ベースを何度も逆量子化するためです。</div>' +
        '<div class="ftn-b-li">4 ビットのベースは近いものの、同一ではありません。<b>自分の評価</b>で品質を確認しましょう。</div>',
        { w: 370, cls: 'card gray hidden' }) +
      moral('ftn-b-qm-moral', 404, 'GPU を借りる前に、パラメータあたりのバイト数を数える'),
    steps: [
      { line: [0, 1, 2], say: '<b>7B</b> パラメータのモデルと、<b>24 GB</b> の GPU が 1 台あります。ファインチューニングは収まるでしょうか？バイト数を数えましょう。', run: function (a) {
        a.show('ftn-b-qm-m ftn-b-qm-gc ftn-b-qm-gpu');
        a.show(ids('ftn-b-qm-r', 3));
        range(3).forEach(function (i) { qmSeg(a, i, []); a.text('ftn-b-qm-' + i + 'v', ''); });
      }, wait: 2600 },
      { line: [4, 6], say: '重みだけなら、16 ビットで 2 バイト × 7B = <b>' + f1(QM.full.w) + ' GB</b>。これだけなら収まりますが、学習にはもっと必要です。', run: function (a) {
        a.show('ftn-b-qm-key ftn-b-qm-bp'); a.show('ftn-b-qm-b0');
        qmSeg(a, 0, ['w']);
      }, wait: 2800 },
      { line: [4, 5, 6, 14], say: 'フルファインチューニングでは、<b>すべての</b>重みについて勾配、fp32 のコピー、Adam の数値 2 つも保持します。パラメータあたり 16 B = 112 GB、活性化を加えると <b>' + f1(QM_T[0]) + ' GB</b> です。', run: function (a) {
        a.show('ftn-b-qm-bp'); a.show(qmBpp); a.show('ftn-b-qm-bt');
        qmSeg(a, 0, QM_SEGS); qmFit(a, 0);
      }, wait: 3600 },
      { line: [10, 11, 13], say: '<b>LoRA</b> はベースを凍結し、各層の 4 つのアテンション行列に付けた小さなアダプターを学習します：<b>' + (QM.A / 1e6).toFixed(1) + 'M</b> パラメータで、モデルの ' +
        (100 * QM.A / 7e9).toFixed(2) + '% にあたります。', run: function (a) {
        qmCard(a, 'ftn-b-qm-ad');
      }, wait: 3200 },
      { line: [7, 15], say: '凍結したベース 14 GB + アダプター ' + f2(QM.ad) + ' GB + 活性化 4 GB = <b>' + f1(QM_T[1]) + ' GB</b>。24 GB のカードに収まります。', run: function (a) {
        qmCard(a, 'ftn-b-qm-ad');
        qmSeg(a, 1, QM_SEGS); qmFit(a, 1);
      }, wait: 3000 },
      { line: [8, 16], say: '<b>QLoRA</b> は凍結したベースを 4 ビット（1 つ 0.5 B）で保持します：3.5 GB。アダプターは 16 ビットのままです。合計 <b>' + f1(QM_T[2]) + ' GB</b> です。', run: function (a) {
        qmCard(a, 'ftn-b-qm-q4');
        qmSeg(a, 2, QM_SEGS); qmFit(a, 2);
      }, wait: 3400 },
      { line: [18, 19, 20, 21, 22, 23, 24], say: '本当に差が出るのは <b>13B</b> モデルです。LoRA では ' + f1(QM_T13[0]) + ' GB が必要で収まりませんが、QLoRA なら <b>' + f1(QM_T13[1]) + ' GB</b> で収まります。', run: function (a) {
        qmCard(a, 'ftn-b-qm-13');
      }, wait: 3400 },
      { line: [2], say: '活性化の値は見積もりでした。活性化はバッチサイズと系列長に応じて増えます。また、QLoRA はメモリと引き換えに<b>速度</b>を犠牲にします。', run: function (a) {
        qmCard(a, 'ftn-b-qm-tr');
      }, wait: 3400 },
      { line: [21, 22], say: 'パラメータあたりのバイト数 × パラメータ数 + 活性化：30 秒の計算でハードウェアが決まります。', run: function (a) {
        a.show('ftn-b-qm-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Evaluating a fine-tune ======================= */
  var EF = { n: 200, leak: 30, baseAll: 142, ftAll: 176, baseLeak: 22, ftLeak: 30, wins: 32, losses: 6 };
  EF.clean = EF.n - EF.leak;
  EF.baseC = EF.baseAll - EF.baseLeak; EF.ftC = EF.ftAll - EF.ftLeak;
  EF.both = EF.baseC - EF.losses; EF.none = EF.clean - EF.both - EF.losses - EF.wins;
  var EF_ACC = { bA: EF.baseAll / EF.n, fA: EF.ftAll / EF.n, bC: EF.baseC / EF.clean, fC: EF.ftC / EF.clean };
  var efGain = function (b, f) { return '+' + (100 * (f - b)).toFixed(1) + ' pts'; };
  var EF_SK = ['要約', 'JSON 形式', '安全な拒否', '算数'];
  var EF_RB = [44, 47, 48, 38], EF_RF = [43, 47, 41, 35], EF_RN = 50, EF_MAX = 0.03;
  var EF_DROP = EF_RB.map(function (b, i) { return (b - EF_RF[i]) / EF_RN; });
  var EF_FAIL = range(EF_SK.length).filter(function (i) { return EF_DROP[i] > EF_MAX; });
  var EF_PROMPT = ['Where is my  ORDER #1182?', 'where is my order #1182?'];
  var efNorm = function (t) { return t.toLowerCase().split(/\s+/).filter(Boolean).join(' '); };
  if (EF.clean !== 170 || EF.baseC !== 120 || EF.ftC !== 146 || EF.ftC !== EF.baseC + EF.wins - EF.losses || EF.none !== 18 ||
    pc1(EF_ACC.bA) !== '71.0%' || pc1(EF_ACC.fA) !== '88.0%' || pc1(EF_ACC.bC) !== '70.6%' || pc1(EF_ACC.fC) !== '85.9%' ||
    efGain(EF_ACC.bA, EF_ACC.fA) !== '+17.0 pts' || efGain(EF_ACC.bC, EF_ACC.fC) !== '+15.3 pts' ||
    EF_FAIL.join() !== '2,3' || efNorm(EF_PROMPT[0]) !== efNorm(EF_PROMPT[1])) throw new Error('eval-finetune: data');

  var efReg = function (a, judged) {
    a.show('ftn-b-ef-rg');
    EF_SK.forEach(function (s, i) {
      a.text('ftn-b-ef-g' + i + 'd', judged ? (EF_DROP[i] > 0 ? '−' : '') + Math.round(100 * EF_DROP[i]) + ' pts' : '');
      tone(a, 'ftn-b-ef-g' + i, judged ? (EF_DROP[i] > EF_MAX ? 'red' : 'green') : 'gray');
    });
  };
  var efClean = function (a) {
    a.text('ftn-b-ef-bc', pc1(EF_ACC.bC)); a.text('ftn-b-ef-fc', pc1(EF_ACC.fC)); a.text('ftn-b-ef-gc', efGain(EF_ACC.bC, EF_ACC.fC));
    a.add('ftn-b-ef-ba ftn-b-ef-fa ftn-b-ef-ga', 'ftn-b-strike');
  };

  S.push({
    level: 'adv', id: 'eval-finetune', title: 'ファインチューニングの評価', pillar: '評価', file: 'eval_ft.py',
    tag: 'ファインチューニングしたモデルが本当に良いと言えるのは、<b>クリーンなホールドアウトデータ</b>で、プロンプトを付けたベースラインに勝ち、しかも元々持っていたスキルを失っていない場合だけです。',
    code: [
      'def acc(model, items):',
      '    ok = [model(x) == y for x, y in items]',
      '    return sum(ok) / len(ok)',
      '',
      'def norm(t):',
      '    return " ".join(t.lower().split())',
      '',
      'seen = {norm(x) for x, _ in train}',
      'clean = [(x, y) for x, y in task_eval',
      '         if norm(x) not in seen]   # 170',
      'print(acc(base, clean))            # 0.706',
      'print(acc(ft, clean))              # 0.859',
      '',
      'pairs = [(base(x) == y, ft(x) == y)',
      '         for x, y in clean]',
      'wins = pairs.count((False, True))  # 32',
      'losses = pairs.count((True, False)) # 6',
      '',
      'MAX_DROP = 0.03',
      'for skill, items in regression.items():',
      '    drop = acc(base, items) - acc(ft, items)',
      '    if drop > MAX_DROP:',
      '        print("FAIL", skill, round(drop, 2))'
    ].join('\n'),
    html: svg() +
      I('ftn-b-ef-s0', 20, 12, '<div class="hd">学習</div><div class="ftn-b-p">サポート返信 1,200 件</div>', { w: 236, cls: 'card gray hidden' }) +
      I('ftn-b-ef-s1', 278, 12, '<div class="hd">タスク評価 · ホールドアウト</div><div class="ftn-b-p">' + EF.n + ' 問、学習には未使用</div>', { w: 236, cls: 'card blue hidden' }) +
      I('ftn-b-ef-s2', 536, 12, '<div class="hd">回帰スイート</div><div class="ftn-b-p">' + EF_SK.length + ' 種の汎用スキル × ' + EF_RN + '</div>', { w: 236, cls: 'card purple hidden' }) +
      I('ftn-b-ef-sc', 20, 96, '<div class="hd">タスク正解率</div><div class="ftn-b-tb3"><em></em><em>全 ' + EF.n + '</em><em>クリーン ' + EF.clean + '</em>' +
        '<i>ベース + プロンプト</i><b id="ftn-b-ef-ba">–</b><b id="ftn-b-ef-bc">–</b>' +
        '<i>ファインチューニング済み</i><b id="ftn-b-ef-fa">–</b><b id="ftn-b-ef-fc">–</b>' +
        '<i>向上</i><b id="ftn-b-ef-ga">–</b><b class="ftn-b-gn" id="ftn-b-ef-gc">–</b></div>', { w: 370, cls: 'card blue hidden' }) +
      I('ftn-b-ef-pr', 20, 246, '<div class="hd">ペア比較 · 同じ ' + EF.clean + ' 件のクリーンな項目</div><div class="ftn-b-tb3 ftn-b-pair"><em></em><em>ファインチューニング ✓</em><em>ファインチューニング ✗</em>' +
        '<i>ベース ✓</i><b>' + EF.both + '</b><b class="ftn-b-bad" id="ftn-b-ef-pl">' + EF.losses + ' 件の負け</b>' +
        '<i>ベース ✗</i><b class="ftn-b-good" id="ftn-b-ef-pw">' + EF.wins + ' 件の勝ち</b><b>' + EF.none + '</b></div>', { w: 370, cls: 'card gray hidden' }) +
      I('ftn-b-ef-lk', 410, 96, '<div class="hd">リークチェック · ' + EF.leak + ' / ' + EF.n + ' 件が学習データと重複</div>' +
        '<div class="ftn-b-li">学習：<code>' + EF_PROMPT[0] + '</code></div><div class="ftn-b-li">評価：<code>' + EF_PROMPT[1] + '</code></div>' +
        '<div class="ftn-b-p">小文字化と空白の正規化をすると同じテキストです。モデルはこれらの答えを単に<b>覚えて</b>いるだけかもしれません。</div>', { w: 370, cls: 'card red hidden' }) +
      I('ftn-b-ef-rg', 410, 96, '<div class="hd">回帰 · ベース → ファインチューニング済み (全 ' + EF_RN + ')</div>' +
        EF_SK.map(function (s, i) {
          return '<div class="field ftn-b-rr gray" id="ftn-b-ef-g' + i + '"><i>' + s + '</i><span>' + EF_RB[i] + ' → ' + EF_RF[i] + '</span><b id="ftn-b-ef-g' + i + 'd"></b></div>';
        }).join(''), { w: 370, cls: 'card purple hidden' }) +
      I('ftn-b-ef-vd', 410, 284, '<div class="hd">判定 · まだ不可</div>' +
        '<div class="ftn-b-li">汎用の例を 10〜20% 混ぜ直すか、学習率を下げます。</div>' +
        '<div class="ftn-b-li">再学習し、<b>同じ</b>ゲートを実行します：クリーンなタスクセット + 回帰テストスイート。</div>', { w: 370, cls: 'card amber hidden' }) +
      moral('ftn-b-ef-moral', 404, 'クリーンなホールドアウトで勝ち、重要なものは失わない'),
    steps: [
      { line: [7, 8], say: '3 つのセットを分けます：<b>学習</b>用、<b>ホールドアウト</b>のタスク評価、そしてモデルが保つべきスキルの<b>回帰テストスイート</b>です。', run: function (a) {
        a.show('ftn-b-ef-s0 ftn-b-ef-s1 ftn-b-ef-s2');
      }, wait: 2800 },
      { line: [0, 1, 2], say: '公平なベースラインと比べます。素のベースではなく、良いプロンプトを付けたベースモデルです。 ' + pc1(EF_ACC.bA) + ' → <b>' + pc1(EF_ACC.fA) + '</b>.', run: function (a) {
        a.show('ftn-b-ef-sc');
        a.set('ftn-b-ef-ba', pc1(EF_ACC.bA)); a.set('ftn-b-ef-fa', pc1(EF_ACC.fA)); a.set('ftn-b-ef-ga', efGain(EF_ACC.bA, EF_ACC.fA));
      }, wait: 3000 },
      { line: [4, 5, 7], say: '喜ぶ前に<b>リークチェック</b>をします。評価用の質問のうち ' + EF.leak + ' 問は、大文字・小文字と空白を正規化すると学習用の質問と同じです。', run: function (a) {
        a.show('ftn-b-ef-lk'); tone(a, 'ftn-b-ef-s0', 'red'); a.add('ftn-b-ef-s0', 'glow');
      }, wait: 3200 },
      { line: [8, 9, 10, 11], say: 'クリーンな ' + EF.clean + ' 件だけで採点します： ' + pc1(EF_ACC.bC) + ' → <b>' + pc1(EF_ACC.fC) + '</b>。本当の向上は ' + efGain(EF_ACC.bC, EF_ACC.fC) + 'で、 ' + efGain(EF_ACC.bA, EF_ACC.fA) + '.', run: function (a) {
        a.rm('ftn-b-ef-s0', 'glow'); tone(a, 'ftn-b-ef-s0', 'gray');
        efClean(a); a.flash('ftn-b-ef-bc ftn-b-ef-fc ftn-b-ef-gc', 'changed');
      }, wait: 3400 },
      { line: [13, 14, 15, 16], say: '回答を項目ごとにペアで比べます：<b>' + EF.wins + ' 勝</b>、<b>' + EF.losses + ' 敗</b>。その ' + EF.losses + ' 敗を読みましょう。ファインチューニングで何が壊れたかが分かります。', run: function (a) {
        a.show('ftn-b-ef-pr'); a.add('ftn-b-ef-pl', 'ftn-b-ring');
      }, wait: 3400 },
      { line: [18, 19, 20], say: '次は、保つべきスキルです。ベースとファインチューニング済みモデルを回帰テストスイートで実行します。', run: function (a) {
        a.rm('ftn-b-ef-pl', 'ftn-b-ring');
        a.hide('ftn-b-ef-lk'); efReg(a, false);
      }, wait: 3000 },
      { line: [20, 21, 22], say: '3 ポイントを超える低下は不合格です：<b>安全な拒否 −' + Math.round(100 * EF_DROP[2]) + '</b>、算数 −' + Math.round(100 * EF_DROP[3]) + '。ファインチューニングで、汎用的な振る舞いの一部を<b>忘れ</b>ました。', run: function (a) {
        a.hide('ftn-b-ef-lk'); efReg(a, true);
        if (!a.instant) a.flash(EF_FAIL.map(function (i) { return 'ftn-b-ef-g' + i; }), 'shake');
      }, wait: 3600 },
      { line: [18], say: '判定：<b>まだ不可</b>。汎用データを混ぜ直して再学習し、まったく同じゲートをもう一度実行します。', run: function (a) {
        a.show('ftn-b-ef-vd');
      }, wait: 3200 },
      { line: [9, 20], say: 'クリーンなホールドアウトデータ、プロンプトを付けたベースライン、回帰テストスイート：公平なテストの 3 要素です。', run: function (a) {
        a.show('ftn-b-ef-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Synthetic data, carefully ======================= */
  var SD_SEEDS = 12, SD_GEN = 400;
  var SD_F = [                                 /* filter steps: removed count */
    { k: 'gen', t: '生成', drop: 0 },
    { k: 'valid', t: '有効な JSON + ラベル', drop: 36 },
    { k: 'dup', t: 'ほぼ重複ではない', drop: 88 },
    { k: 'len', t: '4〜60 語', drop: 20 },
    { k: 'agree', t: '2 人目のラベル付けと一致', drop: 31 }
  ];
  var SD_LEFT = []; SD_F.reduce(function (n, f) { var m = n - f.drop; SD_LEFT.push(m); return m; }, SD_GEN);
  var SD_KEPT = SD_LEFT[SD_LEFT.length - 1];
  var SD_CL = [['billing', 99], ['shipping', 54], ['returns', 45], ['account', 27]], SD_CAP = 60;
  var SD_CAPPED = SD_CL.map(function (c) { return Math.min(c[1], SD_CAP); });
  var SD_FINAL = sum(SD_CAPPED);
  var SD_SPOT = 40, SD_BAD = [7, 22, 33], SD_GATE = 0.9, SD_REAL = 300;
  var SD_SPOK = (SD_SPOT - SD_BAD.length) / SD_SPOT;
  if (SD_LEFT.join() !== '400,364,276,256,225' || sum(SD_CL.map(function (c) { return c[1]; })) !== SD_KEPT || SD_FINAL !== 186 ||
    pc1(SD_SPOK) !== '92.5%' || SD_SPOK < SD_GATE || Math.round(100 * SD_CL[0][1] / SD_KEPT) !== 44 ||
    Math.round(100 * SD_FINAL / (SD_FINAL + SD_REAL)) !== 38) throw new Error('synthetic-data: data');

  var SD_Y = function (i) { return 58 + i * 44; };
  var SD_W = 180;                              /* bar width for 400 */
  var sdRow = function (a, i) {
    a.show('ftn-b-sd-f' + i);
    a.css('ftn-b-sd-f' + i + 'b', 'width', Math.round(SD_W * SD_LEFT[i] / SD_GEN) + 'px');
    a.text('ftn-b-sd-f' + i + 'v', String(SD_LEFT[i]));
    a.text('ftn-b-sd-f' + i + 'd', SD_F[i].drop ? '−' + SD_F[i].drop : '');
  };
  var sdRows = function (a, n) { range(n).forEach(function (i) { sdRow(a, i); }); };
  var sdBal = function (a, capped) {
    a.show('ftn-b-sd-bl');
    SD_CL.forEach(function (c, i) {
      var v = capped ? SD_CAPPED[i] : c[1];
      a.css('ftn-b-sd-c' + i + 'b', 'width', Math.round(150 * v / 100) + 'px');
      a.text('ftn-b-sd-c' + i + 'v', String(v));
      tone(a, 'ftn-b-sd-c' + i, !capped && c[1] > SD_CAP ? 'red' : 'blue');
    });
    a.text('ftn-b-sd-blt', capped ? '合計 <b>' + SD_FINAL + '</b>' : '合計 <b>' + SD_KEPT + '</b> · billing ' + Math.round(100 * SD_CL[0][1] / SD_KEPT) + '%');
    if (capped) a.add('ftn-b-sd-bl', 'ftn-b-capon'); else a.rm('ftn-b-sd-bl', 'ftn-b-capon');
  };
  var sdDots = ids('ftn-b-sd-d', SD_SPOT);

  S.push({
    level: 'adv', id: 'synthetic-data', title: '合成データは慎重に', pillar: 'データ', file: 'synth.py',
    tag: 'より強力なモデルに学習例を書かせることはできます。ただし、書かれたものの大半は<b>フィルタリング</b>し、バランスを取り、人がスポットチェックする必要があります。',
    code: [
      'LABELS = {"billing", "shipping",',
      '          "returns", "account"}',
      'cands = teacher(seeds, n=400)  # 12 seeds',
      '',
      'def valid(c):',
      '    return (isinstance(c, dict)',
      '            and c.get("label") in LABELS)',
      '',
      'def key(t):                    # near-dup',
      '    w = sorted(set(t.lower().split()))',
      '    return " ".join(w[:8])',
      '',
      'keep, seen = [], set()',
      'for c in filter(valid, cands):    # -36',
      '    k = key(c["text"])',
      '    if k in seen:                  # -88',
      '        continue',
      '    seen.add(k)',
      '    if 4 <= len(c["text"].split()) <= 60:',
      '        if relabel(c["text"]) == c["label"]:',
      '            keep.append(c)         # 225',
      'keep = cap_per_label(keep, 60)    # 186',
      'check = random.sample(keep, 40)   # human',
      'train = real_train + keep         # 486',
      '# eval set: real tickets only'
    ].join('\n'),
    html: svg() +
      I('ftn-b-sd-seed', 20, 12, '<b>' + SD_SEEDS + '</b> 件の実際のシードチケット → 教師モデル → <b>' + SD_GEN + '</b> 件の候補', { cls: 'chip purple hidden' }) +
      SD_F.map(function (f, i) {
        return I('ftn-b-sd-f' + i, 20, SD_Y(i), '<span class="ftn-b-fl">' + f.t + '</span><span class="ftn-b-ftrk"><i id="ftn-b-sd-f' + i + 'b"></i></span>' +
          '<b class="ftn-b-fv" id="ftn-b-sd-f' + i + 'v"></b><b class="ftn-b-fd" id="ftn-b-sd-f' + i + 'd"></b>', { w: 430, h: 36, cls: 'ftn-b-row ' + (i ? 'blue' : 'purple') + ' hidden' });
      }).join('') +
      I('ftn-b-sd-ex', 20, 284, '<div class="hd">なぜこれほど多く除かれるのか</div>' +
        '<div class="ftn-b-li"><b>−36</b> JSON が壊れている、または存在しないラベル</div>' +
        '<div class="ftn-b-li"><b>−88</b> 教師が同じことを繰り返す：同じ単語で語順だけが違う</div>' +
        '<div class="ftn-b-li"><b>−31</b> 2 回目のラベル付けで別のラベルになる：テキストが不明瞭</div>', { w: 430, cls: 'card gray hidden' }) +
      I('ftn-b-sd-mx', 20, 284, '<div class="hd">混合 · 評価は実データのままに</div>' +
        '<div class="field"><i>実データ + 合成データ</i><b>' + SD_REAL + ' + ' + SD_FINAL + ' = ' + (SD_REAL + SD_FINAL) + ' (' + Math.round(100 * SD_FINAL / (SD_FINAL + SD_REAL)) + '% が合成)</b></div>' +
        '<div class="ftn-b-li">合成した項目は決して評価セットに入れないこと。教師モデル、プロンプト、日付を記録し、出力を学習に使うことが利用規約で認められているか確認します。</div>',
        { w: 430, cls: 'card green hidden' }) +
      I('ftn-b-sd-bl', 470, 12, '<div class="hd">残したセットのラベル</div>' +
        SD_CL.map(function (c, i) {
          return '<div class="ftn-b-cl blue" id="ftn-b-sd-c' + i + '"><span>' + c[0] + '</span><span class="ftn-b-ctrk"><i id="ftn-b-sd-c' + i + 'b"></i></span><b id="ftn-b-sd-c' + i + 'v"></b></div>';
        }).join('') +
        '<div class="ftn-b-capl">破線 = 上限 ' + SD_CAP + '（ラベルごと）</div>' +
        '<div class="ftn-b-p" id="ftn-b-sd-blt"></div>', { w: 310, cls: 'card blue hidden' }) +
      I('ftn-b-sd-sp', 470, 214, '<div class="hd">人によるスポットチェック · ' + SD_SPOT + ' 件をランダムに抽出</div><div class="ftn-b-dots">' +
        range(SD_SPOT).map(function (k) { return '<i class="ftn-b-dot" id="ftn-b-sd-d' + k + '"></i>'; }).join('') + '</div>' +
        '<div class="field"><i>正解</i><b id="ftn-b-sd-spv">–</b></div>', { w: 310, cls: 'card amber hidden' }) +
      moral('ftn-b-sd-moral', 404, '大量に生成し、少しだけ残し、人の手で確認する'),
    steps: [
      { line: [0, 1, 2], say: 'わずか <b>' + SD_SEEDS + '</b> 件しか、実際のラベル付きチケットがありません。より強力な「教師」モデルが、同じスタイルで <b>' + SD_GEN + '</b> 件の新しいチケットを書きます。', run: function (a) {
        a.show('ftn-b-sd-seed'); sdRows(a, 1);
      }, wait: 2800 },
      { line: [4, 5, 6, 13], say: 'フィルター 1：パースでき、ラベルが 4 つのうちのどれかであること。<b>−' + SD_F[1].drop + '</b>.', run: function (a) {
        sdRows(a, 2); a.show('ftn-b-sd-ex');
      }, wait: 2800 },
      { line: [8, 9, 10, 14, 15, 16, 17], say: 'フィルター 2：<b>ほぼ重複</b>。教師は同じことを繰り返します。同じ単語で語順だけが違うものは 1 つとみなします。<b>−' + SD_F[2].drop + '</b>.', run: function (a) {
        sdRows(a, 3); a.show('ftn-b-sd-ex');
      }, wait: 3000 },
      { line: [18, 19, 20], say: 'フィルター 3：妥当な長さ。フィルター 4：もう一度ラベルを付けさせ、ラベルが<b>変わる</b>項目を除きます。 ' + SD_KEPT + ' / ' + SD_GEN + ' 件が残ります。', run: function (a) {
        sdRows(a, 5); a.show('ftn-b-sd-ex');
        tone(a, 'ftn-b-sd-f4', 'green');
      }, wait: 3200 },
      { line: [21], say: '教師は簡単な “billing” チケットを好みます：残ったものの <b>' + Math.round(100 * SD_CL[0][1] / SD_KEPT) + '%</b> を占めます。これで学習したモデルは、この偏りを学んでしまいます。', run: function (a) {
        sdBal(a, false);
      }, wait: 3000 },
      { line: [21], say: '各ラベルの上限を ' + SD_CAP + ': <b>' + SD_FINAL + '</b> 件になります。（さらに良いのは、少ない “account” ラベル用のシードを増やすことです。）', run: function (a) {
        sdBal(a, true);
      }, wait: 3000 },
      { line: [22], say: '人がランダムな ' + SD_SPOT + ' 件を確認します：<b>' + (SD_SPOT - SD_BAD.length) + ' 件が正解 = ' + pc1(SD_SPOK) + '</b> で、90% のゲートを上回ります。下回った場合は、プロンプトを直して再生成します。', run: function (a) {
        a.show('ftn-b-sd-sp');
        sdDots.forEach(function (d, k) { tone(a, d, SD_BAD.indexOf(k) !== -1 ? 'red' : 'green'); });
        a.set('ftn-b-sd-spv', (SD_SPOT - SD_BAD.length) + ' / ' + SD_SPOT + ' = ' + pc1(SD_SPOK));
      }, wait: 3400 },
      { line: [23, 24], say: '実データと混ぜますが、<b>評価セットは実データのまま</b>にします。合成データで採点されるモデルは、自分の教師に採点されているのと同じです。', run: function (a) {
        a.hide('ftn-b-sd-ex'); a.show('ftn-b-sd-mx');
      }, wait: 3400 },
      { line: [12, 21, 22], say: '合成データは作るのは安く、信頼するのは高くつきます。本当の作業はフィルタリングです。', run: function (a) {
        a.show('ftn-b-sd-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'qlora-memory': {
      facts: [
        ['フルファインチューニングのメモリ', 'Adam と混合精度でパラメータあたり約 16 バイト：重み、勾配、fp32 コピー、オプティマイザーのモーメント 2 つ。これに活性化が加わる'],
        ['LoRA のメモリ', '凍結したベースはパラメータあたり 2 バイト（16 ビット）+ アダプターのパラメータごとに 16 バイト + 活性化'],
        ['QLoRA', '凍結したベースは 4 ビット形式（多くは NF4）で保持し、層ごとに逆量子化する。アダプターとその勾配は 16 ビットのまま'],
        ['その他の手段', '勾配チェックポイント（活性化を再計算）、勾配累積を使った小さなバッチ、ページングまたは 8 ビットのオプティマイザー']
      ],
      pitfalls: [
        '重みだけで GPU のサイズを決める。学習にはその数倍が必要。',
        '活性化を忘れる：長い系列長では、アダプターとオプティマイザーを合わせたより多くのメモリを使うことがある。',
        '4 ビットのベースでも品質は同じだと思い込む：自分の評価セットで測定する。'
      ],
      uses: [
        '大きな GPU 1 台、複数の GPU、1 枚のカードでの QLoRA のどれにするか選ぶ。',
        'ワークステーションや安価なクラウドインスタンスで 7B〜13B のモデルをファインチューニングする。',
        '学習を実行する前にクラウドのコストを見積もる（時間 × 収まるカードの時間単価）。'
      ],
      interview: [
        { q: 'フルファインチューニングが推論よりはるかに多くのメモリを必要とするのはなぜですか？', a: '推論で必要なのは重み（と KV キャッシュ）だけです。学習ではさらに、すべての重みについて勾配、fp32 のマスターコピー、Adam の 2 つのモーメント推定値を保持します。混合精度ではパラメータあたり約 16 バイトで、これに逆伝播用に保存する活性化が加わります。' },
        { q: 'QLoRA は正確には何を量子化しますか？', a: '凍結したベースの重みだけを 4 ビットにします。これらは各層の計算のたびに、その場で 16 ビットに逆量子化されます。LoRA アダプター、その勾配、オプティマイザーの状態は 16/32 ビットのままなので、学習は安定します。' },
        { q: '長い文書で QLoRA の実行がメモリ不足になります。何を試しますか？', a: '原因はおそらく活性化です。勾配チェックポイントを有効にする、マイクロバッチを小さくして勾配累積を使う、または最大系列長を短くします。一時的なメモリの急増には、ページングするオプティマイザーが役立ちます。' }
      ]
    },

    'eval-finetune': {
      facts: [
        ['ベースライン', 'ベースモデルに最良のプロンプト（使っているなら RAG も）を付けたものと比べる。ファインチューニングはこれに勝たなければならない'],
        ['リーケージ', '学習データにも（少し編集した形でも）含まれる評価項目は、スコアを水増しする。正規化したテキストや n-gram の重なりで重複を除く'],
        ['ペア比較', '両方のモデルを同じ項目で採点し、勝ちと負けを数える。負けを読む'],
        ['回帰テストスイート', '合意した幅を超えて低下してはいけない、固定の汎用スキル（形式、安全性、推論）のセット']
      ],
      pitfalls: [
        'よくプロンプトを付けたモデルではなく、素のベースモデルと比べる。どんなファインチューニングでも良く見えてしまう。',
        'データにほぼ重複や同じ顧客のスレッドが多くの行にあるのに、ランダムに分割する。',
        '対象タスクだけを測定し、安全性や形式が悪化したことを見逃す。'
      ],
      uses: [
        '新しい学習実行ごとの、CI でのリリースゲート。',
        '同じ実行のチェックポイントから選ぶ。',
        'そもそもファインチューニングが、提供と保守のコストに見合うかを判断する。'
      ],
      interview: [
        { q: 'ファインチューニングが本当に役立ったと、どうすれば分かりますか？', a: '（リークを確認した）クリーンなホールドアウトセットで、プロンプトを付けたベースラインに勝つことです。差がノイズではないと言えるだけの項目数が必要で、ペアでの勝ち負けも役立ちます。さらに、汎用スキルの回帰テストスイートに合格することです。' },
        { q: '学習と評価の間のリークとは何で、どう見つけますか？', a: 'モデルが学習中に見た評価項目のことで、モデルは汎化せずに思い出すだけで済んでしまいます。テキストを正規化し、学習と評価の間で完全一致やほぼ一致（ハッシュ、n-gram の重なり、埋め込みの類似度）を探し、クリーンな部分だけで採点します。' },
        { q: 'ファインチューニングで 15 ポイント向上しましたが、危険なリクエストを拒否する頻度が下がりました。どうしますか？', a: 'リリースしません。学習データの混合に安全性と汎用の例を加え、学習率かエポック数を下げて再学習し、同じゲートを再実行します。安全性の後退はリリースを止める問題であり、黙って受け入れるトレードオフではありません。' }
      ]
    },

    'synthetic-data': {
      facts: [
        ['合成データ', '少数の実際のシード、指示、バリエーションから、モデル（「教師」）が書いた学習例'],
        ['主なフィルター', '形式とラベルの有効性、ほぼ重複の除去、長さの制限、2 回目のラベル付けとの一致'],
        ['バランス', '教師は簡単でよくあるケースに偏りがち。ラベルに上限を設けるか重みを調整し、少ないラベルのシードを書く'],
        ['来歴', '教師、プロンプト、日付、フィルターを記録し、出力を学習に使うことがプロバイダーの規約で認められているか確認する']
      ],
      pitfalls: [
        '合成した項目を評価セットに入れる：モデルは自分の教師に採点されることになる。',
        'モデル自身の出力で何度も学習する：多様性が失われ、誤りが繰り返される。',
        'データが「問題なさそう」だからと、人によるスポットチェックを省く。'
      ],
      uses: [
        'ラベル付きの例が少ししかないときに、分類器や抽出器を立ち上げる。',
        '実データに足りない、まれなケース（エッジケース、少ないラベル）を追加する。',
        '言い換えを作り、さまざまな言い回しにモデルが強くなるようにする。'
      ],
      interview: [
        { q: '合成データを使った学習セットを、安全に作るにはどうしますか？', a: '実際のシードから始め、多数の候補を生成し、フィルタリング（有効性、ほぼ重複、長さ、ラベルの一致）し、ラベルのバランスを取ります。さらに人がランダムなサンプルを品質ゲートに照らして確認し、実データと混ぜ、評価セットは実データのままにします。' },
        { q: '完全な重複だけでなく、ほぼ重複も除くのはなぜですか？', a: '教師モデルは、少し変えただけの同じアイデアを繰り返します。ほぼ重複があると、モデルが少数のパターンを過剰に学習し、評価セットにリークすることもあります。テキストを正規化したり単語の集合を比べたりすると見つけられます。' },
        { q: '主にモデルの出力でモデルを学習させるリスクは何ですか？', a: '教師の誤りや盲点がそのまま写され、世代を重ねるごとに多様性が失われます（モデル崩壊と呼ばれることもあります）。実データを混ぜ続け、実際の例で測定してください。' }
      ]
    }
  });
})();
