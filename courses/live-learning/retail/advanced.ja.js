/* Retail track: Advanced lessons (level 'adv'): demand forecasting, omnichannel and one inventory,
 * rules, risks and AI. Uses the kit window.TRETAIL from core.js.
 * Notes lines are found by fixed keys (at('key')), so translations never break the lookup.
 * Every step paints its full end state; every number on stage comes from the fixed data below, with
 * checks that throw if it drifts. Every class and id starts with tretail- (CSS: advanced.css).
 * People, companies and figures are fictional examples. General education, not legal advice. */
(function () {
  'use strict';
  var K = window.TRETAIL;
  var yen = K.yen, pct = K.pct, sum = K.sum, range = K.range, hd = K.hd, li = K.li, jp = K.jp;
  var S = [];

  /* ======================= 1. Demand forecasting ======================= */
  (function () {
    var st = K.stage('tretail-a1-');
    var I = st.I;
    var nt = K.notes('demand-forecast', [
      ['h1', '# 需要予測 · 1店舗・1種類の弁当'],
      ['data', '1週目は既知 · 2週目を予測 · 実績と比較'],
      ['', ''],
      ['h2', '# 2つのシンプルな方法'],
      ['avg', 'A. 直近7日の平均（横ばい）'],
      ['naive', 'B. 先週の同じ曜日（週の形を保つ）'],
      ['err', 'MAPE = |実績 − 予測| ÷ 実績 の平均'],
      ['bias', 'バイアス = 予測合計 − 実績合計'],
      ['', ''],
      ['h3', '# 履歴以外の要因'],
      ['drv', '天気 · 地域イベント · 販促 · 祝日 · 給料日'],
      ['', ''],
      ['h4', '# 外れたときのコスト'],
      ['over', '多すぎ: 売れ残りは廃棄（原価 ¥300）'],
      ['under', '少なすぎ: 粗利 ¥200 の損失と不満な客'],
      ['ratio', 'クリティカル比率 = 200 ÷ (200 + 300) = 40%'],
      ['', ''],
      ['h5', '# 日本のコンビニでは'],
      ['hyp', '仮説発注 kasetsu hacchū · 店員による仮説に基づく発注'],
      ['ml', 'ML が提案、人が調整、結果を次に反映'],
      ['', ''],
      ['take', '→ 形を予測し、誤差を測り、ミスのコストを見積もる']
    ]);
    var at = nt.at;
    var DAYS = ['月', '火', '水', '木', '金', '土', '日'];
    var W1 = [30, 28, 31, 29, 34, 46, 40], W2 = [31, 27, 33, 30, 36, 48, 42];
    var AVG = sum(W1) / 7;
    var FA = W2.map(function () { return AVG; }), FB = W1.slice();
    var mae = function (f) { return sum(W2.map(function (v, i) { return Math.abs(v - f[i]); })) / 7; };
    var mape = function (f) { return sum(W2.map(function (v, i) { return Math.abs(v - f[i]) / v; })) / 7; };
    var BIAS_A = sum(FA) - sum(W2), BIAS_B = sum(FB) - sum(W2);
    var COST = 300, PRICE = 500, OVER = COST, UNDER = PRICE - COST, RATIO = UNDER / (UNDER + OVER);
    if (AVG !== 34 || sum(W2) !== 247 || pct(mape(FA), 1) !== '15.1%' || pct(mape(FB), 1) !== '4.4%' || mae(FA).toFixed(1) !== '5.6' ||
      mae(FB).toFixed(1) !== '1.6' || BIAS_A !== -9 || BIAS_B !== -9 || RATIO !== 0.4) throw new Error('demand-forecast: data');
    var BASE = 290, PX = 4, X0 = 40, DX = 38, BW = 26;
    var yAt = function (v) { return Math.round(BASE - v * PX); };
    var bx = function (d) { return X0 + d * DX; };
    var wk1 = range(7).map(function (d) { return 'b' + d; }).join(' ');
    var wk2 = range(7).map(function (d) { return 'b' + (d + 7); }).join(' ');
    var fa = range(7).map(function (d) { return 'fa' + d; }).join(' ');
    var fb = range(7).map(function (d) { return 'fb' + d; }).join(' ');
    var axis = 'axis wl0 wl1 ' + range(14).map(function (d) { return 'x' + d; }).join(' ');
    var side = function (a, title, lines) { st.text(a, 'side', hd(title) + lines.map(function (l) { return li(l); }).join('')); };
    S.push({
      level: 'adv', id: 'demand-forecast', title: '需要予測', pillar: '予測', file: 'forecast.md',
      tag: '良い予測は需要の<b>形</b>を捉え、正直に測定され、どちらの<b>ミス</b>が高くつくかを知っています。',
      code: nt.code,
      html:
        I('axis', X0 - 8, BASE, '', { w: 14 * DX + 2, h: 2, cls: 'tretail-axis' }) +
        range(14).map(function (d) {
          var v = d < 7 ? W1[d] : W2[d - 7];
          return I('b' + d, bx(d), yAt(v), '<span>' + v + '</span>', { w: BW, h: BASE - yAt(v), cls: 'tretail-col tretail-abar ' + (d < 7 ? 'gray' : 'blue') }) +
            I('x' + d, bx(d) - 6, BASE + 5, DAYS[d % 7], { w: BW + 12, cls: 'tretail-xl' });
        }).join('') +
        I('wl0', bx(0), BASE + 24, '1週目 · 既知', { w: 7 * DX - 12, cls: 'tretail-cap' }) +
        I('wl1', bx(7), BASE + 24, '2週目 · 実績', { w: 7 * DX - 12, cls: 'tretail-cap' }) +
        range(7).map(function (d) {
          return I('fa' + d, bx(d + 7) - 4, yAt(FA[d]) - 2, '', { w: BW + 8, h: 4, cls: 'tretail-afc amber' }) +
            I('fb' + d, bx(d + 7) - 4, yAt(FB[d]) - 2, '', { w: BW + 8, h: 4, cls: 'tretail-afc green' });
        }).join('') +
        I('side', 590, 56, '', { w: 194, cls: 'card gray tretail-side' }) +
        I('ea', 590, 250, K.tile('A · 7日平均', 'MAPE ' + pct(mape(FA), 1), 'バイアス ' + BIAS_A), { w: 194, cls: 'tretail-tile amber' }) +
        I('eb', 590, 250, K.tile('B · 同じ曜日', 'MAPE ' + pct(mape(FB), 1), 'バイアス ' + BIAS_B), { w: 194, cls: 'tretail-tile green' }) +
        /* drivers */
        I('dr', 40, 60, hd('履歴だけでは見えないもの') +
          li('<b>天気</b>: 雨だと来店客が減り、暑い日は冷たい飲み物や麺が売れます。') +
          li('<b>地域イベント</b>: 店の近くでの祭りや試合。') +
          li('<b>販促</b>: 自店と競合店のもの。') +
          li('<b>カレンダー</b>: 祝日、ゴールデンウィーク、給料日、学期。'), { w: 520, cls: 'card blue tretail-card' }) +
        /* cost of error */
        I('c0', 40, 70, K.tile('弁当が1個多い', '−' + yen(OVER), '原価で廃棄'), { w: 250, cls: 'tretail-tile red' }) +
        I('c1', 310, 70, K.tile('弁当が1個足りない', '−' + yen(UNDER), '失う粗利'), { w: 250, cls: 'tretail-tile amber' }) +
        I('c2', 40, 180, K.tile('クリティカル比率', pct(RATIO), yen(UNDER) + ' ÷ (' + yen(UNDER) + ' + ' + yen(OVER) + ') → 平均予測より少し少なめに発注'), { w: 520, cls: 'tretail-tile purple' }) +
        /* hypothesis ordering loop */
        I('h0', 40, 80, K.node('ML 予測', '履歴 + 天気 + イベント'), { w: 160, h: 70, cls: 'tretail-node blue' }) +
        I('h1', 220, 80, K.node('店員の仮説', '仮説 · 「金曜は遠足」'), { w: 160, h: 70, cls: 'tretail-node purple' }) +
        I('h2', 400, 80, K.node('発注', '発注'), { w: 160, h: 70, cls: 'tretail-node green' }) +
        I('h3', 220, 200, K.node('結果を確認', '19:00に完売？廃棄は？'), { w: 160, h: 70, cls: 'tretail-node amber' }) +
        LL.svg(st.W('hw0', 'M 202 115 L 216 115', {}) + st.W('hw1', 'M 382 115 L 396 115', {}) +
          st.W('hw2', 'M 480 152 L 384 222', {}) + st.W('hw3', 'M 218 235 L 120 152', {})) +
        I('moral', 0, 392, '<span>形を予測し、誤差を測り、ミスのコストを見積もる</span>', { w: 800, cls: 'moral tretail-moral' }),
      steps: [
        { line: at('h1', 'data'), say: '1店舗・1種類の弁当。先週の販売数はわかっています。週末は平日よりずっと売れます。<b>需要には形があります</b>。', run: function (a) {
          side(a, '1週目', ['合計 ' + sum(W1) + ' 個。', '土曜 ' + W1[5] + '、火曜 ' + W1[1] + '。']);
          st.paint(a, axis + ' ' + wk1 + ' side');
        }, wait: 3600 },
        { line: at('data'), say: '2週目の発注は事前に行う必要があります。2つの予測を評価するため、<b>実際に</b>売れた数を示します。', run: function (a) {
          side(a, '2週目', ['合計 ' + sum(W2) + ' 個。', '同じ形で、少し多め。']);
          st.paint(a, axis + ' ' + wk1 + ' ' + wk2 + ' side');
        }, wait: 3600 },
        { line: at('h2', 'avg', 'err'), say: '方法 A は<b>7日平均</b>の ' + AVG + ' 個を毎日予測します。週末を大きく外し、MAPE は ' + pct(mape(FA), 1) + '。', run: function (a) {
          side(a, 'A · 横ばい平均', ['火曜は多すぎ、土曜は大幅に不足。', 'MAPE: 実績に対する平均誤差の %。']);
          st.paint(a, axis + ' ' + wk1 + ' ' + wk2 + ' ' + fa + ' side ea');
        }, wait: 4000 },
        { line: at('naive'), say: '方法 B は<b>先週の同じ曜日</b>を使います。形を保ち、誤差は ' + pct(mape(FB), 1) + '。', run: function (a) {
          side(a, 'B · 同じ曜日', ['シンプルですが、超えるのが難しい基準です。', '高度なモデルは必ずこれと比較を。']);
          st.paint(a, axis + ' ' + wk1 + ' ' + wk2 + ' ' + fb + ' side eb');
        }, wait: 4000 },
        { line: at('bias'), say: 'どちらも低めに<b>偏って</b>います。需要が伸びたため、予測は販売より ' + (-BIAS_A) + ' 個少なくなりました。バイアスは別途チェックが必要です。', run: function (a) {
          side(a, 'バイアスと誤差', ['誤差: 上下どちらでも、どれだけ外れたか。', 'バイアス: いつも高すぎ・低すぎ？トレンドを加える。']);
          st.paint(a, axis + ' ' + wk1 + ' ' + wk2 + ' ' + fb + ' side eb');
        }, wait: 3800 },
        { line: at('h3', 'drv'), say: '履歴だけでは不十分です。天気、イベント、販促などの<b>要因</b>が需要を動かすので、良い予測はそれらを取り込みます。', run: function (a) {
          side(a, '要因', ['わかっている今後のイベントをモデルに入れる。', '一時的な急増は履歴から除く。']);
          st.paint(a, 'dr side');
        }, wait: 3800 },
        { line: at('h4', 'over', 'under', 'ratio'), say: 'ミスのコストは同じではありません。弁当が1個余ると ' + yen(OVER) + 'の損、1個足りないと ' + yen(UNDER) + 'の損。だから <b>' + pct(RATIO) + '</b> の水準、つまり平均より少し下で発注します。', run: function (a) {
          side(a, 'ミスのコストを見積もる', ['日持ちする商品では逆転し、欠品のほうが1個多く持つより高くつきます。', 'これが「新聞売り子問題」の考え方です。']);
          st.paint(a, 'c0 c1 c2 side');
        }, wait: 4400 },
        { line: at('h5', 'hyp', 'ml'), say: '日本のコンビニは<b>仮説発注</b>（仮説発注）で知られています。店員が地域の知識を予測に加え、結果を検証します。', run: function (a) {
          side(a, '人 + モデル', ['モデルはパターンを、店員は金曜の遠足を見ます。', '毎日の結果確認でループが回ります。']);
          st.paint(a, 'h0 h1 h2 h3 hw0 hw1 hw2 hw3 side');
          a.later(0, function () { a.send(st.id('h0'), st.id('h1'), '予測'); });
          a.later(500, function () { a.send(st.id('h2'), st.id('h3'), '売上'); });
        }, wait: 4200 },
        { line: at('take'), say: '<b>形</b>を予測し、誤差とバイアスを測り、ミスのコストを見積もる。それが店で使える予測です。', run: function (a) {
          side(a, 'チェックリスト', ['基準: 先週の同じ曜日。', '商品ごとに MAPE とバイアスを追跡。', '発注量はミスのコストから決める。']);
          st.paint(a, axis + ' ' + wk1 + ' ' + wk2 + ' ' + fb + ' side moral');
        }, wait: 3800 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'demand-forecast': {
        facts: [['MAPE', '平均絶対パーセント誤差: |実績 − 予測| ÷ 実績 の平均。'],
          ['バイアス', '予測合計 − 実績合計。予測が常に高い・低い傾向を示します。'],
          ['季節ナイーブ法', '予測 = 前周期の同じ時点（先週の同じ曜日）。強力なベースライン。'],
          ['クリティカル比率', '不足コスト ÷ (不足コスト + 過剰コスト)。2つのミスを釣り合わせるサービス水準。'],
          ['仮説発注', '仮説発注: 店員が明確な理由（天気、イベント）から発注し、後で検証すること。']],
        pitfalls: ['精度だけでモデルを評価し、バイアスを無視する。', '需要ではなく販売数で学習する。完売日は本当の需要を隠します。',
          '販促日や祝日を通常日として履歴に残す。'],
        uses: ['生鮮・日配食品の毎日の発注。', '予測客数に基づく勤務シフト作成。', '季節商品の数か月前の仕入れ。'],
        interview: [{ q: 'モデルの MAPE は良好なのに、店では土曜に欠品が続きます。何を確認しますか？',
          a: '曜日別の誤差とバイアスです。平均誤差が低くても、ピーク日の恒常的な過少予測が隠れていることがあります。また、完売日を真の需要ではなく打ち切られた需要として扱ったかも確認します。' }]
      }
    });
  })();

  /* ======================= 2. Omnichannel and one inventory ======================= */
  (function () {
    var st = K.stage('tretail-a2-');
    var I = st.I;
    var nt = K.notes('omnichannel', [
      ['h1', '# オムニチャネル'],
      ['ch', '1人の客、多数のチャネル: 店舗・Web・アプリ'],
      ['silo', 'チャネル別在庫 → Web は「売り切れ」、棚には8個'],
      ['', ''],
      ['h2', '# 一元化した在庫ビュー'],
      ['atp', '販売可能数 = 手持ち − 引当 − バッファ'],
      ['', ''],
      ['h3', '# 受け渡し方法'],
      ['bopis', 'Click & collect (BOPIS): ネットで注文、店で受け取り'],
      ['sfs', '店舗から出荷 · どこでも返品'],
      ['oms', 'OMS（受注管理システム）が各注文を振り分け'],
      ['', ''],
      ['h4', '# 精度がすべて'],
      ['acc', '100件 × 記録誤り5% = 受取失敗5件'],
      ['buf', 'バッファ大: 失敗は減るが、Web の在庫も減る'],
      ['', ''],
      ['take', '→ オムニチャネルは在庫精度の問題']
    ]);
    var at = nt.at;
    var ON_HAND = 8, RESERVED = 2, BUFFER = 2, ATP = ON_HAND - RESERVED - BUFFER;
    var ORDERS = 100, ACC = [0.95, 0.98], FAILS = ACC.map(function (x) { return Math.round(ORDERS * (1 - x)); });
    var SKUS = 400, HIDDEN = SKUS * BUFFER;
    if (ATP !== 4 || FAILS.join() !== '5,2' || HIDDEN !== 800) throw new Error('omnichannel: data');
    /* channel nodes around the customer */
    var CH = [['店舗', '店頭在庫', 'green', 40, 70], ['Web ショップ', 'DC 在庫', 'blue', 300, 40], ['アプリ', 'members', 'purple', 560, 70]];
    var chs = 'c0 c1 c2 cust cw0 cw1 cw2';
    var side = function (a, html) { st.text(a, 'note', html); };
    var row = function (k, lab, v, tone, x) { return I(k, x, 210, K.tile(lab, String(v)), { w: 120, cls: 'tretail-tile ' + tone }); };
    S.push({
      level: 'adv', id: 'omnichannel', title: 'オムニチャネルと在庫の一元化', pillar: 'オムニチャネル', file: 'omnichannel.md',
      tag: '客には<b>一つの店</b>に見えます。その裏で、全チャネルが<b>一つの正確な</b>在庫情報を共有する必要があります。',
      code: nt.code,
      html:
        LL.svg(st.W('cw0', 'M 202 110 L 318 176', { marker: 'none' }) + st.W('cw1', 'M 400 102 L 400 158', { marker: 'none' }) +
          st.W('cw2', 'M 598 110 L 482 176', { marker: 'none' })) +
        CH.map(function (c, k) { return I('c' + k, c[3], c[4], K.node(c[0], c[1]), { w: 200, h: 60, cls: 'tretail-node ' + c[2] }); }).join('') +
        I('cust', 320, 160, K.node('客', '頭の中ではひとつの店'), { w: 160, h: 56, cls: 'tretail-node amber' }) +
        I('s0', 40, 150, K.tile('店舗在庫', String(ON_HAND)), { w: 200, cls: 'tretail-tile green' }) +
        I('s1', 560, 150, K.tile('Web 表示', '売り切れ', 'DC 在庫 0'), { w: 200, cls: 'tretail-tile red' }) +
        row('t0', '手持ち', ON_HAND, 'gray', 40) + I('op0', 164, 228, '−', { w: 24, cls: 'tretail-val' }) +
        row('t1', '引当', RESERVED, 'amber', 190) + I('op1', 314, 228, '−', { w: 24, cls: 'tretail-val' }) +
        row('t2', 'バッファ', BUFFER, 'purple', 340) + I('op2', 464, 228, '=', { w: 24, cls: 'tretail-val' }) +
        row('t3', '販売可能', ATP, 'green', 490) +
        /* click & collect flow */
        I('f0', 30, 70, K.node('1 · ネットで注文', '1個を引当'), { w: 170, h: 60, cls: 'tretail-node blue' }) +
        I('f1', 220, 70, K.node('2 · 店舗でピッキング', '2時間以内'), { w: 170, h: 60, cls: 'tretail-node green' }) +
        I('f2', 410, 70, K.node('3 · 準備完了通知', 'アプリ / メール'), { w: 170, h: 60, cls: 'tretail-node purple' }) +
        I('f3', 600, 70, K.node('4 · 受け取り', 'カウンターかロッカー'), { w: 170, h: 60, cls: 'tretail-node amber' }) +
        LL.svg(range(3).map(function (k) { return st.W('fw' + k, 'M ' + (202 + k * 190) + ' 100 L ' + (216 + k * 190) + ' 100', {}); }).join('')) +
        I('oms', 220, 170, K.node('OMS', '振り分け: DC、店舗、店舗出荷'), { w: 360, h: 60, cls: 'tretail-node gray' }) +
        /* accuracy */
        I('a0', 40, 70, K.tile('記録精度 ' + pct(ACC[0]), FAILS[0] + ' 件失敗', '受け取り ' + ORDERS + ' 件中'), { w: 250, cls: 'tretail-tile red' }) +
        I('a1', 310, 70, K.tile('記録精度 ' + pct(ACC[1]), FAILS[1] + ' 件失敗', '受け取り ' + ORDERS + ' 件中'), { w: 250, cls: 'tretail-tile green' }) +
        I('a2', 40, 180, K.tile('バッファ ' + BUFFER + ' × ' + SKUS + ' SKU', HIDDEN + ' 個', 'ネット販売から除外'), { w: 520, cls: 'tretail-tile purple' }) +
        I('note', 16, 300, '', { w: 768, cls: 'card gray tretail-card' }) +
        I('moral', 0, 392, '<span>オムニチャネルは在庫精度の問題</span>', { w: 800, cls: 'moral tretail-moral' }),
      steps: [
        { line: at('h1', 'ch'), say: '客はアプリで見て、Web で買い、店で返品するかもしれません。客にとっては<b>一つの店</b>です。', run: function (a) {
          side(a, li('オムニチャネル: 全チャネルが客、在庫、価格、販促を共有。'));
          st.paint(a, chs + ' note');
        }, wait: 3600 },
        { line: at('silo'), say: 'チャネルごとに<b>在庫が別</b>だと、Web は「売り切れ」なのに店の棚には ' + ON_HAND + ' 個が残ったまま。販売機会を逃します。', run: function (a) {
          side(a, li('Web ショップが独自のシステムと DC で後から追加された場合、チャネルの縦割りがよく起こります。', 'tretail-bad'));
          st.paint(a, chs + ' s0 s1 note');
        }, wait: 3800 },
        { line: at('h2', 'atp'), say: '一元化した在庫ビュー: <b>販売可能数</b> = ' + ON_HAND + ' （手持ち）− ' + RESERVED + ' （引当）− ' + BUFFER + ' （バッファ）= <b>' + ATP + '</b>。これが Web で安全に売れる数です。', run: function (a) {
          side(a, li('引当: 他の注文に約束済みの分。バッファ: 店頭の客を守り、記録誤りを吸収する分。'));
          st.paint(a, 'c0 c1 c2 t0 t1 t2 t3 op0 op1 op2 note');
        }, wait: 4200 },
        { line: at('h3', 'bopis'), say: '<b>Click & collect</b>: 注文で1個を引当、店がピッキングし、客に通知、客が受け取ります。', run: function (a) {
          side(a, li('BOPIS（ネットで購入、店で受け取り）とも呼ばれます。配送費がかからず、客は店でついで買いすることも多いです。'));
          st.paint(a, 'f0 f1 f2 f3 fw0 fw1 fw2 note');
          range(3).forEach(function (k) { a.later(k * 420, function () { a.send(st.id('f' + k), st.id('f' + (k + 1)), '▪'); }); });
        }, wait: 4000 },
        { line: at('sfs', 'oms'), say: '<b>OMS</b>（受注管理システム）が、各注文を DC、店舗受取、<b>店舗出荷</b>のどこで処理するかを決めます。', run: function (a) {
          side(a, li('どこでも返品: ネット注文はどの店にも返品でき、その在庫はその店で計上する必要があります。'));
          st.paint(a, 'f0 f1 f2 f3 fw0 fw1 fw2 oms note');
        }, wait: 3800 },
        { line: at('h4', 'acc'), say: 'すべては<b>記録精度</b>次第です。精度 ' + pct(ACC[0]) + ', ' + FAILS[0] + ' 件 / ' + ORDERS + ' 件の受取が、商品が実際には無いため失敗します。', run: function (a) {
          side(a, li('受取失敗は「売り切れ」より悪い。客はわざわざ来店しています。', 'tretail-bad'));
          st.paint(a, 'a0 note');
        }, wait: 3800 },
        { line: at('acc'), say: '循環棚卸と入荷検品の改善で精度を ' + pct(ACC[1]) + ' に上げると、失敗は <b>' + FAILS[1] + '</b>.', run: function (a) {
          side(a, li('循環棚卸: 年1回全部数える代わりに、毎日いくつかの棚を数える。アパレルでは RFID タグが有効。', 'tretail-good'));
          st.paint(a, 'a0 a1 note');
        }, wait: 3800 },
        { line: at('buf'), say: '<b>バッファ</b>を大きくしても失敗は減りますが、バッファ ' + BUFFER + ' × ' + SKUS + ' SKU 分で ' + HIDDEN + ' 個が Web ショップで売れなくなります。', run: function (a) {
          side(a, li('バッファは商品ごとに設定。精度の低い売れ筋は高く、正確に数えている低回転品は低く。'));
          st.paint(a, 'a0 a1 a2 note');
        }, wait: 4000 },
        { line: at('take'), say: 'オムニチャネルは Web サイトの案件に見えますが、実は<b>在庫精度</b>の案件です。', run: function (a) {
          side(a, li('まず在庫記録を正し、それから客に約束する。'));
          st.paint(a, 'c0 c1 c2 t0 t1 t2 t3 op0 op1 op2 moral');
        }, wait: 3600 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'omnichannel': {
        facts: [['オムニチャネル', '全チャネルが客、在庫、価格、注文を共有し、客には一つの店に見えること。'],
          ['ATP（販売可能数）', '手持ち − 引当 − 安全バッファ。今 Web で売ってよい数。'],
          ['BOPIS / click & collect', 'ネットで購入し、店（カウンターやロッカー）で受け取ること。'],
          ['OMS', '受注管理システム: 注文を受け付け、どこで処理するかを決める。'],
          ['循環棚卸', '記録を正確に保つため、毎日在庫の一部を数えること。']],
        pitfalls: ['引当やバッファなしで店舗在庫をそのまま Web に表示する。', '在庫精度を測る前に click & collect を始める。',
          '店舗をレジ売上だけで評価し、店員がネット注文の受取や返品を軽視する。'],
        uses: ['店舗の受取ロッカーとカウンター。', '店舗出荷で客により早く届ける。', '商品ページに「お近くの店舗に在庫あり」を表示。'],
        interview: [{ q: '手持ち 8、引当 2、バッファ 2。Web でいくつ約束できますか？なぜバッファを持つのですか？',
          a: '8 − 2 − 2 = 4。バッファは来店客を守り記録誤りを吸収するので、Web での約束が守られます。' }]
      }
    });
  })();

  /* ======================= 3. Rules, risks and AI ======================= */
  (function () {
    var st = K.stage('tretail-a3-');
    var I = st.I;
    var nt = K.notes('risk-and-ai', [
      ['h1', '# どの店も守るルール（2026年時点）'],
      ['pay', 'カード決済: PCI DSS セキュリティ基準'],
      ['data', '個人情報: 日本の APPI（ポイントカード、ID-POS）'],
      ['price', '価格: 日本では税込表示（総額表示）が義務'],
      ['food', '食品: 表示、期限、リコール'],
      ['', ''],
      ['h2', '# ロス: 在庫が消える原因'],
      ['shr', '盗難 · 事務・価格ミス · 破損 · 不正'],
      ['', ''],
      ['h3', '# AI の活用例'],
      ['ai', '予測 · 値下げ · 棚画像 · シフト作成'],
      ['md', 'ダイナミック値下げ: 20:00に弁当が残り8個'],
      ['risk', 'リスク: カメラのプライバシー、価格誤り、過信'],
      ['', ''],
      ['take', '→ 価値から始め、人を関与させ続ける'],
      ['', ''],
      ['legal', '一般的な教育であり、法的助言ではありません']
    ]);
    var at = nt.at;
    /* rules: [title, line, tone] */
    var RULES = [['決済', 'PCI DSS: カード情報を保護', 'blue'], ['個人情報', 'APPI: 目的・同意・安全管理', 'purple'],
      ['価格表示', '総額表示: 税込価格', 'green'], ['食品', '表示・期限・アレルゲン', 'amber'], ['製品安全', 'リコール・トレーサビリティ', 'red']];
    /* Kita store shrink estimate (yen): [cause, amount, tone] */
    var SHR = [['万引き', 630000, 'red'], ['事務・価格ミス', 540000, 'amber'], ['破損・劣化', 360000, 'gray'], ['従業員・業者の不正', 270000, 'purple']];
    var SHR_T = sum(SHR.map(function (s) { return s[1]; }));
    /* AI ideas: [name, value 0-1, effort 0-1, tone] */
    var AI = [['需要予測', 0.9, 0.6, 'green'], ['ダイナミック値下げ', 0.7, 0.3, 'green'], ['シフト作成', 0.5, 0.2, 'blue'],
      ['棚画像チェック', 0.55, 0.82, 'amber'], ['商品説明文（生成 AI）', 0.25, 0.2, 'gray']];
    /* markdown example */
    var LEFT = 8, PRICE = 500, COSTU = 300, MD = 400, SELL_FULL = 3, SELL_MD = 7;
    var REV_FULL = SELL_FULL * PRICE, REV_MD = SELL_MD * MD, WASTE_FULL = (LEFT - SELL_FULL) * COSTU, WASTE_MD = (LEFT - SELL_MD) * COSTU;
    if (SHR_T !== 1800000 || REV_FULL !== 1500 || REV_MD !== 2800 || WASTE_FULL !== 1500 || WASTE_MD !== 300 || MD / PRICE !== 0.8) throw new Error('risk-and-ai: data');
    var rules = range(5).map(function (k) { return 'r' + k; }).join(' ');
    var SX = 200, SP = 0.0004;
    var shr = range(4).map(function (k) { return 'sl' + k + ' sb' + k; }).join(' ');
    var GX = 60, GY = 60, GW = 480, GH = 250;
    var ai = range(5).map(function (k) { return 'ai' + k; }).join(' ');
    var side = function (a, title, lines) { st.text(a, 'side', hd(title) + lines.map(function (l) { return li(l); }).join('')); };
    S.push({
      level: 'adv', id: 'risk-and-ai', title: '小売のルール・リスク・AI', pillar: 'リスクと AI', file: 'risk-ai.md',
      tag: '店は<b>ルール</b>のもとで運営され、<b>ロス</b>でお金を失います。AI が最も役立つのは、価値が明確で人が主導権を持つ場面です。',
      code: nt.code,
      html:
        RULES.map(function (r, k) {
          return I('r' + k, 30 + (k % 3) * 186, 60 + Math.floor(k / 3) * 120, hd(r[0]) + li(r[1]), { w: 176, cls: 'card tretail-card ' + r[2] });
        }).join('') +
        I('scap', 30, 56, 'Kita 店 · ロス ' + yen(SHR_T) + ' /年（店舗推計）', { w: 540, cls: 'tretail-cap' }) +
        SHR.map(function (s, k) {
          return I('sl' + k, 20, 92 + k * 50, s[0], { w: SX - 30, h: 36, cls: 'tretail-blab' }) +
            I('sb' + k, SX, 92 + k * 50, '<span>' + yen(s[1]) + ' · ' + pct(s[1] / SHR_T) + '</span>', { w: Math.round(s[1] * SP) + 110, h: 36, cls: 'tretail-bar ' + s[2] });
        }).join('') +
        /* value / effort grid */
        I('grid', GX, GY, '', { w: GW, h: GH, cls: 'tretail-agrid' }) +
        I('gz', GX, GY, '', { w: GW / 2, h: GH / 2, cls: 'tretail-azone' }) +
        I('gy', GX - 48, GY + GH / 2 - 10, '価値 ↑', { w: 44, cls: 'tretail-xl' }) +
        I('gx', GX, GY + GH + 6, '手間 →', { w: GW, cls: 'tretail-xl' }) +
        I('gq', GX + 8, GY + 8, 'ここから: 高価値・低手間', { w: 200, cls: 'tretail-cap' }) +
        AI.map(function (x, k) {
          return I('ai' + k, Math.round(GX + x[2] * GW) - 75, Math.round(GY + (1 - x[1]) * GH) - 14, x[0], { w: 150, cls: 'tretail-tag ' + x[3] });
        }).join('') +
        /* markdown example */
        I('m0', 30, 70, K.tile('据え置き ' + yen(PRICE), '販売 ' + SELL_FULL + ' · ' + yen(REV_FULL), '廃棄 ' + (LEFT - SELL_FULL) + ' = ' + yen(WASTE_FULL) + '（原価）'), { w: 260, cls: 'tretail-tile red' }) +
        I('m1', 310, 70, K.tile('20%引き: ' + yen(MD), '販売 ' + SELL_MD + ' · ' + yen(REV_MD), '廃棄 ' + (LEFT - SELL_MD) + ' = ' + yen(WASTE_MD) + '（原価）'), { w: 260, cls: 'tretail-tile green' }) +
        I('m2', 30, 190, hd('AI の判断方法') + li('履歴、時刻、天気から、価格ごとに今夜の残り販売数を予測します。') +
          li('電子棚札（ESL）が新価格を表示し、POS がその価格で精算します。'), { w: 540, cls: 'card blue tretail-card' }) +
        I('k0', 30, 70, hd('AI のリスク') + li('<b>プライバシー</b>: カメラや会員データは APPI の対象。客に告知し、利用を限定する。', 'tretail-bad') +
          li('<b>価格誤り</b>: 棚、POS、Web の価格を一致させ、税込で表示する。', 'tretail-bad') +
          li('<b>過信</b>: 静かに間違うモデルを店員が確認しなくなる。', 'tretail-bad'), { w: 540, cls: 'card red tretail-card' }) +
        I('side', 590, 56, '', { w: 194, cls: 'card gray tretail-side' }) +
        I('moral', 0, 392, '<span>価値から始め、人を関与させ続ける</span>', { w: 800, cls: 'moral tretail-moral' }),
      steps: [
        { line: at('h1', 'pay', 'data', 'price', 'food'), say: 'どの店も<b>ルール</b>のもとで営業します。カードのセキュリティ、個人情報、価格表示、食品表示、製品安全です。', run: function (a) {
          side(a, 'ルール', ['詳細は変わるので、最新の法律は専門家に確認を。', '一般的な教育であり、法的助言ではありません。']);
          st.paint(a, rules + ' side');
          st.mark(a, rules, '', 'tretail-dim');
        }, wait: 3800 },
        { line: at('pay', 'data'), say: '<b>PCI DSS</b> はカード情報の保護方法を定め、日本の <b>APPI</b> はポイントカードや ID-POS の記録などの個人情報を規律します。', run: function (a) {
          side(a, 'データのルール', ['データ収集の目的を示し、その目的にだけ使う。', '可能ならカード情報を自社システムに持たない（トークン化）。']);
          st.paint(a, rules + ' side');
          st.mark(a, rules, 'r2 r3 r4', 'tretail-dim');
        }, wait: 4000 },
        { line: at('price', 'food'), say: '日本では棚の価格は<b>税込総額</b>（総額表示）で示す必要があり、食品には正しい表示と期限が必要です。', run: function (a) {
          side(a, '売場のルール', ['価格表示: 2021年4月から義務化。', '表示ミスはリコールにつながることも。']);
          st.paint(a, rules + ' side');
          st.mark(a, rules, 'r0 r1', 'tretail-dim');
        }, wait: 4000 },
        { line: at('h2', 'shr'), say: 'Kita 店は年間 ' + yen(SHR_T) + ' を<b>ロス</b>で失っています。最大は盗難ですが、<b>事務・価格ミス</b>も僅差で続きます。', run: function (a) {
          side(a, 'ロスの原因', ['ミスは盗難より安く直せます。入荷検品と価格チェックの改善で。', 'カメラを買う前に原因別に測定する。']);
          st.paint(a, 'scap ' + shr + ' side');
        }, wait: 4000 },
        { line: at('h3', 'ai'), say: 'AI のアイデアは多数。各案を<b>価値と手間</b>で配置します。予測と値下げは早く元が取れ、棚カメラは運用コストが高めです。', run: function (a) {
          side(a, '活用例を選ぶ', ['価値: 節約・増収、廃棄削減。', '手間: データ、機器、店員の業務変更。']);
          st.paint(a, 'grid gz gy gx gq ' + ai + ' side');
        }, wait: 4200 },
        { line: at('md'), say: '<b>ダイナミック値下げ</b>: 20:00に弁当が残り ' + LEFT + ' 個。20%値下げで販売は ' + SELL_MD + ' 個（据え置きなら ' + SELL_FULL + '個）。売上が増え、廃棄は ' + (LEFT - SELL_FULL) + ' → ' + (LEFT - SELL_MD) + '。', run: function (a) {
          side(a, '値下げの計算', ['原価は支払済み。入る金額と廃棄を比較する。', '食品ロスも減ります。']);
          st.paint(a, 'm0 m1 m2 side');
        }, wait: 4400 },
        { line: at('risk'), say: 'AI には独自の<b>リスク</b>があります。カメラとデータのプライバシー、棚・POS・Web 間の価格誤り、確認をやめる店員です。', run: function (a) {
          side(a, 'ガードレール', ['まず数店舗で試行。', '店員による変更を認め、理由を記録。']);
          st.paint(a, 'k0 side');
        }, wait: 4000 },
        { line: at('take'), say: 'ルールを守り、ロスを原因別に測り、<b>価値が明確</b>な所から人を関与させて AI を始めましょう。', run: function (a) {
          side(a, 'まとめ', ['まずルール、次に価値、そして拡大。']);
          st.paint(a, 'grid gz gy gx gq ' + ai + ' side moral');
        }, wait: 3800 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'risk-and-ai': {
        facts: [['PCI DSS', 'ペイメントカード業界データセキュリティ基準: カード情報を保存・処理・送信するすべての事業者のルール。'],
          ['APPI', '日本の個人情報保護法: 利用目的、一部用途での同意、安全管理、漏えい報告。'],
          ['総額表示 (sōgaku hyōji)', '消費者に示す価格に消費税を含める日本のルール（2021年4月から義務）。'],
          ['ESL', '電子棚札: 本部で価格を変更でき、素早い値下げに使われます。'],
          ['ロスの原因', '万引き、内部不正、業者の不正、事務・価格ミス、破損。']],
        pitfalls: ['どのロス原因が本当に最大かを測る前にカメラを買う。',
          'POS や Web と一致させずに棚の価格を変える値下げモデル。',
          '目的を示さず「念のため」カメラや会員のデータを集める。'],
        uses: ['生鮮食品の夕方の値下げ。', '店舗ごとのロス対策レビュー。', '新しいデータ利用前のプライバシーレビュー。'],
        interview: [{ q: 'ある店がロス削減のため AI カメラを導入したいと言います。まず何を聞きますか？',
          a: 'ロスがどれだけあり、原因は何か。事務・価格ミスの割合が大きければ、業務改善のほうが安上がりです。次にプライバシー: APPI に沿った目的、告知、データ保存期間。そして明確な成功指標を持つ試行。（一般的な教育であり、法的助言ではありません。）' }]
      }
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);
})();
