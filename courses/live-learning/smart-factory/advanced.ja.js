/* Industrial IoT & Smart Factory track: Advanced lessons (level 'adv'): OT security with zones and conduits,
 * predictive maintenance, AI visual inspection, and a digital twin used to choose an investment.
 * Uses window.SMF from core.js. Classes and ids start with smf9- … smf12- (CSS: advanced.css).
 * Steps build on each other; a jump replays them with a.instant, so a deep link lands on the same picture.
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var SMF = window.SMF;
  var tone = SMF.tone, moral = SMF.moral, node = SMF.node, num = SMF.num, pct = SMF.pct, mil = SMF.mil, yen = SMF.yen, near = SMF.near;
  var S = [];

  /* ======================= 9. OT Security: Zones and Conduits ======================= */
  var scL = [
    '# OTセキュリティ：ゾーン、コンジット、IEC 62443',
    '北浦工業に届いた1通のフィッシングメール：どこまで広がるか？',
    '',
    '# フラットなネットワーク',
    '- 事務PC、サーバー、HMI、PLCが1つのネットワークを共有',
    '- 感染したノートPC 1台から64台すべての機器に届く',
    '',
    '# ゾーンとコンジット（IEC 62443）',
    '- ゾーン：同じセキュリティ要件を持つ資産のグループ',
    '- コンジット：2つのゾーンをつなぐ唯一の許可された経路',
    '- 事務 · DMZ · 監視 · 制御セル',
    '',
    '# 同じ攻撃、分割した場合',
    '- コンジットのファイアウォールがゾーンの境界でノートPCを止める',
    '- 届く機器：64 → 20',
    '',
    '# セキュリティレベル（SL 1–4）',
    '- SL 1：ミスや軽い誤用',
    '- SL 2：少ない資源での単純な攻撃',
    '- SL 3：OTシステムを知る熟練した攻撃者',
    '- SL 4：大きな資源を持つ熟練した攻撃者',
    '- 各ゾーンにリスクから目標レベルを決める',
    '',
    '# ルールが整いつつある',
    '- EUサイバーレジリエンス法：接続製品へのセキュリティ義務',
    '- 日本：経済産業省の工場システム向けセキュリティガイドライン',
    '',
    '# 攻撃の多くは基本で防げる',
    '- 資産台帳、ネットワーク分割、オフラインのバックアップ、試した復旧計画'
  ];
  var scAt = SMF.finder(scL, 'smf-ot-security');
  /* zones: label, devices, what is inside, region x, region w, grid columns */
  var ZN = [['事務ゾーン', 20, 'PC、メール、ERP', 10, 190, 5], ['DMZ', 4, 'ヒストリアンの複製、リモートアクセス', 210, 120, 2],
    ['監視', 12, 'SCADA、HMI', 340, 190, 4], ['制御セル', 28, 'PLC、ドライブ、ロボット', 540, 250, 7]];
  var DEVICES = ZN.reduce(function (s, z) { return s + z[1]; }, 0), REACH_SEG = ZN[0][1];
  if (DEVICES !== 64 || REACH_SEG !== 20) throw new Error('smf-ot-security: data drifted');
  var CELL = 21;
  var GRIDS = ZN.map(function (z, k) { return 'smf9-g' + k; }).join(' ');
  var REGS = ZN.map(function (z, k) { return 'smf9-z' + k; }).join(' ');
  var CAPS = ZN.map(function (z, k) { return 'smf9-k' + k; }).join(' ');
  var zoneHtml = ZN.map(function (z, k) {
    var dots = ''; for (var d = 0; d < z[1]; d++) dots += '<i' + (k === 0 && d === 0 ? ' id="smf9-d0"' : '') + '></i>';
    var gw = z[5] * CELL - 5;
    return I('smf9-z' + k, z[3], 12, '<span class="region-l">' + z[0] + '</span>', { w: z[4], h: 222, cls: 'region hidden' }) +
      I('smf9-g' + k, z[3] + (z[4] - gw) / 2, 48, dots, { w: gw, cls: 'smf9-grid hidden' }) +
      I('smf9-k' + k, z[3] + 8, 150, z[2], { w: z[4] - 16, cls: 'smf9-cap hidden' });
  }).join('');
  var conduit = function (k, x) { return I('smf9-c' + k, x - 24, 86, 'FW', { w: 48, cls: 'smf-tag red hidden' }); };
  var SLS = [['SL 1', 'ミス、軽い誤用'], ['SL 2', '単純な攻撃、少ない資源'],
    ['SL 3', '熟練、OTを知る'], ['SL 4', '熟練、大きな資源']];
  var slTag = function (k, x, text) { return I('smf9-t' + k, x, 18, text, { cls: 'smf-tag purple hidden' }); };
  S.push({
    level: 'adv', id: 'smf-ot-security', title: 'OTセキュリティ：ゾーン、コンジット、IEC 62443', pillar: 'セキュリティ', file: 'ot-security.md',
    tag: '工場ネットワークを<b>ゾーン</b>に分け、管理された<b>コンジット</b>だけでつなぎます。感染したPC 1台がすべての機械に届かないようにします。',
    code: scL.join('\n'),
    html:
      I('smf9-flat', 10, 12, '<span class="region-l">1つのフラットなネットワーク</span>', { w: 780, h: 222, cls: 'region hidden' }) +
      zoneHtml +
      conduit(0, 205) + conduit(1, 335) + conduit(2, 535) +
      slTag(1, 282, 'SL 2') + slTag(2, 470, 'SL 2') + slTag(3, 708, 'SL 3') +
      I('smf9-reach', 20, 248, '<div class="hd">ノートPCから届く範囲</div><div class="smf-big" id="smf9-n" style="--c:var(--red)">1</div>' +
        '<div class="smf-cap">devices</div>', { w: 230, cls: 'card red hidden' }) +
      I('smf9-sl', 265, 248, '<div class="hd">セキュリティレベル</div>' + SLS.map(function (s, k) {
        return '<div class="smf9-sl" id="smf9-s' + k + '"><b>' + s[0] + '</b><span>' + s[1] + '</span></div>';
      }).join(''), { w: 270, cls: 'card purple hidden' }) +
      I('smf9-rules', 550, 248, '<div class="hd">ルールが整いつつある</div><div class="smf-txt"><b>EU：</b>サイバーレジリエンス法、接続製品へのセキュリティ義務</div>' +
        '<div class="smf-txt" style="margin-top:6px"><b>日本：</b>経済産業省の工場システム向けセキュリティガイドライン</div>', { w: 230, cls: 'card amber hidden' }) +
      I('smf9-basics', 550, 248, '<div class="hd">まず基本</div><div class="smf-chips"><span class="chip green">資産台帳</span>' +
        '<span class="chip green">分割</span><span class="chip green">オフラインバックアップ</span><span class="chip green">試した復旧</span></div>',
        { w: 230, cls: 'card green hidden' }) +
      moral('smf9-moral', 'PCは1台やられる前提で、ラインは止めない'),
    steps: [
      { line: scAt('# OTセキュリティ：ゾーン、コンジット、IEC 62443', '北浦工業に届いた1通のフィッシングメール：どこまで広がるか？'),
        say: '北浦工業の誰かが<b>フィッシングメール</b>を開き、マルウェアが事務用ノートPC 1台に入りました。どこまで広がるでしょうか？',
        run: function (a) { a.show('smf9-flat ' + GRIDS + ' ' + CAPS + ' smf9-reach'); a.add('smf9-d0', 'smf9-hot'); a.text('smf9-n', '1'); }, wait: 3600 },
      { line: scAt('# フラットなネットワーク', '- 事務PC、サーバー、HMI、PLCが1つのネットワークを共有', '- 感染したノートPC 1台から64台すべての機器に届く'),
        say: '<b>フラットなネットワーク</b>では、事務PC、HMI、PLCが自由に通信します。マルウェアは<b>64台</b>すべての機器に届きます。',
        run: function (a) {
          ZN.forEach(function (z, k) { a.later(350 * k, function () { a.add('smf9-g' + k, 'smf9-inf'); }); });
          a.set('smf9-n', String(DEVICES));
        }, wait: 4000 },
      { line: scAt('# ゾーンとコンジット（IEC 62443）', '- ゾーン：同じセキュリティ要件を持つ資産のグループ', '- 事務 · DMZ · 監視 · 制御セル'),
        say: 'IEC 62443の規格群は、工場を<b>ゾーン</b>に分けます。ゾーンは、事務から制御セルまで、同じセキュリティ要件を持つ資産のグループです。',
        run: function (a) { a.hide('smf9-flat'); a.show(REGS); a.rm(GRIDS, 'smf9-inf'); a.text('smf9-n', '1'); }, wait: 4000 },
      { line: scAt('- コンジット：2つのゾーンをつなぐ唯一の許可された経路'),
        say: 'ゾーン同士は<b>コンジット</b>だけでつながります。決められた接続だけを許すファイアウォールのような、管理された経路です。',
        run: function (a) { a.show('smf9-c0 smf9-c1 smf9-c2'); a.flash('smf9-c0 smf9-c1 smf9-c2'); }, wait: 3800 },
      { line: scAt('# 同じ攻撃、分割した場合', '- コンジットのファイアウォールがゾーンの境界でノートPCを止める', '- 届く機器：64 → 20'),
        say: '同じメールがもう一度届きます。事務ゾーンは感染しますが、コンジットのファイアウォールが境界で止めます。64台ではなく<b>20</b>台です。',
        run: function (a) {
          a.add('smf9-g0', 'smf9-inf'); a.send('smf9-g0', 'smf9-c0', '遮断', 'bad'); a.flash('smf9-c0');
          a.set('smf9-n', String(REACH_SEG));
        }, wait: 4200 },
      { line: scAt('# セキュリティレベル（SL 1–4）', '- SL 1：ミスや軽い誤用', '- SL 2：少ない資源での単純な攻撃', '- SL 3：OTシステムを知る熟練した攻撃者', '- SL 4：大きな資源を持つ熟練した攻撃者'),
        say: '各ゾーンはどれだけ強くすべきでしょうか？IEC 62443は<b>セキュリティレベル</b>を使います。SL 1はミスに、SL 4は大きな資源を持つ熟練した攻撃者に耐えます。',
        run: function (a) {
          a.show('smf9-sl');
          [0, 1, 2, 3].forEach(function (k) { a.later(250 * k, function () { a.flash('smf9-s' + k); }); });
        }, wait: 4200 },
      { line: scAt('- 各ゾーンにリスクから目標レベルを決める'),
        say: 'リスク評価で各ゾーンに<b>目標レベル</b>を決めます。ここでは、人を傷つけラインを止めうる制御セルがSL 3を目指します。',
        run: function (a) { a.show('smf9-t1 smf9-t2 smf9-t3'); a.add('smf9-s2', 'smf9-on'); a.flash('smf9-t3'); }, wait: 4000 },
      { line: scAt('# ルールが整いつつある', '- EUサイバーレジリエンス法：接続製品へのセキュリティ義務', '- 日本：経済産業省の工場システム向けセキュリティガイドライン'),
        say: 'ルールは厳しくなっています。EUの<b>サイバーレジリエンス法</b>は接続製品のメーカーにセキュリティ義務を課し、日本では経済産業省が工場向けのガイドラインを出しています。',
        run: function (a) { a.show('smf9-rules'); }, wait: 4200 },
      { line: scAt('# 攻撃の多くは基本で防げる', '- 資産台帳、ネットワーク分割、オフラインのバックアップ、試した復旧計画'),
        say: '規格は役立ちますが、仕事の大半は<b>基本</b>です。資産を把握し、分割し、バックアップをオフラインに置き、復旧を練習します。',
        run: function (a) { a.hide('smf9-rules'); a.show('smf9-basics'); }, wait: 4000 },
      { line: scAt('- コンジットのファイアウォールがゾーンの境界でノートPCを止める'),
        say: 'PCが1台<b>必ず</b>感染する前提で設計します。ゾーンとコンジットが、それを事務所の悪い1日で済ませるか、工場停止にするかを決めます。',
        run: function (a) { a.show('smf9-moral'); }, wait: 3600 }
    ]
  });

  /* ======================= 10. Predictive Maintenance ======================= */
  var pmL = [
    '# 予知保全：振動から作業指示へ',
    'ポンプP-07はプレス3を冷やす。ベアリングが1つ摩耗し始めている',
    '',
    '# 保全の3つの方法',
    '- 事後保全：壊れたら直す',
    '- 予防保全：6か月ごとなど暦で交換する',
    '- 予知保全：データが摩耗を示したら交換する',
    '',
    '# P–F間隔',
    '- P：欠陥を初めて検出できる時点',
    '- F：機能故障、ポンプが止まる',
    '- 振動はFの数週間前に警告する。熱や音は数日前だけ',
    '',
    '# 傾向を読む（mm/s、毎週）',
    '- 2.0 2.1 2.1 2.2 2.6 3.1 3.6 4.1',
    '- 5週目から毎週0.5ずつ上昇',
    '- このままなら6週間で停止限界7.1に達する',
    '- 次の計画停止は3週間後：そのときにベアリングを交換する',
    '',
    '# お金（例の数字）',
    '- 故障：10時間停止 × ¥400,000 + 修理¥600,000 = ¥4.6M',
    '- 計画停止での交換：¥250,000',
    '- 年2回の暦による交換：¥500,000、早すぎることが多い',
    '',
    '# 警報を作業に変える',
    '- 警報 → CMMSの作業指示 → 部品 → 停止時に交換',
    '',
    '# 誤報に注意',
    '- 警報20件：本当の問題14件、誤報6件 → 適合率70%',
    '- 本当の問題15件のうち14件を検出 → 再現率93.3%',
    '- 誤報が多すぎると、技術者は見なくなる'
  ];
  var pmAt = SMF.finder(pmL, 'smf-predictive');
  var VIB = [2.0, 2.1, 2.1, 2.2, 2.6, 3.1, 3.6, 4.1], TRIP = 7.1, ALERT = 4.5, STOPW = 11;
  var r2 = function (x) { return Math.round(x * 100) / 100; };
  var SLOPE = r2((VIB[7] - VIB[4]) / 3), WEEKS = r2((TRIP - VIB[7]) / SLOPE), FW = 8 + WEEKS, AT_STOP = r2(VIB[7] + SLOPE * (STOPW - 8));
  var BREAK = 10 * 400000 + 600000, PLANNED = 250000, CAL = 2 * PLANNED;
  var ALERTS = 20, TRUEA = 14, REAL = 15, PREC = TRUEA / ALERTS, REC = TRUEA / REAL;
  if (SLOPE !== 0.5 || WEEKS !== 6 || FW !== 14 || AT_STOP !== 5.6 || AT_STOP >= TRIP || BREAK !== 4600000 || CAL !== 500000 ||
      pct(PREC, 0) !== '70%' || pct(REC) !== '93.3%') throw new Error('smf-predictive: data drifted');
  var PX = function (w) { return 36 + (w - 1) * 29; }, PY = function (v) { return 145 - v * 17; };
  var pmSvg = '<svg class="smf-chart" width="446" height="160" viewBox="0 0 446 160">' +
    [0, 2, 4, 6, 8].map(function (t) { return '<line class="smf-grid" x1="30" x2="420" y1="' + PY(t) + '" y2="' + PY(t) + '"/><text x="8" y="' + (PY(t) + 4) + '">' + t + '</text>'; }).join('') +
    '<path class="smf-ax" d="M30 4 L30 ' + PY(0) + ' L420 ' + PY(0) + '"/>' +
    '<line id="smf10-al" class="smf-lim smf-off" x1="30" x2="420" y1="' + PY(ALERT) + '" y2="' + PY(ALERT) + '" style="stroke:var(--amber)"/>' +
    '<text id="smf10-alt" class="smf-off" x="34" y="' + (PY(ALERT) - 4) + '">警報 ' + ALERT + '</text>' +
    '<line id="smf10-tl" class="smf-lim smf-off" x1="30" x2="420" y1="' + PY(TRIP) + '" y2="' + PY(TRIP) + '" style="stroke:var(--red)"/>' +
    '<text id="smf10-tlt" class="smf-off" x="34" y="' + (PY(TRIP) - 4) + '">停止 ' + TRIP + '</text>' +
    '<line id="smf10-stop" class="smf-lim smf-off" x1="' + PX(STOPW) + '" x2="' + PX(STOPW) + '" y1="6" y2="' + PY(0) + '" style="stroke:var(--green)"/>' +
    '<text id="smf10-stopt" class="smf-off" x="' + (PX(STOPW) + 4) + '" y="' + (PY(0) - 6) + '">週 ' + STOPW + '</text>' +
    '<polyline id="smf10-tr" class="smf10-tr smf-off" points="' + PX(5) + ',' + PY(VIB[4]) + ' ' + PX(FW) + ',' + PY(TRIP) + '"/>' +
    VIB.map(function (v, i) { return '<circle id="smf10-p' + i + '" class="smf10-pt smf-off" cx="' + PX(i + 1) + '" cy="' + PY(v) + '" r="4"/>'; }).join('') +
    '<g id="smf10-pm" class="smf-off"><circle class="smf10-mk" cx="' + PX(5) + '" cy="' + PY(VIB[4]) + '" r="9"/><text class="smf10-mt" x="' + (PX(5) - 4) + '" y="' + (PY(VIB[4]) - 13) + '">P</text></g>' +
    '<g id="smf10-fm" class="smf-off"><circle class="smf10-mk smf10-f" cx="' + PX(FW) + '" cy="' + PY(TRIP) + '" r="9"/><text class="smf10-mt" x="' + (PX(FW) - 4) + '" y="' + (PY(TRIP) - 13) + '">F</text></g>' +
    '<text x="' + (PX(14) - 30) + '" y="' + (PY(0) + 13) + '">14週目</text><text x="' + (PX(1) - 4) + '" y="' + (PY(0) + 13) + '">1</text></svg>';
  var pmPts = VIB.map(function (v, i) { return 'smf10-p' + i; });
  var strat = function (k, x, t, name, line) { return I('smf10-s' + k, x, 10, '<div class="hd">' + name + '</div><div class="smf-txt">' + line + '</div>', { w: 240, cls: 'card ' + t + ' hidden' }); };
  var flow = [['警報', '振動が上昇'], ['作業指示', 'CMMSで'], ['部品', 'ベアリングを発注'], ['交換', '計画停止のとき']];
  S.push({
    level: 'adv', id: 'smf-predictive', title: '予知保全：振動から作業指示へ', pillar: 'AI活用例', file: 'predictive.md',
    tag: '振動の上昇傾向は<b>数週間前の警告</b>になります。価値は、計画停止のときに部品を直すことから生まれます。',
    code: pmL.join('\n'),
    html:
      strat(0, 20, 'red', '事後保全', '壊れたら直す') + strat(1, 280, 'amber', '予防保全', '6か月ごとに交換') +
      strat(2, 540, 'green', '予知保全', 'データが摩耗を示したら交換') +
      I('smf10-chart', 20, 86, '<div class="hd">ポンプP-07 · 振動 mm/s</div>' + pmSvg + '<div class="smf-cap" id="smf10-cap">毎週の読み取り</div>', { w: 470, cls: 'card gray hidden' }) +
      I('smf10-cost', 510, 86, '<div class="hd">お金（例）</div>' +
        '<div class="field hidden" id="smf10-c0"><i>故障</i><b>' + mil(BREAK) + '</b></div>' +
        '<div class="field hidden" id="smf10-c1"><i>計画交換</i><b>' + yen(PLANNED) + '</b></div>' +
        '<div class="field hidden" id="smf10-c2"><i>暦による交換、年間</i><b>' + mil(CAL) + '</b></div>', { w: 270, cls: 'card amber hidden' }) +
      svg([0, 1, 2].map(function (k) { var x = 125 + k * 120; return wire('smf10-w' + k, 'M' + x + ' 343 L' + (x + 15) + ' 343', { cls: 'smf-blue', marker: 'm-arrow' }); }).join('')) +
      flow.map(function (f, k) { return node('smf10-f' + k, 20 + k * 120, 318, f[0], f[1], 105, k === 3 ? 'green' : 'blue'); }).join('') +
      I('smf10-pr', 510, 240, '<div class="hd">昨年の警報20件</div>' +
        '<div class="field"><i>本物 · 誤報</i><b>' + TRUEA + ' · ' + (ALERTS - TRUEA) + '</b></div>' +
        '<div class="field"><i>適合率</i><b>' + pct(PREC, 0) + '</b></div>' +
        '<div class="field"><i>再現率</i><b>' + pct(REC) + '</b></div>', { w: 270, cls: 'card purple hidden' }) +
      moral('smf10-moral', '早く予測し、自分の予定で直す'),
    steps: [
      { line: pmAt('# 予知保全：振動から作業指示へ', 'ポンプP-07はプレス3を冷やす。ベアリングが1つ摩耗し始めている'),
        say: 'ポンプP-07はプレス3を冷やしています。振動センサーが毎週測り、1か月の間、値は2 mm/s前後で<b>横ばい</b>です。',
        run: function (a) { a.show('smf10-chart'); a.rm('smf10-p0 smf10-p1 smf10-p2 smf10-p3', 'smf-off'); }, wait: 3600 },
      { line: pmAt('# 保全の3つの方法', '- 事後保全：壊れたら直す', '- 予防保全：6か月ごとなど暦で交換する', '- 予知保全：データが摩耗を示したら交換する'),
        say: '保全の方法は3つあります。<b>壊れたら</b>直す、<b>暦</b>で部品を替える、<b>データ</b>が摩耗を示したら替える、です。',
        run: function (a) { [0, 1, 2].forEach(function (k) { a.later(250 * k, function () { a.show('smf10-s' + k); }); }); }, wait: 4000 },
      { line: pmAt('# P–F間隔', '- P：欠陥を初めて検出できる時点', '- F：機能故障、ポンプが止まる'),
        say: '技術者は<b>P–F間隔</b>を描きます。Pは欠陥を初めて検出できる時点、Fは故障、つまりポンプが止まる時点です。',
        run: function (a) { a.rm(pmPts, 'smf-off'); a.rm('smf10-pm', 'smf-off'); a.text('smf10-cap', '5週目：最初の上昇、P点'); }, wait: 4000 },
      { line: pmAt('- 振動はFの数週間前に警告する。熱や音は数日前だけ'),
        say: '信号がPを早く示すほど、時間の余裕が増えます。振動は<b>数週間</b>前に警告することが多く、熱や音は数日前だけです。',
        run: function (a) { a.flash('smf10-chart'); tone(a, 'smf10-s2', 'green'); }, wait: 3800 },
      { line: pmAt('# 傾向を読む（mm/s、毎週）', '- 2.0 2.1 2.1 2.2 2.6 3.1 3.6 4.1', '- 5週目から毎週0.5ずつ上昇', '- このままなら6週間で停止限界7.1に達する'),
        say: '5週目から<b>毎週0.5 mm/s</b>上がっています。傾向を延ばすと、<b>6週間後</b>の14週目に停止限界7.1に達します。',
        run: function (a) {
          a.rm('smf10-al smf10-alt smf10-tl smf10-tlt smf10-tr', 'smf-off');
          a.later(500, function () { a.rm('smf10-fm', 'smf-off'); });
          a.text('smf10-cap', WEEKS + ' 週間後にF。週番号 ' + FW);
        }, wait: 4400 },
      { line: pmAt('- 次の計画停止は3週間後：そのときにベアリングを交換する'),
        say: '次の<b>計画停止</b>は11週目で、振動は約5.6と停止限界よりずっと低いはずです。そのときにベアリングを交換します。',
        run: function (a) { a.rm('smf10-stop smf10-stopt', 'smf-off'); a.text('smf10-cap', '交換は週番号 ' + STOPW + '、約 ' + AT_STOP + ' mm/s'); }, wait: 4200 },
      { line: pmAt('# お金（例の数字）', '- 故障：10時間停止 × ¥400,000 + 修理¥600,000 = ¥4.6M', '- 計画停止での交換：¥250,000', '- 年2回の暦による交換：¥500,000、早すぎることが多い'),
        say: 'なぜやるのか？故障すると、生産の損失と修理で約<b>¥4.6M</b>かかります。計画交換は<b>¥250,000</b>です。暦による交換はまだ使えるベアリングを捨てます。',
        run: function (a) {
          a.show('smf10-cost');
          [0, 1, 2].forEach(function (k) { a.later(300 * k, function () { a.show('smf10-c' + k); }); });
        }, wait: 4400 },
      { line: pmAt('# 警報を作業に変える', '- 警報 → CMMSの作業指示 → 部品 → 停止時に交換'),
        say: '警報だけでは何も直りません。保全システム（CMMS）の<b>作業指示</b>にし、停止の前に部品を発注する必要があります。',
        run: function (a) {
          [0, 1, 2, 3].forEach(function (k) { a.later(250 * k, function () { a.show('smf10-f' + k); }); });
          a.later(900, function () { a.draw('smf10-w0 smf10-w1 smf10-w2'); });
        }, wait: 4200 },
      { line: pmAt('# 誤報に注意', '- 警報20件：本当の問題14件、誤報6件 → 適合率70%', '- 本当の問題15件のうち14件を検出 → 再現率93.3%', '- 誤報が多すぎると、技術者は見なくなる'),
        say: 'モデルは同僚のように評価します。警報20件のうち14件が本物：<b>適合率70%</b>。本当の問題15件のうち14件を検出：<b>再現率93.3%</b>。',
        run: function (a) { a.show('smf10-pr'); }, wait: 4400 },
      { line: pmAt('- 予知保全：データが摩耗を示したら交換する'),
        say: '予知保全が利益を生むのは、早い警告で故障が<b>計画作業</b>に変わり、警報が信頼に値し続けるときです。',
        run: function (a) { a.show('smf10-moral'); }, wait: 3600 }
    ]
  });

  /* ======================= 11. AI Visual Inspection ======================= */
  var viL = [
    '# AI外観検査：しきい値を選ぶ',
    'カメラが毎日10,000個のダイカストハウジングを検査する。1%に割れがある',
    '',
    '# 仕組み',
    '- カメラ画像 → モデル → 0から1の欠陥スコア',
    '- スコアがしきい値を超えたら → 不合格にする',
    '',
    '# 2種類の誤り',
    '- 見逃し（偽陰性）：割れた部品が顧客に出荷される',
    '- 過検出（偽陽性）：良品が廃棄または再検査される',
    '',
    '# しきい値0.5',
    '- 割れ100個中90個を検出：見逃し10個',
    '- 良品297個を不合格（3%）',
    '',
    '# しきい値0.3',
    '- 割れ100個中98個を検出：見逃し2個',
    '- 良品792個を不合格（8%）',
    '',
    '# 誤りに値段をつける（例の数字）',
    '- 見逃し：¥150,000（顧客でのクレームと選別）',
    '- 過検出：¥500（人が再検査する）',
    '- 1日のコスト 0.7：¥3.8M · 0.5：¥1.6M · 0.3：¥0.7M',
    '',
    '# 正直に保つ',
    '- 照明、材料、仕入先が変わったらモデルを再確認する',
    '- 不合格品は人が確認し、そのラベルでモデルを再学習する'
  ];
  var viAt = SMF.finder(viL, 'smf-vision-ai');
  var NP = 10000, CRK = 100, GOODP = NP - CRK, ESC = 150000, FRC = 500;
  /* threshold: [caught cracks, rejected good parts] */
  var TH = [[0.7, 75, 99], [0.5, 90, 297], [0.3, 98, 792]];
  var vcost = function (t) { return (CRK - t[1]) * ESC + t[2] * FRC; };
  var COSTS = TH.map(vcost);
  if (COSTS[0] !== 3799500 || COSTS[1] !== 1648500 || COSTS[2] !== 696000 || !near(TH[1][2] / GOODP, 0.03) || !near(TH[2][2] / GOODP, 0.08) ||
      CRK / NP !== 0.01) throw new Error('smf-vision-ai: data drifted');
  var VX = function (s) { return 16 + s * 384; }, VB = 128;
  var curve = function (mu, sd, h) {
    var p = []; for (var s = 0; s <= 1.0001; s += 0.02) p.push(VX(s).toFixed(1) + ',' + (VB - h * Math.exp(-Math.pow((s - mu) / sd, 2))).toFixed(1));
    return 'M' + VX(0) + ',' + VB + ' L' + p.join(' L') + ' L' + VX(1) + ',' + VB + ' Z';
  };
  var viSvg = '<svg class="smf-chart" width="416" height="150" viewBox="0 0 416 150">' +
    '<rect id="smf11-z5" class="smf11-zone smf-off" x="' + VX(0.5) + '" y="4" width="' + (VX(1) - VX(0.5)) + '" height="' + (VB - 4) + '"/>' +
    '<rect id="smf11-z3" class="smf11-zone smf-off" x="' + VX(0.3) + '" y="4" width="' + (VX(1) - VX(0.3)) + '" height="' + (VB - 4) + '"/>' +
    '<path class="smf11-good" d="' + curve(0.14, 0.12, 108) + '"/><path class="smf11-crack" d="' + curve(0.72, 0.16, 54) + '"/>' +
    '<path class="smf-ax" d="M' + VX(0) + ' ' + VB + ' L' + VX(1) + ' ' + VB + '"/>' +
    [0, 0.5, 1].map(function (t) { return '<text x="' + (VX(t) - 6) + '" y="' + (VB + 15) + '">' + t + '</text>'; }).join('') +
    '<text x="50" y="12" class="smf11-lg">良品</text><text x="' + VX(0.66) + '" y="56" class="smf11-lc">割れ品（拡大表示）</text>' +
    '<g id="smf11-th" class="smf11-th smf-off" style="transform:translateX(' + VX(0.5) + 'px)"><line x1="0" x2="0" y1="0" y2="' + VB + '"/>' +
    '<text x="4" y="10">しきい値</text></g></svg>';
  var cell = function (k, label, t) { return '<div class="smf11-c ' + t + '" id="smf11-m' + k + '"><b id="smf11-v' + k + '">–</b><small>' + label + '</small></div>'; };
  var setTh = function (a, i) {
    var t = TH[i];
    a.css('smf11-th', 'transform', 'translateX(' + VX(t[0]) + 'px)');
    a.add('smf11-z5 smf11-z3', 'smf-off'); a.rm(i === 2 ? 'smf11-z3' : 'smf11-z5', 'smf-off');
    a.set('smf11-v0', String(t[1])); a.set('smf11-v1', String(CRK - t[1])); a.set('smf11-v2', num(t[2])); a.set('smf11-v3', num(GOODP - t[2]));
    a.text('smf11-thv', String(t[0]));
  };
  S.push({
    level: 'adv', id: 'smf-vision-ai', title: 'AI外観検査：しきい値を選ぶ', pillar: 'AI活用例', file: 'vision-ai.md',
    tag: '検査モデルはスコアを出します。<b>しきい値</b>は見逃しと過検出のバランスを決めるので、両方に値段をつけます。',
    code: viL.join('\n'),
    html:
      svg(wire('smf11-w0', 'M160 34 L188 34', { cls: 'smf-blue', marker: 'm-arrow' }) + wire('smf11-w1', 'M330 34 L358 34', { cls: 'smf-blue', marker: 'm-arrow' }) +
        wire('smf11-w2', 'M500 34 L528 34', { cls: 'smf-blue', marker: 'm-arrow' })) +
      node('smf11-n0', 20, 10, 'カメラ画像', '1日10,000枚', 140, 'gray') + node('smf11-n1', 190, 10, 'AIモデル', 'ラベルで学習', 140, 'purple') +
      node('smf11-n2', 360, 10, '欠陥スコア', '0から1', 140, 'blue') +
      I('smf11-rule', 530, 10, '<div class="smf-txt">スコアが <b id="smf11-thv">0.5</b> 超 → <b>不合格</b></div><div class="smf-cap">部品の1%に割れ</div>', { w: 250, cls: 'card red hidden' }) +
      I('smf11-dist', 20, 80, '<div class="hd">1日分の部品のスコア</div>' + viSvg, { w: 440, cls: 'card gray hidden' }) +
      I('smf11-mx', 480, 80, '<div class="hd">混同行列</div><div class="smf11-mx"><span></span><i>不合格</i><i>合格</i>' +
        '<i>割れ</i>' + cell(0, '検出', 'green') + cell(1, '見逃し', 'red') +
        '<i>良品</i>' + cell(2, '過検出', 'amber') + cell(3, '合格', 'green') + '</div>', { w: 300, cls: 'card blue hidden' }) +
      I('smf11-cost', 480, 252, '<div class="hd">誤りの1日あたりコスト</div>' +
        TH.map(function (t, k) { return SMF.bar('smf11-b' + k, 'しきい値 ' + t[0], k === 2 ? 'green' : 'red', 58); }).join(''), { w: 300, cls: 'card amber hidden' }) +
      I('smf11-ok', 20, 300, '<div class="hd">正直に保つ</div><div class="smf-txt">照明、材料、仕入先が変わったらモデルを再確認します。</div>' +
        '<div class="smf-txt" style="margin-top:4px">不合格品は人が確認し、そのラベルでモデルを再学習します。</div>', { w: 440, cls: 'card green hidden' }) +
      moral('smf11-moral', 'しきい値はモデルの設定ではなく、経営の判断'),
    steps: [
      { line: viAt('# AI外観検査：しきい値を選ぶ', 'カメラが毎日10,000個のダイカストハウジングを検査する。1%に割れがある'),
        say: 'カメラが毎日<b>10,000</b>個のダイカストハウジングを検査します。約1%に小さな割れがあり、人は疲れると見逃します。',
        run: function (a) { a.show('smf11-n0'); }, wait: 3600 },
      { line: viAt('# 仕組み', '- カメラ画像 → モデル → 0から1の欠陥スコア'),
        say: 'ラベル付き画像で学習したモデルが、各部品に0から1の<b>欠陥スコア</b>をつけます。良品は低く、割れ品はたいてい高くなります。',
        run: function (a) {
          a.show('smf11-n1 smf11-n2 smf11-dist'); a.draw('smf11-w0 smf11-w1');
          a.send('smf11-n0', 'smf11-n2', '0.82', '');
        }, wait: 4000 },
      { line: viAt('- スコアがしきい値を超えたら → 不合格にする'),
        say: '<b>しきい値</b>がスコアを判定に変えます。超えたら不合格です。2つの山は重なるので、完璧なしきい値はありません。',
        run: function (a) { a.show('smf11-rule'); a.draw('smf11-w2'); a.rm('smf11-th smf11-z5', 'smf-off'); }, wait: 4000 },
      { line: viAt('# 2種類の誤り', '- 見逃し（偽陰性）：割れた部品が顧客に出荷される', '- 過検出（偽陽性）：良品が廃棄または再検査される'),
        say: '誤りは2種類です。割れ品が出荷される<b>見逃し</b>と、良品が捨てられたり再検査されたりする<b>過検出</b>です。',
        run: function (a) { a.show('smf11-mx'); a.flash('smf11-m1 smf11-m2'); }, wait: 4200 },
      { line: viAt('# しきい値0.5', '- 割れ100個中90個を検出：見逃し10個', '- 良品297個を不合格（3%）'),
        say: '<b>0.5</b>では、割れ100個中90個を検出し10個を見逃します。良品は297個、3%を不合格にします。',
        run: function (a) { setTh(a, 1); }, wait: 4000 },
      { line: viAt('# しきい値0.3', '- 割れ100個中98個を検出：見逃し2個', '- 良品792個を不合格（8%）'),
        say: '<b>0.3</b>に下げると、見逃しは2個だけですが、良品792個が不合格になります。見逃しを減らすと、必ず過検出が増えます。',
        run: function (a) { setTh(a, 2); }, wait: 4000 },
      { line: viAt('# 誤りに値段をつける（例の数字）', '- 見逃し：¥150,000（顧客でのクレームと選別）', '- 過検出：¥500（人が再検査する）'),
        say: 'そこで<b>値段</b>をつけます。見逃し1個は顧客でのクレームと選別で約¥150,000、過検出1個は再検査で¥500です。',
        run: function (a) { a.show('smf11-cost'); }, wait: 4000 },
      { line: viAt('- 1日のコスト 0.7：¥3.8M · 0.5：¥1.6M · 0.3：¥0.7M'),
        say: '1日分を足すと、0.7で<b>¥3.8M</b>、0.5で¥1.6M、0.3で<b>¥0.7M</b>です。ここでは見逃しが高すぎるので、低いしきい値が勝ちます。',
        run: function (a) {
          var mx = COSTS[0];
          COSTS.forEach(function (c, k) { a.css('smf11-b' + k + '-f', 'width', (c / mx * 100).toFixed(1) + '%'); a.text('smf11-b' + k + '-v', mil(c)); });
          a.flash('smf11-b2');
        }, wait: 4400 },
      { line: viAt('# 正直に保つ', '- 照明、材料、仕入先が変わったらモデルを再確認する', '- 不合格品は人が確認し、そのラベルでモデルを再学習する'),
        say: 'モデルは昨日までの部品から学びました。<b>照明、材料、仕入先</b>が変わったら再確認し、確認済みの不合格品をラベルとして戻します。',
        run: function (a) { a.show('smf11-ok'); }, wait: 4200 },
      { line: viAt('# 誤りに値段をつける（例の数字）'),
        say: '正解率だけではほとんど何もわかりません。<b>誤り1件ごとのコスト</b>からしきい値を選び、品質部門と顧客と合意します。',
        run: function (a) { a.show('smf11-moral'); }, wait: 3600 }
    ]
  });

  /* ======================= 12. Digital Twin ======================= */
  var dtL = [
    '# デジタルツイン：買う前にラインで試す',
    '北浦のハウジングライン：一列に並ぶ4工程',
    '',
    '# デジタルツインとは',
    '- 実データで最新に保たれるラインのモデル',
    '- 「もし〜なら？」は実ラインではなくモデルで試す',
    '',
    '# 今日のライン（サイクルタイム）',
    '- 鋳造40 s → バリ取り30 s → 加工60 s → 検査20 s',
    '- 一番遅い工程がペースを決める：60 sに1個',
    '- 8時間シフト：28,800 s ÷ 60 s = 480個',
    '',
    '# 案A：速い鋳造セル（¥30M）',
    '- 鋳造40 s → 30 s。生産数は480のまま',
    '',
    '# 案B：2台目のマシニングセンタ（¥25M）',
    '- 2台で分担：60 s ÷ 2 = 1個30 s',
    '- 鋳造がボトルネックになる：28,800 ÷ 40 = 720個',
    '- 少ない費用でシフトあたり+240個（+50%）',
    '',
    '# 信じる前に',
    '- 校正：ツインが先月の実際の生産数を再現できること',
    '- ツインの質はデータの質で決まる'
  ];
  var dtAt = SMF.finder(dtL, 'smf-digital-twin');
  var STN = ['鋳造', 'バリ取り', '加工', '検査'], CT0 = [40, 30, 60, 20], CTA = [30, 30, 60, 20], CTB = [40, 30, 30, 20], SHIFT = 8 * 3600;
  var pace = function (c) { return Math.max.apply(null, c); };
  var OUT0 = SHIFT / pace(CT0), OUTA = SHIFT / pace(CTA), OUTB = SHIFT / pace(CTB);
  if (SHIFT !== 28800 || OUT0 !== 480 || OUTA !== 480 || OUTB !== 720 || (OUTB - OUT0) / OUT0 !== 0.5) throw new Error('smf-digital-twin: data drifted');
  var stn = function (k) {
    return I('smf12-s' + k, 185 + k * 148, 44, '<div class="hd">' + STN[k] + '</div><div class="smf12-ct" id="smf12-c' + k + '">' + CT0[k] + ' s</div>' +
      '<div class="smf-btr"><i class="smf-bf blue" id="smf12-u' + k + '"></i></div><div class="smf-cap" id="smf12-v' + k + '">稼働</div>', { w: 136, cls: 'card gray hidden' });
  };
  var ALLS = 'smf12-s0 smf12-s1 smf12-s2 smf12-s3';
  /* paint cycle times, busy bars and the bottleneck for one set of cycle times */
  var setLine = function (a, c, labels) {
    var p = pace(c);
    c.forEach(function (v, k) {
      a.text('smf12-c' + k, labels && labels[k] ? labels[k] : v + ' s');
      a.css('smf12-u' + k, 'width', (v / p * 100).toFixed(0) + '%');
      a.text('smf12-v' + k, (v / p * 100).toFixed(0) + '% 稼働');
      tone(a, 'smf12-s' + k, v === p ? 'red' : 'gray');
    });
    a.text('smf12-pace', '1個あたり ' + p + ' s');
  };
  S.push({
    level: 'adv', id: 'smf-digital-twin', title: 'デジタルツイン：買う前にラインで試す', pillar: 'デジタルツイン', file: 'digital-twin.md',
    tag: '校正された<b>デジタルツイン</b>はボトルネックの場所を示すので、生産数を制限している工程にお金を使えます。',
    code: dtL.join('\n'),
    html:
      I('smf12-twin', 170, 10, '<span class="region-l">デジタルツイン · ラインのモデル</span>', { w: 610, h: 200, cls: 'region hidden' }) +
      svg(wire('smf12-w', 'M150 100 L182 100', { cls: 'smf-purple', marker: 'm-arrow' })) +
      node('smf12-hist', 20, 74, 'ヒストリアン', '実際のサイクルタイム', 130, 'purple') +
      stn(0) + stn(1) + stn(2) + stn(3) +
      I('smf12-pace', 185, 166, '1個あたり 60 s', { w: 580, cls: 'smf12-pace hidden' }) +
      I('smf12-out', 20, 226, '<div class="hd">シフトあたり生産数</div><div class="field"><i>8時間シフト</i><b>' + num(SHIFT) + ' s</b></div>' +
        '<div class="smf-big" id="smf12-n" style="--c:var(--blue);margin-top:6px">' + OUT0 + '</div><div class="smf-cap" style="text-align:center">個</div>', { w: 240, cls: 'card blue hidden' }) +
      I('smf12-a', 280, 226, '<div class="hd">案A · 速い鋳造</div><div class="field"><i>費用</i><b>¥30M</b></div>' +
        '<div class="field"><i>追加の個数</i><b>+' + (OUTA - OUT0) + '</b></div>', { w: 240, cls: 'card red hidden' }) +
      I('smf12-b', 540, 226, '<div class="hd">案B · 2台目の機械</div><div class="field"><i>費用</i><b>¥25M</b></div>' +
        '<div class="field"><i>追加の個数</i><b>+' + (OUTB - OUT0) + ' (+' + pct((OUTB - OUT0) / OUT0, 0) + ')</b></div>', { w: 240, cls: 'card green hidden' }) +
      I('smf12-cal', 20, 352, '<div class="smf-chips"><span class="chip purple">先月の実績で校正</span>' +
        '<span class="chip purple">ゴミを入れればゴミが出る</span></div>', { w: 760, cls: 'hidden' }) +
      moral('smf12-moral', 'ボトルネックに投資し、まずツインで試す'),
    steps: [
      { line: dtAt('# デジタルツイン：買う前にラインで試す', '北浦のハウジングライン：一列に並ぶ4工程'),
        say: '北浦はもっとハウジングが必要です。ラインには鋳造、バリ取り、加工、検査の<b>4工程</b>が一列に並び、部品は左から右へ流れます。',
        run: function (a) {
          a.show(ALLS);
          [0, 1, 2].forEach(function (k) { a.later(300 * k, function () { a.send('smf12-s' + k, 'smf12-s' + (k + 1), '部品', ''); }); });
        }, wait: 3800 },
      { line: dtAt('# デジタルツインとは', '- 実データで最新に保たれるラインのモデル', '- 「もし〜なら？」は実ラインではなくモデルで試す'),
        say: '<b>デジタルツイン</b>は、ヒストリアンの実データで最新に保たれるラインのモデルです。アイデアは実ラインではなくモデルで試します。',
        run: function (a) { a.show('smf12-twin smf12-hist'); a.draw('smf12-w'); a.send('smf12-hist', 'smf12-s0', 'データ', 'ok'); }, wait: 4200 },
      { line: dtAt('# 今日のライン（サイクルタイム）', '- 鋳造40 s → バリ取り30 s → 加工60 s → 検査20 s'),
        say: '各工程には<b>サイクルタイム</b>があります。40、30、60、20秒です。バーは各工程の稼働の度合いを示します。',
        run: function (a) { setLine(a, CT0); tone(a, ALLS, 'gray'); }, wait: 3800 },
      { line: dtAt('- 一番遅い工程がペースを決める：60 sに1個'),
        say: 'ラインは一番遅い工程の速さでしか動けません。60 sの加工が<b>ボトルネック</b>で、他の工程はそれを待ちます。',
        run: function (a) { setLine(a, CT0); a.show('smf12-pace'); a.flash('smf12-s2'); }, wait: 4000 },
      { line: dtAt('- 8時間シフト：28,800 s ÷ 60 s = 480個'),
        say: '8時間シフトは28,800秒です。60 sに1個なら<b>480個</b>です。',
        run: function (a) { a.show('smf12-out'); a.set('smf12-n', String(OUT0)); }, wait: 3600 },
      { line: dtAt('# 案A：速い鋳造セル（¥30M）', '- 鋳造40 s → 30 s。生産数は480のまま'),
        say: '鋳造の業者が<b>¥30M</b>の速いセルを提案します。ツインで動かすと、鋳造は速くなりますが生産数は480のままです。',
        run: function (a) { setLine(a, CTA); a.show('smf12-a'); a.set('smf12-n', String(OUTA)); a.flash('smf12-s0'); }, wait: 4200 },
      { line: dtAt('# 案B：2台目のマシニングセンタ（¥25M）', '- 2台で分担：60 s ÷ 2 = 1個30 s', '- 鋳造がボトルネックになる：28,800 ÷ 40 = 720個'),
        say: '案Bは<b>2台目のマシニングセンタ</b>を足します。2台で分担して1個30 sになり、鋳造が40 sで新しいボトルネックになります。',
        run: function (a) { setLine(a, CTB, [null, null, '2 × 60 s', null]); }, wait: 4400 },
      { line: dtAt('- 少ない費用でシフトあたり+240個（+50%）'),
        say: '28,800 ÷ 40 = <b>720個</b>：シフトあたり240個増、+50%で、しかも案Aより安くなります。',
        run: function (a) { a.show('smf12-b'); a.set('smf12-n', String(OUTB)); }, wait: 4000 },
      { line: dtAt('# 信じる前に', '- 校正：ツインが先月の実際の生産数を再現できること', '- ツインの質はデータの質で決まる'),
        say: '署名の前に<b>校正</b>します。先月をツインで動かし、実際の生産数と一致するか確認します。サイクルタイムが違えば答えも違います。',
        run: function (a) { a.show('smf12-cal'); }, wait: 4000 },
      { line: dtAt('- 一番遅い工程がペースを決める：60 sに1個'),
        say: 'ボトルネックを見つけ、ツインで対策を試し、それから<b>お金を使います</b>。',
        run: function (a) { a.show('smf12-moral'); }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'smf-ot-security': {
      facts: [
        ['IEC 62443', '産業用オートメーション・制御システムのセキュリティに関する国際規格のシリーズ'],
        ['ゾーン', '同じセキュリティ要件を持つ資産のグループ'],
        ['コンジット', 'ゾーン間の管理された通信経路。独自のセキュリティルールを持つ'],
        ['セキュリティレベル（SL）', 'ゾーンがどれだけ強い攻撃者に耐えるべきかを示す1から4の目標'],
        ['踏み台サーバー（ジャンプホスト）', 'リモート利用者がOTに入るとき必ず通る、DMZ内の堅牢化したサーバー']
      ],
      pitfalls: [
        'ファイアウォールを入れても「全部許可」：ゾーンは書類の上だけになる。',
        'すべてのコンジットを迂回する、ベンダーの常時接続のリモートモデム。',
        '守る対象と同じネットワークにあるバックアップ。ランサムウェアに一緒に暗号化される。'
      ],
      uses: [
        '機械をクラウドにつなぐ前に、ゾーンとコンジットの図を描く。',
        '装置メーカー向けに、踏み台経由で時間制限とログ付きのリモートアクセスを用意する。',
        '復旧訓練：決めた時間内にバックアップからHMIとPLCプログラムを戻す。'
      ],
      interview: [
        { q: '工場のネットワークが1つのフラットなネットワークです。どこから始めますか？', a: '資産台帳を作り、ファイアウォールとDMZで事務ITとOTを分け、直接の通信をなくします。次にOTをラインやリスクごとのセルに分け、各コンジットでは決めた接続だけを許可します。' },
        { q: 'IEC 62443はなぜ個々の機器ではなくゾーンで考えるのですか？', a: '古いOT機器は1台ずつ守れないことが多いからです。ゾーンにまとめて境界を守れば、すべての機器を変えずに強い保護が得られます。' }
      ]
    },
    'smf-predictive': {
      facts: [
        ['予知保全', '暦や故障ではなく、測った状態で時期を決める保全'],
        ['P–F間隔', '欠陥を初めて検出できる兆候（P）から機能故障（F）までの時間'],
        ['RMS速度', '回転機械の振動の全体量を表す一般的な指標。単位はmm/s'],
        ['CMMS', '設備保全管理システム：作業指示、設備、予備品'],
        ['適合率 / 再現率', '本物だった警報の割合 / 警報が出た本当の問題の割合']
      ],
      pitfalls: [
        '記録された故障がほとんどないのに、故障予測モデルを作る。',
        '警報が作業指示にならず、誰も見ないダッシュボードに出るだけ。',
        '再現率だけを追う：週に何十件も誤報が出て、技術者がシステムを無視する。'
      ],
      uses: [
        '止まると損失が大きい重要なポンプ、ファン、モーターの振動センサー。',
        '油圧プレスの油と温度の監視。',
        'ベアリングやベルトの交換を次の計画停止に合わせる。'
      ],
      interview: [
        { q: '予知保全が割に合わないのはどんなときですか？', a: '部品が安い、故障しても害がないかすぐ直せる、または故障が前触れなく偶然起きるときです。その場合は壊れるまで使うか、単純な定期交換が向いています。' },
        { q: 'モデルの質をどう測りますか？', a: '適合率（警報のうち本物の割合）と再現率（故障のうち検出した割合）、そして得られる前もっての時間です。次にお金を確認します：防いだ故障と、誤報やセンサーのコストを比べます。' }
      ]
    },
    'smf-vision-ai': {
      facts: [
        ['見逃し（偽陰性）', '検査が合格にした不良品'],
        ['過検出（偽陽性）', '検査が不合格にした良品'],
        ['しきい値', 'このスコアを超えると不合格になる値。2種類の誤りのバランスを決める'],
        ['混同行列', '検出、見逃し、過検出、正しく合格の数を並べた2 × 2の表'],
        ['データドリフト', '照明の変更などで、生産中の画像が学習画像から少しずつ離れていくこと']
      ],
      pitfalls: [
        '不良が1%しかないのに「正解率99%」と報告する：すべて合格にしても99%になる。',
        '1つのシフト、1つの照明、1つの材料ロットの画像だけで学習する。',
        '品質保証部門や顧客に知らせずにしきい値を変える。'
      ],
      uses: [
        '鋳物、基板、組立品の割れ、傷、部品の欠けを見つける。',
        'スコアが中間のあいまいな部品だけを人が確認するよう事前に仕分ける。',
        '不合格品の画像を集め、仕入先に欠陥をそのまま見せる。'
      ],
      interview: [
        { q: '欠陥検出で正解率が弱い指標なのはなぜですか？', a: '欠陥はまれだからです。不良1%なら、すべて合格にするモデルの正解率は99%ですが、何も検出しません。欠陥の再現率、過検出率、誤り1件ごとのコストを使います。' },
        { q: 'しきい値はどう選びますか？', a: 'ラベル付きデータで、いくつかのしきい値について検出数と過検出数を測り、誤りごとに値段をつけ、顧客が見逃しに上限を設けていればその範囲で、合計コストが最小のものを選びます。' }
      ]
    },
    'smf-digital-twin': {
      facts: [
        ['デジタルツイン', '実際の設備や工程のデジタルモデル。そのデータで最新に保たれる'],
        ['ボトルネック', '能力が最も小さい工程。ライン全体の生産数を制限する'],
        ['サイクルタイム', '工程が部品1個にかかる時間'],
        ['離散事象シミュレーション', '部品の到着や機械の故障など、事象から事象へ進むモデル'],
        ['校正', '既知の実績を再現するまでモデルを調整すること']
      ],
      pitfalls: [
        '3Dの絵をデジタルツインと呼ぶ：実データとロジックがなければ「もし〜なら？」に答えられない。',
        '停止や段取り替えを含む実測値ではなく、カタログのサイクルタイムを使う。',
        'ボトルネックでない工程を速くする。'
      ],
      uses: [
        '新しいライン配置や追加の機械を、買う前に試す。',
        'シフトの組み方やバッファの大きさを計画する。',
        '実際の立ち上げ前に、モデル上で作業者を訓練しロボットをプログラムする。'
      ],
      interview: [
        { q: '生産数を上げるにはどこに投資すべきか、どうわかりますか？', a: 'ボトルネックを見つけます。停止を含めた実効サイクルタイムが最も長い工程です。他の工程を改善しても生産数は増えません。ツインなら変更を試し、ボトルネックが次にどこへ移るかを確認できます。' },
        { q: 'デジタルツインを信頼できるものにするのは何ですか？', a: '実測の入力データ、停止やばらつきを含むロジック、そして校正です。予測を信じる前に、過去の実績を再現できなければなりません。' }
      ]
    }
  });
})();
