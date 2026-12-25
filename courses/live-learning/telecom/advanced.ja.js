/* Telecommunications track: Advanced lessons (level 'adv'):
 * the rules a Japanese telco works under (a plan-launch compliance check), network risk and resilience
 * (availability maths and a risk matrix) and AI use cases (a churn campaign worked through in yen).
 * Same conventions as core.js: notes as [key, text] pairs found by key, K.scene() paints every step's end
 * state, all numbers come from fixed data with checks that throw if they drift.
 * People, companies and figures are fictional examples. General education, not legal advice.
 * CSS: kit classes in core.css, this level's classes in advanced.css (prefix tcm-). */
(function () {
  'use strict';
  var K = window.TCM;
  var I = K.I, svg = K.svg, wire = K.wire, fm = K.fm, yen = K.yen, num = K.num, node = K.node, tag = K.tag;
  var S = [];

  /* ======================= 1. The rules: a plan-launch compliance check ======================= */
  var N1 = K.notes('tcm-rules', [
    ['h', '# 主な2つの法律'],
    ['ra', '電波法: 電波を使うための免許'],
    ['tba', '電気通信事業法: サービスのルール'],
    ['mic', '規制当局: 総務省（MIC）'],
    ['', ''],
    ['h2', '# すべての商品に関わる義務'],
    ['sec', '通信の秘密: 通信の内容や通信履歴は保護される'],
    ['exp', '契約前に料金と条件を説明する'],
    ['doc', '契約書面を交付する。多くの契約は8日以内なら解除できる'],
    ['fair', '公正競争: 番号ポータビリティ、端末値引きの上限'],
    ['inc', '重大な通信障害は総務省に報告する'],
    ['', ''],
    ['h3', '# 発売ゲート'],
    ['gate', '「要修正」の項目はすべて発売前に解消する'],
    ['', ''],
    ['h4', '# 日本語の用語'],
    ['j1', '通信の秘密 tsūshin no himitsu · secrecy of communications'],
    ['j2', '初期契約解除 shoki keiyaku kaijo · initial contract cancellation']
  ]);
  /* launch review of the (fictional) Tsubame SIM "Lite 10" plan: [check, rule, pass?] */
  var A1 = [
    ['ホスト事業者の免許済み周波数だけを使う', '電波法', 1],
    ['ネットワークで見える閲覧データを広告ターゲティングに使う', '通信の秘密', 0],
    ['料金、データ上限、上限後の速度をスタッフが説明する', '消費者保護', 1],
    ['申込フローに契約書面と8日間の解除の案内がある', '消費者保護', 0],
    ['端末値引きが法定の上限内に収まっている', '公正競争', 1],
    ['障害対応手順に総務省への報告が含まれている', 'レジリエンス', 1]
  ];
  var A1_PASS = A1.filter(function (r) { return r[2]; }).length, A1_FIX = A1.length - A1_PASS;
  K.check(A1.length === 6 && A1_PASS === 4 && A1_FIX === 2, 'tcm-rules');
  var p1 = 'tcm-a1-';
  var A1_TBL = K.hd('発売前レビュー · Tsubame SIM「Lite 10」') + '<table class="tcm-tbl"><tr><th>確認項目</th><th>ルール</th><th>結果</th></tr>' +
    A1.map(function (r, k) {
      return '<tr id="' + p1 + 'r' + k + '"><td>' + r[0] + '</td><td>' + r[1] + '</td><td id="' + p1 + 'k' + k + '" class="tcm-res"></td></tr>';
    }).join('') + '</table>';
  S.push(K.scene({
    level: 'adv', id: 'tcm-rules', title: '日本の通信ルール: 発売前チェック', pillar: '規制', file: 'telecom-rules.md',
    tag: 'ルールを決めるのは2つの法律と1つの省です。<b>電波</b>、<b>通信の秘密</b>、<b>誠実な販売</b>、<b>公正競争</b>。新しいプランはすべてこれで確認します。',
    p: p1, notes: N1,
    html: node(p1 + 'mic', 20, 36, 240, 60, '総務省（MIC）', '通信と電波の規制当局', 'purple') +
      node(p1 + 'rad', 20, 108, 240, 60, '電波法', '誰がどの周波数を使えるか', 'blue') +
      node(p1 + 'tba', 20, 180, 240, 60, '電気通信事業法', 'サービスの運営と販売のルール', 'green') +
      K.side(p1 + 'side', 20, 252, 240) +
      I(p1 + 'tbl', 280, 36, A1_TBL, { w: 500, cls: 'card gray tcm-card tcm-chk hidden' }) +
      tag(p1 + 'gate', 280, 344, 500, fm('<b>{0}</b> 件合格 · <b>{1}</b> 件要修正 → 発売は保留', A1_PASS, A1_FIX), 'amber') +
      K.moral(p1 + 'moral', 'ルールは発売直前ではなく、プランを設計する段階で確認しよう'),
    draw: function (a, o) {
      var n = o.n || 0;
      A1.forEach(function (r, k) {
        if (k < n) a.rm(p1 + 'r' + k, 'hidden'); else a.add(p1 + 'r' + k, 'hidden');
        a.text(p1 + 'k' + k, k < n ? (r[2] ? '合格' : '要修正') : '');
        K.mark(a, [p1 + 'k' + k], k < n && r[2] ? [p1 + 'k' + k] : [], 'tcm-ok');
        K.mark(a, [p1 + 'k' + k], k < n && !r[2] ? [p1 + 'k' + k] : [], 'tcm-drop');
        K.mark(a, [p1 + 'r' + k], k === n - 1 && o.hl ? [p1 + 'r' + k] : [], 'tcm-hl');
      });
    },
    steps: [
      { at: ['h', 'mic'], say: '日本では、通信と電波を規制しているのは<b>総務省</b>（MIC）です。',
        on: 'mic', side: ['規制当局', '総務省は周波数を割り当て、事業者を登録し、ガイドラインを作ります。', 'Tsubame SIM（架空）が新プランを発売します。レビューしてみましょう。'] },
      { at: ['ra'], say: '<b>電波法</b>は、誰がどの周波数で送信してよいかを決めます。MVNOはホスト事業者の免許済み周波数を使うので、この項目は合格です。',
        on: 'mic rad tbl', n: 1, hl: 1, side: ['電波法', '基地局を含む無線局には免許が必要。', '事業者は毎年、電波利用料も払う。'] },
      { at: ['tba'], say: '<b>電気通信事業法</b>はサービスそのものを対象にします。登録、利用者保護、そして通信の秘密です。',
        on: 'mic rad tba tbl', n: 1, side: ['事業法', '通信事業者にもMVNOにも同じように適用される。', '発売前チェックの多くは、この法律と総務省のガイドラインから来る。'] },
      { at: ['h2', 'sec'], say: 'このプランは、ネットワークで見える閲覧データを使って広告を出そうとしています。これは<b>通信の秘密</b>に関わるため、明確な同意がなければ<b>要修正</b>です。',
        on: 'mic rad tba tbl', n: 2, hl: 1, side: ['通信の秘密', '通信の内容と、通信に関するデータ（誰が、いつ）が対象。', '修正案: 機能をやめるか、明確なオプトイン同意を取る。'], run: function (a) { a.flash(p1 + 'k1'); }, wait: 4400 },
      { at: ['exp'], say: 'スタッフは契約前に、料金、データ上限、上限後の速度を<b>説明</b>しなければなりません。販売トークでカバーされているので合格です。',
        on: 'mic rad tba tbl', n: 3, hl: 1, side: ['プランの説明', '契約前の説明は法律上の義務。', '高齢のお客さまや複雑なセット割には特に注意する。'] },
      { at: ['doc'], say: 'お客さまには<b>契約書面</b>を渡す必要があり、多くの契約は8日以内なら解除できます。オンラインの申込フローにその案内がなかったので<b>要修正</b>です。',
        on: 'mic rad tba tbl', n: 4, hl: 1, side: ['初期契約解除', '多くのモバイル契約と光回線の契約が対象。', '修正案: 申込フローに案内と書面を追加する。'], run: function (a) { a.flash(p1 + 'k3'); } },
      { at: ['fair'], say: '<b>公正競争</b>のルールは、プランとセットの端末値引きを制限し、番号ポータビリティを守ります。値引きは上限内なので合格です。',
        on: 'mic rad tba tbl', n: 5, hl: 1, side: ['公正競争', '2019年の改正で、プラン料金と端末代金が分離された。', '同じ番号のまま乗り換えられること（MNP）を簡単に保つ。'] },
      { at: ['inc'], say: '重大な通信障害は<b>総務省に報告</b>しなければなりません。障害対応手順には手順と連絡先がすでにあるので合格です。',
        on: 'mic rad tba tbl', n: 6, hl: 1, side: ['レジリエンス', '大規模または長時間の障害は総務省に報告する。', '緊急通報（110、119、118）はどんな設計でも特に注意が必要。'] },
      { at: ['h3', 'gate'], say: fm('結果は<b>{0} 件合格</b>、<b>{1} 件要修正</b>です。2つの修正が終わり、再確認されるまで発売は待ちます。', A1_PASS, A1_FIX),
        on: 'mic rad tba tbl gate', n: 6, side: ['発売ゲート', '修正1: オプトイン同意画面を作るか、広告ターゲティングをやめる。', '修正2: オンラインの申込フローに解除の案内を入れる。'], wait: 4200 },
      { at: ['h', 'h2'], say: '電波、通信の秘密、誠実な販売、公正競争。最初から設計に組み込めば、発売前レビューは形式的な確認で済みます。',
        on: 'mic rad tba tbl gate moral', n: 6 }
    ]
  }));

  /* ======================= 2. Risk and resilience ======================= */
  var N2 = K.notes('tcm-risk-resilience', [
    ['h', '# 年間の停止時間（分）で見る可用性'],
    ['a3', '99.9% → 約526分停止'],
    ['a4', '99.99% → 約53分'],
    ['a5', '99.999% → 約5分'],
    ['', ''],
    ['h2', '# 大規模障害のコスト'],
    ['cost', '補償 + 問い合わせの増加 + 信頼の低下'],
    ['', ''],
    ['h3', '# リスク登録簿'],
    ['sc', 'スコア = 発生可能性（1〜5）× 影響度（1〜5）'],
    ['top', 'スコアの高いものから対策する'],
    ['', ''],
    ['h4', '# 対策'],
    ['ctl', '段階的リリース、予備電源、本人確認、トラフィック洗浄'],
    ['res', '残存リスク = 対策後のスコア'],
    ['', ''],
    ['h5', '# 日本語の用語'],
    ['j1', '冗長化 jōchōka · redundancy'],
    ['j2', '障害報告 shōgai hōkoku · outage report']
  ]);
  var YEAR = 365 * 24 * 60;
  var AV = [[99.9, 'red'], [99.99, 'amber'], [99.999, 'green']];
  var AV_MIN = AV.map(function (r) { return K.r1(YEAR * (100 - r[0]) / 100); });
  /* a four-hour core outage at Aozora Telecom (fictional) */
  var OUT = { lines: 3000000, comp: 200, calls: 150000, perCall: 1000 };
  var OUT_COMP = OUT.lines * OUT.comp, OUT_CARE = OUT.calls * OUT.perCall, OUT_TOT = OUT_COMP + OUT_CARE;
  /* risks: [name, likelihood, impact, likelihood after, impact after, control] */
  var RK = [
    ['アップグレード後のコアのソフトウェア不具合', 4, 4, 2, 4, '段階的リリースと素早いロールバック'],
    ['SIMスワップ詐欺', 3, 4, 1, 4, 'SIM変更時の本人確認を強化'],
    ['地震と長時間の停電', 2, 5, 2, 3, '予備電源、2つ目のコア拠点'],
    ['DNSへのDDoS攻撃', 3, 3, 2, 3, 'トラフィック洗浄、予備の容量'],
    ['無線機器のベンダーが1社だけ', 2, 3, 2, 3, '今は受容し、次回の調達で見直す']
  ];
  var RK_B = RK.map(function (r) { return r[1] * r[2]; }), RK_A = RK.map(function (r) { return r[3] * r[4]; });
  var RK_TB = K.sum(RK_B), RK_TA = K.sum(RK_A);
  K.check(YEAR === 525600 && AV_MIN.join() === '525.6,52.6,5.3' && OUT_COMP === 600000000 && OUT_CARE === 150000000 && OUT_TOT === 750000000 &&
    RK_B.join() === '16,12,10,9,6' && RK_A.join() === '8,4,6,6,6' && RK_TB === 53 && RK_TA === 30, 'tcm-risk-resilience');
  var p2 = 'tcm-a2-';
  var GX = 80, GY = 50, CS = 52;       /* grid origin and cell size */
  var OFF = [[0, 0], [0, 0], [-12, 6], [12, 6], [0, -14]];
  var dotXY = function (k, L, Im) { return [GX + (L - 0.5) * CS - 10 + OFF[k][0], GY + (5 - Im + 0.5) * CS - 10 + OFF[k][1]]; };
  var AV_PX = 280 / AV_MIN[0];
  S.push(K.scene({
    level: 'adv', id: 'tcm-risk-resilience', title: '通信障害、詐欺、レジリエンス', pillar: 'リスク', file: 'risk-resilience.md',
    tag: '可用性の「9」が1つ増えるごとに、<b>停止時間は10分の1</b>になります。リスク登録簿で起こりうる問題を採点し、対策でスコアを下げます。',
    p: p2, notes: N2,
    html: AV.map(function (r, k) {
      return I(p2 + 'al' + k, 20, 90 + k * 70, fm('稼働率 {0}%', r[0]), { w: 120, h: 40, cls: 'tcm-blab hidden' }) +
        I(p2 + 'ab' + k, 150, 90 + k * 70, '<span>' + fm('{0} 分', num(AV_MIN[k], 1)) + '</span>', { w: Math.round(Math.max(AV_MIN[k] * AV_PX, 70)), h: 40, cls: 'tcm-bar ' + r[1] + ' hidden' });
    }).join('') +
      I(p2 + 'acap', 20, 52, '可用性ごとの年間停止時間', { w: 450, cls: 'tcm-cap hidden' }) +
      I(p2 + 'cost', 20, 60, K.hd('コアが4時間止まった場合') +
        '<div class="field"><i>' + fm('補償: {0} 回線 × {1}', num(OUT.lines), yen(OUT.comp)) + '</i><b>' + yen(OUT_COMP) + '</b></div>' +
        '<div class="field"><i>' + fm('問い合わせの増加: {0} 件 × {1}', num(OUT.calls), yen(OUT.perCall)) + '</i><b>' + yen(OUT_CARE) + '</b></div>' +
        '<div class="field tcm-total"><i>直接コスト</i><b>' + yen(OUT_TOT) + '</b></div>' +
        K.li('含まれないもの: 信頼の低下、解約、規制当局への報告。'), { w: 450, cls: 'card red tcm-card tcm-bill hidden' }) +
      I(p2 + 'grid', GX, GY, '', { w: CS * 5, h: CS * 5, cls: 'tcm-grid hidden' }) +
      I(p2 + 'gy', 6, GY - 4, '影響度', { w: 70, cls: 'tcm-cap hidden' }) +
      I(p2 + 'gx', GX, GY + CS * 5 + 6, '発生可能性 →', { w: CS * 5, cls: 'tcm-cap tcm-c hidden' }) +
      RK.map(function (r, k) { var xy = dotXY(k, r[1], r[2]); return I(p2 + 'd' + k, xy[0], xy[1], String(k + 1), { w: 20, h: 20, cls: 'tcm-rdot hidden' }); }).join('') +
      K.side(p2 + 'side', 490, 40, 290) +
      K.moral(p2 + 'moral', '停止時間は分で測り、リスクを採点し、スコアの高いところにお金を使おう'),
    draw: function (a, o) {
      RK.forEach(function (r, k) {
        var xy = o.after ? dotXY(k, r[3], r[4]) : dotXY(k, r[1], r[2]);
        a.move(p2 + 'd' + k, xy[0], xy[1]);
        K.mark(a, [p2 + 'd' + k], o.hot === k + 1 ? [p2 + 'd' + k] : [], 'tcm-hot');
      });
    },
    steps: [
      { at: ['h', 'a3', 'a4'], say: fm('1年は {0} 分です。可用性 <b>99.9%</b> でも約 <b>{1} 分</b>止まる計算で、<b>99.99%</b> なら約 {2} 分です。', num(YEAR), Math.round(AV_MIN[0]), Math.round(AV_MIN[1])),
        on: 'acap al0 ab0 al1 ab1', side: ['「9」を数える', fm('{0} × 0.1% ≈ <b>{1} min</b>', num(YEAR), num(AV_MIN[0], 1)), fm('{0} × 0.01% ≈ <b>{1} min</b>', num(YEAR), num(AV_MIN[1], 1)), '「9」が1つ増えると停止時間は10分の1。'], wait: 4200 },
      { at: ['a5'], say: fm('<b>ファイブナイン</b>（99.999%）は年間約 <b>{0} 分</b>です。コアネットワークや緊急通報の一般的な目標です。', num(AV_MIN[2], 1)),
        on: 'acap al0 ab0 al1 ab1 al2 ab2', side: ['ファイブナイン', '機器の冗長化、2つ以上の拠点、テスト済みの切り替えが必要。', '「9」を1つ増やすたびに、前より大きなコストがかかる。'] },
      { at: ['h2', 'cost'], say: fm('コアが4時間止まり、{0} 回線に影響したとします。補償と問い合わせ対応だけで <b>{1}</b> かかります。', num(OUT.lines), yen(OUT_TOT)),
        on: 'cost', side: ['なぜ重要か', '障害はニュースになり、規制当局への報告も必要。', 'お客さまは契約更新のときに障害を思い出す。'], wait: 4200 },
      { at: ['h3', 'sc'], say: '<b>リスク登録簿</b>では、発生可能性と影響度（それぞれ1〜5）を掛けて各リスクを採点します。マトリクス上の5つのリスクを見てみましょう。',
        on: 'grid gy gx d0 d1 d2 d3 d4', side: ['5つのリスク · スコア'].concat(RK.map(function (r, k) { return fm('<b>{0}</b>. {1} · <b>{2}</b>', k + 1, r[0], RK_B[k]); })), wait: 4600 },
      { at: ['top'], say: fm('最大のリスクは<b>コアのアップグレード後のソフトウェア不具合</b>（スコア {0}）です。アップグレードは頻繁で、コアはすべてのお客さまにサービスしています。', RK_B[0]),
        on: 'grid gy gx d0 d1 d2 d3 d4', hot: 1, side: ['リスク1 · スコア16', '発生可能性4: コアは年に何度もアップグレードされる。', '影響度4: コアの故障で何百万人ものサービスが止まりうる。'] },
      { at: ['top'], say: fm('次は<b>SIMスワップ詐欺</b>（スコア {0}）です。犯罪者が被害者の番号を新しいSIMに移し、銀行の認証コードを受け取ります。', RK_B[1]),
        on: 'grid gy gx d0 d1 d2 d3 d4', hot: 2, side: ['リスク2 · スコア12', '攻撃者は店舗やオンラインで本人になりすます。', 'SMSで送られるワンタイムコードが攻撃者に届いてしまう。'] },
      { at: ['h4', 'ctl'], say: '対策で発生可能性か影響度を下げます。<b>段階的リリース</b>、<b>本人確認</b>の強化、<b>予備電源</b>、トラフィックの<b>洗浄</b>。点が動きます。',
        on: 'grid gy gx d0 d1 d2 d3 d4', after: 1, side: ['対策'].concat(RK.map(function (r, k) { return fm('<b>{0}</b>. {1}', k + 1, r[5]); })), wait: 4600 },
      { at: ['res'], say: fm('合計スコアは <b>{0}</b> から <b>{1}</b> に下がります。リスク5は当面受容します。すべてのリスクに対策する価値があるわけではありません。', RK_TB, RK_TA),
        on: 'grid gy gx d0 d1 d2 d3 d4', after: 1, side: ['残存リスク'].concat(RK.map(function (r, k) { return fm('<b>{0}</b>. {1} → <b>{2}</b>', k + 1, RK_B[k], RK_A[k]); })) },
      { at: ['h', 'h3', 'h4'], say: '停止時間を分で、リスクをスコアで考え、最大のリスクを動かす対策にお金を使いましょう。',
        on: 'grid gy gx d0 d1 d2 d3 d4 moral', after: 1, side: ['まとめ', '「9」が1つ増える = 停止時間は10分の1。', 'スコア = 発生可能性 × 影響度。対策後に再評価する。'] }
    ]
  }));

  /* ======================= 3. AI in a telco: a churn campaign ======================= */
  var N3 = K.notes('tcm-ai-churn', [
    ['h', '# 通信事業者のAI活用'],
    ['u1', '解約予測と最適オファー（Next Best Offer）'],
    ['u2', 'ネットワーク: 異常検知、省エネ'],
    ['u3', 'サポート: チャットボットとオペレーター支援'],
    ['u4', '不正: 異常な利用、SIMスワップ、なりすまし申込'],
    ['', ''],
    ['h2', '# Kaze Mobile の解約防止キャンペーン'],
    ['sc', '全回線を採点し、リスク上位5%に絞る'],
    ['pr', '適合率 = 対象回線のうち実際に解約しそうな割合'],
    ['ec', '守れた価値がオファーのコストを上回ること'],
    ['', ''],
    ['h3', '# 効果を証明する'],
    ['ho', 'オファーを送らない対照群を残す'],
    ['', ''],
    ['h4', '# ガードレール'],
    ['gr', 'データ利用の同意、説明できる理由、人によるレビュー'],
    ['', ''],
    ['h5', '# 日本語の用語'],
    ['j1', '解約予測 kaiyaku yosoku · churn prediction'],
    ['j2', '個人情報 kojin jōhō · personal information']
  ]);
  /* Kaze Mobile (fictional): same base and churn as the Foundations lesson */
  var C3 = { base: 1000000, churn: 0.012, top: 0.05, capture: 0.40, save: 0.30, offer: 3000, ltv: 140000, hold: 0.10 };
  var C3_CH = Math.round(C3.base * C3.churn), C3_T = Math.round(C3.base * C3.top), C3_TC = Math.round(C3_CH * C3.capture);
  var C3_PREC = K.r1(100 * C3_TC / C3_T), C3_LIFT = K.r1(C3_PREC / (C3.churn * 100));
  var C3_KEPT = Math.round(C3_TC * C3.save);
  var C3_COST = C3_T * C3.offer, C3_VAL = C3_KEPT * C3.ltv, C3_NET = C3_VAL - C3_COST;
  var C3_ACOST = C3.base * C3.offer, C3_AKEPT = Math.round(C3_CH * C3.save), C3_AVAL = C3_AKEPT * C3.ltv, C3_ANET = C3_AVAL - C3_ACOST;
  var C3_HOLD = Math.round(C3_T * C3.hold), C3_HCH = C3_PREC, C3_TCH = Math.round(C3_PREC * (1 - C3.save) * 100) / 100;
  K.check(C3_CH === 12000 && C3_T === 50000 && C3_TC === 4800 && C3_PREC === 9.6 && C3_LIFT === 8 && C3_KEPT === 1440 &&
    C3_COST === 150000000 && C3_VAL === 201600000 && C3_NET === 51600000 && C3_ACOST === 3000000000 && C3_AKEPT === 3600 &&
    C3_AVAL === 504000000 && C3_ANET === -2496000000 && C3_HOLD === 5000 && C3_TCH === 6.72, 'tcm-ai-churn');
  var p3 = 'tcm-a3-';
  var UC = [
    ['解約予測', '全回線を採点し、解約する前に手を打つ', 'blue'],
    ['ネットワーク運用', '異常を早く見つけ、夜は空いているセルを休ませる', 'green'],
    ['カスタマーサポート', '簡単な依頼はチャットボット、オペレーターには要約', 'purple'],
    ['不正対策', '異常な利用、SIMスワップ、なりすまし申込を検知', 'red']
  ];
  var FUN = [['全回線', C3.base, 280, 'gray'], ['リスク上位5%', C3_T, 200, 'blue'], ['解約予定', C3_TC, 130, 'red'], ['オファーで継続', C3_KEPT, 80, 'green']];
  var mYen = function (v) { return fm('¥{0}M', num(v / 1e6, 1)); };
  var EC = [['上位5%: コスト', C3_COST, 'red'], ['上位5%: 価値', C3_VAL, 'green'], ['全員: コスト', C3_ACOST, 'red'], ['全員: 価値', C3_AVAL, 'green']];
  var EC_PX = 260 / C3_ACOST;
  S.push(K.scene({
    level: 'adv', id: 'tcm-ai-churn', title: '通信事業者のAI: 解約防止キャンペーン', pillar: 'AI', file: 'ai-churn.md',
    tag: 'AIはネットワーク、サポート、不正対策、営業で通信事業者を助けます。<b>解約予測モデル</b>が利益を生むのは、正しいお客さまを見つけ、オファーのコストが守れる価値より小さいときだけです。',
    p: p3, notes: N3,
    html: UC.map(function (u, k) {
      return I(p3 + 'u' + k, 20 + (k % 2) * 230, 48 + Math.floor(k / 2) * 150, K.hd(u[0]) + K.li(u[1]), { w: 220, h: 136, cls: 'card ' + u[2] + ' tcm-card hidden' });
    }).join('') +
      I(p3 + 'fcap', 20, 52, 'Kaze Mobile · 1か月', { w: 450, cls: 'tcm-cap hidden' }) +
      FUN.map(function (r, k) {
        return I(p3 + 'fl' + k, 20, 86 + k * 62, r[0], { w: 140, h: 40, cls: 'tcm-blab hidden' }) +
          I(p3 + 'fb' + k, 170, 86 + k * 62, '<span>' + num(r[1]) + '</span>', { w: r[2], h: 40, cls: 'tcm-bar ' + r[3] + ' hidden' });
      }).join('') +
      I(p3 + 'ecap', 20, 52, 'キャンペーンのコストと守れた価値', { w: 450, cls: 'tcm-cap hidden' }) +
      EC.map(function (r, k) {
        return I(p3 + 'el' + k, 20, 86 + k * 62, r[0], { w: 140, h: 40, cls: 'tcm-blab hidden' }) +
          I(p3 + 'eb' + k, 170, 86 + k * 62, '<span>' + mYen(r[1]) + '</span>', { w: Math.round(Math.max(r[1] * EC_PX, 4)), h: 40, cls: 'tcm-bar ' + r[2] + ' hidden' });
      }).join('') +
      I(p3 + 'hold', 20, 60, K.hd('対照群') +
        '<div class="field"><i>' + fm('オファー送付: {0} 回線', num(C3_T - C3_HOLD)) + '</i><b>' + fm('{0}% が解約', num(C3_TCH, 2)) + '</b></div>' +
        '<div class="field"><i>' + fm('対照群: {0} 回線', num(C3_HOLD)) + '</i><b>' + fm('{0}% が解約', num(C3_HCH, 1)) + '</b></div>' +
        K.li('2つのグループの差が、オファーの本当の効果。'), { w: 450, cls: 'card blue tcm-card tcm-bill hidden' }) +
      I(p3 + 'gr', 20, 60, K.hd('ガードレール') +
        K.li('<b>データ:</b> お客さまが同意したデータだけを使い、通信の内容は使わない。') +
        K.li('<b>理由:</b> 回線のスコアが高い理由をオペレーターに見せる。') +
        K.li('<b>公平性:</b> 年齢層や地域ごとに結果を確認する。') +
        K.li('<b>人:</b> オファーやモデルの変更は人が承認する。'), { w: 450, cls: 'card purple tcm-card hidden' }) +
      K.side(p3 + 'side', 490, 40, 290) +
      K.moral(p3 + 'moral', 'モデルの価値は「守れた額 − かかった額」。対照群と比べて測ろう'),
    steps: [
      { at: ['h', 'u1', 'u2', 'u3', 'u4'], say: '通信事業者がAIを使う大きな領域は4つです。<b>解約</b>、<b>ネットワーク運用</b>、<b>カスタマーサポート</b>、<b>不正対策</b>。学習に使えるデータが膨大にあります。',
        on: 'u0 u1 u2 u3', side: ['なぜ通信事業者か', '何百万人ものお客さま、何十億件もの利用記録、1日に何千件ものネットワークアラーム。', '最初の活用例を円で計算してみよう。'], wait: 4400 },
      { at: ['h2', 'sc'], say: fm('Kaze Mobile（架空）は毎月、全 <b>{0}</b> 回線の解約リスクを採点し、リスク上位 <b>5%</b> の {1} 回線に絞ります。', num(C3.base), num(C3_T)),
        on: 'fcap fl0 fb0 fl1 fb1', side: ['モデル', 'シグナル: 契約満了日、利用量の減少、苦情、地域でのライバルの新オファー。', '出力: 回線ごとのリスクスコア（毎月更新）。'] },
      { at: ['pr'], say: fm('今月解約する {0} 回線のうち <b>{1}</b> 回線が対象リストに入っています。適合率は <b>{2}%</b> で、ランダムに選ぶより {3} 倍良い結果です。', num(C3_CH), num(C3_TC), num(C3_PREC, 1), C3_LIFT),
        on: 'fcap fl0 fb0 fl1 fb1 fl2 fb2', side: ['適合率とリフト', fm('{0} ÷ {1} = <b>{2}%</b>', num(C3_TC), num(C3_T), num(C3_PREC, 1)), fm('ランダムに選んだ場合: {0}% · リフト = {1} ÷ {0} = <b>{2}倍</b>', num(C3.churn * 100, 1), num(C3_PREC, 1), C3_LIFT)], wait: 4400 },
      { at: ['ec'], say: fm('引き留めオファーで、解約しそうな人の <b>30%</b> が残ります。<b>{0} 回線</b>を維持できます。', num(C3_KEPT)),
        on: 'fcap fl0 fb0 fl1 fb1 fl2 fb2 fl3 fb3', side: ['維持できたお客さま', fm('{0} × 30% = <b>{1}</b> 回線', num(C3_TC), num(C3_KEPT)), 'ほかの対象者にもオファーが届く。もともと解約しなかった人も含めて。'] },
      { at: ['ec'], say: fm('オファーは対象1回線あたり {0} で、合計 <b>{1}</b> です。維持できた回線は1回線 {2} の価値があり、合計 <b>{3}</b>。差し引き <b>+{4}</b> です。', yen(C3.offer), mYen(C3_COST), yen(C3.ltv), mYen(C3_VAL), mYen(C3_NET)),
        on: 'ecap el0 eb0 el1 eb1', side: ['上位5%キャンペーン', fm('コスト: {0} × {1} = <b>{2}</b>', num(C3_T), yen(C3.offer), mYen(C3_COST)), fm('価値: {0} × {1} = <b>{2}</b>', num(C3_KEPT), yen(C3.ltv), mYen(C3_VAL)), fm('差し引き: <b>+{0}</b>', mYen(C3_NET))], wait: 4600 },
      { at: ['ec'], say: fm('モデルを使わずに<b>全員</b>にオファーすると、コストは {0} で、守れるのは {1} だけ。<b>{2}</b> の赤字です。', mYen(C3_ACOST), mYen(C3_AVAL), mYen(-C3_ANET)),
        on: 'ecap el0 eb0 el1 eb1 el2 eb2 el3 eb3', side: ['全員キャンペーン', fm('コスト: {0} × {1} = <b>{2}</b>', num(C3.base), yen(C3.offer), mYen(C3_ACOST)), fm('価値: {0} × {1} = <b>{2}</b>', num(C3_AKEPT), yen(C3.ltv), mYen(C3_AVAL)), 'モデルの役目は、もともと残る人にお金を払わないようにすること。'], run: function (a) { a.flash(p3 + 'eb2'); }, wait: 4600 },
      { at: ['h3', 'ho'], say: fm('効果を証明するため、対象のうち <b>{0}</b> 回線にはオファーを送りません。その解約率が {1}%、ほかが {2}% なら、オファーは本当に効いています。', num(C3_HOLD), num(C3_HCH, 1), num(C3_TCH, 2)),
        on: 'hold', side: ['なぜ対照群か', '対照群がないと、モデルの効果と単に静かな月とを区別できない。', fm('{0}% × (1 − 30%) = <b>{1}%</b>', num(C3_HCH, 1), num(C3_TCH, 2))], wait: 4400 },
      { at: ['h4', 'gr'], say: '顧客データを使うAIには<b>ガードレール</b>が必要です。同意を得たデータ、オペレーターが見られる理由、公平性のチェック、人による承認です。',
        on: 'gr', side: ['日本では', '個人データは個人情報保護法（APPI）の対象。', '通信の内容や通信履歴は、通信の秘密によっても保護される。'] },
      { at: ['h', 'h2', 'h3'], say: '活用例を選び、円で確かめ、対照群で証明し、ガードレールを守る。それが通信事業者で長続きするAIです。',
        on: 'ecap el0 eb0 el1 eb1 el2 eb2 el3 eb3 moral', side: ['まとめ', '適合率とリフトで、ターゲティングの良さがわかる。', '正味の価値 = 守れた価値 − オファーのコスト。', '必ず対照群と比べて測る。'] }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'tcm-rules': {
      facts: [['総務省（MIC）', '総務省: 電気通信、放送、電波を所管する'], ['電波法', '基地局を含む、電波の免許と利用のルール'], ['電気通信事業法', '事業者の登録、通信の秘密、利用者保護、競争ルール'], ['初期契約解除', '多くの通信契約は、契約書面を受け取ってから8日以内なら解除できる'], ['MNP', '携帯電話番号ポータビリティ: 乗り換えても同じ番号を使える']],
      pitfalls: ['商品ができあがってからコンプライアンスを確認する。', '「匿名」のネットワークデータなら自由に使えると思い込む。通信履歴も保護されうる。', 'ウェブサイトはわかりやすいのに、店頭トークがわかりにくい。義務はすべてのチャネルに及ぶ。'],
      uses: ['新しい料金プランやセット割の発売前チェックリスト。', '顧客データや通信履歴を使うデータ・AIプロジェクトのレビュー。', '規制当局への報告を忘れないように障害対応プロセスを設計する。'],
      interview: [{ q: 'マーケティングチームが、お客さまが訪れるウェブサイトを広告ターゲティングに使いたいと言っています。どう答えますか？', a: 'そのデータは通信の秘密で保護されています。明確で具体的な同意なしには使うべきではありません。早めに法務を巻き込み、代わりにオプトイン型の設計を提案します。' }, { q: '日本の携帯電話事業者にとって最も重要な2つの法律は？', a: '電波と基地局に関する電波法と、サービス、利用者、競争に関する電気通信事業法です。どちらも総務省が所管しています。' }]
    },
    'tcm-risk-resilience': {
      facts: [['可用性', '年間停止時間 = 525,600分 × (1 − 可用性)'], ['冗長化', '1か所が故障してもサービスが止まらないよう、機器や拠点を二重にすること'], ['地理的冗長化', '地域的な災害でも生き残れるだけ離れた場所に、2つ目のコア拠点を置くこと'], ['SIMスワップ', '番号を新しいSIMに移すこと。詐欺師がワンタイムコードを受け取るために悪用する'], ['残存リスク', '対策を講じた後に残るリスク']],
      pitfalls: ['切り替えを書類上だけで確認する。テストしていない予備は、いざというときに動かないことが多い。', 'コア全体を段階的ではなく一度にアップグレードする。', 'リスクを年に一度だけ採点して、それきりにする。'],
      uses: ['ネットワーク変更計画のリスクの章を書く。', '2つの設計案を可用性目標で比べて選ぶ。', '地震や停電に備える事業継続計画を作る。'],
      interview: [{ q: '可用性99.99%は年間何分の停止にあたりますか？', a: '約52.6分です。525,600 × 0.0001。' }, { q: 'コアのアップグレードが障害を起こすリスクをどう下げますか？', a: '実際のトラフィックパターンでラボ試験をし、段階的に展開し（まず1拠点か一部のトラフィックから）、KPIを監視し、リハーサル済みの素早いロールバックを用意します。' }]
    },
    'tcm-ai-churn': {
      facts: [['適合率', '対象にしたお客さまのうち、本当に解約しそうだった人の割合'], ['リフト', '適合率 ÷ 全体の解約率: ランダムより何倍良いか'], ['対照群', 'オファーを送らない対象者。本当の効果を測るために使う'], ['ネクストベストオファー', 'お客さまごとに最も合うオファーを選ぶモデル'], ['APPI', '日本の個人情報保護法']],
      pitfalls: ['正解率でモデルを評価する。解約率1.2%なら「誰も解約しない」と言うだけのモデルでも98.8%正解する。', '全員にオファーを送り、残った人をすべて成功と数える。', '同意と通信の秘密を確認せずに通信履歴を使う。'],
      uses: ['解約分析プロジェクトのビジネスケース。', 'マーケティングが毎月行う引き留めキャンペーン。', 'どのAI活用に先に投資するかを選ぶ。'],
      interview: [{ q: '引き留めオファーを全員に送らないのはなぜですか？', a: 'ほとんどの人はもともと残るので、何の効果もない相手にお金を払うことになります。例では¥3,000Mかけて¥504Mしか守れません。リスク上位5%に絞れば¥150Mで¥201.6Mを守れます。' }, { q: '解約防止キャンペーンが効いたことをどう証明しますか？', a: '対象リストからランダムに対照群を残し、その解約率をオファーを受けたグループと比べます。' }]
    }
  });
})();
