/* Environment & ESG Reporting track: Foundations (level 'core'). What ESG means and who asks, the
 * reporting chain and who earns money in it, single vs double materiality, and the framework map.
 * Stage is 800 x 450 px. The right panel is a NOTES panel: each note line has a fixed key, and steps find
 * their lines by key (N.at('key')), so the Japanese text never breaks the lookup.
 * Every step paints its full end state: lesson() shows exactly the items whose [from, to] step range covers
 * the step and hides the rest, then the step's own run() sets every changing value. So a deep link lands on
 * the same picture as playback. Every number on stage comes from the fixed data at the top of each lesson,
 * and a check throws if it drifts. Every class and id starts with sesg- (CSS: core.css).
 * Standards and rules as of 2026, described at the level of structure; general education, not legal advice.
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var JA = !!(window.RK && RK.lang === 'ja');
  var fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var yen = function (m) { return JA ? (m >= 100 ? +(m / 100).toFixed(2) + '億円' : fmt(Math.round(m * 100)) + '万円') : '¥' + fmt(m) + 'M'; };
  var fill = function (s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k]; }); };
  var notes = function (name, pairs) {
    var keys = pairs.map(function (p) { return p[0]; });
    return {
      code: pairs.map(function (p) { return p[1]; }).join('\n'),
      at: function () {
        return [].slice.call(arguments).map(function (k) {
          var j = keys.indexOf(k);
          if (j < 0) throw new Error(name + ': no note line ' + k);
          return j;
        });
      }
    };
  };
  var lesson = function (o) {
    var V = o.vis || {}, ids = Object.keys(V), W = o.wires || {};
    o.steps = o.steps.map(function (s, k) {
      return {
        line: s.line, say: s.say, wait: s.wait || 3600,
        run: function (a) {
          var on = [], off = [];
          ids.forEach(function (id) {
            var r = V[id], f = r.length ? r[0] : r, t = r.length > 1 ? r[1] : 99;
            (k >= f && k <= t ? on : off).push(id);
          });
          if (off.length) a.hide(off);
          if (on.length) a.show(on);
          Object.keys(W).forEach(function (id) { if (k >= W[id]) a.add(id, 'drawn'); else a.rm(id, 'drawn'); });
          if (s.run) s.run(a, k);
        }
      };
    });
    delete o.vis; delete o.wires;
    return o;
  };
  var card = function (id, x, y, w, t, html, h) { return I(id, x, y, html, { w: w, h: h, cls: 'card sesg-c ' + t + ' hidden' }); };
  var box = function (id, x, y, w, html, cls) { return I(id, x, y, html, { w: w, cls: (cls || '') + ' hidden' }); };
  var row = function (id, label, val, cls) { return '<div class="sesg-row ' + (cls || '') + '" id="' + id + '"><span>' + label + '</span><b id="' + id + 'v">' + val + '</b></div>'; };
  var chip = function (t, text) { return '<span class="chip ' + t + '">' + text + '</span>'; };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var S = [];

  /* ======================= 1. What ESG means and why investors ask ======================= */
  var N1 = notes('esg-what-why', [
    ['h', '# ESGとは何か'],
    ['ex', '例：スナックメーカーのホシゾラ食品'],
    ['', ''],
    ['h3', '# 3つの文字'],
    ['e', '- E：環境（エネルギー、排出、水、廃棄物）'],
    ['s', '- S：社会（安全、人、サプライヤー、製品）'],
    ['g', '- G：ガバナンス（取締役会、倫理、統制、報酬）'],
    ['', ''],
    ['hw', '# 誰が、なぜ聞くのか'],
    ['inv', '- 投資家：リスクと長期的な価値'],
    ['len', '- 貸し手：信用リスク、グリーンローンの証拠'],
    ['reg', '- 規制当局：比較でき、信頼できる開示'],
    ['cus', '- 大口顧客：自社の報告に使うデータ'],
    ['stf', '- 従業員と候補者：安全で公正な職場か'],
    ['', ''],
    ['hn', '# ESGは慈善ではない'],
    ['cash', '- サステナビリティの問題はキャッシュフローに届く'],
    ['price', '- 開示があれば外部がそのリスクを評価できる'],
    ['', ''],
    ['hk', '# まとめ'],
    ['k', '- ESG = リスクと影響についての意思決定に役立つデータ']
  ]);
  var D1 = { gwh: 30, rise: 5, profit: 1200 }; /* energy GWh a year, price rise ¥/kWh, operating profit ¥M */
  var D1_COST = D1.gwh * 1e6 * D1.rise / 1e6;  /* kWh × ¥ ÷ 1,000,000 = ¥M */
  var D1_PCT = D1_COST / D1.profit * 100;
  if (D1_COST !== 150 || D1_PCT !== 12.5) throw new Error('esg-what-why: data drifted');
  var kwh = function (p) { return JA ? p + '円/kWh' : '¥' + p + '/kWh'; };
  var asker = function (id, x, y, t, head, q) { return card(id, x, y, 230, t, '<div class="hd">' + head + '</div><div class="sesg-q">' + q + '</div>'); };
  var pillar = function (id, x, t, head, body) { return card(id, x, 10, 246, t, '<div class="hd">' + head + '</div><div class="sesg-sm">' + body + '</div>'); };
  var mini = function (label, val) { return '<div class="sesg-mini"><i>' + label + '</i><b>' + val + '</b></div>'; };
  S.push(lesson({
    level: 'core', id: 'esg-what-why', title: 'ESGとは何か、なぜ投資家が聞くのか', pillar: 'ビジネス', file: 'what-esg-means.md',
    tag: 'E・S・Gをやさしく説明し、<b>誰が</b>データを求め、なぜそれが会社のキャッシュフローに届くのかを見ます。',
    code: N1.code,
    html:
      pillar('sesg-c1-e', 20, 'green', 'E · 環境', 'エネルギー · 排出 · 水 · 廃棄物') +
      pillar('sesg-c1-s', 277, 'blue', 'S · 社会', '安全 · 公正な賃金 · サプライヤー · 製品安全') +
      pillar('sesg-c1-g', 534, 'purple', 'G · ガバナンス', '取締役会 · 倫理 · 統制 · 報酬') +
      card('sesg-c1-co', 290, 106, 220, 'amber', '<div class="hd">ホシゾラ食品</div><div class="sesg-sm">スナックメーカー · 6工場</div>') +
      asker('sesg-c1-inv', 20, 98, 'blue', '投資家', '「気候規制の影響はどれくらい？」') +
      asker('sesg-c1-len', 20, 178, 'gray', '貸し手', '「この融資はグリーンに当たる？」') +
      asker('sesg-c1-reg', 550, 98, 'red', '規制当局', '「比較できる形で報告を」') +
      asker('sesg-c1-cus', 550, 178, 'green', '大口顧客', '「工場ごとのエネルギーデータを」') +
      card('sesg-c1-stf', 290, 190, 220, 'purple', '<div class="hd">従業員と候補者</div><div class="sesg-q">「安全で公正な職場？」</div>') +
      svg(wire('sesg-c1-w0', 'M 252 130 L 288 136') + wire('sesg-c1-w1', 'M 252 208 L 288 160') +
        wire('sesg-c1-w2', 'M 548 130 L 512 136') + wire('sesg-c1-w3', 'M 548 208 L 512 160')) +
      card('sesg-c1-risk', 20, 276, 760, 'amber', '<div class="hd">ESGは慈善ではない：キャッシュフローに届く</div><div class="sesg-flex">' +
        mini('年間のエネルギー使用量', D1.gwh + ' GWh') + mini('電力価格の上昇', '+' + kwh(D1.rise)) +
        mini('年間の追加コスト', yen(D1_COST)) + mini('営業利益に占める割合', D1_PCT + '%') + '</div>') +
      moral('sesg-c1-moral', 'ESG = リスクと影響についての意思決定に役立つデータ'),
    vis: { 'sesg-c1-co': 0, 'sesg-c1-e': 1, 'sesg-c1-s': 2, 'sesg-c1-g': 3, 'sesg-c1-inv': 4, 'sesg-c1-len': 4, 'sesg-c1-reg': 5, 'sesg-c1-cus': 5,
      'sesg-c1-stf': 6, 'sesg-c1-risk': 7, 'sesg-c1-moral': 8 },
    wires: { 'sesg-c1-w0': 4, 'sesg-c1-w1': 4, 'sesg-c1-w2': 5, 'sesg-c1-w3': 5 },
    steps: [
      { line: N1.at('h', 'ex'), say: '架空のスナックメーカー<b>ホシゾラ食品</b>です。工場は6つ。ESGは損益の先まで会社を見るための見方です。' },
      { line: N1.at('h3', 'e'), say: '<b>Eは環境</b>です。工場が使うエネルギー、出す排出、取る水、残す廃棄物です。' },
      { line: N1.at('s'), say: '<b>Sは社会</b>です。働く人の安全、公正な賃金、サプライヤーが労働者をどう扱うか、そして製品の安全です。' },
      { line: N1.at('g'), say: '<b>Gはガバナンス</b>です。誰が会社を監督し、判断をどう確かめるか、倫理と報酬です。EとSをまとめる土台です。' },
      { line: N1.at('hw', 'inv', 'len'), say: '<b>投資家</b>は、これらが長期的な価値を変えるので聞きます。<b>貸し手</b>は信用リスクが変わるからで、グリーンローンには証拠が必要です。', wait: 4000 },
      { line: N1.at('reg', 'cus'), say: '<b>規制当局</b>は比較でき信頼できる開示を求めます。<b>大口顧客</b>は自社の報告に必要なデータをサプライヤーに求めます。', wait: 4000 },
      { line: N1.at('stf'), say: '<b>従業員と候補者</b>も聞きます。安全で公正な職場か。ESGデータは今や採用にも影響します。' },
      { line: N1.at('hn', 'cash', 'price'), say: fill('ESGは慈善ではありません。工場は年{g} GWhを使うので、電力価格が{p}上がると年<b>{c}</b>のコスト増、営業利益の{r}%です。', { g: D1.gwh, p: kwh(D1.rise), c: yen(D1_COST), r: D1_PCT }), wait: 4400 },
      { line: N1.at('hk', 'k'), say: 'ESGとは、会社へのリスクと、人と地球への影響についての<b>意思決定に役立つデータ</b>です。' }
    ]
  }));

  /* ======================= 2. The ESG reporting chain ======================= */
  var N2 = notes('esg-reporting-chain', [
    ['h', '# ESG報告のチェーン'],
    ['ex', '例：3月31日決算のホシゾラ食品'],
    ['', ''],
    ['hc', '# 出所から読み手まで'],
    ['own', '- データ責任者：工場、人事、購買、経理'],
    ['team', '- サステナビリティチーム：集め、確かめ、連結する'],
    ['rep', '- 報告：有価証券報告書、サステナビリティ報告書、ウェブサイト'],
    ['asr', '- 保証：独立した機関が主な数字を確かめる'],
    ['use', '- 利用者：投資家、評価機関、規制当局、顧客'],
    ['', ''],
    ['hm', '# 誰がお金を得るのか'],
    ['ven', '- ソフトウェアベンダー：ESGデータ基盤'],
    ['con', '- コンサルタント：重要性評価、準備、報告書'],
    ['aud', '- 保証機関：保証報酬'],
    ['rat', '- 評価・データ会社：スコアを投資家に販売'],
    ['co', '- 会社自身：資本コストの低下、顧客の維持'],
    ['', ''],
    ['ht', '# 用語'],
    ['t1', '- 指標 = 測った値、目標 = その値のゴール'],
    ['t2', '- バウンダリー = 含める会社と拠点の範囲'],
    ['cal', '- 報告期間 = 財務諸表と同じ年度'],
    ['', ''],
    ['hk', '# まとめ'],
    ['k', '- 報告の質は、その裏のチェーンの質で決まる']
  ]);
  var D2 = { owners: 18, metrics: 42, plants: 6, requests: 9 };
  if (D2.owners !== 18 || D2.metrics !== 42 || D2.plants !== 6) throw new Error('esg-reporting-chain: data drifted');
  var link = function (id, x, t, head, body) { return card(id, x, 10, 140, t, '<div class="hd">' + head + '</div><div class="sesg-sm">' + body + '</div>', 96); };
  var arrow = function (id, x) { return box(id, x, 40, 18, '›', 'sesg-arrow'); };
  S.push(lesson({
    level: 'core', id: 'esg-reporting-chain', title: 'ESG報告のチェーン', pillar: 'バリューチェーン', file: 'reporting-chain.md',
    tag: 'メーターの読みから投資家の画面まで：<b>誰が何をするのか</b>、そして途中で誰がお金を得るのかを見ます。',
    code: N2.code,
    html:
      link('sesg-c2-d0', 10, 'gray', 'データ責任者', '工場 · 人事 · 購買 · 経理') + arrow('sesg-c2-a0', 150) +
      link('sesg-c2-d1', 168, 'blue', 'サステナビリティ', '集め、確かめ、連結する') + arrow('sesg-c2-a1', 308) +
      link('sesg-c2-d2', 326, 'green', '報告', '有報 · サステナビリティ報告書') + arrow('sesg-c2-a2', 466) +
      link('sesg-c2-d3', 484, 'amber', '保証', '独立した機関が確認') + arrow('sesg-c2-a3', 624) +
      link('sesg-c2-d4', 642, 'purple', '利用者', '投資家 · 評価機関 · 規制当局 · 顧客') +
      card('sesg-c2-num', 10, 122, 300, 'blue', '<div class="hd">数字で見るホシゾラ</div>' +
        row('sesg-c2-n0', 'データ責任者', D2.owners) + row('sesg-c2-n1', '集める指標', D2.metrics) +
        row('sesg-c2-n2', '範囲内の工場', D2.plants) + row('sesg-c2-n3', '年間のデータ依頼', D2.requests)) +
      card('sesg-c2-cal', 10, 122, 300, 'gray', '<div class="hd">ホシゾラの報告の1年</div>' +
        row('sesg-c2-m0', '4〜5月', 'データ収集') + row('sesg-c2-m1', '5月', '確認、連結') +
        row('sesg-c2-m2', '6月', '有報') + row('sesg-c2-m3', 'その後', 'その他の報告')) +
      card('sesg-c2-pay', 330, 122, 460, 'green', '<div class="hd">誰がお金を得るか</div>' +
        row('sesg-c2-p0', 'ソフトウェアベンダー', 'ライセンス料') + row('sesg-c2-p1', 'コンサルタント', 'プロジェクト') +
        row('sesg-c2-p2', '保証機関', '保証報酬') + row('sesg-c2-p3', '評価・データ会社', 'スコアを投資家に販売') +
        row('sesg-c2-p4', '会社自身', '資本コスト低下、顧客維持', 'sesg-hl')) +
      box('sesg-c2-terms', 10, 310, 780, chip('blue', '指標と目標') + chip('green', 'バウンダリー：どの拠点か') + chip('amber', '期間 = 会計年度') +
        chip('purple', '保証') + chip('gray', '評価'), 'sesg-chips') +
      moral('sesg-c2-moral', '報告の質は、その裏のチェーンの質で決まる'),
    vis: { 'sesg-c2-d0': 0, 'sesg-c2-a0': 1, 'sesg-c2-d1': 1, 'sesg-c2-num': [1, 7], 'sesg-c2-a1': 2, 'sesg-c2-d2': 2, 'sesg-c2-a2': 3, 'sesg-c2-d3': 3,
      'sesg-c2-a3': 4, 'sesg-c2-d4': 4, 'sesg-c2-pay': 5, 'sesg-c2-p0': 5, 'sesg-c2-p1': 5, 'sesg-c2-p2': 5, 'sesg-c2-p3': 5, 'sesg-c2-p4': 6,
      'sesg-c2-terms': 7, 'sesg-c2-cal': 8, 'sesg-c2-moral': 9 },
    steps: [
      { line: N2.at('h', 'ex', 'hc', 'own'), say: 'ESGの数字は<b>データ責任者</b>から始まります。工場長はメーターを読み、人事は人数と労働時間を数え、購買はサプライヤーを知っています。' },
      { line: N2.at('team'), say: fill('小さな<b>サステナビリティチーム</b>が{o}人の責任者から{m}の指標を集め、確かめ、グループ全体に合算します。', { m: D2.metrics, o: D2.owners }) },
      { line: N2.at('rep'), say: '数字は<b>報告書</b>に入ります。規制当局に提出する有価証券報告書、より詳しいサステナビリティ報告書、そしてウェブサイトです。' },
      { line: N2.at('asr'), say: '<b>保証</b>：独立した機関が主な数字を証拠と照らし合わせます。財務諸表の監査に似ていますが、通常はより軽いものです。' },
      { line: N2.at('use'), say: fill('<b>利用者</b>が読みます。投資家、評価機関、規制当局、顧客です。ホシゾラは年に約{r}件のデータ依頼に答えます。', { r: D2.requests }) },
      { line: N2.at('hm', 'ven', 'con', 'aud', 'rat'), say: 'このチェーンは1つの産業です。<b>ベンダー</b>は基盤を売り、<b>コンサルタント</b>はプロジェクトを行い、<b>保証機関</b>は報酬を得て、<b>評価機関</b>はスコアを投資家に売ります。', wait: 4400 },
      { line: N2.at('co'), say: '会社も得をします。良いデータは<b>資本コストの低下</b>につながり、必要なデータを受け取れる顧客は買い続けてくれます。' },
      { line: N2.at('ht', 't1', 't2'), say: 'まず2つの用語。<b>指標</b>は測るもの、<b>目標</b>はそのゴールです。<b>バウンダリー</b>はどの拠点と会社を含めるかを決めます。' },
      { line: N2.at('cal'), say: '<b>報告期間</b>は財務諸表と同じです。3月決算なら、データは春に集め、有価証券報告書は6月に出ます。' },
      { line: N2.at('hk', 'k'), say: '報告の質は<b>その裏のチェーン</b>で決まります。どの段階も、きれいでたどれるデータを渡す必要があります。' }
    ]
  }));

  /* ======================= 3. Single vs double materiality ======================= */
  var N3 = notes('esg-materiality', [
    ['h', '# シングル vs ダブルマテリアリティ'],
    ['ex', '重要（マテリアル）= 報告するほど大事'],
    ['hl', 'ホシゾラは6つのテーマを1〜5で採点'],
    ['', ''],
    ['hf', '# 2つの方向'],
    ['fin', '- 財務：世界が会社にどう影響するか'],
    ['imp', '- インパクト：会社が人と地球にどう影響するか'],
    ['plot', '- すべてのテーマを両方の点数で描く'],
    ['', ''],
    ['hs', '# 3つのレンズ'],
    ['iss', '- 財務的重要性：ISSB、SSBJ'],
    ['gri', '- インパクト重要性：GRI'],
    ['esrs', '- ダブル（どちらか一方）：CSRDとESRS'],
    ['', ''],
    ['hd2', '# 重要性は動く'],
    ['dyn', '- インパクトは財務に変わりうる（新しい規制、価格）'],
    ['doc', '- 誰に聞いたか、点数、基準線を記録する'],
    ['', ''],
    ['hk', '# まとめ'],
    ['k', '- 両方を問い、自社のレンズを通るものを報告する']
  ]);
  /* [label, financial score, impact score] on 1-5; cut-off THR (>=) */
  var T3 = [['気候とエネルギー', 4, 4], ['食品安全', 5, 4], ['作物価格', 5, 2], ['サプライヤーの労働', 1, 5], ['包装廃棄物', 2, 4], ['アプリのデータ保護', 2, 2]];
  var THR = 3, PACK = 4, PACK_NEW = 3.5;
  var c3 = function (f, i) { return T3.filter(function (t) { return (f && t[1] >= THR) || (i && t[2] >= THR); }).length; };
  var N_FIN = c3(1, 0), N_IMP = c3(0, 1), N_DBL = c3(1, 1);
  if (N_FIN !== 3 || N_IMP !== 4 || N_DBL !== 5 || T3[PACK][1] !== 2 || T3[PACK][2] !== 4) throw new Error('esg-materiality: data drifted');
  var MX = function (s) { return 46 + s * 74; }, MY = function (s) { return 308 - s * 56; };
  var dot = function (k, f, i) { return 'translate(' + MX(i) + 'px,' + MY(f) + 'px)'; };
  var dots3 = T3.map(function (t, k) {
    var left = t[2] >= 4.5;
    return '<g id="sesg-c3-p' + k + '" class="sesg-dot hidden"><g id="sesg-c3-p' + k + 'm" style="transform:' + dot(k, t[1], t[2]) + '"><circle r="8"/>' +
      '<text x="' + (left ? -12 : 12) + '" y="4"' + (left ? ' text-anchor="end"' : '') + '>' + t[0] + '</text></g></g>';
  }).join('');
  var ticks3 = [1, 2, 3, 4, 5].map(function (s) {
    return '<text class="sesg-tick" x="' + MX(s) + '" y="292" text-anchor="middle">' + s + '</text><text class="sesg-tick" x="34" y="' + (MY(s) + 4) + '" text-anchor="end">' + s + '</text>';
  }).join('');
  var lens = function (id, y, t, head, sub, n) {
    return card(id, 500, y, 290, t, '<div class="sesg-lens"><div><div class="hd">' + head + '</div><div class="sesg-xs">' + sub + '</div></div>' +
      '<div class="sesg-big" id="' + id + 'n">' + n + '</div></div>');
  };
  var pick3 = function (a, test) {
    T3.forEach(function (t, k) {
      var on = test === null ? null : test(t, k);
      a.rm('sesg-c3-p' + k, 'sesg-pick sesg-dim');
      if (on === true) a.add('sesg-c3-p' + k, 'sesg-pick');
      if (on === false) a.add('sesg-c3-p' + k, 'sesg-dim');
    });
  };
  var packF = function (k) { return k >= 7 ? PACK_NEW : T3[PACK][1]; };
  var finTest = function (t, k) { return (t === T3[PACK] ? packF(k) : t[1]) >= THR; };
  S.push(lesson({
    level: 'core', id: 'esg-materiality', title: 'シングル vs ダブルマテリアリティ', pillar: 'マテリアリティ', file: 'materiality.md',
    tag: '何を報告するかは2つの問いで決まります。<b>それは自社に影響するか</b>、そして<b>自社はそれに影響するか</b>です。',
    code: N3.code,
    html:
      card('sesg-c3-mx', 10, 10, 474, 'gray', '<div class="hd">ホシゾラのマテリアリティ・マトリックス</div>' +
        '<svg class="sesg-svg" width="448" height="330" viewBox="0 0 448 330" aria-hidden="true">' +
        '<rect id="sesg-c3-zf" class="sesg-zone blue hidden" x="' + MX(0.6) + '" y="' + MY(5.4) + '" width="' + (MX(5.4) - MX(0.6)) + '" height="' + (MY(THR) - MY(5.4)) + '"/>' +
        '<rect id="sesg-c3-zi" class="sesg-zone green hidden" x="' + MX(THR) + '" y="' + MY(5.4) + '" width="' + (MX(5.4) - MX(THR)) + '" height="' + (MY(0.6) - MY(5.4)) + '"/>' +
        '<line class="sesg-axis" x1="' + MX(0.6) + '" y1="' + MY(0.6) + '" x2="' + MX(5.4) + '" y2="' + MY(0.6) + '"/>' +
        '<line class="sesg-axis" x1="' + MX(0.6) + '" y1="' + MY(0.6) + '" x2="' + MX(0.6) + '" y2="' + MY(5.4) + '"/>' + ticks3 +
        '<line id="sesg-c3-tf" class="sesg-thr hidden" x1="' + MX(0.6) + '" y1="' + MY(THR) + '" x2="' + MX(5.4) + '" y2="' + MY(THR) + '"/>' +
        '<line id="sesg-c3-ti" class="sesg-thr hidden" x1="' + MX(THR) + '" y1="' + MY(0.6) + '" x2="' + MX(THR) + '" y2="' + MY(5.4) + '"/>' +
        '<g id="sesg-c3-ly" class="hidden"><text class="sesg-lbl" transform="translate(10 ' + MY(3) + ') rotate(-90)" text-anchor="middle">会社への財務的影響 →</text></g>' +
        '<text id="sesg-c3-lx" class="sesg-lbl hidden" x="' + MX(3) + '" y="316" text-anchor="middle">人と地球への影響 →</text>' +
        dots3 + '</svg>') +
      card('sesg-c3-list', 500, 10, 290, 'gray', '<div class="hd">調査で挙がったテーマ</div><div class="sesg-chips">' +
        T3.map(function (t) { return chip('gray', t[0]); }).join(' ') + '</div>') +
      card('sesg-c3-ev', 500, 10, 290, 'amber', '<div class="hd">証拠を残す</div><div class="sesg-chips">' +
        chip('amber', '誰に聞いたか') + chip('amber', '点数とその理由') + chip('amber', '基準線') + chip('amber', '取締役会の承認') + '</div>') +
      lens('sesg-c3-l0', 168, 'blue', '財務', 'ISSB · SSBJ', N_FIN) +
      lens('sesg-c3-l1', 236, 'green', 'インパクト', 'GRI', N_IMP) +
      lens('sesg-c3-l2', 304, 'purple', 'ダブル（どちらか）', 'CSRD · ESRS', N_DBL) +
      moral('sesg-c3-moral', '両方を問い、自社のレンズを通るものを報告する'),
    vis: { 'sesg-c3-list': [0, 7], 'sesg-c3-mx': 1, 'sesg-c3-ly': 1, 'sesg-c3-lx': 2,
      'sesg-c3-p0': 3, 'sesg-c3-p1': 3, 'sesg-c3-p2': 3, 'sesg-c3-p3': 3, 'sesg-c3-p4': 3, 'sesg-c3-p5': 3,
      'sesg-c3-zf': [4, 4], 'sesg-c3-tf': [4, 4], 'sesg-c3-l0': 4, 'sesg-c3-zi': [5, 5], 'sesg-c3-ti': [5, 5], 'sesg-c3-l1': 5, 'sesg-c3-l2': 6,
      'sesg-c3-ev': 8, 'sesg-c3-moral': 9 },
    steps: [
      { line: N3.at('h', 'ex', 'hl'), say: 'ホシゾラはすべてを報告することはできません。報告するほど大事なテーマを<b>重要（マテリアル）</b>と言います。調査で6つのテーマが挙がりました。' },
      { line: N3.at('hf', 'fin'), say: '問い1は<b>アウトサイド・イン</b>：このテーマは会社の現金、コスト、資金調達にどれだけ影響しうるか？' },
      { line: N3.at('imp'), say: '問い2は<b>インサイド・アウト</b>：会社はこのテーマを通じて人と地球にどれだけ影響しているか？' },
      { line: N3.at('plot'), say: '各テーマに<b>両方の点数</b>を1〜5でつけます。作物価格は会社を苦しめますがホシゾラはほぼ影響できず、サプライヤーの労働はその逆です。', wait: 4200 },
      { line: N3.at('hs', 'iss'), say: fill('<b>財務的重要性</b>は財務の点数が{t}以上のテーマを残します：{n}テーマ。ISSBと日本のSSBJ基準はこのレンズを使います。', { t: THR, n: N_FIN }), wait: 4000,
        run: function (a, k) { pick3(a, function (t) { return finTest(t, k); }); } },
      { line: N3.at('gri'), say: fill('<b>インパクト重要性</b>はインパクトの点数が{t}以上のテーマを残します：{n}テーマ。GRIの報告はこのレンズに基づきます。', { t: THR, n: N_IMP }), wait: 4000,
        run: function (a) { pick3(a, function (t) { return t[2] >= THR; }); } },
      { line: N3.at('esrs'), say: fill('<b>ダブルマテリアリティ</b>は<b>どちらか</b>の点数が基準を超えれば残します：{n}テーマ。EUのCSRDとESRS基準はこの方式です。', { n: N_DBL }), wait: 4000,
        run: function (a) { a.show('sesg-c3-tf sesg-c3-ti sesg-c3-zf sesg-c3-zi'); pick3(a, function (t) { return t[1] >= THR || t[2] >= THR; }); } },
      { line: N3.at('hd2', 'dyn'), say: fill('重要性は<b>動きます</b>。包装の課徴金が導入されると、包装廃棄物はお金がかかるようになり、財務の点数は{s}に上がります。', { s: PACK_NEW }), wait: 4200,
        run: function (a, k) { a.show('sesg-c3-tf sesg-c3-zf'); a.hide('sesg-c3-ti sesg-c3-zi'); a.css('sesg-c3-p' + PACK + 'm', 'transform', dot(PACK, packF(k), T3[PACK][2])); pick3(a, function (t) { return finTest(t, k); }); a.text('sesg-c3-l0n', String(N_FIN + 1)); } },
      { line: N3.at('doc'), say: '<b>証拠</b>を残します。誰に聞いたか、各点数とその理由、基準線、取締役会の承認です。保証機関は必ず求めます。',
        run: function (a) { pick3(a, null); } },
      { line: N3.at('hk', 'k'), say: 'すべてのテーマで<b>両方の問い</b>を立て、自社に求められるレンズを通るものを報告します。' }
    ].map(function (s, k) {
      var own = s.run;
      s.run = function (a, kk) {
        if (k < 4) pick3(a, null);
        a.css('sesg-c3-p' + PACK + 'm', 'transform', dot(PACK, packF(kk), T3[PACK][2]));
        a.text('sesg-c3-l0n', String(kk >= 7 ? N_FIN + 1 : N_FIN));
        if (own) own(a, kk);
      };
      return s;
    })
  }));
  if (T3.filter(function (t, k) { return (k === PACK ? PACK_NEW : t[1]) >= THR; }).length !== N_FIN + 1) throw new Error('esg-materiality: levy drifted');

  /* ======================= 4. The framework map ======================= */
  var N4 = notes('esg-frameworks', [
    ['h', '# フレームワークの地図'],
    ['ex', '名前は多いが、役割ははっきりしている'],
    ['', ''],
    ['ht', '# TCFD（過去のもの）'],
    ['tc', '- 気候の提言、最初の報告書は2017年'],
    ['tp', '- 4つの柱：ガバナンス、戦略、リスク、指標'],
    ['', ''],
    ['hi', '# ISSB：IFRS S1とS2'],
    ['is', '- S1は全般、S2は気候、2023年6月に公表'],
    ['it', '- TCFDを取り込み、TCFDは2023年に解散'],
    ['', ''],
    ['he', '# CSRDとESRS（EU）'],
    ['ec', '- EUの法律、ESRSが何を報告するかを定める'],
    ['ed', '- ダブルマテリアリティ、保証が必要'],
    ['', ''],
    ['hg', '# GRI'],
    ['gr', '- 人と地球への影響、あらゆる読み手向け'],
    ['', ''],
    ['hl', '# どう組み合わさるか'],
    ['lens', '- 読み手：投資家 ↔ 影響を受けるすべての人'],
    ['law', '- 基準は「何を」、法律は「誰が」を決める'],
    ['one', '- 1つのデータセットを各フレームワークに対応づける'],
    ['', ''],
    ['hk', '# まとめ'],
    ['k', '- 各フレームワークの読み手とレンズを知る']
  ]);
  var FW = [
    ['sesg-c4-t', 'amber', 'TCFD', [['作成', 'FSBのタスクフォース、2017'], ['読み手', '投資家'], ['レンズ', '気候、財務'], ['状況', '広く利用']]],
    ['sesg-c4-i', 'blue', 'ISSB', [['作成', 'IFRS S1・S2、2023'], ['読み手', '投資家'], ['レンズ', '財務的重要性'], ['状況', '各国が採用']]],
    ['sesg-c4-e', 'purple', 'CSRD · ESRS', [['作成', 'EUの法律 + EFRAGの基準'], ['読み手', '投資家と社会'], ['レンズ', 'ダブルマテリアリティ'], ['状況', '保証あり、対象は縮小']]],
    ['sesg-c4-g', 'green', 'GRI', [['作成', 'Global Reporting Initiative'], ['読み手', '全ステークホルダー'], ['レンズ', 'インパクト重要性'], ['状況', '任意、広く利用']]]
  ];
  if (FW.length !== 4 || FW.some(function (f) { return f[3].length !== 4; })) throw new Error('esg-frameworks: data drifted');
  var fwCard = function (f, k) {
    return card(f[0], 10 + k * 198, 8, 186, f[1], '<div class="hd">' + f[2] + '</div><div class="sesg-fw">' +
      f[3].map(function (r, j) { return '<div class="sesg-row" id="' + f[0] + j + '"><i>' + r[0] + '</i>' + r[1] + '</div>'; }).join('') + '</div>');
  };
  S.push(lesson({
    level: 'core', id: 'esg-frameworks', title: 'フレームワークの地図：ISSB、TCFD、CSRD、GRI', pillar: 'フレームワーク', file: 'framework-map.md',
    tag: 'どのESGプロジェクトでも出会う4つの名前：<b>誰が作ったか</b>、誰のためか、どう組み合わさるかを見ます。',
    code: N4.code,
    html:
      box('sesg-c4-ask', 10, 212, 780, chip('blue', '投資家：「TCFDに沿っている？」') + chip('purple', 'EUの顧客：「ESRSのデータは？」') + chip('green', '評価機関：「GRI対照表は？」'), 'sesg-chips') +
      FW.map(fwCard).join('') +
      box('sesg-c4-pil', 10, 212, 780, '<span class="sesg-xs">TCFDの柱、ISSBとSSBJにも継承：</span> ' + chip('amber', 'ガバナンス') + chip('amber', '戦略') +
        chip('amber', 'リスク管理') + chip('amber', '指標と目標'), 'sesg-chips') +
      card('sesg-c4-ax', 10, 246, 780, 'gray', '<div class="hd">読み手は誰か</div><div class="sesg-axisbar"><div class="sesg-track"></div>' +
        '<span class="sesg-pin blue" style="left:14%">ISSB</span><span class="sesg-pin purple" style="left:50%">ESRS：両方</span><span class="sesg-pin green" style="left:86%">GRI</span></div>' +
        '<div class="sesg-flex sesg-xs"><div>投資家：会社へのリスク</div><div style="text-align:right">影響を受けるすべての人：インパクト</div></div>') +
      card('sesg-c4-law', 10, 344, 380, 'red', '<div class="sesg-sm"><b>基準</b> = 何を報告するか · <b>法律</b> = 誰が報告しなければならないか</div>') +
      card('sesg-c4-one', 410, 344, 380, 'blue', '<div class="sesg-sm"><b>1つのデータセット</b> → 対応表 → 各フレームワーク</div>') +
      moral('sesg-c4-moral', '各フレームワークの読み手とレンズを知る'),
    vis: { 'sesg-c4-ask': [0, 0], 'sesg-c4-t': 1, 'sesg-c4-pil': 1, 'sesg-c4-i': 2, 'sesg-c4-e': 3, 'sesg-c4-g': 4,
      'sesg-c4-ax': 5, 'sesg-c4-law': 6, 'sesg-c4-one': 7, 'sesg-c4-moral': 8 },
    steps: [
      { line: N4.at('h', 'ex'), say: 'ホシゾラにはTCFD、ESRS、GRIなど略語だらけの質問が届きます。同じ仕事を競うライバルではなく、それぞれに<b>はっきりした役割</b>があります。' },
      { line: N4.at('ht', 'tc', 'tp'), say: '<b>TCFD</b>は金融安定理事会（FSB）が設けたタスクフォースで、2017年に<b>4つの柱</b>からなる気候の提言を公表しました。', wait: 4000 },
      { line: N4.at('hi', 'is', 'it'), say: '<b>ISSB</b>は2023年6月、投資家向けに<b>IFRS S1</b>（全般）と<b>S2</b>（気候）を公表しました。S2はTCFDを取り込み、TCFDはその後解散しました。', wait: 4200 },
      { line: N4.at('he', 'ec', 'ed'), say: 'EUの<b>CSRD</b>は法律で、その<b>ESRS</b>基準が何を報告するかを定めます。ダブルマテリアリティと保証が必要です。2025年のEUの簡素化で対象は縮小されました。', wait: 4400 },
      { line: N4.at('hg', 'gr'), say: '<b>GRI</b>は人と地球への<b>インパクト</b>を報告する、長い歴史をもつ任意の基準です。投資家だけでなく、すべての読み手のために書かれています。' },
      { line: N4.at('hl', 'lens'), say: '<b>読み手</b>で並べます。ISSBは投資家、GRIは影響を受けるすべての人、ESRSはダブルマテリアリティで両方をカバーします。' },
      { line: N4.at('law'), say: '<b>基準</b>は何を報告するかを決め、<b>法律</b>は誰が報告するかを決めます。ISSBは国が採用して初めて義務になります。日本ではSSBJを通じて採用されます。' },
      { line: N4.at('one'), say: '良いやり方：依頼ごとに別のスプレッドシートを作るのではなく、<b>1つのデータセット</b>と各フレームワークへの対応表を持ちます。' },
      { line: N4.at('hk', 'k'), say: 'すべての条文を覚える必要はありません。各フレームワークの<b>読み手とレンズ</b>、そして自社がどれに従う必要があるかを知りましょう。' }
    ].map(function (s, k) {
      var own = s.run;
      s.run = function (a, kk) {
        a.text('sesg-c4-t3', '<i>状況</i>' + (kk >= 2 ? '過去のもの：今はIFRS S2の中' : '広く利用'));
        a.rm('sesg-c4-t', 'gray blue green red amber purple'); a.add('sesg-c4-t', kk >= 2 ? 'gray' : 'amber');
        if (own) own(a, kk);
      };
      return s;
    })
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'esg-what-why': {
      facts: [
        ['ESG', '環境・社会・ガバナンス：会社にとってのサステナビリティのリスクと、他者への影響を表す見方'],
        ['開示', '会社が公表する情報。多くは法定の書類で、外部が会社を判断できるようにする'],
        ['サステナビリティ・リンク・ローン', '合意したESG目標に応じて金利が変わる融資。貸し手には信頼できるデータが必要'],
        ['ステークホルダー', '会社に影響する、または影響を受けるすべての人：投資家、従業員、顧客、サプライヤー、地域社会'],
        ['ESG評価', 'データ会社が販売するスコア。評価機関によって同じ会社の点数が大きく異なることも多い']
      ],
      pitfalls: [
        'ESGをリスクや業績のデータではなく、慈善やPRとして扱う。',
        '重要なものに絞らず、頼まれた数字をすべて集める。',
        '裏付けのデータより先にマーケティングの表示が進んでしまう。'
      ],
      uses: [
        '投資家はESG開示と評価を使って企業を選び、対話する。',
        '銀行は報告されたKPIでグリーンローンやサステナビリティ・リンク・ローンの条件を決める。',
        '大手の買い手は自社のバリューチェーンの報告のためにサプライヤーへ質問票を送る。'
      ],
      interview: [
        { q: '財務諸表にないのに、なぜ投資家はESGを気にするのですか？', a: '多くのESGの問題は、後でコスト、売上、リスクになるからです。エネルギー価格、規制、供給の混乱、訴訟などです。開示があれば、投資家は財務に表れる前にそのリスクを評価できます。' },
        { q: 'E、S、Gの違いは何ですか？', a: 'Eは会社が自然に与える影響と自然から受けるリスク（エネルギー、排出、水、廃棄物）。Sは人（従業員、サプライヤー、顧客、地域社会）。Gは会社の運営と統制（取締役会、倫理、報酬、内部統制）です。' }
      ]
    },
    'esg-reporting-chain': {
      facts: [
        ['データ責任者', '数字を出所で作り、承認する人。例：エネルギーなら工場長'],
        ['連結', '選んだバウンダリーに沿って、拠点や子会社のデータを1つのグループの数字に合算すること'],
        ['報告バウンダリー', '含める会社と拠点の範囲。財務諸表と同じにするのが理想'],
        ['保証', '報告された情報を、監査法人や保証機関が証拠と照らして独立に確かめること'],
        ['評価機関／データ提供会社', '企業のデータを集めて採点し、そのスコアを投資家に売る会社']
      ],
      pitfalls: [
        'データ責任者が決まっておらず、保証機関に聞かれても誰も数字を説明できない。',
        'ESGデータに財務諸表と違うバウンダリーや年度を使う。',
        '顧客や評価機関の依頼に毎回ゼロから答え、そのたびに数字が違う。'
      ],
      uses: [
        'ITチームは出所のシステムから報告書までのパイプラインを作る。',
        'コンサルタントは新しい開示規則の適用前に準備プロジェクトを行う。',
        '保証機関は毎年、統制をテストし、証拠をサンプルで確かめる。'
      ],
      interview: [
        { q: 'ESG報告で誰がお金を得ますか？', a: 'ソフトウェアベンダー（基盤）、コンサルタント（重要性評価や準備の仕事）、保証機関（報酬）、評価・データ会社（投資家に売るスコア）です。報告する会社は、資金調達、顧客、人材の面で得をします。' },
        { q: 'なぜESGの報告期間を会計年度に合わせるのですか？', a: '投資家がESGの数字を財務の結果と結びつけられるようにするためです。また、法定書類では両方が同じ報告書に同じ日程で載るからです。' }
      ]
    },
    'esg-materiality': {
      facts: [
        ['財務的重要性', 'アウトサイド・イン：投資家の会社に関する判断に合理的に影響しうる情報'],
        ['インパクト重要性', 'インサイド・アウト：会社が人と環境に与える実際の、または潜在的な影響'],
        ['ダブルマテリアリティ', 'どちらかの基準を満たせば重要とする考え方。CSRDとESRSが使う'],
        ['マテリアリティ・マトリックス', '2つの点数でテーマを描いた図。伝えるための道具で、評価そのものではない'],
        ['ダイナミック・マテリアリティ', 'テーマは時間とともに動く。規制や市場の変化で、インパクトだけだったものが財務的になることが多い']
      ],
      pitfalls: [
        '自社のバリューチェーンを評価せず、同業他社のマトリックスをまねる。',
        '結果を見てから基準線を決め、あるテーマを入れたり外したりする。',
        '誰に相談し、なぜその点数にしたかの証拠を残さない。'
      ],
      uses: [
        '報告システムがどの開示と指標を集めるかを決める。',
        'あるテーマを外した理由を保証機関に説明する。',
        '財務的になる前に新しいリスクに気づく。'
      ],
      interview: [
        { q: 'シングルとダブルマテリアリティを1分で説明してください。', a: 'シングル（財務的）マテリアリティは、テーマが会社の価値に影響するかを問います。ISSBとSSBJが使います。ダブルマテリアリティは、会社が人や地球に大きく影響しているかも問い、どちらかがはいなら報告します。CSRD/ESRSが使います。' },
        { q: 'インパクトだけのテーマが財務的に重要になることはありますか？', a: 'はい。新しい規制、税、訴訟、顧客の要求で、インパクトがコストや売上のリスクに変わります。だから評価は繰り返し、通常は毎年行います。' }
      ]
    },
    'esg-frameworks': {
      facts: [
        ['TCFD', '気候関連財務情報開示タスクフォース。2017年に提言。ISSBが引き継いだ後、2023年に解散'],
        ['ISSB', 'IFRS財団の国際サステナビリティ基準審議会。2023年6月にIFRS S1とS2を公表'],
        ['IFRS S1 / S2', 'S1：サステナビリティ関連の全般的な開示、S2：気候関連の開示'],
        ['CSRD / ESRS', 'EUの企業サステナビリティ報告指令。欧州サステナビリティ報告基準（ESRS）が何を報告するかを定める'],
        ['GRI', 'インパクトを報告するためのGRIスタンダード。任意で広く使われている']
      ],
      pitfalls: [
        'ISSBが自動的に適用されると考える。採用するかどうか、いつ採用するかは各国が決める。',
        'フレームワークをライバルとみなし、それぞれに別のデータセットを作る。',
        '日付や基準値を記憶で語る。EUの対象と時期は2025年に変わったので、最新の規則を確かめる。'
      ],
      uses: [
        '報告システムのデータモデルをどのフレームワークに合わせるかを決める。',
        '1つの指標リストからISSB、ESRS、GRIの項目への対応表を作る。',
        '投資家や顧客の質問に一貫した数字で答える。'
      ],
      interview: [
        { q: 'TCFDはどうなりましたか？', a: '4つの柱（ガバナンス、戦略、リスク管理、指標と目標）の構成はIFRS S2に取り込まれました。タスクフォースは2023年に解散し、気候開示の進捗の監視はIFRS財団が引き継ぎました。' },
        { q: 'すでにGRIで報告している会社は、ISSBへの準備ができていますか？', a: '一部はできています。データの多くは重なりますが、GRIはインパクト中心です。ISSBは財務的に重要なリスクと機会、事業と戦略への影響、財務諸表とのつながりを求めます。' }
      ]
    }
  });
})();
