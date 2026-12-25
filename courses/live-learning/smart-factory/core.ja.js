/* Industrial IoT & Smart Factory track: Foundations lessons (level 'core'): why factories connect machines,
 * OT vs IT, the ISA-95 levels, PLCs and ladder logic.
 * Stage is 800 x 450 px. The right panel is a NOTES panel; steps find their note lines by EXACT text with
 * SMF.finder (it throws if a line is missing), so notes and steps cannot drift apart, also in Japanese.
 * Steps build on each other; a jump replays them with a.instant, so a deep link lands on the same picture.
 * window.SMF holds small helpers shared by every level file of this track (classes smf-*, CSS in core.css).
 * People, companies and figures are fictional examples (Kitaura Kogyo is not a real company). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';

  var SMF = window.SMF = {
    TONES: TONES,
    finder: function (lines, name) {
      return function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var hit = lines.indexOf(arguments[k]);
          if (hit < 0) throw new Error(name + ': note line not found: ' + arguments[k]);
          out.push(hit);
        }
        return out.length === 1 ? out[0] : out;
      };
    },
    tone: function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); },
    moral: function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); },
    node: function (id, x, y, title, sub, w, t) {
      return I(id, x, y, title + (sub ? '<small>' + sub + '</small>' : ''), { w: w, cls: 'card smf-node ' + (t || 'blue') + ' hidden' });
    },
    bar: function (id, label, t, lw) {
      return '<div class="smf-brow" id="' + id + '"' + (lw ? ' style="--lw:' + lw + 'px"' : '') + '><span>' + label + '</span>' +
        '<div class="smf-btr"><i class="smf-bf ' + (t || 'blue') + '" id="' + id + '-f"></i></div><b id="' + id + '-v"></b></div>';
    },
    pct: function (v, d) { return (v * 100).toFixed(d === undefined ? 1 : d) + '%'; },
    yen: function (n) { return '¥' + n.toLocaleString('en-US'); },
    mil: function (n) { return '¥' + (n / 1e6).toFixed(1) + 'M'; },
    num: function (n) { return n.toLocaleString('en-US'); },
    near: function (a, b) { return Math.abs(a - b) < 1e-9; }
  };
  var tone = SMF.tone, moral = SMF.moral, node = SMF.node, mil = SMF.mil, num = SMF.num, near = SMF.near;

  var S = [];

  /* ======================= 1. Why Factories Connect Their Machines ======================= */
  var wyL = [
    '# 工場はなぜ機械をつなぐのか',
    '北浦工業は40台の機械を動かすが、誰もリアルタイムで見ていない',
    '',
    '# データのバリューチェーン',
    '- 検知 → 接続 → 保存 → 分析 → 行動',
    '- 価値が生まれるのは「行動」だけ：誰かが何かを変える',
    '',
    '# ビジネスケース（例の数字）',
    '- 計画外停止：月12時間 × 1時間¥400,000 = ¥4.8M',
    '- リアルタイム監視で停止が25%減：月¥1.2Mの節約',
    '- 運用コスト月¥0.4M：純益は月¥0.8M',
    '- 初期費用¥9.6M ÷ ¥0.8M = 12か月で回収',
    '',
    '# 誰が何を売るか',
    '- オートメーションベンダー：PLC、センサー、SCADA',
    '- 装置メーカー：つながる機械、リモートサービス',
    '- システムインテグレーター（SIer）：設計と全体の接続',
    '- クラウド・ソフトウェア企業：プラットフォーム、分析、サブスクリプション',
    '',
    '# 重要な用語',
    '- IIoT、OT、エッジ、ヒストリアン、OEE、ダウンタイム'
  ];
  var wyAt = SMF.finder(wyL, 'smf-why-iiot');
  var STOP_H = 12, RATE = 400000, CUT = 0.25, RUNC = 400000, SETUP = 9600000;
  var LOSS = STOP_H * RATE, SAVE = LOSS * CUT, NET = SAVE - RUNC, PAYBACK = SETUP / NET;
  if (LOSS !== 4800000 || SAVE !== 1200000 || NET !== 800000 || PAYBACK !== 12) throw new Error('smf-why-iiot: data drifted');
  var CHAIN = [['検知', 'センサー、PLCの信号'], ['接続', 'ゲートウェイ、ネットワーク'], ['保存', 'ヒストリアン、クラウド'],
    ['分析', 'ダッシュボード、モデル'], ['行動', '誰かが何かを変える']];
  var wyRow = function (k, label) {
    return '<div class="field hidden" id="smf1-r' + k + '"><i>' + label + '</i><b id="smf1-v' + k + '"></b></div>';
  };
  var dots = ''; for (var d = 0; d < 40; d++) dots += '<i></i>';
  S.push({
    level: 'core', id: 'smf-why-iiot', title: '工場はなぜ機械をつなぐのか', pillar: 'ビジネス', file: 'why-iiot.md',
    tag: '機械のデータがお金を生むのは、誰かがそれをもとに<b>行動</b>したときだけです。ビジネスケースの中心は、防いだダウンタイムです。',
    code: wyL.join('\n'),
    html:
      svg([0, 1, 2, 3].map(function (k) {
        var x = 20 + k * 156 + 132;
        return wire('smf1-w' + k, 'M' + x + ' 52 L' + (x + 22) + ' 52', { cls: 'smf-blue', marker: 'm-arrow' });
      }).join('')) +
      CHAIN.map(function (c, k) { return node('smf1-c' + k, 20 + k * 156, 20, c[0], c[1], 132, 'blue'); }).join('') +
      I('smf1-plant', 20, 110, '<div class="hd">北浦工業 · 機械40台</div><div class="smf1-grid" id="smf1-grid">' + dots + '</div>' +
        '<div class="field"><i>リアルタイムデータ</i><b id="smf1-live">なし</b></div>', { w: 240, cls: 'card gray hidden' }) +
      I('smf1-case', 280, 110, '<div class="hd">ビジネスケース（例の数字）</div>' +
        wyRow(0, '停止：12時間 × ¥400,000') + wyRow(1, '監視で停止25%減') + wyRow(2, '運用コスト') +
        wyRow(3, '月あたり純益') + wyRow(4, '¥9.6Mの回収期間'), { w: 290, cls: 'card amber hidden' }) +
      I('smf1-sell', 590, 110, '<div class="hd">誰が何を売るか</div><div class="smf-chips">' +
        '<span class="chip blue">オートメーションベンダー</span><span class="chip blue">装置メーカー</span>' +
        '<span class="chip purple">システムインテグレーター</span><span class="chip green">クラウド・ソフトウェア</span></div>', { w: 190, cls: 'card purple hidden' }) +
      I('smf1-terms', 20, 336, '<div class="smf-chips"><span class="chip">IIoT</span><span class="chip">OT</span><span class="chip">エッジ</span>' +
        '<span class="chip">ヒストリアン</span><span class="chip">OEE</span><span class="chip">ダウンタイム</span></div>', { w: 760, cls: 'hidden' }) +
      moral('smf1-moral', 'データは誰かが行動したときだけ報われる'),
    steps: [
      { line: wyAt('# 工場はなぜ機械をつなぐのか', '北浦工業は40台の機械を動かすが、誰もリアルタイムで見ていない'),
        say: '架空の部品メーカー、北浦工業は<b>40台</b>の機械を動かしています。今は誰かが歩いて見に行くまで、機械の様子がわかりません。',
        run: function (a) { a.show('smf1-plant'); }, wait: 3400 },
      { line: wyAt('# データのバリューチェーン', '- 検知 → 接続 → 保存 → 分析 → 行動'),
        say: '産業用IoT（<b>IIoT</b>）はチェーンです。機械を検知し、つなぎ、データを保存し、分析し、行動します。',
        run: function (a) {
          [0, 1, 2, 3, 4].forEach(function (k) { a.later(160 * k, function () { a.show('smf1-c' + k); }); });
          a.later(800, function () { a.draw('smf1-w0 smf1-w1 smf1-w2 smf1-w3'); });
          a.add('smf1-grid', 'smf1-on'); a.text('smf1-live', '40台中40台');
        }, wait: 3600 },
      { line: wyAt('- 価値が生まれるのは「行動」だけ：誰かが何かを変える'),
        say: '最初の4つはお金がかかるだけです。価値は<b>行動</b>で生まれます。直した機械、変えた設定、計画した修理です。',
        run: function (a) { tone(a, 'smf1-c4', 'green'); a.flash('smf1-c4'); a.rm('smf1-grid', 'smf1-on'); a.add('smf1-grid', 'smf1-act'); }, wait: 3600 },
      { line: wyAt('# ビジネスケース（例の数字）', '- 計画外停止：月12時間 × 1時間¥400,000 = ¥4.8M'),
        say: 'リアルタイムデータで赤い機械が見えます。計画外停止は<b>月12時間</b>、生産損失は1時間¥400,000で、月<b>¥4.8M</b>です。',
        run: function (a) { a.show('smf1-case smf1-r0'); a.text('smf1-v0', mil(LOSS)); }, wait: 3800 },
      { line: wyAt('- リアルタイム監視で停止が25%減：月¥1.2Mの節約', '- 運用コスト月¥0.4M：純益は月¥0.8M'),
        say: 'すばやい警報で停止が<b>25%</b>減り、¥1.2Mの節約です。ライセンスとサポートが¥0.4Mなので、純益は月<b>¥0.8M</b>です。',
        run: function (a) {
          a.show('smf1-r1 smf1-r2 smf1-r3');
          a.text('smf1-v1', mil(SAVE)); a.text('smf1-v2', '−' + mil(RUNC)); a.text('smf1-v3', mil(NET));
        }, wait: 4000 },
      { line: wyAt('- 初期費用¥9.6M ÷ ¥0.8M = 12か月で回収'),
        say: 'センサー、ゲートウェイ、統合の初期費用は¥9.6Mです。月¥0.8Mなら<b>12か月</b>で回収できます。',
        run: function (a) { a.show('smf1-r4'); a.text('smf1-v4', PAYBACK + 'か月'); a.flash('smf1-r4'); }, wait: 3600 },
      { line: wyAt('# 誰が何を売るか', '- オートメーションベンダー：PLC、センサー、SCADA', '- 装置メーカー：つながる機械、リモートサービス'),
        say: '売る側では、<b>ベンダー</b>がPLCやセンサーを、装置メーカーがつながる機械とリモートサービスを売ります。',
        run: function (a) { a.show('smf1-sell'); }, wait: 3400 },
      { line: wyAt('- システムインテグレーター（SIer）：設計と全体の接続', '- クラウド・ソフトウェア企業：プラットフォーム、分析、サブスクリプション'),
        say: '<b>システムインテグレーター</b>が全体を設計してつなぎ、クラウド・ソフトウェア企業がプラットフォームとサブスクリプションを売ります。',
        run: function (a) { a.flash('smf1-sell'); }, wait: 3400 },
      { line: wyAt('# 重要な用語', '- IIoT、OT、エッジ、ヒストリアン、OEE、ダウンタイム'),
        say: 'このトラックで出てくる言葉：<b>OT</b>、エッジ、ヒストリアン、OEE、ダウンタイム。それぞれに専用のレッスンがあります。',
        run: function (a) { a.show('smf1-terms'); }, wait: 3200 },
      { line: wyAt('- 価値が生まれるのは「行動」だけ：誰かが何かを変える'),
        say: 'IIoTのアイデアは、それが可能にする<b>行動</b>から始め、必要なデータへさかのぼります。',
        run: function (a) { a.show('smf1-moral'); }, wait: 3400 }
    ]
  });

  /* ======================= 2. OT and IT: Two Different Worlds ======================= */
  var otL = [
    '# OTとIT：2つの異なる世界',
    'OTは機械を動かし、ITは情報を扱う',
    '',
    '# 何を優先するか',
    '- IT：機密性 → 完全性 → 可用性',
    '- OT：安全と可用性 → 完全性 → 機密性',
    '',
    '# どれだけ長く使うか',
    '- 事務PC：4–5年ごとに交換',
    '- PLCや制御システム：15–25年動くことが多い',
    '',
    '# 変更とパッチ',
    '- IT：毎月パッチ、夜に再起動',
    '- OT：ベンダーの承認後、計画停止のときにパッチ',
    '- 自動更新でシフト中にHMIが再起動すると、ラインが止まる',
    '',
    '# タイミング',
    '- IT：2秒の遅れは不便なだけ',
    '- OT：20 msの遅れで部品が不良になったりラインが止まったりする',
    '',
    '# 誰が持つか',
    '- IT部門 対 生産技術',
    '- 両者が話さないとIIoTプロジェクトは失敗する'
  ];
  var otAt = SMF.finder(otL, 'smf-ot-vs-it');
  var LIFE_IT = 5, LIFE_OT = 25;
  if (LIFE_IT / LIFE_OT !== 0.2) throw new Error('smf-ot-vs-it: data drifted');
  var otRow = function (side, k, label, value, extra) {
    return '<div class="smf2-row hidden" id="smf2-' + side + '-r' + k + '"><i>' + label + '</i><b>' + value + '</b>' + (extra || '') + '</div>';
  };
  var lifeBar = function (side) { return '<div class="smf-btr"><i class="smf-bf ' + (side === 'it' ? 'blue' : 'amber') + '" id="smf2-' + side + '-life"></i></div>'; };
  S.push({
    level: 'core', id: 'smf-ot-vs-it', title: 'OTとIT：2つの異なる世界', pillar: '基礎', file: 'ot-vs-it.md',
    tag: '制御技術（OT）は<b>安全と稼働</b>を優先し、ITはデータ保護を優先します。IIoTはその2つをつなぎます。',
    code: otL.join('\n'),
    html:
      svg(wire('smf2-wl', 'M200 288 L300 318', { cls: 'smf-blue' }) + wire('smf2-wr', 'M600 288 L500 318', { cls: 'smf-amber' })) +
      I('smf2-it', 20, 14, '<div class="hd">IT · 情報</div>' +
        otRow('it', 0, '優先', '機密性が先：C → I → A') +
        otRow('it', 1, '寿命', '4–5年', lifeBar('it')) +
        otRow('it', 2, 'パッチ', '毎月、夜に再起動') +
        otRow('it', 3, 'タイミング', '2 sの遅れ：不便') +
        otRow('it', 4, '担当', 'IT部門'), { w: 360, cls: 'card blue hidden' }) +
      I('smf2-ot', 420, 14, '<div class="hd">OT · 機械</div>' +
        otRow('ot', 0, '優先', '安全と可用性が先：A → I → C') +
        otRow('ot', 1, '寿命', '15–25年', lifeBar('ot')) +
        otRow('ot', 2, 'パッチ', '計画停止時、ベンダー承認済み') +
        otRow('ot', 3, 'タイミング', '20 msの遅れ：不良やライン停止') +
        otRow('ot', 4, '担当', '生産技術'), { w: 360, cls: 'card amber hidden' }) +
      I('smf2-vs', 383, 140, 'vs', { w: 34, cls: 'smf2-vs hidden' }) +
      I('smf2-boom', 440, 250, '<b>更新のためHMIが再起動中…</b> 2号ライン停止', { w: 320, cls: 'card red smf-txt hidden' }) +
      I('smf2-bridge', 220, 318, '<div class="hd">IIoTプロジェクト</div><div class="smf-txt">ITと生産技術が同じテーブルに</div>', { w: 360, cls: 'card green hidden' }) +
      moral('smf2-moral', '同じケーブル、違う優先順位'),
    steps: [
      { line: otAt('# OTとIT：2つの異なる世界', 'OTは機械を動かし、ITは情報を扱う'),
        say: '<b>OT</b>（制御技術）は機械を動かすハードウェアとソフトウェアです。<b>IT</b>はメール、ERP、ファイルなどの情報を扱います。',
        run: function (a) { a.show('smf2-it smf2-ot smf2-vs'); }, wait: 3400 },
      { line: otAt('# 何を優先するか', '- IT：機密性 → 完全性 → 可用性', '- OT：安全と可用性 → 完全性 → 機密性'),
        say: 'ITはまずデータを守ります。OTでは、ラインの停止や作業者のけがが最悪の事態なので、<b>安全と可用性</b>が先です。',
        run: function (a) { a.show('smf2-it-r0 smf2-ot-r0'); a.flash('smf2-ot-r0'); }, wait: 3800 },
      { line: otAt('# どれだけ長く使うか', '- 事務PC：4–5年ごとに交換', '- PLCや制御システム：15–25年動くことが多い'),
        say: '事務PCの寿命は約<b>5年</b>です。PLCは<b>15–25年</b>動くことが多く、工場では一番若い技術者より古いシステムがまだ動いています。',
        run: function (a) {
          a.show('smf2-it-r1 smf2-ot-r1');
          a.css('smf2-it-life', 'width', (LIFE_IT / LIFE_OT * 100) + '%'); a.css('smf2-ot-life', 'width', '100%');
        }, wait: 3800 },
      { line: otAt('# 変更とパッチ', '- IT：毎月パッチ、夜に再起動', '- OT：ベンダーの承認後、計画停止のときにパッチ'),
        say: 'ITは毎月パッチを当てます。OTは<b>計画停止</b>と装置メーカーの承認を待ちます。パッチでラインの動きが変わることがあるからです。',
        run: function (a) { a.show('smf2-it-r2 smf2-ot-r2'); }, wait: 3800 },
      { line: otAt('- 自動更新でシフト中にHMIが再起動すると、ラインが止まる'),
        say: 'ITの習慣をOTに持ち込むとこうなります。自動更新がシフト中に<b>操作画面を再起動</b>し、ラインが止まります。',
        run: function (a) { a.show('smf2-boom'); a.send('smf2-it', 'smf2-boom', '更新', 'bad'); a.add('smf2-ot', 'red'); }, wait: 3800 },
      { line: otAt('# タイミング', '- IT：2秒の遅れは不便なだけ', '- OT：20 msの遅れで部品が不良になったりラインが止まったりする'),
        say: 'タイミングも違います。遅いWebページは不便なだけですが、プレスで<b>20 ms</b>遅れると部品が不良になったり安全停止が働いたりします。',
        run: function (a) { a.hide('smf2-boom'); a.rm('smf2-ot', 'red'); a.show('smf2-it-r3 smf2-ot-r3'); }, wait: 3800 },
      { line: otAt('# 誰が持つか', '- IT部門 対 生産技術'),
        say: '2つの世界は2つのチームが持っています。<b>IT部門</b>と<b>生産技術</b>です。上司が違うことも多くあります。',
        run: function (a) { a.show('smf2-it-r4 smf2-ot-r4'); }, wait: 3400 },
      { line: otAt('- 両者が話さないとIIoTプロジェクトは失敗する'),
        say: 'IIoTは機械のデータをITシステムに送るので、初日から<b>両方のチーム</b>が必要です。失敗したプロジェクトの多くはこれを省きました。',
        run: function (a) { a.show('smf2-bridge'); a.draw('smf2-wl smf2-wr'); }, wait: 3600 },
      { line: otAt('# 何を優先するか', '- OT：安全と可用性 → 完全性 → 機密性'),
        say: '順番を覚えましょう。工場では、まず<b>安全に動かし続ける</b>こと。ラインを止めずにデータを守ります。',
        run: function (a) { a.show('smf2-moral'); }, wait: 3400 }
    ]
  });

  /* ======================= 3. The ISA-95 Levels ======================= */
  var isL = [
    '# ISA-95の階層：センサーからERPまで',
    'ハウジング600個の注文が下へ、データが上へ流れる',
    '',
    '# レベル0：プロセス',
    '- センサーとアクチュエーター：温度、圧力、モーター',
    '# レベル1：制御',
    '- PLCが10 msごとにセンサーを読み、アクチュエーターを動かす',
    '# レベル2：監視',
    '- SCADA / HMI：画面、アラーム、設定値（秒単位）',
    '# レベル3：製造オペレーション',
    '- MES：作業指示、数量、品質（分から時間単位）',
    '# レベル4：ビジネス',
    '- ERP：受注、在庫、原価（日から週単位）',
    '',
    '# 下へと上へ',
    '- 下へ：ERPの注文 → MESの作業指示 → レシピ → PLCの設定値',
    '- 上へ：10信号 × 毎秒10回 = 1日8,640,000件の読み取り',
    '- ERPに必要なのは1行：「600個生産、6個廃棄」',
    '',
    '# IIoTにとってなぜ重要か',
    '- 各レベルに固有の速さ、データ、担当者がいる',
    '- プロジェクトが行き詰まるのはレベル間のつなぎ目'
  ];
  var isAt = SMF.finder(isL, 'smf-isa95');
  var SIG = 10, HZ = 10, DAY = 86400, READS = SIG * HZ * DAY;
  if (READS !== 8640000) throw new Error('smf-isa95: data drifted');
  var LV = [
    ['レベル0 · プロセス', 'センサー、アクチュエーター、モーター', '常時', 'gray', 580],
    ['レベル1 · 制御', 'PLC：読む、判断、動かす', '10 ms', 'blue', 520],
    ['レベル2 · 監視', 'SCADA / HMI：画面、アラーム', '秒', 'purple', 440],
    ['レベル3 · オペレーション', 'MES：作業指示、数量', '分〜時間', 'amber', 360],
    ['レベル4 · ビジネス', 'ERP：受注、在庫、原価', '日', 'green', 290]
  ];
  var lvY = function (k) { return 272 - k * 63; };
  S.push({
    level: 'core', id: 'smf-isa95', title: 'ISA-95の階層：センサーからERPまで', pillar: 'アーキテクチャ', file: 'isa95.md',
    tag: '工場のシステムは<b>階層</b>に積み重なります。上に行くほど遅く、細部は見えず、担当者も変わります。',
    code: isL.join('\n'),
    html:
      svg([0, 1, 2, 3].map(function (k) {
        var y = lvY(k) - 5;
        return wire('smf3-s' + k, 'M30 ' + y + ' L570 ' + y, { cls: 'smf-red smf-dash hidden' });
      }).join('')) +
      LV.map(function (l, k) {
        return I('smf3-l' + k, 300 - l[4] / 2, lvY(k), '<b>' + l[0] + '</b><span>' + l[1] + '</span><em>' + l[2] + '</em>',
          { w: l[4], h: 54, cls: 'card smf3-lv ' + l[3] + ' hidden' });
      }).join('') +
      I('smf3-down', 605, 20, '<div class="hd">下へ：計画</div><ul class="smf3-list"><li>ERPの注文：600</li><li>MESの作業指示</li><li>レシピ</li><li>PLCの設定値</li></ul>',
        { w: 180, cls: 'card green hidden' }) +
      I('smf3-up', 605, 168, '<div class="hd">上へ：事実</div><div class="smf-txt">レベル0–1の1日の読み取り数</div>' +
        '<div class="smf-big" id="smf3-reads" style="--c:var(--blue);font-size:21px">0</div><div class="smf-txt">ERPに必要：<b>600個生産、6個廃棄</b></div>',
        { w: 180, cls: 'card blue hidden' }) +
      moral('smf3-moral', '各レベルに固有の速さ、データ、担当者がいる'),
    steps: [
      { line: isAt('# ISA-95の階層：センサーからERPまで', '# レベル0：プロセス', '- センサーとアクチュエーター：温度、圧力、モーター'),
        say: 'ISA-95は工場のシステムを<b>階層</b>で表す標準モデルです。レベル0は物理的なプロセス、つまりセンサー、バルブ、モーターです。',
        run: function (a) { a.show('smf3-l0'); }, wait: 3600 },
      { line: isAt('# レベル1：制御', '- PLCが10 msごとにセンサーを読み、アクチュエーターを動かす'),
        say: 'レベル1は<b>制御</b>です。PLCが10ミリ秒ごとに、昼も夜もセンサーを読み、モーターを動かします。',
        run: function (a) { a.show('smf3-l1'); }, wait: 3400 },
      { line: isAt('# レベル2：監視', '- SCADA / HMI：画面、アラーム、設定値（秒単位）'),
        say: 'レベル2は<b>監視</b>です。SCADAやHMIの画面で、作業者がアラームを見て、秒単位で設定値を変えます。',
        run: function (a) { a.show('smf3-l2'); }, wait: 3400 },
      { line: isAt('# レベル3：製造オペレーション', '- MES：作業指示、数量、品質（分から時間単位）'),
        say: 'レベル3は<b>製造オペレーション</b>です。MESが作業指示を出し、数量と品質を分から時間単位で記録します。',
        run: function (a) { a.show('smf3-l3'); }, wait: 3400 },
      { line: isAt('# レベル4：ビジネス', '- ERP：受注、在庫、原価（日から週単位）'),
        say: 'レベル4は<b>ビジネス</b>です。ERPが日から週単位で受注、在庫、原価を計画します。',
        run: function (a) { a.show('smf3-l4'); }, wait: 3200 },
      { line: isAt('# 下へと上へ', '- 下へ：ERPの注文 → MESの作業指示 → レシピ → PLCの設定値'),
        say: '計画は<b>下へ</b>流れます。ハウジング600個のERPの注文が、作業指示、レシピ、そしてPLCの設定値になります。',
        run: function (a) {
          a.show('smf3-down');
          a.send('smf3-l4', 'smf3-l3', '注文', 'ok');
          a.later(700, function () { a.send('smf3-l3', 'smf3-l2', '作業指示', 'ok'); });
          a.later(1400, function () { a.send('smf3-l2', 'smf3-l1', '設定値', 'ok'); });
        }, wait: 3800 },
      { line: isAt('- 上へ：10信号 × 毎秒10回 = 1日8,640,000件の読み取り', '- ERPに必要なのは1行：「600個生産、6個廃棄」'),
        say: '事実は<b>上へ</b>流れ、小さくなります。10個の信号を毎秒10回読むと1日<b>8.64M</b>件ですが、ERPに必要なのは1行です。',
        run: function (a) {
          a.show('smf3-up'); a.set('smf3-reads', num(READS));
          a.send('smf3-l0', 'smf3-l2', '生データ', '');
          a.later(700, function () { a.send('smf3-l2', 'smf3-l4', '600個生産', ''); });
        }, wait: 4000 },
      { line: isAt('# IIoTにとってなぜ重要か', '- 各レベルに固有の速さ、データ、担当者がいる', '- プロジェクトが行き詰まるのはレベル間のつなぎ目'),
        say: 'レベル間の<b>つなぎ目</b>はどれも、インターフェース、プロトコル、2人の担当者です。IIoTプロジェクトはたいていそこで行き詰まります。',
        run: function (a) { a.show('smf3-s0 smf3-s1 smf3-s2 smf3-s3'); a.draw('smf3-s0 smf3-s1 smf3-s2 smf3-s3'); }, wait: 3800 },
      { line: isAt('- 各レベルに固有の速さ、データ、担当者がいる'),
        say: '誰かが「工場をつなごう」と言ったら、<b>どのレベル</b>とどのつなぎ目のことかを聞きましょう。',
        run: function (a) { a.show('smf3-moral'); }, wait: 3400 }
    ]
  });

  /* ======================= 4. PLCs and Ladder Logic ======================= */
  var plL = [
    '# PLCとラダーロジック',
    '起動ボタン、停止ボタン、安全扉のついたコンベヤ',
    '',
    '# スキャンサイクル',
    '- 1. すべての入力をメモリに読む',
    '- 2. プログラムを上から下まで実行する',
    '- 3. すべての出力を書く',
    '- 数ミリ秒ごとに、ずっと繰り返す',
    '',
    '# ラダーの1行は回路のように読む',
    '- 左の接点が条件、右のコイルが結果',
    '- Motor = (Start OR Motor) AND NOT Stop AND 扉閉',
    '',
    '# 自己保持（ラッチ）',
    '- 起動を離してもモーターは動き続ける：自分の接点が回路を保持する',
    '',
    '# インターロック',
    '- 扉が開く → 回路が切れる → 次のスキャンでモーターが止まる',
    '- 本当の安全には認証された安全リレーや安全PLCも使う',
    '',
    '# IIoTの人が気にすべき理由',
    '- PLCの入力、出力、カウンタはIIoTの原材料'
  ];
  var plAt = SMF.finder(plL, 'smf-plc-ladder');
  /* the rung, evaluated from fixed input states: motor = (start || motor) && !stop && door */
  var rung = function (st, prev) { return (st.start || prev) && !st.stop && st.door; };
  var SEQ = [{ start: 1, stop: 0, door: 1 }, { start: 0, stop: 0, door: 1 }, { start: 0, stop: 0, door: 0 }];
  var M1 = rung(SEQ[0], false), M2 = rung(SEQ[1], M1), M3 = rung(SEQ[2], M2);
  if (!M1 || !M2 || M3) throw new Error('smf-plc-ladder: rung logic drifted');
  var RY = 110, BY = 190;
  var ct = function (id, x, y, sym, name) { return I(id, x, y - 24, sym + '<small>' + name + '</small>', { w: 70, h: 48, cls: 'card smf4-ct gray hidden' }); };
  var rungW = [['smf4-w0', 'M40 ' + RY + ' L90 ' + RY], ['smf4-w1', 'M160 ' + RY + ' L190 ' + RY], ['smf4-w2', 'M260 ' + RY + ' L290 ' + RY],
    ['smf4-w3', 'M360 ' + RY + ' L390 ' + RY], ['smf4-w4', 'M460 ' + RY + ' L490 ' + RY],
    ['smf4-b0', 'M65 ' + RY + ' L65 ' + BY + ' L90 ' + BY], ['smf4-b1', 'M160 ' + BY + ' L175 ' + BY + ' L175 ' + RY]];
  var ioRow = function (k, label) { return '<div class="field"><i>' + label + '</i><b class="smf-0" id="smf4-io' + k + '">0</b></div>'; };
  var setIO = function (a, vals) {
    vals.forEach(function (v, k) { a.text('smf4-io' + k, String(v)); a.rm('smf4-io' + k, 'smf-0 smf-1'); a.add('smf4-io' + k, v ? 'smf-1' : 'smf-0'); });
  };
  var wires = function (a, ids, t) { a.rm(ids, 'smf-gray smf-green smf-red'); a.add(ids, 'smf-' + t); };
  var ALLW = 'smf4-w0 smf4-w1 smf4-w2 smf4-w3 smf4-w4 smf4-b0 smf4-b1';
  S.push({
    level: 'core', id: 'smf-plc-ladder', title: 'PLCとラダーロジック', pillar: '制御', file: 'plc-ladder.md',
    tag: 'PLCは小さなプログラムを終わりのない<b>スキャンサイクル</b>で動かします。ラダーロジックはそれを接点とコイルで書きます。',
    code: plL.join('\n'),
    html:
      svg(wire('smf4-rl', 'M40 50 L40 236', { cls: 'smf-gray' }) + wire('smf4-rr', 'M490 50 L490 236', { cls: 'smf-gray' }) +
        rungW.map(function (w) { return wire(w[0], w[1], { cls: 'smf-gray' }); }).join('')) +
      I('smf4-lbl', 40, 18, 'ラダーの1行 · コンベヤM1', { w: 450, cls: 'smf-cap hidden' }) +
      ct('smf4-start', 90, RY, '| |', '起動') + ct('smf4-stop', 190, RY, '|/|', '停止') + ct('smf4-door', 290, RY, '| |', '扉') +
      ct('smf4-coil', 390, RY, '( )', 'モーター') + ct('smf4-seal', 90, BY, '| |', 'モーター') +
      I('smf4-scan', 530, 14, '<div class="hd">スキャンサイクル · 5 msごと</div>' +
        '<div class="smf4-step" id="smf4-s0">1 · 入力を読む</div><div class="smf4-step" id="smf4-s1">2 · プログラム実行</div>' +
        '<div class="smf4-step" id="smf4-s2">3 · 出力を書く</div>', { w: 250, cls: 'card blue hidden' }) +
      I('smf4-io', 530, 176, '<div class="hd">I/Oメモリ</div>' + ioRow(0, '起動ボタン') + ioRow(1, '停止ボタン') +
        ioRow(2, '扉が閉') + ioRow(3, 'モーターM1'), { w: 250, cls: 'card gray smf4-io hidden' }) +
      I('smf4-safe', 20, 254, '<b>安全：</b>安全扉は普通のロジックだけでなく、認証された安全リレーや安全PLCでも電源を切ります。',
        { w: 490, cls: 'card amber smf-txt hidden' }) +
      I('smf4-iiot', 20, 330, '<div class="smf-chips"><span class="chip blue">モーター運転中</span><span class="chip blue">扉のアラーム</span>' +
        '<span class="chip blue">部品カウンタ</span><span class="chip green">→ IIoTゲートウェイ</span></div>', { w: 490, cls: 'hidden' }) +
      moral('smf4-moral', '読む、判断、書く、繰り返す：PLCのループ'),
    steps: [
      { line: plAt('# PLCとラダーロジック', '起動ボタン、停止ボタン、安全扉のついたコンベヤ'),
        say: '<b>PLC</b>（プログラマブルロジックコントローラ）は1台の機械を制御する頑丈なコンピュータです。ここではコンベヤを動かします。',
        run: function (a) { a.show('smf4-lbl smf4-io'); a.draw('smf4-rl smf4-rr'); setIO(a, [0, 0, 1, 0]); }, wait: 3400 },
      { line: plAt('# スキャンサイクル', '- 1. すべての入力をメモリに読む', '- 2. プログラムを上から下まで実行する', '- 3. すべての出力を書く', '- 数ミリ秒ごとに、ずっと繰り返す'),
        say: 'PLCは<b>スキャンサイクル</b>で動きます。すべての入力を読み、プログラムを上から下へ実行し、すべての出力を書きます。それを数msごとに繰り返します。',
        run: function (a) {
          a.show('smf4-scan');
          [0, 1, 2].forEach(function (k) { a.later(500 * k, function () { a.rm('smf4-s0 smf4-s1 smf4-s2', 'smf-hot'); a.add('smf4-s' + k, 'smf-hot'); }); });
          a.later(1600, function () { a.rm('smf4-s0 smf4-s1 smf4-s2', 'smf-hot'); });
        }, wait: 3800 },
      { line: plAt('# ラダーの1行は回路のように読む', '- 左の接点が条件、右のコイルが結果', '- Motor = (Start OR Motor) AND NOT Stop AND 扉閉'),
        say: 'ラダーロジックはプログラムを回路のように描きます。電気は左から右へ、<b>接点</b>（条件）を通って<b>コイル</b>（結果）へ流れます。',
        run: function (a) {
          a.show('smf4-start smf4-stop smf4-door smf4-coil smf4-seal'); a.draw(ALLW);
          tone(a, 'smf4-door', 'green');
        }, wait: 4000 },
      { line: plAt('- Motor = (Start OR Motor) AND NOT Stop AND 扉閉'),
        say: '<b>起動</b>を押します。次のスキャンで1を読み、起動、停止（押されていない）、扉（閉）を通って電気が流れ、モーターのコイルがオンになります。',
        run: function (a) {
          setIO(a, [1, 0, 1, 1]); tone(a, 'smf4-start smf4-stop smf4-door smf4-coil smf4-seal', 'green');
          wires(a, 'smf4-w0 smf4-w1 smf4-w2 smf4-w3 smf4-w4 smf4-b0 smf4-b1', 'green');
        }, wait: 4000 },
      { line: plAt('# 自己保持（ラッチ）', '- 起動を離してもモーターは動き続ける：自分の接点が回路を保持する'),
        say: '起動から手を離します。下の分岐にあるモーター自身の接点が電気を流し続けます。<b>自己保持</b>なので、モーターは動き続けます。',
        run: function (a) { setIO(a, [0, 0, 1, 1]); tone(a, 'smf4-start', 'gray'); a.flash('smf4-seal'); }, wait: 3800 },
      { line: plAt('# インターロック', '- 扉が開く → 回路が切れる → 次のスキャンでモーターが止まる'),
        say: '誰かが安全扉を開けます。扉の接点が開いて回路が切れ、<b>次のスキャン</b>で、数ミリ秒のうちにモーターが止まります。',
        run: function (a) {
          setIO(a, [0, 0, 0, 0]); tone(a, 'smf4-door', 'red'); tone(a, 'smf4-coil smf4-seal smf4-stop', 'gray');
          wires(a, ALLW, 'gray'); wires(a, 'smf4-w0 smf4-w1 smf4-w2', 'red');
        }, wait: 3800 },
      { line: plAt('- 本当の安全には認証された安全リレーや安全PLCも使う'),
        say: '人を守るには普通のロジックでは足りません。本当の安全扉は<b>認証された安全</b>リレーや安全PLCでも電源を切ります。',
        run: function (a) { a.show('smf4-safe'); }, wait: 3600 },
      { line: plAt('# IIoTの人が気にすべき理由', '- PLCの入力、出力、カウンタはIIoTの原材料'),
        say: 'これらのビットはどれもデータです。モーター運転中、扉のアラーム、部品数。これらがIIoTの<b>原材料</b>です。',
        run: function (a) { a.show('smf4-iiot'); a.send('smf4-io', 'smf4-iiot', 'タグ', 'ok'); }, wait: 3600 },
      { line: plAt('- 数ミリ秒ごとに、ずっと繰り返す'),
        say: 'PLCのコードを書く必要はありませんが、<b>スキャンサイクル</b>を知れば、機械のデータがどこから来るかがわかります。',
        run: function (a) { a.show('smf4-moral'); }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'smf-why-iiot': {
      facts: [
        ['IIoT', '産業用IoT：データを使えるようにセンサーと機械をつなぐこと'],
        ['スマートファクトリー', 'リアルタイムデータで自ら動き、直し、改善する工場。製品ではなく方向性'],
        ['ダウンタイムのコスト', 'ラインが1時間止まったときに失う利益。IIoTのビジネスケースの普通の基礎'],
        ['回収期間', '初期費用 ÷ 月の純益。ここでは¥9.6M ÷ ¥0.8M = 12か月'],
        ['インダストリー4.0', 'つながるデータ駆動型ものづくりの同じ流れを指す、ドイツ発の名前']
      ],
      pitfalls: [
        'データで改善する判断や行動ではなく、「全データを集める」から始める。',
        '節約は数えるが、ライセンス、サポート、ネットワーク、人などの運用コストを忘れる。',
        '誰も対応する責任を持たないダッシュボード：チェーンが「行動」の前で止まる。'
      ],
      uses: [
        '作業者の連絡を待たず、機械が止まったら保全に通知する。',
        '装置メーカーがリモート監視を月額サービスとして売る。',
        '投資先を選ぶ前に、同じ指標で工場を比べる。'
      ],
      interview: [
        { q: '工場長からIIoTは価値があるかと聞かれました。まず何を聞きますか？', a: 'どの損失が一番痛いか（停止、不良、エネルギー）、1時間のダウンタイムがいくらか、警報に誰が対応するかです。そのうえで節約額を見積もり、運用コストを引いて回収期間を計算します。' },
        { q: 'IIoTプロジェクトで誰が稼ぎますか？', a: 'オートメーションベンダー（ハードウェア）、装置メーカー（つながる機械とサービス）、システムインテグレーター（設計と統合）、ソフトウェア企業（プラットフォームとサブスクリプション）です。工場は損失が減ることで稼ぎます。' }
      ]
    },
    'smf-ot-vs-it': {
      facts: [
        ['OT', '制御技術：PLC、SCADA、HMI、ドライブ、ロボットと、それらをつなぐネットワーク'],
        ['CIAの3要素', '機密性、完全性、可用性。OTはITの普通の順番を逆にする'],
        ['HMI', 'ヒューマンマシンインターフェース：機械やラインの横にある操作画面'],
        ['ブラウンフィールド', '古い設備のある既存工場。新しい工場（グリーンフィールド）の反対'],
        ['IT/OTの融合', 'データが流れるように工場のシステムをITシステムとつなぐこと']
      ],
      pitfalls: [
        '稼働中のOTネットワークでITの脆弱性スキャンを走らせる：古い機器はスキャンで止まることがある。',
        'ITの標準パッチ方針をHMIやエンジニアリングPCに押しつける。',
        '古く見えるから重要でないと思い込む。ライン全体を動かしているかもしれない。'
      ],
      uses: [
        'IIoT導入の前に、IT/OT共同の変更時間帯と承認経路を決める。',
        'ベンダー、ファームウェア、サポート状況つきのOT資産台帳を持つ。',
        '工場に独立したOTネットワークのチームや担当を置く。'
      ],
      interview: [
        { q: 'OTはなぜITのように毎月パッチを当てられないのですか？', a: 'パッチにはたいてい再起動が必要で生産が止まり、装置メーカーが制御ソフトを壊さないか確認する必要があるからです。そのためOTは計画停止時にパッチを当て、その間は別の対策で守ります。' },
        { q: '「可用性が先」とは実際にはどういう意味ですか？', a: 'どんな変更、スキャン、セキュリティ対策も、プロセスを止めたり人を危険にしたりしてはいけないということです。セキュリティは必要ですが、ラインを安全に動かし続ける前提で設計します。' }
      ]
    },
    'smf-isa95': {
      facts: [
        ['ISA-95 (IEC 62264)', '企業システムと制御システムの統合に関する国際規格'],
        ['パデューモデル', '似た階層を持つ以前からの参照モデル。OTネットワークのゾーン分けによく使われる'],
        ['レベル1 / 2', '制御（PLC）と監視（SCADA、HMI）'],
        ['レベル3', '製造オペレーション管理：工場内のMES、品質、保全、在庫'],
        ['レベル4', '事業計画と物流：ERP']
      ],
      pitfalls: [
        'ERPやクラウドのアプリにPLCを直接読ませ、間のレベルを飛ばす。',
        '要約しか必要ないシステムに高速の生データを送る。',
        'センサーからERPまで1つのチームが全部持つと思い込む。'
      ],
      uses: [
        'IIoTプロジェクトの最初の週に階層図を描き、すべてのインターフェースを見つける。',
        'どのシステムがデータの「持ち主」かを決める（例：数量はMESが持つ）。',
        '階層に沿ってネットワークのゾーンを計画する。'
      ],
      interview: [
        { q: 'データはなぜ上のレベルへ行くほど小さくなるのですか？', a: '上のレベルほど判断がゆっくりだからです。レベル1はミリ秒単位ですべての読み取りが必要ですが、ERPは1日の合計で足ります。各レベルが上のレベルのために要約します。' },
        { q: 'IIoTプラットフォームはどこにつなぎますか？', a: '普通はエッジゲートウェイやヒストリアンを通してレベル2か3につなぎ、PLCのプログラムには直接つなぎません。制御を乱さず、各レベルの担当者が合意できるからです。' }
      ]
    },
    'smf-plc-ladder': {
      facts: [
        ['PLC', 'プログラマブルロジックコントローラ：スキャンサイクルで機械を制御する頑丈なコンピュータ'],
        ['IEC 61131-3', 'PLC言語の規格：ラダー図、ファンクションブロック図、ストラクチャードテキストなど'],
        ['接点 / コイル', 'ラダーの1行にある条件（入力や内部ビット）と結果（出力や内部ビット）'],
        ['自己保持', '起動と並列にコイル自身の接点を置き、起動を離しても出力をオンに保つこと'],
        ['タグ', 'IIoTシステムが読める、Motor_M1_Runのような名前つきのPLC変数']
      ],
      pitfalls: [
        '入力が変わった瞬間に出力が変わると考える：変わるのは次のスキャン。',
        '普通のPLCロジックを安全機能として扱う。安全には認証された安全機器が必要。',
        '制御技術者の承認なしに、IIoTソフトからPLCのタグに書き込む。'
      ],
      uses: [
        'OEEを計算するために、PLCから運転、異常、数量のビットを読む。',
        'アラームを出す行を読んで、そのアラームを理解する。',
        'ゲートウェイをつなぐ前に、制御技術者とタグ一覧を合意する。'
      ],
      interview: [
        { q: 'スキャンサイクルとは何ですか？', a: 'PLCのループです。すべての入力をメモリに読み、プログラムを上から下へ1回実行し、すべての出力を書き、普通は数ミリ秒ごとに繰り返します。' },
        { q: '起動を離したあともモーターが動き続けるのはなぜですか？', a: '自己保持です。モーター自身の接点が起動と並列に配線されているので、コイルが一度オンになると、停止が押されるか扉が開くまで回路を閉じたまま保ちます。' }
      ]
    }
  });
})();
