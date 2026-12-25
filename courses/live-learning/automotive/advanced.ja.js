/* Automotive track — Advanced (level 'adv'): regulations, risks, digital and AI.
 * Safety, cybersecurity and recalls; EV economics; software-defined vehicles and AI.
 * Same conventions as core.js: helpers from window.AUTV (core.js loads first), notes lines found by exact
 * text, every step paints its full end state, numbers from fixed data with checks that throw.
 * CSS: shared aut-* classes in core.css; this level's classes aua*- in advanced.css.
 * People, companies and figures are fictional examples; prices are example prices. */
(function () {
  'use strict';
  var AUTV = window.AUTV;
  var yen = AUTV.yen, big = AUTV.big, num = AUTV.num, pct = AUTV.pct, tone = AUTV.tone, bar = AUTV.bar, svg = AUTV.svg;
  var S = [];

  /* ======================= 1. Safety, Cybersecurity and Recalls ======================= */
  (function () {
    var L = [
      '# 安全・サイバーセキュリティ・リコール',
      'Hoshizora は Breeze にレーンキープと無線アップデートを追加する',
      '',
      '# 型式認証',
      '- 車の型式は販売前に認証される。日本では国土交通省',
      '',
      '# 機能安全：ISO 26262',
      '- 危険ごとに評価：重大度、暴露頻度、制御可能性',
      '- 高速走行中の意図しない操舵：S3、E4、C3 → ASIL D',
      '- ASIL A（最低）〜D（最高）で作業の厳しさが決まる',
      '- ラジオのフリーズは安全上の危険ではない：QM、通常の品質管理',
      '',
      '# サイバーセキュリティとソフトウェア更新',
      '- UN R155：認証されたサイバーセキュリティ管理システム',
      '- UN R156：OTA を含む管理されたソフトウェア更新プロセス',
      '- EU と日本は2022年から新型車に両方の適用を始めた',
      '',
      '# 80,000台に欠陥',
      '- 販売店でのリコール：1台25,000円 = 20億円',
      '- 無線で修正：1台約1,500円 = 1.2億円',
      '- それでもリコールであり、当局に届け出る',
      '',
      '# まとめ',
      '- 安全とセキュリティは設計で作り込み、証明し、生涯維持する'
    ];
    var at = AUTV.finder(L, 'aut-safety-cyber');
    var CARS = 80000, DEALER = 25000, OTA = 1500, C1 = CARS * DEALER, C2 = CARS * OTA;
    if (C1 !== 2e9 || C2 !== 120e6 || Math.round((1 - C2 / C1) * 100) !== 94) throw new Error('aut-safety-cyber: data drifted');
    var R = AUTV.reg();
    var ASIL = [['QM', '通常の品質'], ['A', 'チェック増'], ['B', '試験増'], ['C', '厳格な工程'], ['D', '最も厳格']];
    var html = R.card('aua1-ta', 16, 14, 372, '型式認証',
      '<div class="aut-txt">新しい型式は<b>販売前</b>に試験・認証されます。日本では<b>国土交通省</b>が担当。生産される各車はそれに適合しなければなりません。</div>', 'gray');
    html += R.card('aua1-hz', 16, 124, 372, '危険：高速走行中の意図しない操舵',
      R.row('aua1-h0', '重大度', 'aua1-hv0') + R.row('aua1-h1', '暴露頻度', 'aua1-hv1') + R.row('aua1-h2', '制御可能性', 'aua1-hv2') +
      R.row('aua1-h3', '結果', 'aua1-hv3', 'aut-bad'), 'amber');
    html += R.card('aua1-as', 16, 124, 372, 'ASIL：作業の厳しさ',
      ASIL.map(function (s, k) { return bar('aua1-a' + k, s[0], k === 0 ? 'gray' : k < 3 ? 'amber' : 'red', 36, 120); }).join(''), 'gray');
    html += R.card('aua1-un', 404, 14, 380, 'コネクテッドカーの UN 規則',
      R.part('aua1-u0', '<div class="aut-row"><i>R155</i><b>サイバーセキュリティ</b></div>') +
      R.part('aua1-u1', '<div class="aut-row"><i>R156</i><b>ソフト更新・OTA</b></div>') +
      R.part('aua1-u2', '<div class="aut-cap">EU と日本：2022年から新型車に適用</div>'), 'blue');
    html += R.card('aua1-rc', 404, 150, 380, '欠陥のある車： ' + num(CARS) + '台',
      R.part('aua1-c0', bar('aua1-cb0', '販売店で修理', 'red', 100, 110)) + R.part('aua1-c1', bar('aua1-cb1', '無線（OTA）で修正', 'green', 100, 110)) +
      R.row('aua1-c2', '削減額', 'aua1-cv2', 'aut-good') +
      R.part('aua1-c3', '<div class="aut-cap">それでもリコール。当局に届け出る</div>'), 'gray');
    html += R.moral('aua1-moral', '安全とセキュリティは設計で作り込み、証明し、生涯維持する');

    S.push(AUTV.lesson({
      level: 'adv', id: 'aut-safety-cyber', title: '安全・サイバーセキュリティ・リコール', pillar: '規制', file: 'safety-cyber.md',
      tag: '安全（<b>ISO 26262</b>）とセキュリティ（<b>UN R155/R156</b>）は計画段階から組み込みます。リコールは失敗の代償を示します。',
      lines: L, html: html, R: R,
      steps: [
        { at: at('# 安全・サイバーセキュリティ・リコール', 'Hoshizora は Breeze にレーンキープと無線アップデートを追加する'),
          say: 'Hoshizora は Breeze に<b>レーンキープ</b>と<b>無線（OTA）アップデート</b>を追加します。どちらも安全とセキュリティの規則に関わります。' },
        { at: at('# 型式認証', '- 車の型式は販売前に認証される。日本では国土交通省'),
          say: '新しい型式は<b>販売前に認証</b>を受けなければなりません。日本では国土交通省（MLIT）が行います。', wait: 4000 },
        { at: at('# 機能安全：ISO 26262', '- 危険ごとに評価：重大度、暴露頻度、制御可能性'),
          say: '<b>ISO 26262</b> は電子システムの機能安全を扱います。危険ごとに<b>重大度</b>、<b>暴露頻度</b>、<b>制御可能性</b>を評価します。', wait: 4000 },
        { at: at('- 高速走行中の意図しない操舵：S3、E4、C3 → ASIL D'),
          say: '高速走行中の意図しない操舵：命に関わる（S3）、高速道路を走るたびに起こり得る（E4）、運転者が制御しにくい（C3）。結果は <b>ASIL D</b> です。', wait: 4400 },
        { at: at('- ASIL A（最低）〜D（最高）で作業の厳しさが決まる', '- ラジオのフリーズは安全上の危険ではない：QM、通常の品質管理'),
          say: 'ASIL は設計・試験・レビューの厳しさを <b>A</b> から <b>D</b> で決めます。ラジオのフリーズは安全上の危険ではないので <b>QM</b>（通常の品質管理）です。', wait: 4400 },
        { at: at('# サイバーセキュリティとソフトウェア更新', '- UN R155：認証されたサイバーセキュリティ管理システム'),
          say: 'コネクテッドカーは攻撃され得ます。<b>UN R155</b> は認証されたサイバーセキュリティ管理システムを求めます：車の生涯にわたるリスク評価・監視・対応です。', wait: 4200 },
        { at: at('- UN R156：OTA を含む管理されたソフトウェア更新プロセス', '- EU と日本は2022年から新型車に両方の適用を始めた'),
          say: '<b>UN R156</b> は OTA を含む管理されたソフトウェア更新プロセスを求めます。EU と日本は <b>2022年</b>から新型車に両方の適用を始めました。', wait: 4400 },
        { at: at('# 80,000台に欠陥', '- 販売店でのリコール：1台25,000円 = 20億円'),
          say: '<b>80,000台</b>にソフトウェアの欠陥が見つかりました。販売店でのリコールは1台約25,000円（工賃・部品・案内状）で、<b>20億円</b>です。', wait: 4000 },
        { at: at('- 無線で修正：1台約1,500円 = 1.2億円', '- それでもリコールであり、当局に届け出る'),
          say: '<b>無線</b>で修正すれば1台約1,500円、<b>1.2億円</b>で94%少なく、来店も不要です。それでもリコールであり、届け出が必要です。', wait: 4400 },
        { at: at('# まとめ', '- 安全とセキュリティは設計で作り込み、証明し、生涯維持する'),
          say: 'まとめ：安全とセキュリティは<b>設計で作り込み、証明し</b>、車の生涯を通じて維持します。' }
      ],
      render: function (a, k) {
        var v = [];
        if (k >= 1) v.push('aua1-ta');
        if (k === 2 || k === 3) v.push('aua1-hz aua1-h0 aua1-h1 aua1-h2');
        if (k === 3) v.push('aua1-h3');
        if (k >= 4) v.push('aua1-as');
        if (k >= 5) v.push('aua1-un aua1-u0');
        if (k >= 6) v.push('aua1-u1 aua1-u2');
        if (k >= 7) v.push('aua1-rc aua1-c0');
        if (k >= 8) v.push('aua1-c1 aua1-c2 aua1-c3');
        if (k === 9) v.push('aua1-moral');
        a.text('aua1-hv0', 'S3 · 命に関わる');
        a.text('aua1-hv1', 'E4 · 非常に頻繁');
        a.text('aua1-hv2', 'C3 · 制御困難');
        a.text('aua1-hv3', 'ASIL D');
        ASIL.forEach(function (s, i) {
          a.css('aua1-a' + i + '-f', 'width', (20 + i * 20) + '%');
          a.text('aua1-a' + i + '-v', s[1]);
          if (k === 4 && (i === 0 || i === 4)) a.add('aua1-a' + i, 'aut-hot'); else a.rm('aua1-a' + i, 'aut-hot');
        });
        a.css('aua1-cb0-f', 'width', '100%'); a.text('aua1-cb0-v', big(C1));
        a.css('aua1-cb1-f', 'width', pct(C2, C1, 1)); a.text('aua1-cb1-v', big(C2));
        a.text('aua1-cv2', big(C1 - C2) + ' · 94%');
        return v;
      }
    }));
  })();

  /* ======================= 2. EV Economics ======================= */
  (function () {
    var L = [
      '# EV の経済性：電池・コスト・CO₂',
      'ガソリン版 Breeze 対 EV 版 Breeze（例示の数値）',
      '',
      '# 1台あたりのパワートレインコスト',
      '- ガソリン：エンジン、変速機、排気系、燃料タンク 600,000円',
      '- EV：電池 60 kWh × 15,000円 = 900,000円',
      '- EV：モーター、インバーター、充電器 200,000円',
      '- EV は製造コストが500,000円高い',
      '',
      '# 1 km あたりの走行コスト',
      '- ガソリン：1リットル176円 ÷ 16 km = 11円',
      '- EV：1 kWh 30円 ÷ 6 km = 5円',
      '- 年10,000 km で運転者は60,000円節約',
      '- 価格差が同じなら回収に8.3年',
      '',
      '# 電池価格の下落',
      '- 1 kWh 10,000円なら差は200,000円：回収3.3年',
      '',
      '# フリート平均 CO₂',
      '- ガソリン車3台 130 g/km + EV 1台 0 g/km = 97.5 g/km',
      '',
      '# まとめ',
      '- EV の事業性は電池で決まる'
    ];
    var at = AUTV.finder(L, 'aut-ev-economics');
    var ICE = 600000, KWH = 60, P1 = 15000, P2 = 10000, MOTOR = 200000;
    var BAT1 = KWH * P1, BAT2 = KWH * P2, EV1 = BAT1 + MOTOR, EV2 = BAT2 + MOTOR, GAP1 = EV1 - ICE, GAP2 = EV2 - ICE;
    var PKM = 176 / 16, EKM = 30 / 6, KM = 10000, SAVE = (PKM - EKM) * KM, PB1 = GAP1 / SAVE, PB2 = GAP2 / SAVE;
    var FLEET = [130, 130, 130, 0], AVG = FLEET.reduce(function (s, v) { return s + v; }, 0) / FLEET.length;
    if (BAT1 !== 900000 || GAP1 !== 500000 || GAP2 !== 200000 || PKM !== 11 || EKM !== 5 || SAVE !== 60000 ||
      Math.round(PB1 * 10) !== 83 || Math.round(PB2 * 10) !== 33 || AVG !== 97.5) throw new Error('aut-ev-economics: data drifted');
    var R = AUTV.reg();
    var html = R.card('aua2-pt', 16, 14, 470, '1台あたりのパワートレインコスト',
      R.part('aua2-b0', bar('aua2-bb0', 'ガソリン', 'gray', 90, 92)) +
      R.part('aua2-b1', bar('aua2-bb1', 'EV 電池', 'blue', 90, 92)) +
      R.part('aua2-b2', bar('aua2-bb2', 'EV モーター等', 'purple', 90, 92)) +
      R.part('aua2-b3', bar('aua2-bb3', 'EV 合計', 'blue', 90, 92)) +
      R.row('aua2-gap', 'EV の差額', 'aua2-gapv', 'aut-bad'), 'gray');
    html += R.card('aua2-run', 502, 14, 282, '走行コスト',
      R.row('aua2-r0', 'ガソリン 1 km', 'aua2-rv0') + R.row('aua2-r1', 'EV 1 km', 'aua2-rv1', 'aut-good') +
      R.row('aua2-r2', '節約（10,000 km）', 'aua2-rv2') + R.row('aua2-r3', '回収期間', 'aua2-rv3', 'aut-key'), 'green');
    html += R.card('aua2-fall', 16, 222, 470, '電池価格が下がると',
      '<div class="aut-row"><i>' + yen(P1) + ' ／kWh</i><b>差額 ' + yen(GAP1) + ' · ' + PB1.toFixed(1) + '年</b></div>' +
      '<div class="aut-row aut-good"><i>' + yen(P2) + ' ／kWh</i><b>差額 ' + yen(GAP2) + ' · ' + PB2.toFixed(1) + '年</b></div>', 'blue');
    html += R.card('aua2-co2', 502, 222, 282, 'フリート CO₂（g/km）',
      '<div class="aua2-cars">' + FLEET.map(function (g, k) { return '<span class="' + (g ? 'gray' : 'green') + '">' + (g ? 'ガソリン' : 'EV') + '<b>' + g + '</b></span>'; }).join('') + '</div>' +
      '<div class="aut-row aut-key"><i>フリート平均</i><b>' + AVG + '</b></div>', 'purple');
    html += R.moral('aua2-moral', 'EV の事業性は電池で決まる');

    S.push(AUTV.lesson({
      level: 'adv', id: 'aut-ev-economics', title: 'EV の経済性：電池・コスト・CO₂', pillar: 'EV', file: 'ev-economics.md',
      tag: 'EV は作るのは高く、走らせるのは安い。差がどれだけ早く縮まるかは<b>電池価格</b>で決まります。',
      lines: L, html: html, R: R,
      steps: [
        { at: at('# EV の経済性：電池・コスト・CO₂', 'ガソリン版 Breeze 対 EV 版 Breeze（例示の数値）'),
          say: 'Hoshizora は Breeze の EV 版を計画しています。製造コスト、走行コスト、CO₂ を<b>例示の数値</b>で比べましょう。' },
        { at: at('# 1台あたりのパワートレインコスト', '- ガソリン：エンジン、変速機、排気系、燃料タンク 600,000円'),
          say: 'ガソリンのパワートレイン（エンジン、変速機、排気系、タンク）は1台約<b>600,000円</b>です。' },
        { at: at('- EV：電池 60 kWh × 15,000円 = 900,000円'),
          say: 'EV には <b>60 kWh の電池</b>が必要です。1 kWh 15,000円なら、それだけで<b>900,000円</b>。' },
        { at: at('- EV：モーター、インバーター、充電器 200,000円'),
          say: '電気モーター、インバーター、車載充電器を加えて<b>200,000円</b>。エンジンより単純ですが、タダではありません。' },
        { at: at('- EV は製造コストが500,000円高い'),
          say: 'つまり EV は製造コストが<b>500,000円高い</b>。ガソリン版 Breeze の利益180,000円の2倍以上です。' },
        { at: at('# 1 km あたりの走行コスト', '- ガソリン：1リットル176円 ÷ 16 km = 11円', '- EV：1 kWh 30円 ÷ 6 km = 5円'),
          say: '走行時は逆です。ガソリン1リットル176円・16 km/L なら<b>1 km 11円</b>、自宅充電 1 kWh 30円・6 km/kWh なら<b>5円</b>です。', wait: 4400 },
        { at: at('- 年10,000 km で運転者は60,000円節約', '- 価格差が同じなら回収に8.3年'),
          say: '年10,000 km 走ると運転者は<b>60,000円</b>節約します。価格差も500,000円なら、回収に<b>8.3年</b>かかります。', wait: 4200 },
        { at: at('# 電池価格の下落', '- 1 kWh 10,000円なら差は200,000円：回収3.3年'),
          say: '電池価格は下がり続けています。1 kWh 10,000円なら、差は<b>200,000円</b>、回収は<b>3.3年</b>に縮みます。', wait: 4000 },
        { at: at('# フリート平均 CO₂', '- ガソリン車3台 130 g/km + EV 1台 0 g/km = 97.5 g/km'),
          say: '多くの市場がメーカーの<b>フリート平均</b>の CO₂ や燃費に目標を設けています。4台に1台が EV なら、130 g/km が <b>97.5</b> に下がります（排気管ベース）。', wait: 4400 },
        { at: at('# まとめ', '- EV の事業性は電池で決まる'),
          say: 'まとめ：EV の事業性は<b>電池で決まります</b>。価格、容量、そして寿命です。' }
      ],
      render: function (a, k) {
        var v = [];
        if (k >= 1) v.push('aua2-pt aua2-b0');
        if (k >= 2) v.push('aua2-b1');
        if (k >= 3) v.push('aua2-b2 aua2-b3');
        if (k >= 4) v.push('aua2-gap');
        if (k >= 5) v.push('aua2-run aua2-r0 aua2-r1');
        if (k >= 6) v.push('aua2-r2 aua2-r3');
        if (k >= 7) v.push('aua2-fall');
        if (k >= 8) v.push('aua2-co2');
        if (k === 9) v.push('aua2-moral');
        var cheap = k === 7, bat = cheap ? BAT2 : BAT1, ev = bat + MOTOR, MAX = EV1;
        [[ICE, 'aua2-bb0'], [bat, 'aua2-bb1'], [MOTOR, 'aua2-bb2'], [ev, 'aua2-bb3']].forEach(function (p) {
          a.css(p[1] + '-f', 'width', pct(p[0], MAX, 1)); a.text(p[1] + '-v', yen(p[0]));
        });
        a.text('aua2-gapv', yen(ev - ICE));
        a.text('aua2-rv0', yen(PKM));
        a.text('aua2-rv1', yen(EKM));
        a.text('aua2-rv2', yen(SAVE) + ' ／年');
        a.text('aua2-rv3', ((ev - ICE) / SAVE).toFixed(1) + '年');
        return v;
      }
    }));
  })();

  /* ======================= 3. Software-Defined Vehicles and AI ======================= */
  (function () {
    var L = [
      '# ソフトウェア定義車両と AI',
      '',
      '# 多くの箱から少数のコンピューターへ',
      '- 現在の Breeze には ECU が80個、それぞれに独自のソフトウェア',
      '- Breeze NX の計画：中央コンピューター1台 + ゾーンコントローラー4台',
      '- ワイヤーハーネス：4 km → 2.5 km、軽く安く',
      '',
      '# 無線（OTA）アップデート',
      '- 販売後にバグを直し、機能を追加',
      '- 有料機能：500,000台 × 10% × 年12,000円 = 6億円',
      '',
      '# バリューチェーン全体の AI',
      '- 設計：シミュレーションが試作車の一部を置き換える',
      '- 工場：カメラが塗装とパネルの隙間を検査',
      '- 検査員は塗装欠陥の90%を発見、モデルは98%',
      '- 顧客に届く欠陥（10,000件あたり）：1,000 → 200',
      '- アフターサービス：車両データから故障を予測',
      '- 運転：運転支援（レベル0〜5）。新車の大半はレベル2以下',
      '',
      '# まとめ',
      '- ソフトウェアとデータが製品の一部になる'
    ];
    var at = AUTV.finder(L, 'aut-sdv-ai');
    var ECU = 80, ZONES = 4, H1 = 4, H2 = 2.5, CARS = 500000, TAKE = 0.1, FEE = 12000, REV = CARS * TAKE * FEE;
    var HUMAN = 0.9, MODEL = 0.98, PER = 10000, ESC1 = Math.round(PER * (1 - HUMAN)), ESC2 = Math.round(PER * (1 - MODEL));
    if (REV !== 600e6 || ESC1 !== 1000 || ESC2 !== 200 || (H1 - H2) / H1 !== 0.375) throw new Error('aut-sdv-ai: data drifted');
    var R = AUTV.reg();
    var dots = ''; for (var d = 0; d < ECU; d++) dots += '<i></i>';
    var html = R.card('aua3-old', 16, 14, 372, '現在の Breeze： ' + ECU + ' 個の ECU',
      '<div class="aua3-ecu">' + dots + '</div><div class="aut-cap">箱ごとに別のサプライヤー、別のソフトウェア</div>', 'gray');
    html += R.card('aua3-new', 404, 14, 380, 'Breeze NX の計画',
      '<div class="aua3-zone"><span>ゾーン 前左</span><span>ゾーン 前右</span><b>中央コンピューター</b><span>ゾーン 後左</span><span>ゾーン 後右</span></div>' +
      R.row('aua3-hr', 'ワイヤーハーネス', 'aua3-hrv', 'aut-good'), 'blue');
    html += R.card('aua3-ota', 16, 190, 372, '無線（OTA）アップデート',
      '<div class="aut-chips"><span class="chip green">バグ修正</span><span class="chip green">機能追加</span><span class="chip blue">機能販売</span></div>' +
      R.part('aua3-rev', '<div class="aut-row"><i>コネクテッドカー</i><b>' + num(CARS) + '</b></div>' +
        '<div class="aut-row"><i>購入率</i><b>' + Math.round(TAKE * 100) + '%</b></div>' +
        '<div class="aut-row"><i>年額</i><b>' + yen(FEE) + '</b></div>' +
        '<div class="aut-row aut-key"><i>年間売上</i><b>' + big(REV) + '</b></div>'), 'green');
    html += R.card('aua3-ai', 404, 190, 380, 'バリューチェーン全体の AI',
      '<div class="aut-chips">' + R.part('aua3-x0', '設計：シミュレーション', 'chip purple') + R.part('aua3-x1', '工場：カメラ検査', 'chip blue') +
      R.part('aua3-x2', 'アフター：故障予測', 'chip green') + R.part('aua3-x3', '運転：支援 L0〜L5', 'chip amber') + '</div>' +
      R.part('aua3-ins', bar('aua3-i0', '検査員', 'amber', 86, 108) + bar('aua3-i1', 'カメラモデル', 'green', 86, 108) +
        '<div class="aut-cap">顧客に届く欠陥（10,000件あたり）</div>'), 'gray');
    html += R.moral('aua3-moral', 'ソフトウェアとデータが製品の一部になる');

    S.push(AUTV.lesson({
      level: 'adv', id: 'aut-sdv-ai', title: 'ソフトウェア定義車両と AI', pillar: 'デジタル', file: 'sdv-ai.md',
      tag: '車は数十個の <b>ECU</b> から、<b>無線</b>で更新される少数のコンピューターへ移り、AI はチェーン全体で働きます。',
      lines: L, html: html, R: R,
      steps: [
        { at: at('# ソフトウェア定義車両と AI'),
          say: '<b>ソフトウェア定義車両</b>（SDV）は、販売後にも変えられるソフトウェアから多くの機能を得ます。' },
        { at: at('# 多くの箱から少数のコンピューターへ', '- 現在の Breeze には ECU が80個、それぞれに独自のソフトウェア'),
          say: '現在の Breeze には <b>ECU が80個</b>あります。部品と一緒に買う小さなコンピューターで、それぞれサプライヤーのソフトが動きます。1つの機能を変えると多くに影響します。', wait: 4200 },
        { at: at('- Breeze NX の計画：中央コンピューター1台 + ゾーンコントローラー4台'),
          say: '次のプラットフォームは<b>中央コンピューター1台</b>と、各コーナーのセンサーやモーターをつなぐ<b>ゾーンコントローラー4台</b>を計画しています。' },
        { at: at('- ワイヤーハーネス：4 km → 2.5 km、軽く安く'),
          say: '箱が減れば配線も減ります。ハーネスは4 km から <b>2.5 km</b> になり、軽く、組み立てやすくなります。' },
        { at: at('# 無線（OTA）アップデート', '- 販売後にバグを直し、機能を追加'),
          say: 'コンピューターが1つなら、車が顧客の車庫にある間に <b>OTA アップデート</b>でバグを直し、機能を追加できます。' },
        { at: at('- 有料機能：500,000台 × 10% × 年12,000円 = 6億円'),
          say: '後から売れる機能もあります。コネクテッドカー500,000台の10%が年12,000円払えば、年間<b>6億円</b>の売上です。', wait: 4000 },
        { at: at('# バリューチェーン全体の AI', '- 設計：シミュレーションが試作車の一部を置き換える', '- 工場：カメラが塗装とパネルの隙間を検査'),
          say: '<b>AI</b> はチェーン全体で働きます。設計ではシミュレーションが一部の試作車を置き換え、工場ではカメラが塗装とパネルの隙間を検査します。', wait: 4200 },
        { at: at('- 検査員は塗装欠陥の90%を発見、モデルは98%', '- 顧客に届く欠陥（10,000件あたり）：1,000 → 200'),
          say: '検査員は塗装欠陥の90%を見つけ、学習済みカメラモデルは98%。10,000件あたりの見逃しは <b>1,000 から 200</b> に減ります。', wait: 4200 },
        { at: at('- アフターサービス：車両データから故障を予測', '- 運転：運転支援（レベル0〜5）。新車の大半はレベル2以下'),
          say: 'アフターサービスでは車両データから<b>故障を予測</b>します。運転支援はレベル0〜5で区分され、新車の大半は<b>レベル2以下</b>なので、責任は運転者にあります。', wait: 4600 },
        { at: at('# まとめ', '- ソフトウェアとデータが製品の一部になる'),
          say: 'まとめ：<b>ソフトウェアとデータ</b>が製品の一部になり、車は販売後も進化できます。' }
      ],
      render: function (a, k) {
        var v = [];
        if (k >= 1) v.push('aua3-old');
        if (k >= 2) v.push('aua3-new');
        if (k >= 3) v.push('aua3-hr');
        if (k >= 4) v.push('aua3-ota');
        if (k >= 5) v.push('aua3-rev');
        if (k >= 6) v.push('aua3-ai aua3-x0 aua3-x1');
        if (k >= 7) v.push('aua3-ins');
        if (k >= 8) v.push('aua3-x2 aua3-x3');
        if (k === 9) v.push('aua3-moral');
        tone(a, 'aua3-old', k >= 2 ? 'gray' : 'red');
        a.text('aua3-hrv', H1 + ' km → ' + H2 + ' km');
        a.css('aua3-i0-f', 'width', '100%'); a.text('aua3-i0-v', num(ESC1));
        a.css('aua3-i1-f', 'width', pct(ESC2, ESC1)); a.text('aua3-i1-v', num(ESC2));
        return v;
      }
    }));
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'aut-safety-cyber': {
      facts: [
        ['型式認証', '販売前の車両型式の認証。日本では国土交通省（MLIT）'],
        ['ISO 26262', '道路車両の電気・電子システムの機能安全規格'],
        ['ASIL', '自動車安全度水準。A（最低）〜D（最高）。QM = 安全要求なし'],
        ['UN R155', 'サイバーセキュリティ管理システム（CSMS）に関する UN 規則'],
        ['UN R156', 'OTA を含むソフトウェア更新管理システム（SUMS）に関する UN 規則']
      ],
      pitfalls: [
        'サイバーセキュリティを一度きりの試験と考える：R155 は車の生涯にわたる監視と対応を求める。',
        '販売店での更新と同じ承認を経ずに OTA 更新を出す。',
        'OTA 修正はリコールではないと考える：安全上の欠陥の修正は届け出が必要。'
      ],
      uses: [
        '新機能の開始時に行うハザード分析とリスク評価（HARA）。',
        'コネクテッドフリートへの攻撃を監視するセキュリティオペレーションセンター。',
        '来店なしでソフトウェアの欠陥を直す OTA キャンペーン。'
      ],
      interview: [
        { q: '危険の ASIL は何で決まりますか？', a: '重大度、その走行状況が起こる頻度（暴露頻度）、運転者がどれだけ制御できるか、の3つです。S3・E4・C3 なら ASIL D です。' },
        { q: '80,000台：販売店なら1台25,000円、無線なら1,500円。削減額はいくら？', a: '20億円 − 1.2億円 = 18.8億円、約94%。それでもリコールですが、顧客は来店不要です。' }
      ]
    },
    'aut-ev-economics': {
      facts: [
        ['BEV', 'バッテリー式電気自動車：電池だけで走る'],
        ['HEV / PHEV', 'ハイブリッド / プラグインハイブリッド：エンジン + 電気モーター（プラグインは系統から充電可）'],
        ['kWh', '電池のエネルギー単位。電池パックのコストは kWh あたりで示されることが多い'],
        ['フリート平均', 'メーカーが販売する全車で平均した CO₂ または燃費'],
        ['総保有コスト（TCO）', '使用年数での価格 + 走行コスト − 下取り価格']
      ],
      pitfalls: [
        '価格だけを比べて、走行コストや下取り価格を無視する。',
        '全員が自宅で安く充電すると仮定する：急速充電の料金は高い。',
        '排気管の CO₂ だけを数え、電池製造や電源構成を忘れる。'
      ],
      uses: [
        '商品企画：モデルと市場ごとに電池容量を選ぶ。',
        '価格設定と補助金：購入者にとっての差を埋める。',
        '規制対応計画：フリート目標に EV とハイブリッドが何台必要か。'
      ],
      interview: [
        { q: '60 kWh・1 kWh 15,000円の電池と200,000円のモーター・インバーターが、600,000円のエンジンを置き換えます。コスト差は？', a: '900,000円 + 200,000円 − 600,000円 = 1台500,000円。' },
        { q: 'メーカーにとってフリート平均はなぜ重要ですか？', a: '目標は販売全車の平均に適用されるため、EV やハイブリッドを売るほど、大きなガソリン車を売り続けつつ罰金を避けられます。' }
      ]
    },
    'aut-sdv-ai': {
      facts: [
        ['ECU', '電子制御ユニット：1つの機能を制御する小さなコンピューター'],
        ['ゾーンアーキテクチャ', '場所ごとのゾーンコントローラーを中央コンピューターにつなぐ構成'],
        ['OTA', '無線（Over-the-air）：携帯通信網経由で送るソフトウェア更新'],
        ['SDV', 'ソフトウェア定義車両：機能の多くをソフトウェアで提供・変更する車'],
        ['SAE レベル0〜5', '運転自動化のレベル。なし（0）から完全（5）まで']
      ],
      pitfalls: [
        '顧客がすでに買ったと思っている機能に課金する：信頼を損なう。',
        '少なすぎる欠陥画像で検査モデルを学習させる：まれな欠陥を見逃す。',
        'レベル2の支援を自動運転と考える：運転者は道路を見続けなければならない。'
      ],
      uses: [
        '新世代車両の中央コンピューティングプラットフォーム。',
        '塗装・車体工場でのカメラと AI による検査。',
        'オーナーと販売店に送る予知保全のアラート。'
      ],
      interview: [
        { q: '自動車メーカーはなぜ、より少なく大きなコンピューターを望むのですか？', a: '配線と箱が減り、ソフトウェアを1か所で更新できるため、OTA 更新や新機能の追加がずっと容易になるからです。' },
        { q: '検査員は欠陥の90%、モデルは98%を見つけます。10,000件あたりの見逃しは？', a: '検査員なら1,000件、モデルなら200件。顧客に届く欠陥が80%減ります。' }
      ]
    }
  });
})();
