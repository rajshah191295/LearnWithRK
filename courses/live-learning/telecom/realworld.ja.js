/* Telecommunications track: Real world lessons (level 'pro'):
 * the Japan mobile market (brands, price pressure, working with Japanese clients), a client case moving
 * an MVNO to a new BSS, and a client case choosing private 5G for a factory.
 * Same conventions as core.js: notes as [key, text] pairs found by key, K.scene() paints every step's end
 * state, all numbers come from fixed data with checks that throw if they drift.
 * People, companies and figures are fictional examples (market facts are kept general).
 * CSS: kit classes in core.css, this level's classes in realworld.css (prefix tcm-). */
(function () {
  'use strict';
  var K = window.TCM;
  var I = K.I, svg = K.svg, wire = K.wire, fm = K.fm, yen = K.yen, num = K.num, node = K.node, tag = K.tag;
  var S = [];

  /* ======================= 1. The Japan mobile market ======================= */
  var N1 = K.notes('tcm-japan-market', [
    ['h', '# 市場の形'],
    ['mno', 'MNOは4社: 長く続く3社と新しい1社（2020年に本格参入）'],
    ['sb', '大手MNOはそれぞれ本ブランド、サブブランド、オンラインプランを持つ'],
    ['mv', 'MVNOは容量を借りて格安SIMを売る'],
    ['', ''],
    ['h2', '# 料金のはしご'],
    ['lad', '本ブランド → サブブランド → オンラインプラン → MVNO'],
    ['can', '安いブランドは乗り換え客を取れるが、ARPUを下げることもある'],
    ['', ''],
    ['h3', '# 値下げ圧力'],
    ['law', '2019年: 法律でプラン料金と端末代金を分離'],
    ['gov', '2020年から: 政府が値下げを強く求める'],
    ['', ''],
    ['h4', '# お客さまを引き留めるもの'],
    ['bun', '光回線、電気、ポイントとのセット'],
    ['', ''],
    ['h5', '# 日本のお客さまとの仕事'],
    ['wk', 'まず合意形成（根回し）、正式な承認（稟議）、詳細な仕様'],
    ['', ''],
    ['h6', '# 日本語の用語'],
    ['j1', '大手キャリア ōte kyaria · major carriers'],
    ['j2', 'サブブランド sabu burando · sub-brand']
  ]);
  /* Aozora Telecom (fictional) price ladder, ¥ per month incl. tax: [brand · plan, price, tone] */
  var R1 = [['本ブランド · 無制限', 7200, 'blue'], ['サブブランド · 20 GB', 3300, 'purple'], ['オンラインプラン · 20 GB', 2900, 'green'], ['MVNO · 5 GB', 1100, 'amber']];
  var R1_MOVE = 100000, R1_DROP = R1_MOVE * (R1[0][1] - R1[2][1]);
  var R1_CH = [['モバイルのみ', 1.4, 'red'], ['モバイル + 光回線', 0.6, 'green']];
  var R1_LIFE = R1_CH.map(function (r) { return Math.round(100 / r[1]); });
  K.check(R1_DROP === 430000000 && R1_LIFE.join() === '71,167', 'tcm-japan-market');
  var R1_PX = 280 / 8000, R1_CPX = 280 / 1.4;
  var p1 = 'tcm-r1-';
  S.push(K.scene({
    level: 'pro', id: 'tcm-japan-market', title: '日本のモバイル市場', pillar: '日本市場', file: 'japan-market.md',
    tag: '日本には<b>4つのMNO</b>があり、それぞれ複数のブランドを持ち、さらに多くのMVNOがあります。<b>2019〜2021年</b>に料金が下がり、今は<b>セット割</b>とロイヤルティで競っています。',
    p: p1, notes: N1,
    html: svg(wire(p1 + 'w0', 'M 127 274 L 127 300', {}) + wire(p1 + 'w1', 'M 352 274 L 352 300', {})) +
      node(p1 + 'm0', 20, 60, 215, 60, '既存MNO 1', '1990年代以前から', 'blue') +
      node(p1 + 'm1', 245, 60, 215, 60, '既存MNO 2', 'モバイル + 固定', 'blue') +
      node(p1 + 'm2', 20, 132, 215, 60, '既存MNO 3', 'モバイル + 固定', 'blue') +
      node(p1 + 'm3', 245, 132, 215, 60, '新しいMNO', '2020年に本格参入', 'green') +
      tag(p1 + 'sb', 20, 212, 440, '大手MNOはどこも: <b>本ブランド</b> + <b>サブブランド</b> + <b>オンラインプラン</b>', 'purple') +
      node(p1 + 'mv', 20, 300, 440, 56, '多くのMVNO', '借りた容量で格安SIM', 'amber') +
      I(p1 + 'lcap', 20, 52, 'Aozora Telecom（架空）· 月額料金', { w: 450, cls: 'tcm-cap hidden' }) +
      R1.map(function (r, k) {
        return I(p1 + 'll' + k, 20, 86 + k * 60, r[0], { w: 140, h: 40, cls: 'tcm-blab hidden' }) +
          I(p1 + 'lb' + k, 170, 86 + k * 60, '<span>' + yen(r[1]) + '</span>', { w: Math.round(r[1] * R1_PX), h: 40, cls: 'tcm-bar ' + r[2] + ' hidden' });
      }).join('') +
      I(p1 + 'tl', 20, 60, K.hd('料金が下がった流れ') +
        K.li('<b>2019</b> · 法改正でプラン料金と端末代金が分離され、端末値引きが制限された。') +
        K.li('<b>2020</b> · 政府が携帯料金の値下げを公に求め、4社目のMNOが本格参入した。') +
        K.li('<b>2021</b> · 大手MNOが安いオンライン専用プランを始め、サブブランドを強化した。'), { w: 450, cls: 'card gray tcm-card hidden' }) +
      I(p1 + 'ccap', 20, 52, 'お客さまのタイプ別の月間解約率（架空）', { w: 450, cls: 'tcm-cap hidden' }) +
      R1_CH.map(function (r, k) {
        return I(p1 + 'cl' + k, 20, 100 + k * 70, r[0], { w: 140, h: 44, cls: 'tcm-blab hidden' }) +
          I(p1 + 'cb' + k, 170, 100 + k * 70, '<span>' + fm('{0}%', num(r[1], 1)) + '</span>', { w: Math.round(r[1] * R1_CPX), h: 44, cls: 'tcm-bar ' + r[2] + ' hidden' });
      }).join('') +
      I(p1 + 'wk', 20, 52, K.hd('日本のお客さまとの仕事') +
        K.li('<b>根回し</b>: 会議の前に関係者一人ひとりと話す。会議は確認の場。') +
        K.li('<b>稟議</b>: 社内の階層を順に回る正式な承認文書。時間を見込んでおく。') +
        K.li('<b>詳細</b>: 正確な仕様、テストの証跡、文書での回答が求められる。') +
        K.li('<b>階層</b>: 元請けのシステムインテグレーターが複数の協力会社をまとめることが多い。'), { w: 450, cls: 'card blue tcm-card hidden' }) +
      K.side(p1 + 'side', 490, 40, 290) +
      K.moral(p1 + 'moral', 'ブランド、料金の歴史、そして意思決定のしかたを知っておこう'),
    steps: [
      { at: ['h', 'mno'], say: '日本には<b>4つの移動体通信事業者</b>があります。長く続く3つのグループと、2020年に本格参入した新しい1社です。',
        on: 'm0 m1 m2 m3', side: ['4つのMNO', '既存の3グループは、大きな固定通信事業と法人事業も持っている。', '最も新しいMNOは、安くてシンプルな料金で参入した。'] },
      { at: ['sb'], say: '大手MNOはそれぞれ<b>複数のブランド</b>で売っています。高級な本ブランド、安い<b>サブブランド</b>、そして<b>オンライン専用</b>プランです。',
        on: 'm0 m1 m2 m3 sb', side: ['マルチブランド', 'サブブランドには店舗があり、プランがシンプル。', 'オンラインプランは店舗サポートをなくしてコストを下げる。'] },
      { at: ['mv'], say: '<b>MVNO</b>はMNOから容量を借りて格安SIMを売ります。インターネットや買い物のサービスとセットにすることも多いです。',
        on: 'm0 m1 m2 m3 sb mv', w: 'w0 w1', side: ['MVNOs', '安い料金、オンライン販売、少ない店舗。', '混雑時の速度は、MVNOがどれだけ容量を買うかで決まる。'] },
      { at: ['h2', 'lad'], say: fm('（架空の）Aozora Telecom の例です。本ブランドの無制限プランは月 <b>{0}</b> です。', yen(R1[0][1])),
        on: 'lcap ll0 lb0', side: ['本ブランド', 'データ無制限、店舗サポート、家族割。', 'ARPUが最も高く、サービスのコストも最も高い。'] },
      { at: ['can'], say: fm('サブブランド、オンラインプラン、提携MVNOであらゆる価格帯をカバーします。しかし {0} 人が {1} から {2} に移ると、売上は月 <b>{3}</b> 減ります。', num(R1_MOVE), yen(R1[0][1]), yen(R1[2][1]), yen(R1_DROP)),
        on: 'lcap ll0 lb0 ll1 lb1 ll2 lb2 ll3 lb3', side: ['料金のはしご', '対抗ブランドは、お客さまがグループから離れるのを防ぐ。', fm('{0} × ({1} − {2}) = 月 <b>{3}</b>', num(R1_MOVE), yen(R1[0][1]), yen(R1[2][1]), yen(R1_DROP))], wait: 4600 },
      { at: ['h3', 'law', 'gov'], say: '料金は段階的に下がりました。<b>2019年</b>の法改正、2020年からの公の<b>政府の働きかけ</b>、そして2021年の安い<b>オンラインプラン</b>です。',
        on: 'tl', side: ['ITにとっての意味', '新しいブランドとプランのため、カタログと請求を素早く変える必要があった。', '日本の多くのBSSプロジェクトは、こうした発売がきっかけだった。'], wait: 4400 },
      { at: ['h4', 'bun'], say: fm('今、事業者は<b>セット割</b>で競っています。光回線、電気、決済アプリ、ポイント。ここではセットのお客さまの解約率は月 {1}% ではなく <b>{0}%</b> です。', num(R1_CH[1][1], 1), num(R1_CH[0][1], 1)),
        on: 'ccap cl0 cb0 cl1 cb1', side: ['なぜセット割か', fm('平均契約期間: {0} か月 vs <b>{1} か月</b>', R1_LIFE[0], R1_LIFE[1]), 'ポイントと決済サービスが、お客さまのまわりに「経済圏」を作る。'] },
      { at: ['h5', 'wk'], say: 'プロジェクトでは、<b>会議前の合意形成</b>、正式な<b>承認文書</b>、そして詳細と証拠への高い要求を覚悟しましょう。',
        on: 'wk', side: ['コツ', '下書きを早めに共有し、コメントをもらう。', '議事録と決定事項を書き残し、メールで合意する。', 'スピードより品質と安定。'], wait: 4400 },
      { at: ['h', 'h2', 'h3'], say: '4つのMNO、多くのブランド、政策で下がった料金、セット割で築くロイヤルティ。それがお客さまのいる市場です。',
        on: 'lcap ll0 lb0 ll1 lb1 ll2 lb2 ll3 lb3 moral', side: ['まとめ', '料金のはしご: 本ブランド → サブブランド → オンライン → MVNO。', 'セット割とポイントで解約が減る。', '決定は合意形成で行われる。'] }
    ]
  }));

  /* ======================= 2. Client case: moving an MVNO to a new BSS ======================= */
  var N2 = K.notes('tcm-bss-migration', [
    ['h', '# お客さま'],
    ['cl', 'Tsubame SIM（架空のMVNO）: 2,000,000 回線'],
    ['old', '180のプランを抱える15年前の請求システム'],
    ['why', '新しいプランの発売に4か月かかる'],
    ['', ''],
    ['h2', '# 計画'],
    ['p1', '1. まずカタログを簡素化する'],
    ['p2', '2. 並行稼働: 両方のシステムで請求し、比べる'],
    ['p3', '3. 段階的に移行: 2% → 18% → 80%'],
    ['p4', '4. 各段階の承認までロールバックを準備しておく'],
    ['', ''],
    ['h3', '# 移行判定（Go / No-Go）'],
    ['gng', '説明できない請求差ゼロ、低いフォールアウト、サポートの教育済み'],
    ['', ''],
    ['h4', '# 日本語の用語'],
    ['j1', '並行稼働 heikō kadō · parallel run'],
    ['j2', '移行 ikō · migration']
  ]);
  var B2 = { lines: 2000000, plans: 180, base: 40, opts: 25, sample: 200000 };
  var B2_DIFF = [2400, 310, 0];
  var B2_CAUSE = [['明細ごとの税の端数処理と請求書ごとの端数処理の違い', 1500], ['割引を適用する順番の違い', 600], ['古いシステムのデータの誤り', 300]];
  var B2_WAVE = [[0.02, 'blue'], [0.18, 'purple'], [0.80, 'green']];
  var B2_WN = B2_WAVE.map(function (w) { return Math.round(B2.lines * w[0]); });
  var B2_RATE = B2_DIFF.map(function (d) { return Math.round(10000 * d / B2.sample) / 100; });
  K.check(B2.base + B2.opts === 65 && K.sum(B2_CAUSE.map(function (c) { return c[1]; })) === B2_DIFF[0] &&
    B2_WN.join() === '40000,360000,1600000' && K.sum(B2_WN) === B2.lines && B2_RATE.join() === '1.2,0.16,0', 'tcm-bss-migration');
  var p2 = 'tcm-r2-';
  var B2_CY = 330, B2_CPX = 190 / B2_DIFF[0];
  var B2_WX = [20, 86, 188], B2_WW = [60, 96, 278];
  S.push(K.scene({
    level: 'pro', id: 'tcm-bss-migration', title: 'お客さま事例: 200万回線を新しいBSSへ移す', pillar: 'お客さまのプロジェクト', file: 'bss-migration.md',
    tag: '請求システムの移行を成功させるのは、<b>簡素化</b>、すべての請求書を比べる<b>並行稼働</b>、そしてロールバックを備えた<b>段階的な移行</b>です。',
    p: p2, notes: N2,
    html: svg(wire(p2 + 'w0', 'M 214 92 L 270 92', { cls: 'tcm-wg tcm-thick' })) +
      node(p2 + 'old', 20, 60, 194, 64, '古い請求システム', '15年 · オンプレミス', 'gray') +
      node(p2 + 'new', 272, 60, 194, 64, '新しいBSS', 'クラウド · カタログ駆動', 'green') +
      tag(p2 + 'fact', 20, 140, 446, fm('<b>{0}</b> 回線 · <b>{1}</b> プラン · 新プランに <b>4か月</b>', num(B2.lines), B2.plans), 'gray') +
      I(p2 + 'pcap', 20, 196, 'カタログ: 前と後', { w: 446, cls: 'tcm-cap hidden' }) +
      I(p2 + 'pl0', 20, 226, '古いプラン', { w: 130, h: 34, cls: 'tcm-blab hidden' }) +
      I(p2 + 'pb0', 160, 226, '<span>' + B2.plans + '</span>', { w: 280, h: 34, cls: 'tcm-bar red hidden' }) +
      I(p2 + 'pl1', 20, 270, '基本プラン', { w: 130, h: 34, cls: 'tcm-blab hidden' }) +
      I(p2 + 'pb1', 160, 270, '<span>' + B2.base + '</span>', { w: Math.round(280 * B2.base / B2.plans), h: 34, cls: 'tcm-bar green hidden' }) +
      I(p2 + 'pl2', 20, 314, 'オプション', { w: 130, h: 34, cls: 'tcm-blab hidden' }) +
      I(p2 + 'pb2', 160, 314, '<span>' + B2.opts + '</span>', { w: Math.round(280 * B2.opts / B2.plans), h: 34, cls: 'tcm-bar blue hidden' }) +
      I(p2 + 'dcap', 20, 52, fm('並行稼働サイクルごとの請求差（{0} 通を比較）', num(B2.sample)), { w: 450, cls: 'tcm-cap hidden' }) +
      I(p2 + 'dax', 40, B2_CY, '', { w: 400, h: 2, cls: 'tcm-axis hidden' }) +
      B2_DIFF.map(function (d, k) {
        var h = Math.max(4, Math.round(d * B2_CPX));
        return I(p2 + 'dc' + k, 80 + k * 130, B2_CY - h, '<span>' + num(d) + '</span>', { w: 70, h: h, cls: 'tcm-col ' + (d ? 'red' : 'green') + ' hidden' }) +
          I(p2 + 'dx' + k, 60 + k * 130, B2_CY + 8, fm('サイクル {0}', k + 1), { w: 110, cls: 'tcm-clab hidden' });
      }).join('') +
      I(p2 + 'wcap', 20, 196, '移行の段階（回線数）', { w: 446, cls: 'tcm-cap hidden' }) +
      B2_WAVE.map(function (w, k) {
        return I(p2 + 'wv' + k, B2_WX[k], 226, '<b>' + Math.round(w[0] * 100) + '%</b><small>' + num(B2_WN[k]) + '</small>', { w: B2_WW[k], h: 70, cls: 'tcm-node ' + w[1] + ' tcm-wave hidden' });
      }).join('') +
      I(p2 + 'gng', 20, 52, K.hd('移行判定チェックリスト · 第3段階') +
        K.li('✓ 最後のサイクルで説明できない請求差ゼロ', 'tcm-good') +
        K.li('✓ 第1・第2段階でオーダーのフォールアウトが1%未満', 'tcm-good') +
        K.li('✓ サポート担当の教育済み。「請求書がいつもと違う」への応対スクリプトあり', 'tcm-good') +
        K.li('✓ ロールバックのリハーサル済み: 2時間以内に古いシステムに戻せる', 'tcm-good'), { w: 446, cls: 'card green tcm-card hidden' }) +
      tag(p2 + 'res', 20, 290, 446, '新プランの発売: <b>4か月 → 3週間</b>', 'green') +
      K.side(p2 + 'side', 490, 40, 290) +
      K.moral(p2 + 'moral', 'まず簡素化し、すべての請求書を比べ、段階的に移し、戻る道を残す'),
    steps: [
      { at: ['h', 'cl', 'old'], say: fm('Tsubame SIM（架空のMVNO）は、<b>{1} のプラン</b>を抱える15年前のシステムで <b>{0} 回線</b>に請求しています。新しいBSSへの移行のため、あなたのチームが雇われました。', num(B2.lines), B2.plans),
        on: 'old new fact', w: 'w0', side: ['お客さま', '古いシステム: 安定しているが、変更のたびに貴重な専門家が必要。', '目標: クラウド上の、カタログ駆動の新しいBSS。'] },
      { at: ['why'], say: 'ビジネス上の理由はスピードです。新しいプランに<b>4か月</b>かかる一方、ライバルは数週間で発売します。これがプロジェクトの成功指標を決めます。',
        on: 'old new fact', w: 'w0', side: ['変える理由', 'Tsubame がITを待つ間に、ライバルは安いプランを出した。', 'お客さまと合意した成功指標: <b>新プランを3週間で</b>。'], run: function (a) { a.flash(p2 + 'fact'); } },
      { at: ['h2', 'p1'], say: fm('最初のステップはコードではありません。<b>カタログの簡素化</b>です。{0} の古いプランが、基本プラン {1} とオプション {2} になります。', B2.plans, B2.base, B2.opts),
        on: 'old new fact pcap pl0 pb0 pl1 pb1 pl2 pb2', w: 'w0', side: ['まずカタログ', '多くの古いプランには新規のお客さまがいない。最も近い新プランに移す。', 'プランが少ない = 移行、テスト、説明するものが少ない。'], wait: 4400 },
      { at: ['p2'], say: fm('<b>並行稼働</b>の間、両方のシステムが同じお客さまに請求を作り、すべての請求書を比べます。サイクル1: 差は <b>{0}</b> 件（{1}%）。', num(B2_DIFF[0]), num(B2_RATE[0], 1)),
        on: 'dcap dax dc0 dx0', side: ['並行稼働', '実際の利用量、両方のシステム、請求書を1行ずつ比較。', 'お客さまが受け取るのは古いシステムの請求書だけ。'] },
      { at: ['p2'], say: '差の1件1件に原因を付けます。多くは<b>税の端数処理</b>と<b>割引の順番</b>から来ていて、古いシステムのほうが間違っていたものもありました。',
        on: 'dcap dax dc0 dx0', side: ['サイクル1の原因'].concat(B2_CAUSE.map(function (c) { return fm('{0}: <b>{1}</b>', c[0], num(c[1])); })), wait: 4400 },
      { at: ['p2'], say: fm('修正後、サイクル2の差は {0} 件、サイクル3では<b>説明できない差は0</b>。そこで初めて移行の開始が認められます。', num(B2_DIFF[1])),
        on: 'dcap dax dc0 dx0 dc1 dx1 dc2 dx2', side: ['ゼロにする', '古いシステムの誤りはお客さまと合意し、文書に残す。', '説明できない差ゼロが、第1段階の開始条件。'] },
      { at: ['p3', 'p4'], say: fm('回線は<b>段階的に</b>移ります。{0}、次に {1}、次に {2}。各段階の後、チームは請求書とオーダーを確認し、ロールバックの準備もしておきます。', num(B2_WN[0]), num(B2_WN[1]), num(B2_WN[2])),
        on: 'old new fact wcap wv0 wv1 wv2', w: 'w0', side: ['段階的な移行', '第1段階: まず社員と協力的なお客さまから。', '各段階は、前の段階が承認されてから始める。'] },
      { at: ['h3', 'gng'], say: '最後の最大の段階の前に、お客さまは<b>移行判定</b>のチェックリストに署名します。請求書、オーダー、サポートの準備、リハーサル済みのロールバックです。',
        on: 'gng res', side: ['結果', '請求のトラブルなしで全回線を移行した。', '次のプランは3週間で発売され、成功指標を達成した。'], wait: 4400 },
      { at: ['h', 'h2', 'h3'], say: '簡素化し、比べ、段階的に移し、戻る道を残す。請求システムの移行は、一発勝負の週末ではなく証拠で勝ち取るものです。',
        on: 'old new fact wcap wv0 wv1 wv2 moral', w: 'w0' }
    ]
  }));

  /* ======================= 3. Client case: private 5G for a factory ======================= */
  var N3 = K.notes('tcm-local5g-case', [
    ['h', '# お客さま'],
    ['cl', 'Hoshino Seiki（架空）: 自動車部品工場'],
    ['need', 'ロボット台車（AGV）30台とHDカメラ120台'],
    ['pain', 'Wi-Fiの切断で台車が1日に何度も止まる'],
    ['', ''],
    ['h2', '# 3つの選択肢'],
    ['o1', 'A. Wi-Fiを増強する'],
    ['o2', 'B. ローカル5G: 工場が免許を持つ自前の5Gネットワーク'],
    ['o3', 'C. 通信事業者のプライベート5Gサービス'],
    ['', ''],
    ['h3', '# 5年間のビジネスケース'],
    ['bc', '停止が減ることによる節約 − 選択肢のコスト'],
    ['pb', '回収期間 = コスト ÷ 月の節約額'],
    ['', ''],
    ['h4', '# 推奨'],
    ['rec', '1ラインでパイロットし、測定し、それから広げる'],
    ['', ''],
    ['h5', '# 日本語の用語'],
    ['j1', 'ローカル5G rōkaru 5G · local 5G'],
    ['j2', '工場 kōjō · factory']
  ]);
  /* fictional figures, ¥M: [option, 5-year cost, share of stoppages removed, tone] */
  var F3 = { stops: 600, mins: 20, lineCost: 300000 };
  var F3_H = F3.stops * F3.mins / 60, F3_PAIN = F3_H * F3.lineCost / 1e6;
  var OP = [['A · Wi-Fi増強', 40, 0.50, 'gray'], ['B · ローカル5G', 150, 0.90, 'blue'], ['C · キャリア5G', 110, 0.85, 'purple']];
  var OP_SY = OP.map(function (o) { return Math.round(F3_PAIN * o[2]); });
  var OP_S5 = OP_SY.map(function (s) { return s * 5; });
  var OP_NET = OP.map(function (o, k) { return OP_S5[k] - o[1]; });
  var OP_PB = OP.map(function (o, k) { return Math.round(o[1] / (OP_SY[k] / 12)); });
  K.check(F3_H === 200 && F3_PAIN === 60 && OP_SY.join() === '30,54,51' && OP_S5.join() === '150,270,255' && OP_NET.join() === '110,120,145' && OP_PB.join() === '16,33,26', 'tcm-local5g-case');
  var p3 = 'tcm-r3-';
  var F3_PX = 280 / 270;
  var mY = function (v) { return fm('¥{0}M', v); };
  S.push(K.scene({
    level: 'pro', id: 'tcm-local5g-case', title: 'お客さま事例: 工場のプライベート5G', pillar: 'お客さまのプロジェクト', file: 'local5g-case.md',
    tag: '法人向け5Gの案件は<b>ビジネスケース</b>で勝ち取ります。今の停止がいくらかかっているか、各選択肢がいくらかかるか、どれだけ早く回収できるかです。',
    p: p3, notes: N3,
    html: node(p3 + 'cl', 20, 50, 446, 70, 'Hoshino Seiki · 自動車部品工場', 'ロボット台車（AGV）30台 · HDカメラ120台', 'blue') +
      I(p3 + 'pain', 20, 140, K.hd('今、切断で失っている額') +
        '<div class="field"><i>' + fm('年 {0} 回の停止 × {1} 分', F3.stops, F3.mins) + '</i><b>' + fm('{0} h', F3_H) + '</b></div>' +
        '<div class="field"><i>' + fm('ラインの1時間あたりコスト: {0}', yen(F3.lineCost)) + '</i><b>' + fm('× {0}', yen(F3.lineCost)) + '</b></div>' +
        '<div class="field tcm-total"><i>年間の損失</i><b>' + mY(F3_PAIN) + '</b></div>', { w: 446, cls: 'card red tcm-card tcm-bill hidden' }) +
      OP.map(function (o, k) {
        return node(p3 + 'o' + k, 20 + k * 152, 50, 142, 80, o[0], ['アクセスポイント増強', '自社免許、敷地内', '通信事業者が運用'][k], o[3]);
      }).join('') +
      I(p3 + 'bcap', 20, 140, '', { w: 450, cls: 'tcm-cap hidden' }) +
      OP.map(function (o, k) {
        return I(p3 + 'bl' + k, 20, 170 + k * 56, o[0], { w: 120, h: 40, cls: 'tcm-blab hidden' }) +
          I(p3 + 'bb' + k, 150, 170 + k * 56, '<span></span>', { w: 40, h: 40, cls: 'tcm-bar ' + o[3] + ' hidden' });
      }).join('') +
      I(p3 + 'tbl', 20, 140, K.hd('5年間の比較（百万円）') + '<table class="tcm-tbl"><tr><th>選択肢</th><th class="tcm-n">コスト</th><th class="tcm-n">節約</th><th class="tcm-n">正味</th><th class="tcm-n">回収</th></tr>' +
        OP.map(function (o, k) {
          return '<tr id="' + p3 + 'tr' + k + '"><td>' + o[0] + '</td><td class="tcm-n">' + o[1] + '</td><td class="tcm-n">' + OP_S5[k] + '</td><td class="tcm-n">' + OP_NET[k] + '</td><td class="tcm-n">' + fm('{0} か月', OP_PB[k]) + '</td></tr>';
        }).join('') + '</table>', { w: 446, cls: 'card gray tcm-card hidden' }) +
      I(p3 + 'rec', 20, 290, K.hd('推奨') + K.li('選択肢Cを1ラインで3か月パイロットし、停止を測定してから、ほかのラインを決める。') +
        K.li('ラインが大幅に増える場合や、データを敷地内に置く厳しいルールが加わる場合はBを再検討する。'), { w: 446, cls: 'card green tcm-card hidden' }) +
      K.side(p3 + 'side', 490, 40, 290) +
      K.moral(p3 + 'moral', '技術ではなくビジネスケースを売り、パイロットで証明しよう'),
    draw: function (a, o) {
      var cost = o.bars === 1;
      a.text(p3 + 'bcap', cost ? '5年間のコスト（百万円）' : '5年間の節約（百万円）');
      OP.forEach(function (op, k) {
        var v = cost ? op[1] : OP_S5[k];
        K.width(a, p3 + 'bb' + k, Math.max(v * F3_PX, 40));
        a.text(p3 + 'bb' + k, '<span>' + v + '</span>');
        K.mark(a, [p3 + 'tr' + k], o.hl === k + 1 ? [p3 + 'tr' + k] : [], 'tcm-hl');
        K.mark(a, [p3 + 'o' + k], o.pick === k + 1 ? [p3 + 'o' + k] : [], 'tcm-hot');
        K.mark(a, [p3 + 'o' + k], o.pick && o.pick !== k + 1 ? [p3 + 'o' + k] : [], 'tcm-dim');
      });
    },
    steps: [
      { at: ['h', 'cl', 'need'], say: 'Hoshino Seiki（架空）は、工場のWi-Fiで<b>ロボット台車30台</b>と<b>HDカメラ120台</b>を動かしています。通信事業者の法人チームに相談が来ました。',
        on: 'cl', side: ['お客さま', '台車（AGV）は機械の間で部品を運ぶ。', 'カメラはすべてのラインで品質を検査する。', '金属の機械と動く台車のせいで、電波の環境は難しい。'] },
      { at: ['pain'], say: fm('Wi-Fiが切れると台車が止まります。年 {0} 回、1回 {1} 分の停止は {2} 時間で、1時間 {3} なら年 <b>{4}</b> の損失です。', F3.stops, F3.mins, F3_H, yen(F3.lineCost), mY(F3_PAIN)),
        on: 'cl pain', side: ['課題から始める', 'お客さま自身の数字: 保守記録とラインのコスト。', 'この数字が、どんなビジネスケースでも上限になる。'], wait: 4400 },
      { at: ['h2', 'o1', 'o2', 'o3'], say: '現実的な選択肢は3つです。<b>A</b> Wi-Fiの改善、<b>B</b> 工場自前のローカル5G、<b>C</b> 通信事業者のプライベート5Gサービス。',
        on: 'o0 o1 o2', side: ['3つの選択肢', 'A: 最も安いが、共有の免許不要の電波のまま。', 'B: すべて自分で管理できるが、工場がネットワークを運用する必要がある。', 'C: 通信事業者が月額料金で構築・運用する。'] },
      { at: ['o2'], say: '日本では<b>ローカル5G</b>により、企業が自社の敷地内で5Gを運用する免許を取れます。2019年から可能になりました。',
        on: 'o0 o1 o2', pick: 2, side: ['ローカル5G', '免許を受けた周波数: 近所のWi-Fiからの干渉がない。', '免許は企業が持つので、運用するスキルかパートナーが必要。'] },
      { at: ['h3', 'bc'], say: '機器、免許の手続き、運用、サポートを含めた5年間のコストです。Aが最も安く、Bが最も高くなります。',
        on: 'o0 o1 o2 bcap bl0 bb0 bl1 bb1 bl2 bb2', bars: 1, side: ['5年間のコスト'].concat(OP.map(function (o) { return fm('{0}: <b>{1}</b>', o[0], mY(o[1])); })) },
      { at: ['bc'], say: fm('節約額は、各選択肢がどれだけ停止を減らすかで決まります。Wi-Fiは半分、ローカル5Gは約90%、キャリアのサービスは85%です。'),
        on: 'o0 o1 o2 bcap bl0 bb0 bl1 bb1 bl2 bb2', bars: 2, side: ['5年間の節約'].concat(OP.map(function (o, k) { return fm('{0}: {1} × {2}% × 5 = <b>{3}</b>', o[0], mY(F3_PAIN), Math.round(o[2] * 100), mY(OP_S5[k])); })), wait: 4400 },
      { at: ['pb'], say: fm('正味の価値: A {0}、B {1}、C <b>{2}</b>。Cが最も正味の価値が高く、Aは回収が最も早いものの停止が半分残ります。', mY(OP_NET[0]), mY(OP_NET[1]), mY(OP_NET[2])),
        on: 'o0 o1 o2 tbl', hl: 3, side: ['表の読み方', fm('回収期間 = コスト ÷ (年間の節約 ÷ 12): C = {0} ÷ ({1} ÷ 12) ≈ <b>{2} か月</b>', OP[2][1], OP_SY[2], OP_PB[2]), '最速の回収より、正味の価値とリスクのほうが大事。'], wait: 4600 },
      { at: ['h4', 'rec'], say: 'チームは、工場全体に広げる前に、明確な成功指標を持って選択肢Cを1ラインで<b>3か月パイロット</b>することを推奨します。',
        on: 'o0 o1 o2 tbl rec', pick: 3, hl: 3, side: ['パイロット計画', '測定: 週あたりの停止回数、カメラのアップロード成功率、台車の速度。', '3か月後に工場長と判断の会議を開く。'] },
      { at: ['h', 'h2', 'h3'], say: 'お客さまの課題を円で示し、正直に選択肢を比べ、パイロットで証明する。法人向け5Gはこうして売るのです。',
        on: 'o0 o1 o2 tbl rec moral', pick: 3, hl: 3 }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'tcm-japan-market': {
      facts: [['4つのMNO', 'NTTドコモ、KDDI（au）、ソフトバンク、楽天モバイル。楽天は2020年4月に本格参入'], ['サブブランド', '同じ事業者の安いブランド。シンプルなプランの格安ラインなど'], ['オンライン専用プラン', '店舗サポートのない低価格プラン。2021年に大手MNOが開始'], ['MNP', '携帯電話番号ポータビリティ: 番号を変えずに事業者を乗り換えること'], ['経済圏', 'ポイント、決済、買い物、サービスのエコシステム。お客さまの離脱を防ぐ']],
      pitfalls: ['日本を「1事業者1ブランド」と考える。ブランドの組み合わせが重要。', '最初の会議ですぐ決まると期待する。決定は根回しと稟議の後に来る。', '日本のお客さまが求める文書とテストの証跡を甘く見る。'],
      uses: ['新しいメンバー向けや提案書のために市場の概要をまとめる。', 'お客さまが複数のブランドやプランを出す理由を説明する。', '承認のステップを含めてプロジェクトの日程を計画する。'],
      interview: [{ q: '日本のMNOが本ブランドの横にサブブランドやオンラインプランを持つのはなぜですか？', a: '価格を重視するお客さまをライバルやMVNOに取られずグループ内に留め、店舗やサービスを重視するお客さまには高級な本ブランドを残すためです。' }, { q: '稟議とは何で、プロジェクト計画にどう影響しますか？', a: '経営の階層を順に回される正式な承認文書です。大きな決定には必要なので、準備と承認の時間を計画に入れておく必要があります。' }]
    },
    'tcm-bss-migration': {
      facts: [['並行稼働', '古いシステムと新しいシステムを同じデータで動かし、結果を比べること'], ['段階的移行', 'お客さまをグループごとに移し、次に進む前に各グループを確認すること'], ['移行判定（Go / No-Go）', '合意した基準にもとづく正式な判断ポイント'], ['ロールバック', '確認で問題が出たときに古いシステムへ戻す、テスト済みの方法'], ['カタログの整理', '移行の前にプランを減らし、シンプルにすること']],
      pitfalls: ['古い180のプランをすべて1対1で新しいシステムに移す。', '「小さな」請求差を受け入れる。1件1件が実際のお客さまのお金。', 'リハーサル済みのロールバックなしの一括切り替え。'],
      uses: ['BSSや請求システムの刷新を計画する。', '移行のテスト戦略を書く。', '並行稼働に何回もの請求サイクルがかかる理由をお客さまに説明する。'],
      interview: [{ q: '移行の前にカタログを簡素化するのはなぜですか？', a: 'プランは1つずつ作り、移し、テストし、サポートする必要があります。プランが少なければ作業も請求差も減り、その後の商品発売も速くなります。' }, { q: '並行稼働のサイクル2でまだ310件の差があります。どうしますか？', a: '1件ずつ原因を探し、新しいシステムを直すか、古いシステムの誤りをお客さまと文書に残し、説明できない差がゼロになるまでもう1サイクル回します。' }]
    },
    'tcm-local5g-case': {
      facts: [['ローカル5G', '企業や自治体が自らの免許で自分の敷地内で運用する5Gネットワーク。日本では2019年から可能'], ['プライベート5Gサービス', '通信事業者が1社のお客さま専用に構築・運用する5Gネットワーク'], ['AGV', '無人搬送車: 工場で部品を運ぶロボット台車'], ['回収期間', '節約額で投資を取り戻すまでの月数'], ['パイロット', '合意した成功指標を持つ、期間を区切った小さな試行']],
      pitfalls: ['お客さまの停止コストではなく技術（「5Gは速い」）から話を始める。', '購入価格だけを比べ、5年間の運用コストや人材のスキルを比べない。', 'パイロットを飛ばして、いきなり工場全体に展開する。'],
      uses: ['法人向け通信の提案書を書く。', '工場や倉庫のネットワーク向けにビジネスケースのテンプレートを作る。', 'Wi-Fi、ローカル5G、キャリアのプライベートネットワークから選ぶ。'],
      interview: [{ q: '選択肢Cは正味の価値が最も高いですが、回収は選択肢Aより遅いです。どちらを勧めますか？', a: 'ふつうはCです。停止をはるかに多く減らし、5年間でより大きな価値を生みます。回収の速さも大事ですが、Aでは問題が半分残ります。パイロットで確かめます。' }, { q: 'ローカル5Gと通信事業者のプライベート5Gサービスはどう違いますか？', a: 'ローカル5Gでは企業が自ら免許を持ち、敷地内の自前のネットワークを運用（または委託）します。キャリアのサービスでは、通信事業者が料金を受け取って専用ネットワークを構築・運用します。' }]
    }
  });
})();
