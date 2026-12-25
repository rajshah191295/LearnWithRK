/* Small & Local Models track: Advanced lessons (level 'adv'). Uses the stage kit window.TLM from core.js.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step paints its full end state (k.paint shows exactly the listed items), so jumping lands on the
 * same picture as playback. Every class and id starts with tlocalmodel- (CSS: advanced.css).
 * All people, companies, models and figures are fictional examples; a check throws if the numbers drift. */
(function () {
  'use strict';
  var TLM = window.TLM, S = [];

  /* ======================= 1. Distillation ======================= */
  var DS = { n: 20000, price: 4, test: 1000, before: 71, after: 92, teacher: 95, vol: 50000, msT: 900, msS: 60 };
  var DS_SOFT = [['請求', 0.70], ['返金', 0.20], ['技術', 0.10]];
  var DS_COST = DS.n / 1000 * DS.price, DS_MONTH = DS.vol / 1000 * DS.price;
  var DS_LOSS = -DS_SOFT.reduce(function (s, c) { return s + c[1] * Math.log(c[1]); }, 0);
  if (DS_COST !== 80 || DS_MONTH !== 200 || !TLM.near(TLM.sum(DS_SOFT.map(function (c) { return c[1]; })), 1) ||
    DS_LOSS.toFixed(2) !== '0.80' || DS.teacher - DS.after !== 3) throw new Error('distillation: data drifted');
  var ds = TLM.kit('tlocalmodel-ds-', 'teacher data student s0 s1 s2 hard a0 a1 a2 n warn moral', 'w1 w2');
  var dsSoft = function (a, on) {
    DS_SOFT.forEach(function (c, i) { ds.mset(a, 's' + i, on ? c[1] : 0, on ? c[1].toFixed(2) : '–'); });
  };
  var dsAcc = function (a, after) {
    ds.mset(a, 'a0', DS.before / 100, DS.before + '%');
    ds.mset(a, 'a1', after ? DS.after / 100 : 0, after ? DS.after + '%' : '–');
    ds.mset(a, 'a2', DS.teacher / 100, DS.teacher + '%');
  };
  var DS_TOP = 'teacher data student';

  S.push({
    level: 'adv', id: 'distillation', title: '蒸留：教師から生徒へ', pillar: '圧縮', file: 'distill.py',
    tag: '大きな<b>教師</b>モデルが実データにラベルを付け、小さな<b>生徒</b>モデルがその答えを、確信の度合いも含めてまねて学びます。',
    code: [
      'from math import log',
      'tickets = load_unlabelled()   # 20,000 real',
      'labels = {}',
      'for t in tickets:',
      '    p = teacher(t)   # billing .70 refund .20',
      '    labels[t.id] = p # soft label: keep all',
      '# one-off: 20,000 / 1000 * $4 = $80',
      '',
      'def loss(student_p, teacher_p):',
      '    # cross-entropy vs the soft label',
      '    return -sum(t * log(s) for t, s',
      '                in zip(teacher_p, student_p))',
      '',
      'student = train("tiny-1b", labels, loss)',
      'test = load_human_labelled(1000)  # unseen',
      'print(accuracy(student, test))',
      '# 0.71 -> 0.92  (teacher 0.95)'
    ].join('\n'),
    html: LL.svg(
      ds.W('w1', 'M 290 62 L 244 62', { cls: 'tlocalmodel-wblue', marker: 'm-arrow' }) +
      ds.W('w2', 'M 132 110 L 132 124 L 668 124 L 668 110', { cls: 'tlocalmodel-wgreen', marker: 'm-arrow' })) +
      ds.card('teacher', 20, 20, 224, '教師・大型モデル', '正確・遅い・1k件 $4', 'purple', 90) +
      ds.card('data', 290, 20, 220, '自社データ', '実チケット 20,000件、ラベルなし', 'blue', 90) +
      ds.card('student', 556, 20, 224, '生徒・1Bモデル', '高速・1台で動く', 'green', 90) +
      DS_SOFT.map(function (c, i) {
        return ds.meter('s' + i, 20, 142 + i * 38, 400, c[0], { lw: 90, vw: 50, h: 32, tone: 'purple' });
      }).join('') +
      ds.I('hard', 440, 142, '<div class="hd">ハードラベル</div><div class="tlocalmodel-sub">「請求」だけ。返金の 0.20 は失われます。</div>', { w: 340, h: 70, cls: 'card gray hidden' }) +
      ds.meter('a0', 20, 262, 460, '生徒（前）', { lw: 130, vw: 50, tone: 'amber' }) +
      ds.meter('a1', 20, 302, 460, '生徒（後）', { lw: 130, vw: 50, tone: 'green' }) +
      ds.meter('a2', 20, 342, 460, '教師', { lw: 130, vw: 50, tone: 'purple' }) +
      ds.note('n', 500, 254, 280) +
      ds.note('warn', 440, 142, 340) +
      ds.moral('moral', 392, '大きなモデルに自社データで小さなモデルを教えさせ、どちらも見ていないケースでテストする'),
    steps: [
      { line: [13], say: 'ヘルプデスクには<b>教師</b>がいます。チケットの振り分けは上手でも遅く、呼び出しごとに課金される大型モデルです。そして<b>生徒</b>。速いけれど正解率 71% の 1B モデルです。', run: function (a) {
        ds.paint(a, 'teacher student a0 a1 a2'); dsAcc(a, false);
      }, wait: 3600 },
      { line: [1], say: 'ラベルのない<b>実チケットが 20,000件</b>あります。人を雇って全部にラベルを付けると何週間もかかります。', run: function (a) {
        ds.paint(a, DS_TOP + ' a0 a1 a2'); dsAcc(a, false);
      }, wait: 3200 },
      { line: [3, 4, 6], say: 'そこで教師がラベルを付けます。1,000件あたり $4（例）で 20,000回呼ぶと、<b>一度きりの $80</b>です。', run: function (a) {
        ds.paint(a, DS_TOP + ' a0 a1 a2 n', 'w1'); dsAcc(a, false);
        ds.say(a, 'n', 'blue', '20,000 ÷ 1,000 × $4 = <b>$' + DS_COST + '</b>、支払いは一度だけ。毎月 50,000件を教師で処理すると、月 $' + DS_MONTH + ' かかります。');
        a.send(ds.id('data'), ds.id('teacher'), 'チケット', 'ok');
      }, wait: 3600 },
      { line: [4, 5], say: '教師の上位の答えだけでなく、<b>確率</b>をすべて残します。「請求 70%、返金 20%」から、生徒はどのクラス同士が似ているかを学べます。', run: function (a) {
        ds.paint(a, DS_TOP + ' s0 s1 s2 hard a0 a1 a2', 'w1'); dsSoft(a, true); dsAcc(a, false);
      }, wait: 3800 },
      { line: [8, 9, 10, 11, 13], say: '生徒をこの<b>ソフトラベル</b>に合わせて学習させます。損失は、教師と生徒の確率の間のクロスエントロピーです。', run: function (a) {
        ds.paint(a, DS_TOP + ' s0 s1 s2 a0 a1 a2 n', 'w1 w2'); dsSoft(a, true); dsAcc(a, false);
        ds.say(a, 'n', 'purple', '損失が最も小さくなる（ここでは <b>' + DS_LOSS.toFixed(2) + '</b>）のは、生徒が 0.70 / 0.20 / 0.10 をそのまま再現したときです。');
        a.send(ds.id('teacher'), ds.id('student'), 'ソフトラベル', 'ok');
      }, wait: 3800 },
      { line: [14, 15, 16], say: 'どちらのモデルも学習に使っていない、<b>人がラベルを付けた 1,000件</b>でテストします。生徒は 71% から <b>92%</b> に上がり、教師の 95% に迫ります。', run: function (a) {
        ds.paint(a, DS_TOP + ' a0 a1 a2 n', 'w1 w2'); dsAcc(a, true);
        ds.say(a, 'n', 'green', '教師との差はわずか 3 ポイント。しかもオフィスの 1 台で動く小さなモデルです。');
      }, wait: 3800 },
      { line: [13], say: '生徒は 900 ms ではなく約 <b>60 ms</b> で答え、呼び出しごとの料金もかかりません。大量で範囲の狭いタスクでは、これこそが目的です。', run: function (a) {
        ds.paint(a, DS_TOP + ' a0 a1 a2 n', 'w1 w2'); dsAcc(a, true);
        ds.say(a, 'n', 'green', 'レイテンシ <b>' + DS.msT + ' → ' + DS.msS + ' ms</b>・呼び出し料金なし・データは社内に。生徒が知っているのはこの1つのタスクだけです。');
      }, wait: 3600 },
      { line: [4, 14], say: '注意点が2つ。生徒は教師の<b>間違い</b>もまねます。また、出力を他のモデルの学習に使うことを制限するモデルライセンスもあります。先に規約を確認しましょう。', run: function (a) {
        ds.paint(a, DS_TOP + ' warn a0 a1 a2', 'w1 w2'); dsAcc(a, true);
        ds.say(a, 'warn', 'red', '<b>確認：</b>教師の誤り、ライセンス条件、そして教師が一度も触れていない人手ラベルのテストセット。');
      }, wait: 3800 },
      { line: [13, 15], say: '蒸留は、高価な汎用モデルを、1つの仕事に特化した安価なモデルに変えます。', run: function (a) {
        ds.paint(a, DS_TOP + ' a0 a1 a2 moral', 'w1 w2'); dsAcc(a, true);
      }, wait: 3400 }
    ]
  });

  /* ======================= 2. LoRA adapters ======================= */
  var LO = { d: 4096, r: 16, mats: 64, params: 8e9, adam: 16 };
  var LO_FULL = LO.d * LO.d, LO_LORA = 2 * LO.d * LO.r, LO_PCT = LO_LORA / LO_FULL * 100;
  var LO_TRAIN = LO_LORA * LO.mats, LO_FILE = LO_TRAIN * 2 / 1e6;
  var LO_MFULL = LO.params * LO.adam / 1e9, LO_STATES = LO_TRAIN * LO.adam / 1e9;
  var LO_MLORA = LO.params * 2 / 1e9 + LO_STATES, LO_MQ = LO.params * 0.5 / 1e9 + LO_STATES;
  if (LO_FULL !== 16777216 || LO_LORA !== 131072 || LO_PCT !== 0.78125 || LO_TRAIN !== 8388608 || LO_FILE.toFixed(1) !== '16.8' ||
    LO_MFULL !== 128 || LO_MLORA.toFixed(1) !== '16.1' || LO_MQ.toFixed(1) !== '4.1') throw new Error('lora: data drifted');
  var lo = TLM.kit('tlocalmodel-lo-', 'w plus b am n ad m0 m1 m2 moral');
  var loMem = function (a, k) {
    lo.mset(a, 'm0', k >= 1 ? 1 : 0, k >= 1 ? LO_MFULL + ' GB' : '–');
    lo.mset(a, 'm1', k >= 2 ? LO_MLORA / LO_MFULL : 0, k >= 2 ? LO_MLORA.toFixed(1) + ' GB' : '–');
    lo.mset(a, 'm2', k >= 3 ? LO_MQ / LO_MFULL : 0, k >= 3 ? LO_MQ.toFixed(1) + ' GB' : '–');
  };
  var loFrozen = function (a, frozen) {
    lo.tone(a, 'w', frozen ? 'gray' : 'red');
    lo.text(a, 'ws', frozen ? '4096 × 4096・<b>凍結</b>' : '4096 × 4096・<b>1,680万すべて更新</b>');
  };

  S.push({
    level: 'adv', id: 'lora', title: 'LoRA：ごく一部だけファインチューニング', pillar: 'ファインチューニング', file: 'lora.py',
    tag: 'LoRA はモデルを凍結し、各重み行列の横に2つの<b>細い行列</b>を加えて学習します。数は全体の 1% 未満、ファイルは小さく、GPU は1枚で足ります。',
    code: [
      'D, R = 4096, 16            # matrix size, rank',
      'full = D * D               # 16,777,216',
      'lora = D * R + R * D       # B and A: 131,072',
      'print(lora / full)         # 0.0078 = 0.78%',
      '',
      '# full fine-tune: ~16 bytes per parameter',
      '# (weights, grads, optimizer states)',
      'print(8e9 * 16 / 1e9)      # 128 GB',
      '',
      'trainable = lora * 64      # 64 adapted mats',
      'base_fp16 = 8e9 * 2 / 1e9  # 16 GB, frozen',
      'base_int4 = 8e9 * 0.5 / 1e9  # 4 GB (QLoRA)',
      'states = trainable * 16 / 1e9  # 0.13 GB',
      'print(base_fp16 + states)  # 16.1 GB',
      'print(base_int4 + states)  # 4.1 GB',
      'print(trainable * 2 / 1e6) # 16.8 MB file',
      '',
      '# forward: y = W @ x + B @ (A @ x)',
      '# serve: merge W + B @ A, or swap adapters'
    ].join('\n'),
    html:
      lo.I('w', 20, 24, '<div class="hd">W</div><div class="tlocalmodel-sub" id="tlocalmodel-lo-ws"></div>', { w: 210, h: 210, cls: 'card tlocalmodel-lomat gray hidden' }) +
      lo.I('plus', 240, 112, '+', { w: 24, cls: 'tlocalmodel-big hidden' }) +
      lo.I('b', 272, 24, '<div class="hd">B</div><div class="tlocalmodel-sub">4096 × 16</div>', { w: 70, h: 210, cls: 'card tlocalmodel-lomat green hidden' }) +
      lo.I('am', 352, 24, '<div class="hd">A</div><div class="tlocalmodel-sub">16 × 4096</div>', { w: 170, h: 70, cls: 'card tlocalmodel-lomat green hidden' }) +
      lo.note('n', 540, 24, 240) +
      lo.I('ad', 352, 108, '<div class="hd">多数のアダプター</div><div class="tlocalmodel-sub">legal.lora · support.lora · ja-style.lora · <b>各 約17 MB</b></div>', { w: 170, h: 126, cls: 'card purple hidden' }) +
      lo.meter('m0', 20, 258, 760, 'フルファインチューニング', { lw: 150, vw: 80, tone: 'red' }) +
      lo.meter('m1', 20, 298, 760, 'LoRA・fp16 ベース', { lw: 150, vw: 80, tone: 'blue' }) +
      lo.meter('m2', 20, 338, 760, 'QLoRA・4ビットベース', { lw: 150, vw: 80, tone: 'green' }) +
      lo.moral('moral', 392, 'モデルを凍結し、細いアダプターを学習：わずかなコストで効果の大半を得る'),
    steps: [
      { line: [0, 1], say: '1つの層の1つの重み行列：<b>4096 × 4096</b>、約 1,680万個の数です。8B モデルにはこれが数百あります。', run: function (a) {
        lo.paint(a, 'w n'); loFrozen(a, true); lo.tone(a, 'w', 'blue'); loMem(a, 0);
        lo.say(a, 'n', 'blue', '4096 × 4096 = <b>' + TLM.comma(LO_FULL) + '</b> 個の数がこの1つの行列にあります。');
      }, wait: 3400 },
      { line: [5, 6, 7], say: '<b>フルファインチューニング</b>はすべての数を更新します。勾配とオプティマイザの状態を含めると1パラメータあたり約 16 バイト。8B モデルなら <b>128 GB</b> です。', run: function (a) {
        lo.paint(a, 'w n m0 m1 m2'); loFrozen(a, false); loMem(a, 1);
        lo.say(a, 'n', 'red', '8B × 16 バイト = <b>128 GB</b> の GPU メモリ（アクティベーションは別）。大型 GPU が何枚も必要です。');
      }, wait: 3800 },
      { line: [2, 17], say: '<b>LoRA</b> は W を凍結し、2つの細い行列 B（4096 × 16）と A（16 × 4096）を加えます。層は W·x + B·(A·x) を計算するようになります。', run: function (a) {
        lo.paint(a, 'w plus b am n m0 m1 m2'); loFrozen(a, true); loMem(a, 1);
        lo.say(a, 'n', 'green', 'ランク <b>r = 16</b>：W への変更は 16 個の数を通して絞り込まれます。学習するのは B と A だけです。');
      }, wait: 3800 },
      { line: [2, 3], say: 'B と A を合わせて 2 × 4096 × 16 = <b>131,072</b> 個。適応させる行列の <b>0.78%</b> です。', run: function (a) {
        lo.paint(a, 'w plus b am n m0 m1 m2'); loFrozen(a, true); loMem(a, 1);
        lo.say(a, 'n', 'green', TLM.comma(LO_LORA) + ' ÷ ' + TLM.comma(LO_FULL) + ' = <b>' + LO_PCT + '%</b>。64 個の行列に適用すると、学習する数は ' + TLM.comma(LO_TRAIN) + ' 個です。');
      }, wait: 3600 },
      { line: [9, 10, 12, 13], say: '勾配とオプティマイザの状態が必要なのはこの 840万個だけ（0.13 GB）。凍結した fp16 ベースは 16 GB なので、合計約 <b>16.1 GB</b> です。', run: function (a) {
        lo.paint(a, 'w plus b am n m0 m1 m2'); loFrozen(a, true); loMem(a, 2);
        lo.say(a, 'n', 'blue', 'ベース 16 GB + 状態 0.13 GB = <b>' + LO_MLORA.toFixed(1) + ' GB</b>、これにアクティベーションが加わります。大型 GPU 数枚ではなく1枚で済みます。');
      }, wait: 3800 },
      { line: [11, 14], say: '<b>QLoRA</b> はさらに進み、凍結したベースを <b>4ビット</b>で保持し、その上でアダプターを学習します。約 <b>4.1 GB</b> で、デスクトップ GPU でも届きます。', run: function (a) {
        lo.paint(a, 'w plus b am n m0 m1 m2'); loFrozen(a, true); loMem(a, 3);
        lo.say(a, 'n', 'green', 'ベース 4 GB + 0.13 GB = <b>' + LO_MQ.toFixed(1) + ' GB</b>（+ アクティベーション）。品質は通常、16ビットベースの LoRA に近くなります。');
      }, wait: 3800 },
      { line: [15], say: '成果物は約 17 MB の<b>アダプターファイル</b>で、16 GB の新しいモデルではありません。1つのベースに、顧客・タスク・文体ごとのアダプターをいくつも載せられます。', run: function (a) {
        lo.paint(a, 'w plus b am ad n m0 m1 m2'); loFrozen(a, true); loMem(a, 3);
        lo.say(a, 'n', 'purple', '8,388,608 × 2 バイト = <b>' + LO_FILE.toFixed(1) + ' MB</b>。ベースは一度だけ配布し、後から小さなアダプターを送ります。');
      }, wait: 3800 },
      { line: [18], say: '提供時は、B·A を W に<b>マージ</b>する（トークンあたりの追加コストなし）か、アダプターを分けたままリクエストごとに<b>切り替え</b>ます。学習には数百〜数千件のきれいな例を使います。', run: function (a) {
        lo.paint(a, 'w plus b am ad n m0 m1 m2'); loFrozen(a, true); loMem(a, 3);
        lo.say(a, 'n', 'amber', '量より質。実ケースからテストセットを作り、まずは良いプロンプトのベースモデルと比べましょう。');
      }, wait: 4000 },
      { line: [2, 18], say: 'LoRA は、小さなチームが普通のハードウェアでローカルモデルをファインチューニングする方法です。', run: function (a) {
        lo.paint(a, 'w plus b am ad m0 m1 m2 moral'); loFrozen(a, true); loMem(a, 3);
      }, wait: 3400 }
    ]
  });

  /* ======================= 3. KV cache and serving many users ======================= */
  var KV = { layers: 32, heads: 8, dim: 128, bytes: 2, ctx: 8192, gpu: 24, weights: 8, runtime: 2, single: 40, batch: 16, each: 32 };
  var GIB = Math.pow(2, 30);
  var KV_TOK = 2 * KV.layers * KV.heads * KV.dim * KV.bytes;
  var kvUser = function (ctx, bytes) { return 2 * KV.layers * KV.heads * KV.dim * bytes * ctx / GIB; };
  var KV_FREE = KV.gpu - KV.weights - KV.runtime;
  var KV_U8K = Math.floor(KV_FREE / kvUser(8192, 2)), KV_U2K = Math.floor(KV_FREE / kvUser(2048, 2)), KV_UQ = Math.floor(KV_FREE / kvUser(8192, 1));
  if (KV_TOK !== 131072 || kvUser(8192, 2) !== 1 || KV_FREE !== 14 || KV_U8K !== 14 || KV_U2K !== 56 || KV_UQ !== 28 ||
    KV.batch * KV.each !== 512) throw new Error('kv-cache: data drifted');
  var KV_F = ['2・K と V', '× 32 層', '× 8 KV ヘッド', '× 128 次元', '× 2 バイト'];
  var kv = TLM.kit('tlocalmodel-kv-', 'f0 f1 f2 f3 f4 fr gh gpu lg n cnt b0 b1 moral');
  var KVP = 'tlocalmodel-kv-', KV_W = 760;
  var kvGpu = function (a, kvGb, label) {
    TLM.stackSet(a, KVP, 'gpu', KV_W, KV.gpu, [[KV.weights, 'blue'], [KV.runtime, 'gray'], [kvGb, 'purple']]);
    kv.text(a, 'lgt', '<b class="tlocalmodel-kvb">■</b> 重み ' + KV.weights + ' GiB・<b class="tlocalmodel-kvg">■</b> ランタイム ' + KV.runtime + ' GiB・<b class="tlocalmodel-kvp">■</b> KV キャッシュ ' + label);
  };
  var kvCount = function (a, n, sub) { kv.text(a, 'cntv', String(n)); kv.text(a, 'cnts', sub); };
  var KV_FORM = 'f0 f1 f2 f3 f4 fr';

  S.push({
    level: 'adv', id: 'kv-cache', title: 'KV キャッシュ：多くのユーザーに提供する', pillar: 'サービング', file: 'kv_budget.py',
    tag: '会話ごとに、長さに応じて大きくなる <b>KV キャッシュ</b>があります。共有サーバーで何人収まるかを決めるのは、重みではなくこのキャッシュです。',
    code: [
      'LAYERS, KV_HEADS, HEAD_DIM = 32, 8, 128',
      'BYTES = 2                    # fp16 cache',
      'per_tok = 2 * LAYERS * KV_HEADS * HEAD_DIM * BYTES',
      'print(per_tok)               # 131072 = 128 KiB',
      'GiB = 2 ** 30',
      'user = per_tok * 8192 / GiB  # 1.0 GiB at 8k',
      'free = 24 - 8 - 2            # GPU-weights-runtime',
      'print(free // user)          # 14 users',
      'print(free // (per_tok * 2048 / GiB))   # 56',
      'print(free // (per_tok / 2 * 8192 / GiB))  # 28',
      '',
      '# batching: one weight read serves the batch',
      'single = 40                  # tok/s, one user',
      'batch, each = 16, 32         # tok/s per user',
      'print(batch * each)          # 512 tok/s total'
    ].join('\n'),
    html:
      KV_F.map(function (t, i) {
        return kv.I('f' + i, 20 + i * 120, 20, t, { w: 112, h: 40, cls: 'tlocalmodel-kvf hidden' });
      }).join('') +
      kv.I('fr', 624, 20, '<span>= <b>128 KiB</b> / トークン</span>', { w: 156, h: 40, cls: 'tlocalmodel-kvf tlocalmodel-kvr hidden' }) +
      kv.I('gh', 20, 84, 'GPU・24 GiB', { cls: 'tlocalmodel-hdr hidden' }) +
      TLM.stackHtml(KVP, 'gpu', 20, 108, KV_W, 40, 3) +
      kv.I('lg', 20, 156, '<span id="tlocalmodel-kv-lgt"></span>', { w: KV_W, cls: 'tlocalmodel-sub hidden' }) +
      kv.note('n', 20, 190, 480) +
      kv.I('cnt', 520, 186, '<div class="hd">収まるユーザー数</div><div class="tlocalmodel-big" id="tlocalmodel-kv-cntv">0</div><div class="tlocalmodel-sub" id="tlocalmodel-kv-cnts"></div>', { w: 260, h: 96, cls: 'card purple hidden' }) +
      kv.meter('b0', 20, 300, 760, 'ユーザー1人', { lw: 150, vw: 130, tone: 'amber' }) +
      kv.meter('b1', 20, 340, 760, '16人のバッチ', { lw: 150, vw: 130, tone: 'green' }) +
      kv.moral('moral', 392, 'KV キャッシュを予算化：コンテキスト長 × ユーザー数でサーバーの容量が決まる'),
    steps: [
      { line: [0], say: '各トークンを書くとき、アテンションはそれまでの全トークンを振り返ります。そのためモデルは各層で、それらの<b>キーとバリュー</b>をメモリに保持します。これが <b>KV キャッシュ</b>です。', run: function (a) {
        kv.paint(a, KV_FORM.replace(' fr', '') + ' n');
        kv.say(a, 'n', 'purple', 'キャッシュがなければ、新しいトークンのたびに会話全体を読み直すことになります。キャッシュがあれば、1トークンごとに1エントリ増えるだけです。');
      }, wait: 3800 },
      { line: [0, 1, 2, 3], say: '1トークンあたりのサイズ：2（K と V）× 32 層 × 8 KV ヘッド × 128 次元 × 2 バイト = <b>131,072 バイト</b>、つまり 128 KiB です。', run: function (a) {
        kv.paint(a, KV_FORM + ' n');
        kv.say(a, 'n', 'purple', '2 × 32 × 8 × 128 × 2 = <b>' + TLM.comma(KV_TOK) + ' B</b> = すべての会話の、すべてのトークンごとに 128 KiB。');
      }, wait: 3800 },
      { line: [4, 5], say: '<b>8,192 トークン</b>の会話をするユーザー1人：128 KiB × 8,192 = ちょうど <b>1 GiB</b> のキャッシュです。', run: function (a) {
        kv.paint(a, KV_FORM + ' n');
        kv.say(a, 'n', 'blue', '131,072 × 8,192 = 2³⁰ バイト = 最大長の会話1つあたり <b>1 GiB</b>。');
      }, wait: 3400 },
      { line: [6], say: '24 GiB の GPU には 8 GiB の重みと 2 GiB のランタイムが入ります。残る <b>14 GiB</b> が全員分の KV キャッシュです。', run: function (a) {
        kv.paint(a, KV_FORM + ' gh gpu lg n'); kvGpu(a, 0, '0 GiB');
        kv.say(a, 'n', 'blue', '24 − 8 − 2 = <b>' + KV_FREE + ' GiB</b> がキャッシュ用に空いています。');
      }, wait: 3400 },
      { line: [7], say: '1人 1 GiB なら、8k のフルコンテキストで <b>14人</b>でいっぱいです。15人目は待つか、サーバーのメモリが足りなくなります。', run: function (a) {
        kv.paint(a, KV_FORM + ' gh gpu lg n cnt'); kvGpu(a, 14, '14 × 1 GiB'); kvCount(a, KV_U8K, '8k コンテキスト・fp16 キャッシュ');
        kv.say(a, 'n', 'red', '重みは全員で共有しますが、キャッシュは<b>ユーザーごと</b>です。足りなくなるのはキャッシュです。');
      }, wait: 3600 },
      { line: [8], say: 'コンテキストの上限を <b>2,048 トークン</b>にすると1人あたり4分の1で済み、<b>56人</b>入ります。ほとんどのチャットは短いので、上限は実際の使われ方から決めましょう。', run: function (a) {
        kv.paint(a, KV_FORM + ' gh gpu lg n cnt'); kvGpu(a, 14, '56 × 0.25 GiB'); kvCount(a, KV_U2K, '2k コンテキスト・fp16 キャッシュ');
        kv.say(a, 'n', 'amber', '14 ÷ 0.25 = <b>' + KV_U2K + '</b>。良いサーバーは、最大量を最初に確保せず、チャットの伸びに合わせて小さなページ単位でキャッシュを割り当てます。');
      }, wait: 3800 },
      { line: [9], say: 'あるいはキャッシュを <b>8ビット</b>で保存します。バイト数が半分になり、8k のフルコンテキストで <b>28人</b>。品質の低下はたいてい小さいですが、自社のケースで確かめましょう。', run: function (a) {
        kv.paint(a, KV_FORM + ' gh gpu lg n cnt'); kvGpu(a, 14, '28 × 0.5 GiB'); kvCount(a, KV_UQ, '8k コンテキスト・8ビットキャッシュ');
        kv.say(a, 'n', 'green', 'BYTES = 1 → 1人 0.5 GiB → <b>' + KV_UQ + '</b> 人。');
      }, wait: 3800 },
      { line: [11, 12, 13, 14], say: '<b>バッチ処理：</b>デコードは重みの読み込みで頭打ちになり、1回の読み込みで多くのユーザーを同時に処理できます。16人がそれぞれ毎秒 32 トークン、<b>合計</b>で 512 です。', run: function (a) {
        kv.paint(a, KV_FORM + ' gh gpu lg cnt b0 b1'); kvGpu(a, 14, '28 × 0.5 GiB'); kvCount(a, KV_UQ, '8k コンテキスト・8ビットキャッシュ');
        kv.mset(a, 'b0', KV.single / 512, KV.single + ' tok/s（合計）');
        kv.mset(a, 'b1', 1, KV.batch * KV.each + ' tok/s（合計）');
      }, wait: 4000 },
      { line: [7, 14], say: 'サーバーは重みだけでなく、キャッシュ予算とバッチで見積もりましょう。', run: function (a) {
        kv.paint(a, KV_FORM + ' gh gpu lg cnt b0 b1 moral'); kvGpu(a, 14, '28 × 0.5 GiB'); kvCount(a, KV_UQ, '8k コンテキスト・8ビットキャッシュ');
        kv.mset(a, 'b0', KV.single / 512, KV.single + ' tok/s（合計）');
        kv.mset(a, 'b1', 1, KV.batch * KV.each + ' tok/s（合計）');
      }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'distillation': {
      facts: [
        ['教師 / 生徒', '大きく正確なモデルが、小さなモデルの学習目標を作ります。'],
        ['ソフトラベル', 'クラスごとの教師の確率すべて。上位の答えだけより多くの情報を持ちます。'],
        ['合成データ', 'モデルが生成した例や答え。役に立ちますが、生成したモデルの誤りや癖も引き継ぎます。'],
        ['ホールドアウトのテストセット', '教師のプロンプトにも生徒の学習にも使っていない、人がラベルを付けたケース。']
      ],
      pitfalls: [
        '教師がラベルを付けたデータで生徒をテストする：測れるのは正しさではなく、まねの上手さです。',
        'モデル出力での学習を制限するライセンス条件を無視する。',
        '幅広い能力を小さすぎるモデルに蒸留する：生徒が得意なのは範囲の狭い1つのタスクです。'
      ],
      uses: [
        '大量のチケット振り分け、意図の判定、項目の抽出。',
        'クラウドモデルの答えから学習した、スマートフォンやキオスク向けのオンデバイスモデル。',
        '大型モデルの試作でタスクの有効性が確かめられた後の、コストとレイテンシの削減。'
      ],
      interview: [
        { q: '教師の上位の答えではなく、ソフトラベルを使うのはなぜですか？', a: '確率は、教師がどれだけ自信があったか、どのクラスが似ているかを示します。そのため生徒は1例あたりより多くを学び、汎化しやすくなります。' },
        { q: '生徒が十分に良いとどうやって判断しますか？', a: 'どちらのモデルも見ていない人手ラベルのテストセットで、カテゴリ別・言語別に、ビジネスが決めた基準と比べて測ります。同じセットで教師とも比べます。' }
      ]
    },
    'lora': {
      facts: [
        ['LoRA', '低ランク適応：小さな行列 B と A を学習し、その積を凍結した重み行列に足します。'],
        ['ランク r', 'B·A の内側のサイズ。よく使う値は 8〜64。ランクが高いほど表現力もパラメータも増えます。'],
        ['QLoRA', '4ビットで保存したベースモデルの上で学習する LoRA。メモリをさらに減らします。'],
        ['マージ', '学習後に B·A を W に足し込むこと。提供時のコストはベースモデルと同じになります。']
      ],
      pitfalls: [
        'より良いプロンプト、例示、検索を試す前にファインチューニングする。',
        '雑な例を数百件で学習し、モデルにその雑さを教えてしまう。',
        '同じテストセットでベースモデルを評価し忘れ、どれだけ良くなったか誰も分からない。'
      ],
      uses: [
        '小さなモデルに、会社の出力形式・口調・用語を教える。',
        '共有のベースモデル1つに、顧客ごと・タスクごとのアダプター。',
        'あと少しで届かないタスク（例：基準 95% に対して 91%）を、手頃なハードウェアで改善する。'
      ],
      interview: [
        { q: 'LoRA がフルファインチューニングよりはるかに少ないメモリで済むのはなぜですか？', a: '勾配とオプティマイザの状態を持つのは、パラメータの 1% 未満の小さなアダプター行列だけだからです。ベースの重みは凍結され、4ビットで保存することもできます。' },
        { q: 'アダプターをマージするのはいつで、分けておくのはいつですか？', a: '1つのアダプターを全トラフィックに使うならマージします。トークンあたりの追加コストがなくなります。多数のアダプターが1つのベースを共有し、リクエストごとに選ぶなら分けておきます。' }
      ]
    },
    'kv-cache': {
      facts: [
        ['KV キャッシュ', '過去のトークンのキーとバリューを層ごとに保存したもの。新しいトークンのたびにコンテキスト全体を計算し直さずに済みます。'],
        ['トークンあたりのバイト数', '2 × 層数 × KV ヘッド数 × ヘッド次元 × 値あたりのバイト数。'],
        ['グループ化クエリアテンション（GQA）', '複数のクエリヘッドが1つの KV ヘッドを共有します。KV ヘッドが少ないほどキャッシュは小さくなります。'],
        ['連続バッチ処理', 'サーバーが各ステップで実行中のバッチにリクエストを出し入れし、GPU を休ませません。']
      ],
      pitfalls: [
        '重みだけでサーバーを見積もり、負荷がかかるとメモリ不足になる。',
        'ほとんどが短いのに、すべてのリクエストに最大のコンテキストを許す。',
        'ユーザー1人で速度を測り、50人でも同じ速さだと約束する。'
      ],
      uses: [
        '社内チャットサーバーのコンテキスト上限と同時実行数を決める。',
        'GPU メモリを増やすか、コンテキストを短くするか、8ビットキャッシュにするかを決める。',
        '長いチャットが同時に多く走るとサーバーが遅くなる理由を説明する。'
      ],
      interview: [
        { q: '32 層、サイズ 128 の KV ヘッドが 8 個のモデルは、fp16 で1トークンあたりどれだけの KV キャッシュが必要ですか？', a: '2 × 32 × 8 × 128 × 2 バイト = 131,072 バイト、128 KiB。8k トークンの会話には 1 GiB 必要です。' },
        { q: 'バッチ処理で全体のスループットが上がるのはなぜですか？', a: 'デコードは重みの読み込みで頭打ちになります。1回の読み込みをバッチ内のすべてのリクエストに使えるので、全体の毎秒トークン数は大きく増え、各ユーザーの速度は少し下がるだけです。' }
      ]
    }
  });
})();
