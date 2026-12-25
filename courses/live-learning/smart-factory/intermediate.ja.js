/* Industrial IoT & Smart Factory track: Intermediate lessons (level 'mid'): industrial protocols, edge vs cloud
 * with a reference architecture, historians and time-series data, OEE computed from machine signals.
 * Uses window.SMF from core.js. Classes and ids start with smf5- … smf8- (CSS: intermediate.css).
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var SMF = window.SMF;
  var tone = SMF.tone, moral = SMF.moral, node = SMF.node, num = SMF.num, pct = SMF.pct, near = SMF.near;
  var S = [];

  /* ======================= 5. Modbus, OPC UA and MQTT ======================= */
  var prL = [
    '# Modbus、OPC UA、MQTT',
    '現場からデータを取り出す3つの一般的な方法',
    '',
    '# Modbus（1979年から）',
    '- クライアントが機器をポーリング：「レジスタ40001–40004を送って」',
    '- 数値だけ：レジスタマップに40001 = 温度 × 10と書いてある',
    '- シンプルでどこにでもある。従来のModbusにはセキュリティがない',
    '',
    '# OPC UA',
    '- 情報モデルを持つクライアント–サーバー（とパブリッシュ–サブスクライブ）',
    '- Press1 › 温度 = 72.5 °C、単位、品質、タイムスタンプつき',
    '- 組み込みのセキュリティ：証明書、署名、暗号化',
    '',
    '# MQTT',
    '- 機器がブローカーにパブリッシュし、アプリがトピックをサブスクライブ',
    '- トピック：kitaura/plant1/press1/temperature',
    '- 軽く、弱いネットワークに強い。ペイロードの形式は自由',
    '',
    '# どう組み合わせるか',
    '- 機械ではModbus → エッジではOPC UA → クラウドへはMQTT',
    '- 100タグを毎秒ポーリング = 100回の読み取り。変化時のMQTT = 12メッセージ'
  ];
  var prAt = SMF.finder(prL, 'smf-protocols');
  var REG = 725, SCALE = 10, TAGS = 100, CHANGED = 0.12;
  var MSGS = Math.round(TAGS * CHANGED);
  if (REG / SCALE !== 72.5 || MSGS !== 12) throw new Error('smf-protocols: data drifted');
  var REGS = [['40001', '725'], ['40002', '1'], ['40003', '1834'], ['40004', '0']];
  S.push({
    level: 'mid', id: 'smf-protocols', title: 'Modbus、OPC UA、MQTT', pillar: '接続', file: 'protocols.md',
    tag: 'Modbusは<b>生の数値</b>を、OPC UAは<b>意味</b>を、MQTTはメッセージを<b>多くの受け手</b>に運びます。',
    code: prL.join('\n'),
    html:
      svg(wire('smf5-w0', 'M170 335 L200 335', { cls: 'smf-blue', marker: 'm-arrow' }) + wire('smf5-w1', 'M350 335 L380 335', { cls: 'smf-blue', marker: 'm-arrow' })) +
      I('smf5-mb', 20, 10, '<div class="hd">Modbus</div><div class="smf5-pair"><span class="chip" id="smf5-mbc">クライアント</span><span class="chip" id="smf5-mbp">PLC</span></div>' +
        '<div class="smf-cap hidden" id="smf5-mbq">40001–40004を読む</div>' +
        '<div class="smf5-regs hidden" id="smf5-mbt">' + REGS.map(function (r) { return '<span>' + r[0] + '</span><b>' + r[1] + '</b>'; }).join('') + '</div>' +
        '<div class="field hidden" id="smf5-mbm"><i>40001 ÷ 10</i><b>72.5 °C</b></div>' +
        '<div class="smf-chips hidden" id="smf5-mbs"><span class="chip red">セキュリティ機能なし</span></div>', { w: 240, cls: 'card gray hidden' }) +
      I('smf5-ua', 280, 10, '<div class="hd">OPC UA</div><div class="smf5-pair"><span class="chip" id="smf5-uac">クライアント</span><span class="chip" id="smf5-uas">サーバー</span></div>' +
        '<div class="smf5-tree hidden" id="smf5-uat"><div>Press1</div><div class="smf5-t1">温度 <b>72.5 °C</b></div>' +
        '<div class="smf5-t2">単位：°C · 品質：Good</div><div class="smf5-t2">時刻：09:00:01</div><div class="smf5-t1">状態 <b>運転中</b></div></div>' +
        '<div class="smf-chips hidden" id="smf5-uasec"><span class="chip green">証明書、署名、暗号化</span></div>', { w: 240, cls: 'card blue hidden' }) +
      I('smf5-mq', 540, 10, '<div class="hd">MQTT</div><div class="smf5-pair"><span class="chip" id="smf5-mqp">センサー</span><span class="chip amber" id="smf5-mqb">ブローカー</span></div>' +
        '<div class="smf5-subs hidden" id="smf5-mqs"><span class="chip" id="smf5-mqs0">ダッシュボード</span><span class="chip" id="smf5-mqs1">ヒストリアン</span><span class="chip" id="smf5-mqs2">AIモデル</span></div>' +
        '<div class="smf5-topic hidden" id="smf5-mqt">kitaura/plant1/press1/temperature</div>' +
        '<div class="smf-chips hidden" id="smf5-mqc"><span class="chip amber">軽い。ペイロードは自分で決める</span></div>', { w: 240, cls: 'card amber hidden' }) +
      node('smf5-n0', 20, 310, '加工', 'Modbus', 150, 'gray') + node('smf5-n1', 200, 310, 'エッジ', 'OPC UA', 150, 'blue') +
      node('smf5-n2', 380, 310, 'クラウド', 'MQTT', 150, 'amber') +
      I('smf5-cmp', 550, 300, '<div class="hd">100タグ、毎秒</div>' + SMF.bar('smf5-b0', 'ポーリング', 'gray', 78) + SMF.bar('smf5-b1', '変化時', 'amber', 78),
        { w: 230, cls: 'card gray hidden' }) +
      moral('smf5-moral', 'Modbus：数値 · OPC UA：意味 · MQTT：届く範囲'),
    steps: [
      { line: prAt('# Modbus、OPC UA、MQTT', '現場からデータを取り出す3つの一般的な方法'),
        say: '機械はたくさんのプロトコルを話します。IIoTで特に重要なのは<b>Modbus</b>、<b>OPC UA</b>、<b>MQTT</b>の3つです。',
        run: function (a) { a.show('smf5-mb smf5-ua smf5-mq'); }, wait: 3200 },
      { line: prAt('# Modbus（1979年から）', '- クライアントが機器をポーリング：「レジスタ40001–40004を送って」'),
        say: 'Modbusは古く、どこにでもあります。クライアントが<b>ポーリング</b>します。「レジスタ40001から40004を送って」と頼むと、PLCが4つの数値で答えます。',
        run: function (a) {
          a.show('smf5-mbq'); a.send('smf5-mbc', 'smf5-mbp', '読む', '');
          a.later(800, function () { a.send('smf5-mbp', 'smf5-mbc', '725, 1…', 'ok'); a.show('smf5-mbt'); });
        }, wait: 3800 },
      { line: prAt('- 数値だけ：レジスタマップに40001 = 温度 × 10と書いてある'),
        say: '答えはただの<b>725</b>です。別のレジスタマップを見て初めて、温度 × 10、つまり<b>72.5 °C</b>だとわかります。',
        run: function (a) { a.show('smf5-mbm'); a.flash('smf5-mbm'); }, wait: 3800 },
      { line: prAt('- シンプルでどこにでもある。従来のModbusにはセキュリティがない'),
        say: '従来のModbusには<b>ログインも暗号化もありません</b>。ネットワーク上の誰でもレジスタを読み、書き込むことさえできます。',
        run: function (a) { a.show('smf5-mbs'); }, wait: 3400 },
      { line: prAt('# OPC UA', '- 情報モデルを持つクライアント–サーバー（とパブリッシュ–サブスクライブ）', '- Press1 › 温度 = 72.5 °C、単位、品質、タイムスタンプつき'),
        say: 'OPC UAは数値だけでなく<b>意味</b>を送ります。閲覧できるモデルの中で、Press1 › 温度が72.5 °Cで、単位、品質、時刻もついています。',
        run: function (a) { a.show('smf5-uat'); a.send('smf5-uac', 'smf5-uas', '閲覧', ''); }, wait: 4000 },
      { line: prAt('- 組み込みのセキュリティ：証明書、署名、暗号化'),
        say: 'OPC UAには<b>セキュリティが組み込まれています</b>。双方が証明書で身元を示し、メッセージに署名や暗号化ができます。',
        run: function (a) { a.show('smf5-uasec'); }, wait: 3400 },
      { line: prAt('# MQTT', '- 機器がブローカーにパブリッシュし、アプリがトピックをサブスクライブ', '- トピック：kitaura/plant1/press1/temperature'),
        say: 'MQTTは<b>パブリッシュ–サブスクライブ</b>です。センサーはブローカーに1回送るだけで、トピックを購読するすべてのアプリがコピーを受け取ります。',
        run: function (a) {
          a.show('smf5-mqs smf5-mqt'); a.send('smf5-mqp', 'smf5-mqb', '72.5', 'ok');
          [0, 1, 2].forEach(function (k) { a.later(800 + 150 * k, function () { a.send('smf5-mqb', 'smf5-mqs' + k, '72.5', 'ok'); }); });
        }, wait: 4000 },
      { line: prAt('- 軽く、弱いネットワークに強い。ペイロードの形式は自由'),
        say: 'MQTTは軽く、弱いネットワークにも強いです。ただしペイロードの意味は決めないので、チームで<b>形式を合意</b>する必要があります。',
        run: function (a) { a.show('smf5-mqc'); }, wait: 3600 },
      { line: prAt('# どう組み合わせるか', '- 機械ではModbus → エッジではOPC UA → クラウドへはMQTT', '- 100タグを毎秒ポーリング = 100回の読み取り。変化時のMQTT = 12メッセージ'),
        say: '3つは<b>組み合わせて</b>使います。機械でModbus、エッジでOPC UA、クラウドへMQTT。変化だけを送ると、100回の読み取りが12メッセージになりました。',
        run: function (a) {
          a.show('smf5-n0 smf5-n1 smf5-n2 smf5-cmp'); a.draw('smf5-w0 smf5-w1');
          a.css('smf5-b0-f', 'width', '100%'); a.text('smf5-b0-v', TAGS + '/s');
          a.css('smf5-b1-f', 'width', (CHANGED * 100) + '%'); a.text('smf5-b1-v', MSGS + '/s');
        }, wait: 4200 },
      { line: prAt('# どう組み合わせるか'),
        say: '用途で選びます。古い機器からは<b>数値</b>、エッジでは<b>意味</b>、多くの利用者へは<b>届く範囲</b>です。',
        run: function (a) { a.show('smf5-moral'); }, wait: 3400 }
    ]
  });

  /* ======================= 6. Edge, Cloud and a Reference Architecture ======================= */
  var ecL = [
    '# エッジ、クラウド、参照アーキテクチャ',
    '北浦第1工場：プレス8台、1,200タグ',
    '',
    '# エッジ：機械の近く',
    '- すばやい判断（100 ms未満）、インターネットが切れても動く',
    '- 送る前にフィルタして要約する',
    '',
    '# 数字',
    '- 生データ：1,200タグ × 毎秒10回 = 毎秒12,000値',
    '- エッジは1分平均を送る：毎分1,200値',
    '- 送るデータは600分の1',
    '',
    '# 参照アーキテクチャ',
    '- 機械 → PLC → エッジゲートウェイ（OPC UAクライアント）',
    '- エッジ → 工場ヒストリアン、そして → MQTTブローカー → クラウドのデータレイク',
    '- OTとITの間にDMZ。接続はOT側から始める',
    '- MESとダッシュボードはPLCではなくヒストリアンを読む',
    '',
    '# クラウド：遠くて、とても大きい',
    '- 工場をまたぐ分析、AIモデルの学習、何年分もの保存',
    '',
    '# 回線が切れたとき',
    '- エッジがデータをためて後で送る（ストア＆フォワード）',
    '',
    '# 経験則',
    '- 制御はエッジに、学習はクラウドで'
  ];
  var ecAt = SMF.finder(ecL, 'smf-edge-cloud');
  var ETAGS = 1200, EHZ = 10, RAWS = ETAGS * EHZ, RAWMIN = RAWS * 60, SENT = ETAGS, RATIO = RAWMIN / SENT;
  if (RAWS !== 12000 || RATIO !== 600) throw new Error('smf-edge-cloud: data drifted');
  var region = function (id, x, w, label) {
    return I(id, x, 14, '<span class="region-l">' + label + '</span>', { w: w, h: 246, cls: 'region hidden' });
  };
  S.push({
    level: 'mid', id: 'smf-edge-cloud', title: 'エッジ、クラウド、参照アーキテクチャ', pillar: 'アーキテクチャ', file: 'edge-cloud.md',
    tag: '<b>エッジ</b>はすばやく動いてフィルタし、<b>クラウド</b>は工場をまたいで学びます。その間にDMZがあります。',
    code: ecL.join('\n'),
    html:
      region('smf6-zot', 10, 400, 'OT · 工場の現場') + region('smf6-zdmz', 418, 94, 'DMZ') + region('smf6-zit', 520, 270, 'ITとクラウド') +
      svg(
        wire('smf6-w0', 'M128 72 L150 72', { cls: 'smf-blue', marker: 'm-arrow' }) +
        wire('smf6-w1', 'M253 72 L278 72', { cls: 'smf-blue', marker: 'm-arrow' }) +
        wire('smf6-loop', 'M278 92 L253 92', { cls: 'smf-green', marker: 'm-arrow' }) +
        wire('smf6-w2', 'M335 102 L335 156', { cls: 'smf-blue', marker: 'm-arrow' }) +
        wire('smf6-w3', 'M278 186 L253 186', { cls: 'smf-purple', marker: 'm-arrow' }) +
        wire('smf6-w4', 'M393 80 L428 80', { cls: 'smf-blue', marker: 'm-arrow' }) +
        wire('smf6-w5', 'M504 80 L533 80', { cls: 'smf-blue', marker: 'm-arrow' }) +
        wire('smf6-w6', 'M645 72 L665 72', { cls: 'smf-blue', marker: 'm-arrow' }) +
        wire('smf6-w7', 'M590 102 L640 156', { cls: 'smf-blue', marker: 'm-arrow' })) +
      node('smf6-press', 22, 46, 'プレス ×8', '1,200タグ', 106, 'gray') +
      node('smf6-plc', 150, 46, 'PLCs', 'レベル1', 103, 'gray') +
      node('smf6-edge', 278, 46, 'エッジゲートウェイ', 'OPC UAクライアント', 115, 'blue') +
      node('smf6-hist', 278, 158, '工場ヒストリアン', '時系列', 115, 'purple') +
      node('smf6-mes', 120, 158, 'MES、ダッシュボード', 'ヒストリアンを読む', 133, 'purple') +
      node('smf6-fw', 428, 54, 'ファイアウォール', '外向きのみ', 76, 'red') +
      node('smf6-brk', 533, 46, 'MQTTブローカー', 'クラウド', 112, 'amber') +
      node('smf6-lake', 665, 46, 'データレイク', '何年分ものデータ', 115, 'green') +
      node('smf6-ai', 590, 158, '分析、AI', '工場をまたいで', 140, 'green') +
      I('smf6-num', 20, 276, '<div class="hd">データ量</div>' +
        '<div class="field"><i>生データ：1,200タグ × 毎秒10回</i><b id="smf6-raw"></b></div>' +
        '<div class="field hidden" id="smf6-sentf"><i>送信：1分平均</i><b id="smf6-sent"></b></div>' +
        '<div class="field hidden" id="smf6-ratf"><i>送るデータの削減</i><b id="smf6-rat"></b></div>', { w: 390, cls: 'card blue hidden' }) +
      I('smf6-buf', 430, 276, '<div class="hd">インターネット断</div><div class="smf-txt">エッジは制御を動かし続け、データを<b>ためて</b>おき、回線が戻ったら送ります。</div>',
        { w: 350, cls: 'card red hidden' }) +
      moral('smf6-moral', '制御はエッジで、学習はクラウドで'),
    steps: [
      { line: ecAt('# エッジ、クラウド、参照アーキテクチャ', '北浦第1工場：プレス8台、1,200タグ'),
        say: '北浦第1工場には8台のプレスがあり、PLCに<b>1,200タグ</b>（名前つきの信号）があります。そのデータはどこへ送るべきでしょうか？',
        run: function (a) { a.show('smf6-zot smf6-press smf6-plc'); a.draw('smf6-w0'); }, wait: 3400 },
      { line: ecAt('# エッジ：機械の近く', '- すばやい判断（100 ms未満）、インターネットが切れても動く'),
        say: '<b>エッジゲートウェイ</b>は機械の横に置く小さなコンピュータです。100 ms未満で応答し、インターネットを必要としません。',
        run: function (a) { a.show('smf6-edge'); a.draw('smf6-w1 smf6-loop'); }, wait: 3600 },
      { line: ecAt('# 数字', '- 生データ：1,200タグ × 毎秒10回 = 毎秒12,000値'),
        say: '毎秒10回読むと、1,200タグで<b>毎秒12,000値</b>になります。すべてをクラウドに送るのは遅く、費用もかかります。',
        run: function (a) { a.show('smf6-num'); a.set('smf6-raw', num(RAWS) + '/s'); }, wait: 3600 },
      { line: ecAt('- 送る前にフィルタして要約する', '- エッジは1分平均を送る：毎分1,200値', '- 送るデータは600分の1'),
        say: 'エッジが<b>要約</b>します。1タグにつき毎分1つの平均で、720,000値ではなく1,200値です。<b>600分の1</b>です。',
        run: function (a) {
          a.show('smf6-sentf smf6-ratf'); a.set('smf6-sent', num(SENT) + '/分'); a.set('smf6-rat', RATIO + '×');
        }, wait: 4000 },
      { line: ecAt('# 参照アーキテクチャ', '- 機械 → PLC → エッジゲートウェイ（OPC UAクライアント）', '- エッジ → 工場ヒストリアン、そして → MQTTブローカー → クラウドのデータレイク'),
        say: '全体像です。エッジは工場内の<b>ヒストリアン</b>に書き込み、要約をMQTTでクラウドに送ります。',
        run: function (a) {
          a.show('smf6-hist smf6-zit smf6-brk smf6-lake'); a.draw('smf6-w2 smf6-w6');
          a.show('smf6-zdmz'); a.draw('smf6-w4 smf6-w5');
        }, wait: 4000 },
      { line: ecAt('- OTとITの間にDMZ。接続はOT側から始める'),
        say: 'OTとITの間には<b>DMZ</b>とファイアウォールがあります。接続は工場側から始めるので、外からPLCに直接届く人はいません。',
        run: function (a) { a.show('smf6-fw'); a.flash('smf6-fw'); a.send('smf6-edge', 'smf6-brk', '外向き', 'ok'); }, wait: 4000 },
      { line: ecAt('- MESとダッシュボードはPLCではなくヒストリアンを読む'),
        say: 'MESとダッシュボードはPLCではなく<b>ヒストリアン</b>を読むので、重いレポートが機械の制御を遅くすることはありません。',
        run: function (a) { a.show('smf6-mes'); a.draw('smf6-w3'); }, wait: 3600 },
      { line: ecAt('# クラウド：遠くて、とても大きい', '- 工場をまたぐ分析、AIモデルの学習、何年分もの保存'),
        say: '<b>クラウド</b>は大きいけれど遠い場所です。工場を比べ、何年分ものデータでAIモデルを学習し、そのモデルをエッジに戻します。',
        run: function (a) { a.show('smf6-ai'); a.draw('smf6-w7'); }, wait: 3800 },
      { line: ecAt('# 回線が切れたとき', '- エッジがデータをためて後で送る（ストア＆フォワード）'),
        say: 'インターネット回線が切れます。制御はエッジで続き、エッジはデータを<b>ためて</b>、回線が戻ったら送ります。',
        run: function (a) { a.show('smf6-buf'); a.rm('smf6-w5', 'smf-blue'); a.add('smf6-w5', 'smf-red'); tone(a, 'smf6-edge', 'green'); }, wait: 3800 },
      { line: ecAt('# 経験則', '- 制御はエッジに、学習はクラウドで'),
        say: '経験則：<b>速さや安全</b>が必要なものはエッジに、<b>規模</b>が必要なものはクラウドに置きます。',
        run: function (a) { a.hide('smf6-buf'); a.rm('smf6-w5', 'smf-red'); a.add('smf6-w5', 'smf-blue'); a.show('smf6-moral'); }, wait: 3600 }
    ]
  });

  /* ======================= 7. Historians and Time-Series Data ======================= */
  var hsL = [
    '# ヒストリアンと時系列データ',
    'プレス3のタグP3.OilTemp、毎秒読み取り',
    '',
    '# 1件のレコード',
    '- タグ、タイムスタンプ、値、品質',
    '- P3.OilTemp · 09:00:01 · 60.2 °C · Good',
    '',
    '# 量',
    '- 毎秒1回の読み取り = 1タグで1日86,400件',
    '- 1,200タグ = 1日103,680,000行',
    '',
    '# デッドバンド圧縮',
    '- 0.5 °Cより大きく動いたときだけ値を保存する',
    '- この1分：60件中6件を保存',
    '- 静かな日：86,400 → 2,160件を保存（97.5%削減）',
    '',
    '# 読み戻す',
    '- 保存した点の間を直線でつなぐ',
    '- 要約：1分ごとやシフトごとの最小、最大、平均',
    '',
    '# 品質フラグが大事',
    '- 壊れたセンサーが品質Badで0.0を送った',
    '- 含めると平均が62.2から61.2 °Cに下がる'
  ];
  var hsAt = SMF.finder(hsL, 'smf-historian');
  var NZ = [0, 0.15, -0.1, 0.2, -0.15, 0.05, 0.1, -0.2, 0.15, -0.05], BAD = 45, DB = 0.5;
  var V = []; for (var k = 0; k < 60; k++) V.push(Math.round((60 + 0.05 * k + (k >= 30 ? 1.5 : 0) + NZ[k % 10]) * 10) / 10);
  var KEPT = [0], lastV = V[0];
  for (k = 1; k < 60; k++) { if (k === BAD) continue; if (Math.abs(V[k] - lastV) > DB + 1e-9) { KEPT.push(k); lastV = V[k]; } }
  var GOODV = V.filter(function (v, i) { return i !== BAD; });
  var AVG = GOODV.reduce(function (s, v) { return s + v; }, 0) / GOODV.length;
  var AVGB = (GOODV.reduce(function (s, v) { return s + v; }, 0) + 0) / V.length;
  var MINV = Math.min.apply(null, GOODV), MAXV = Math.max.apply(null, GOODV);
  var DAYP = 86400, DAYK = 2160;
  if (KEPT.length !== 6 || AVG.toFixed(1) !== '62.2' || AVGB.toFixed(1) !== '61.2' || MINV !== 60 || MAXV !== 64.6 ||
      1200 * DAYP !== 103680000 || (1 - DAYK / DAYP) !== 0.975 || V[1] !== 60.2) throw new Error('smf-historian: data drifted');
  /* chart: 60 points, x 40..512, y for 59..65 °C over 190..10 */
  var CX = function (i) { return 40 + i * 8; }, CY = function (v) { return 190 - (v - 59) / 6 * 180; };
  var chartSvg = '<svg class="smf-chart" width="500" height="216" viewBox="0 0 500 216">' +
    [59, 61, 63, 65].map(function (t) { return '<line class="smf-grid" x1="36" x2="520" y1="' + CY(t) + '" y2="' + CY(t) + '"/><text x="6" y="' + (CY(t) + 4) + '">' + t + '</text>'; }).join('') +
    '<path class="smf-ax" d="M36 6 L36 200 L520 200"/><text x="440" y="214">60 s</text>' +
    '<polyline id="smf7-trend" class="smf7-trend smf-off" points="' + KEPT.map(function (i) { return CX(i) + ',' + CY(V[i]); }).join(' ') + ' ' + CX(59) + ',' + CY(V[KEPT[KEPT.length - 1]]) + '"/>' +
    V.map(function (v, i) {
      if (i === BAD) return '<circle id="smf7-bad" class="smf7-pt smf7-badpt smf-off" cx="' + CX(i) + '" cy="200" r="4.5"/>';
      return '<circle id="smf7-p' + i + '" class="smf7-pt smf-off' + (KEPT.indexOf(i) >= 0 ? ' smf7-k' : '') + '" cx="' + CX(i) + '" cy="' + CY(v) + '" r="2.6"/>';
    }).join('') + '</svg>';
  var allPts = V.map(function (v, i) { return i === BAD ? 'smf7-bad' : 'smf7-p' + i; }).filter(function (id) { return id !== 'smf7-bad'; });
  S.push({
    level: 'mid', id: 'smf-historian', title: 'ヒストリアンと時系列データ', pillar: 'データ', file: 'historian.md',
    tag: 'ヒストリアンは<b>タグ、時刻、値、品質</b>を何年も保存し、変わらない部分を圧縮します。',
    code: hsL.join('\n'),
    html:
      I('smf7-rec', 20, 10, '<div class="smf7-row"><span><i>タグ</i>P3.OilTemp</span><span><i>タイムスタンプ</i>09:00:01</span>' +
        '<span><i>値</i>60.2 °C</span><span><i>品質</i>Good</span></div>', { w: 760, cls: 'card purple hidden' }) +
      I('smf7-chart', 20, 82, '<div class="hd">P3.OilTemp · 1分間</div>' + chartSvg +
        '<div class="smf-cap" id="smf7-cap">60件の読み取り</div>', { w: 520, cls: 'card gray hidden' }) +
      I('smf7-vol', 560, 82, '<div class="hd">量</div><div class="field"><i>1タグ、1日</i><b>' + num(DAYP) + '</b></div>' +
        '<div class="field"><i>1,200タグ、1日</i><b>' + num(1200 * DAYP) + '</b></div>', { w: 220, cls: 'card blue hidden' }) +
      I('smf7-cmp', 560, 212, '<div class="hd">デッドバンド ±0.5 °C</div><div class="field"><i>静かな日</i><b>' + num(DAYK) + '</b></div>' +
        '<div class="field"><i>削減</i><b>' + pct(1 - DAYK / DAYP) + '</b></div>', { w: 220, cls: 'card amber hidden' }) +
      I('smf7-agg', 560, 212, '<div class="hd">この1分</div><div class="field"><i>最小 · 最大</i><b>' + MINV.toFixed(1) + ' · ' + MAXV.toFixed(1) + '</b></div>' +
        '<div class="field"><i>平均（Goodのみ）</i><b id="smf7-avg">' + AVG.toFixed(1) + ' °C</b></div>' +
        '<div class="field hidden" id="smf7-avgbf"><i>Badの値を含めると</i><b class="smf7-redv">' + AVGB.toFixed(1) + ' °C</b></div>', { w: 220, cls: 'card green hidden' }) +
      I('smf7-badl', 400, 280, '0.0 · Bad', { cls: 'smf-tag red hidden' }) +
      moral('smf7-moral', '保存は少なく、意味は残し、品質フラグを信じる'),
    steps: [
      { line: hsAt('# ヒストリアンと時系列データ', '# 1件のレコード', '- タグ、タイムスタンプ、値、品質', '- P3.OilTemp · 09:00:01 · 60.2 °C · Good'),
        say: '<b>ヒストリアン</b>は機械の信号のためのデータベースです。各レコードはタグ、タイムスタンプ、値、品質の4つでできています。',
        run: function (a) { a.show('smf7-rec'); }, wait: 3600 },
      { line: hsAt('プレス3のタグP3.OilTemp、毎秒読み取り'),
        say: 'プレス3の油温を<b>毎秒</b>読んだ1分間です。60件の読み取りがゆっくり上がり、30 sで段差があります。',
        run: function (a) { a.show('smf7-chart'); a.rm(allPts, 'smf-off'); }, wait: 3600 },
      { line: hsAt('# 量', '- 毎秒1回の読み取り = 1タグで1日86,400件', '- 1,200タグ = 1日103,680,000行'),
        say: '1タグで1日<b>86,400</b>件です。1,200タグの工場では1日<b>1億</b>行を超えます。',
        run: function (a) { a.show('smf7-vol'); }, wait: 3600 },
      { line: hsAt('# デッドバンド圧縮', '- 0.5 °Cより大きく動いたときだけ値を保存する', '- この1分：60件中6件を保存'),
        say: 'だからヒストリアンは<b>圧縮</b>します。デッドバンド0.5 °Cなら、それより大きく動いた読み取りだけを保存します。ここでは60件中6件です。',
        run: function (a) {
          a.add(allPts, 'smf7-dim'); a.rm(KEPT.map(function (i) { return 'smf7-p' + i; }), 'smf7-dim');
          a.text('smf7-cap', KEPT.length + ' / 60件を保存');
        }, wait: 4000 },
      { line: hsAt('- 静かな日：86,400 → 2,160件を保存（97.5%削減）'),
        say: '静かな日には、同じルールで86,400件中<b>2,160</b>件だけが残ります。保存量は97.5%減り、失う情報はほとんどありません。',
        run: function (a) { a.show('smf7-cmp'); }, wait: 3600 },
      { line: hsAt('# 読み戻す', '- 保存した点の間を直線でつなぐ'),
        say: '読み戻すとき、ヒストリアンは保存した点の間を<b>直線</b>でつなぎます。省いた読み取りはどれも線から0.5 °C以内です。',
        run: function (a) { a.rm('smf7-trend', 'smf-off'); }, wait: 3800 },
      { line: hsAt('- 要約：1分ごとやシフトごとの最小、最大、平均'),
        say: 'レポートが生の点を求めることはまれです。1分、シフト、ロットごとの最小、最大、平均といった<b>要約</b>を求めます。',
        run: function (a) { a.hide('smf7-cmp'); a.show('smf7-agg'); }, wait: 3600 },
      { line: hsAt('# 品質フラグが大事', '- 壊れたセンサーが品質Badで0.0を送った', '- 含めると平均が62.2から61.2 °Cに下がる'),
        say: '45 sに緩んだケーブルが<b>0.0、品質Bad</b>を送りました。含めると平均がまる1度下がります。まず品質でフィルタします。',
        run: function (a) { a.rm('smf7-bad', 'smf-off'); a.show('smf7-badl smf7-avgbf'); }, wait: 4000 },
      { line: hsAt('# 品質フラグが大事'),
        say: 'よいヒストリアンの使い方：<b>賢く圧縮</b>し、レポート用に要約し、品質フラグを決して無視しないことです。',
        run: function (a) { a.show('smf7-moral'); }, wait: 3400 }
    ]
  });

  /* ======================= 8. OEE from Machine Signals ======================= */
  var oeL = [
    '# 機械の信号からOEEを計算する',
    'プレス3、1シフト、PLCから直接のデータ',
    '',
    '# 始めるには4つの信号で十分',
    '- Running（オン/オフ）、Fault（オン/オフ）、PartCount、RejectCount',
    '',
    '# 信号を状態に変える',
    '- 5分以上の停止 = ダウンタイム、それより短い = チョコ停',
    '- 計画450分、停止50分 → 稼働時間400分',
    '',
    '# 時間稼働率 = 稼働 ÷ 計画',
    '- 400 ÷ 450 = 88.9%',
    '# 性能稼働率 = 理想サイクル × 数量 ÷ 稼働',
    '- 0.5 min × 720 = 360 ÷ 400 = 90%',
    '- 足りない40分 = 30 sのチョコ停80回',
    '# 良品率 = 良品 ÷ 数量',
    '- (720 − 18) ÷ 720 = 97.5%',
    '# OEE',
    '- 88.9% × 90% × 97.5% = 78%',
    '- 検算：良品702 × 0.5分 ÷ 450分 = 78%',
    '',
    '# 紙の記録では86.7%',
    '- 長い停止は記録したが、チョコ停は記録しなかった'
  ];
  var oeAt = SMF.finder(oeL, 'smf-oee-signals');
  var PLAN = 450, DOWNS = [[120, 30], [300, 20]], CYC = 0.5, COUNT = 720, REJ = 18, MICRO = 80, MICROS = 0.5;
  var DOWN = DOWNS.reduce(function (s, d) { return s + d[1]; }, 0), RUN = PLAN - DOWN, GOOD = COUNT - REJ;
  var AV = RUN / PLAN, PF = CYC * COUNT / RUN, QL = GOOD / COUNT, OEE = AV * PF * QL, PAPER = AV * QL;
  if (DOWN !== 50 || RUN !== 400 || !near(PF, 0.9) || !near(QL, 0.975) || !near(OEE, 0.78) || !near(GOOD * CYC / PLAN, 0.78) ||
      MICRO * MICROS !== RUN - CYC * COUNT || pct(AV) !== '88.9%' || pct(PAPER) !== '86.7%') throw new Error('smf-oee-signals: data drifted');
  /* timeline 1 px per minute; minor stops every 5 run-minutes */
  var runToClock = function (r) { var t = r; DOWNS.forEach(function (d) { if (t >= d[0]) t += d[1]; }); return t; };
  var ticks = ''; for (var m = 0; m < MICRO; m++) ticks += '<i style="left:' + runToClock(2.5 + m * 5).toFixed(1) + 'px"></i>';
  var sig = function (k, label, val) { return '<div class="field"><i>' + label + '</i><b id="smf8-s' + k + '">' + val + '</b></div>'; };
  S.push({
    level: 'mid', id: 'smf-oee-signals', title: '機械の信号からOEEを計算する', pillar: 'KPI', file: 'oee-signals.md',
    tag: '4つのPLC信号から、紙の記録が見逃すチョコ停まで含めた正直な<b>OEE</b>が得られます。',
    code: oeL.join('\n'),
    html:
      I('smf8-sig', 20, 10, '<div class="hd">PLC信号 · プレス3</div>' + sig(0, 'Running', '1') + sig(1, 'Fault', '0') +
        sig(2, 'PartCount', num(COUNT)) + sig(3, 'RejectCount', REJ), { w: 240, cls: 'card gray hidden' }) +
      I('smf8-tl', 280, 10, '<div class="hd">シフトのタイムライン · 450分</div><div class="smf8-bar" id="smf8-bar">' +
        DOWNS.map(function (d, k) { return '<b class="smf8-down" id="smf8-d' + k + '" style="left:' + d[0] + 'px;width:' + d[1] + 'px"></b>'; }).join('') +
        '<span class="smf8-ticks" id="smf8-ticks">' + ticks + '</span></div>' +
        '<div class="smf8-key"><span class="smf8-kr">稼働</span><span class="smf8-kd">停止 ≥ 5分</span><span class="smf8-km">チョコ停</span></div>',
        { w: 500, cls: 'card blue hidden' }) +
      I('smf8-g', 20, 176, '<div class="hd">OEEの計算結果</div>' + SMF.bar('smf8-a', '時間稼働率', 'blue', 104) + SMF.bar('smf8-p', '性能稼働率', 'purple', 104) +
        SMF.bar('smf8-q', '良品率', 'green', 104) + SMF.bar('smf8-o', 'OEE', 'amber', 104), { w: 470, cls: 'card gray hidden' }) +
      I('smf8-paper', 510, 176, '<div class="hd">紙の記録 対 PLC</div><div class="field"><i>紙（チョコ停なし）</i><b>' + pct(PAPER) + '</b></div>' +
        '<div class="field"><i>信号から</i><b>' + pct(OEE) + '</b></div><div class="smf-txt">40分の差は30 sの停止80回に隠れていました。</div>',
        { w: 270, cls: 'card red hidden' }) +
      moral('smf8-moral', '記憶ではなく信号で測る'),
    steps: [
      { line: oeAt('# 機械の信号からOEEを計算する', '# 始めるには4つの信号で十分', '- Running（オン/オフ）、Fault（オン/オフ）、PartCount、RejectCount'),
        say: 'OEE（設備総合効率）はPLCから直接計算できます。運転、異常、2つのカウンタの<b>4つの信号</b>で十分です。',
        run: function (a) { a.show('smf8-sig'); }, wait: 3600 },
      { line: oeAt('プレス3、1シフト、PLCから直接のデータ'),
        say: 'Running信号がシフトを<b>タイムライン</b>として描きます。計画450分を1本のバーに、1分を1ピクセルで表します。',
        run: function (a) { a.show('smf8-tl'); }, wait: 3400 },
      { line: oeAt('# 信号を状態に変える', '- 5分以上の停止 = ダウンタイム、それより短い = チョコ停', '- 計画450分、停止50分 → 稼働時間400分'),
        say: 'ルールが信号を<b>状態</b>に変えます。5分以上の停止はダウンタイムです。2回の停止で50分、稼働時間は400分残ります。',
        run: function (a) { a.add('smf8-bar', 'smf8-show-down'); a.text('smf8-s0', '0'); a.text('smf8-s1', '1'); }, wait: 4000 },
      { line: oeAt('# 時間稼働率 = 稼働 ÷ 計画', '- 400 ÷ 450 = 88.9%'),
        say: '<b>時間稼働率</b> = 稼働時間 ÷ 計画時間 = 400 ÷ 450 = <b>88.9%</b>。',
        run: function (a) {
          a.text('smf8-s0', '1'); a.text('smf8-s1', '0');
          a.show('smf8-g'); a.css('smf8-a-f', 'width', pct(AV)); a.text('smf8-a-v', pct(AV));
        }, wait: 3400 },
      { line: oeAt('# 性能稼働率 = 理想サイクル × 数量 ÷ 稼働', '- 0.5 min × 720 = 360 ÷ 400 = 90%', '- 足りない40分 = 30 sのチョコ停80回'),
        say: '理想の0.5分で720個なら360分ですが、プレスは400分動きました。<b>性能稼働率90%</b>です。信号が理由を示します：80回の短い停止です。',
        run: function (a) { a.add('smf8-bar', 'smf8-show-ticks'); a.css('smf8-p-f', 'width', pct(PF)); a.text('smf8-p-v', pct(PF)); }, wait: 4200 },
      { line: oeAt('# 良品率 = 良品 ÷ 数量', '- (720 − 18) ÷ 720 = 97.5%'),
        say: '不良カウンタでは720個中18個が不良です。<b>良品率</b> = 702 ÷ 720 = <b>97.5%</b>。',
        run: function (a) { a.css('smf8-q-f', 'width', pct(QL)); a.text('smf8-q-v', pct(QL)); a.flash('smf8-s3'); }, wait: 3400 },
      { line: oeAt('# OEE', '- 88.9% × 90% × 97.5% = 78%', '- 検算：良品702 × 0.5分 ÷ 450分 = 78%'),
        say: '<b>OEE</b> = 88.9% × 90% × 97.5% = <b>78%</b>。検算：良品702個 × 0.5分で、450分のうち有効な時間は351分です。',
        run: function (a) { a.css('smf8-o-f', 'width', pct(OEE)); a.text('smf8-o-v', pct(OEE)); a.flash('smf8-o'); }, wait: 4000 },
      { line: oeAt('# 紙の記録では86.7%', '- 長い停止は記録したが、チョコ停は記録しなかった'),
        say: '作業者の紙の記録は<b>86.7%</b>でした。長い停止は記録しても、30 sの停止80回は記録していません。誰も書き留めないからです。',
        run: function (a) { a.show('smf8-paper'); }, wait: 4000 },
      { line: oeAt('- 足りない40分 = 30 sのチョコ停80回'),
        say: '自動計算のOEEは見栄えが悪くても<b>真実</b>で、最大の隠れた損失、チョコ停をまっすぐ指し示します。',
        run: function (a) { a.show('smf8-moral'); }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'smf-protocols': {
      facts: [
        ['Modbus RTU / TCP', 'シリアル回線またはEthernet上のModbus。レジスタとコイルをクライアントがポーリングする'],
        ['OPC UA (IEC 62541)', '情報モデルと組み込みセキュリティを持つ、プラットフォームに依存しない規格'],
        ['MQTT', 'OASIS標準のパブリッシュ–サブスクライブ型プロトコル。現行版は3.1.1と5'],
        ['Sparkplug B', '産業データ向けにMQTTのトピックとペイロードを定めるオープンな仕様'],
        ['フィールドバス / 産業用Ethernet', '機械の中で使われるPROFINET、EtherNet/IP、EtherCATなどのベンダー系列']
      ],
      pitfalls: [
        'レジスタマップなしでModbusのレジスタを読む：数値に意味がない。',
        'ITの利用者が届くネットワークに、ModbusやセキュリティのないOPC UAサーバーをさらす。',
        'チームごとに独自のMQTTトピック名とペイロードを作る。'
      ],
      uses: [
        '古い電力計や温度調節器をModbus TCPで読む。',
        'エッジゲートウェイがPLCのOPC UAサーバーを閲覧してタグを探す。',
        '機械の状態をMQTTで送り、ダッシュボード、ヒストリアン、AIサービスが同時に受け取る。'
      ],
      interview: [
        { q: '携帯回線上の5,000個のセンサーには、ポーリングとパブリッシュ–サブスクライブのどちらを使いますか？', a: 'パブリッシュ–サブスクライブ（MQTT）です。機器は変化時だけ1つのブローカーに送るので、各機器をポーリングするより帯域がずっと少なく、多くのアプリが購読できます。' },
        { q: 'OPC UAはModbusに何を加えますか？', a: '意味とセキュリティです。閲覧できるモデルの中に、単位、品質、タイムスタンプつきの名前と型のある変数があり、さらに認証と暗号化があります。' }
      ]
    },
    'smf-edge-cloud': {
      facts: [
        ['エッジゲートウェイ', '機械の近くでデータを集め、フィルタし、転送する産業用PC'],
        ['ストア＆フォワード', '障害の間データをローカルにためて、後で送ること'],
        ['DMZ', '共有サービス（例：ヒストリアンの複製）を置く、OTとITの間のネットワークゾーン'],
        ['データレイク', '多くのソースからの生データと要約データを置く、安くて大きなストレージ'],
        ['レイテンシ', '事象から反応までの遅れ。制御ループにはミリ秒が必要']
      ],
      pitfalls: [
        '平均だけを送る：短いピークや異常が消える。最小、最大、イベントも送る。',
        '制御の判断をクラウドに置く：ネットワーク障害でラインが止まる。',
        'インターネットからOTネットワークへの内向き接続を開ける。'
      ],
      uses: [
        '学習済みの異常検知モデルをエッジゲートウェイで動かし、クラウドで再学習する。',
        '5つの工場のOEEを1つのクラウドダッシュボードで比べる。',
        'インターネット障害の間も、ローカルのHMIと工場ヒストリアンで工場を動かし続ける。'
      ],
      interview: [
        { q: 'エッジに置くもの、クラウドに置くものは何ですか？', a: 'エッジ：速さや安全に関わるもの、オフラインでも動く必要があるもの、そしてフィルタ処理。クラウド：重い分析、モデルの学習、長期保存、工場をまたぐ見える化です。' },
        { q: '10 Hzで1,200タグは送るには多すぎます。どうしますか？', a: 'エッジで要約し（例：1分ごとの最小/最大/平均）、変化だけを送り、調査用に完全な解像度を工場ヒストリアンに残します。' }
      ]
    },
    'smf-historian': {
      facts: [
        ['ヒストリアン', '工場の信号のための時系列データベース：高速な書き込み、圧縮、何年分もの保存'],
        ['タグ', 'P3.OilTempのような名前つきの信号。すべてのレコードのキー'],
        ['デッドバンド', '決めた量より大きく変わったときだけ新しい値を保存する'],
        ['スウィングドア', '点の間の線が許容範囲に収まるように点を残す、ヒストリアンでよく使われる圧縮'],
        ['品質コード', 'ソースが各値と一緒に送るGood、Bad、Uncertain']
      ],
      pitfalls: [
        '本当の変化まで捨てるほど広いデッドバンド。センサーの精度からタグごとに決める。',
        '品質がBadやUncertainの値を平均する。',
        'タイムゾーンが混ざる、時計がずれる：すべてのソースを1つの時刻サーバーにそろえる。'
      ],
      uses: [
        '不良が作られた時刻前後のプレスの全信号を再生して、原因を調べる。',
        '1分ごとの要約をシフト報告やOEEに使う。',
        '予知保全モデルにきれいな学習データを渡す。'
      ],
      interview: [
        { q: '工場のデータを普通のリレーショナルデータベースに保存しないのはなぜですか？', a: '小規模ならできます。ただしヒストリアンは、毎秒何百万件もの書き込み、圧縮、補間や区間ごとの要約のような時間ベースの検索のために作られています。' },
        { q: 'デッドバンドはどう決めますか？', a: 'センサーの精度と、プロセス技術者が見る必要のあるものから始めます。センサーのノイズより小さい値は容量の無駄で、ずっと大きい値は本当の変化を隠します。' }
      ]
    },
    'smf-oee-signals': {
      facts: [
        ['OEE', '時間稼働率 × 性能稼働率 × 良品率 = 良品数 × 理想サイクルタイム ÷ 計画時間'],
        ['理想サイクルタイム', '部品1個の実証済みの最速時間。一度決めたら固定する'],
        ['チョコ停', '数分未満が多い短い停止。普通は性能の損失として数える'],
        ['状態モデル', '生の信号を運転、停止、チョコ停、待機などの状態に変えるルール'],
        ['TEEP', '計画時間だけでなく、暦の全時間に対して測るOEE']
      ],
      pitfalls: [
        '理想ではなく遅い「標準」サイクルタイムを使い、性能が完璧に見えてしまう。',
        '工場ごとにダウンタイムのしきい値を変えたうえで、OEEを比べる。',
        '時間の区切りが違う別システムから不良数を取る。'
      ],
      uses: [
        'ラインの画面に、毎分更新される自動OEEを出す。',
        '損失を分単位で順位づけし、次の改善テーマを選ぶ。',
        '改善が書類だけでなく、本当に性能を変えたかを確かめる。'
      ],
      interview: [
        { q: '手作業のOEEは87%、自動のOEEは78%です。どちらを信じますか？', a: '状態ルールと理想サイクルタイムを確認したうえで、自動のほうです。手作業の記録はたいていチョコ停を見逃し、数量を丸めるので、性能を高く見せます。' },
        { q: 'OEEにはどのPLC信号が必要ですか？', a: '運転状態、異常または停止理由、総部品カウンタ、不良（または良品）カウンタ、そしてMESからの計画スケジュールです。' }
      ]
    }
  });
})();
