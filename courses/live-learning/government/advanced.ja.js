/* Government & Public Services track: Advanced lessons (level 'adv'):
 * privacy and security rules for public data, buying better (evaluation, lots, lock-in), and AI in government.
 * Uses the window.TGOV toolkit from core.js. Every step paints its full end state; all numbers come from
 * the fixed data below, with checks that throw if they drift. Facts about Japan are stated as of 2026.
 * People, places, companies and figures are fictional examples (Hoshizora City, Kawasemi Systems).
 * CSS: advanced.css (prefix tgov-). */
(function () {
  'use strict';
  var K = window.TGOV;
  var I = K.I, svg = K.svg, wire = K.wire, fm = K.fm, hd = K.hd, li = K.li, node = K.node, tag = K.tag, cap = K.cap;
  var S = [];

  /* ======================= 7. Privacy and security rules for public data ======================= */
  var N7 = K.notes('gov-privacy-security', [
    ['h', '# 公的データのプライバシーとセキュリティ'],
    ['why', '住民はオプトアウトできない：信頼が前提条件'],
    ['', ''],
    ['h2', '# ルール（2026 年時点）'],
    ['appi', 'APPI：全国共通の個人情報保護法'],
    ['local', '2023 年 4 月から地方公共団体にも適用'],
    ['gate', '利用ごとに：法的根拠、目的、最小限のデータ'],
    ['mn', 'マイナンバーを含むファイル：より厳しいルールと評価'],
    ['', ''],
    ['h3', '# セキュリティ'],
    ['layers', '市区町村ネットワークの三層分離'],
    ['ismap', 'ISMAP：政府向けに監査されたクラウドサービス'],
    ['log', '最小権限、アクセスログ、定期監査'],
    ['', ''],
    ['h4', '# よくある事故'],
    ['inc', '誤送付、共有設定ミス、媒体の紛失'],
    ['', ''],
    ['h5', '# 日本語の用語'],
    ['j1', '個人情報保護法 · APPI'],
    ['j2', '特定個人情報保護評価 · マイナンバーのリスク評価'],
    ['j3', '三層の対策 · 三層分離']
  ]);
  /* Hoshizora City (fictional): one data request, and one year of incidents [type, count, tone] */
  var ASK7 = 11, NEED7 = 3;
  var INC7 = [['誤送付（郵便・メール）', 6, 'red'], ['共有フォルダの公開設定ミス', 3, 'amber'], ['USB や書類の紛失', 2, 'purple'], ['職員の不正閲覧', 1, 'blue']];
  var INCT7 = K.sum(INC7.map(function (r) { return r[1]; }));
  var WRONGP7 = Math.round(100 * INC7[0][1] / INCT7);
  K.check(INCT7 === 12 && WRONGP7 === 50 && ASK7 - NEED7 === 8, 'gov-privacy-security');
  var GATES7 = [['法的根拠は？', 'どの法律が認めるか'], ['目的に合う？', 'この案件だけ'], ['最小限のデータ', fm('{1} 項目でなく {0} 項目', NEED7, ASK7)], ['記録', '誰が・何を・いつ']];
  var GN7 = K.ids('tgov-a1-g', 4), GW7 = K.ids('tgov-a1-gw', 4);
  var OM7 = K.ids('tgov-a1-om', 12), LY7 = K.ids('tgov-a1-l', 3);
  var IL7 = K.ids('tgov-a1-il', 4), IB7 = K.ids('tgov-a1-ib', 4);
  var ALL7 = GN7.concat(OM7, LY7, IL7, IB7, ['tgov-a1-res', 'tgov-a1-city', 'tgov-a1-trust', 'tgov-a1-old', 'tgov-a1-new', 'tgov-a1-one',
    'tgov-a1-off', 'tgov-a1-snoop', 'tgov-a1-ok', 'tgov-a1-blk', 'tgov-a1-side', 'tgov-a1-ppc', 'tgov-a1-clean', 'tgov-a1-ic', 'tgov-a1-moral']);
  var W7 = GW7.concat(['tgov-a1-w0', 'tgov-a1-w1', 'tgov-a1-wl', 'tgov-a1-wl2']);
  var st7 = K.stepper({ all: ALL7, wires: W7, side: 'tgov-a1-side' });
  var IPX7 = 40;
  var gates7 = GN7.concat(['tgov-a1-off']);
  S.push({
    level: 'adv', id: 'gov-privacy-security', title: '公的データのプライバシーとセキュリティのルール', pillar: '規制', file: 'privacy-security.md',
    tag: '住民は別の自治体を選べません。だからデータの利用には必ず<b>法的根拠</b>、目的、記録が必要です。',
    code: N7.code,
    html: svg(wire('tgov-a1-w0', 'M 242 175 L 556 175', {}) + wire('tgov-a1-w1', 'M 556 215 L 242 215', {}) +
        GW7.map(function (id, k) { return wire(id, 'M ' + (160 + k * 150) + ' 140 L ' + (186 + k * 150) + ' 140', {}); }).join('') +
        wire('tgov-a1-wl', 'M 542 288 L 670 288 L 670 258', {}) + wire('tgov-a1-wl2', 'M 670 224 L 670 193 L 546 193', {})) +
      node('tgov-a1-res', 40, 150, 200, 90, '<b>住民</b><small>82,000 人</small>', 'blue') +
      node('tgov-a1-city', 560, 150, 200, 90, '<b>星空市</b><small>住民の記録を保有</small>', 'green') +
      tag('tgov-a1-trust', 160, 270, 480, '乗り換え先の役所はない：<b>信頼</b>が前提条件', 'amber') +
      node('tgov-a1-old', 40, 60, 340, 90, '<b>2023 年 4 月より前</b><small>団体ごとに個人情報保護条例</small>', 'amber') +
      OM7.map(function (id, k) { return I(id, 52 + (k % 6) * 54, 170 + Math.floor(k / 6) * 44, '', { w: 44, h: 34, cls: 'tgov-mini ' + ['amber', 'purple', 'blue', 'red', 'gray', 'green'][(k * 5) % 6] + ' hidden' }); }).join('') +
      node('tgov-a1-new', 420, 60, 340, 90, '<b>2023 年 4 月から</b><small>全国共通の法律（APPI）</small>', 'green') +
      node('tgov-a1-one', 432, 170, 316, 78, '<b>ルールは一つ</b><small>国、都道府県、市区町村</small>', 'green') +
      node('tgov-a1-off', 20, 100, 140, 80, '<b>福祉担当職員</b><small>世帯の所得を確認</small>', 'blue') +
      GATES7.map(function (g, k) { return node('tgov-a1-g' + k, 190 + k * 150, 100, 130, 80, '<b>' + g[0] + '</b><small>' + g[1] + '</small>', 'gray'); }).join('') +
      node('tgov-a1-snoop', 20, 220, 140, 80, '<b>好奇心の職員</b><small>近所の人を検索</small>', 'red') +
      tag('tgov-a1-ok', 190, 214, 580, fm('許可：<b>{1} 項目中 {0} 項目</b>を提供し、照会を記録', NEED7, ASK7), 'green') +
      tag('tgov-a1-blk', 190, 300, 580, '案件も根拠もない：<b>ブロック</b>され、アクセスログに残る', 'red') +
      I('tgov-a1-side', 40, 60, '', { w: 400, cls: 'card gray tgov-side hidden' }) +
      tag('tgov-a1-ppc', 40, 340, 720, '監督機関：<b>個人情報保護委員会</b>（PPC）', 'purple') +
      LY7.map(function (id, k) {
        var L = [['マイナンバー系', '閉じたネットワーク · インターネットなし', 'red'], ['LGWAN 接続系', '日常業務 · 公的機関どうしの接続', 'amber'],
          ['インターネット接続系', 'メールと Web · 都道府県のセキュリティクラウド経由', 'blue']][k];
        return node(id, 40, 60 + k * 95, 500, 76, '<b>' + L[0] + '</b><small>' + L[1] + '</small>', L[2]);
      }).join('') +
      tag('tgov-a1-clean', 560, 226, 220, '取り込み時にファイルを無害化', 'amber') +
      cap('tgov-a1-ic', 40, 60, 720, fm('星空市 · 1 年間の個人情報事故：{0} 件', INCT7)) +
      INC7.map(function (r, k) {
        return I('tgov-a1-il' + k, 40, 96 + k * 50, r[0], { w: 250, h: 34, cls: 'tgov-blab hidden' }) +
          I('tgov-a1-ib' + k, 300, 96 + k * 50, '<span>' + r[1] + '</span>', { w: r[1] * IPX7, h: 34, cls: 'tgov-bar ' + r[2] + ' hidden' });
      }).join('') +
      K.moral('tgov-a1-moral', 0, 400, 800, '使ってよいか？必要か？誰が見たか？毎回 3 つとも問う'),
    steps: [
      st7({ line: N7.at('h', 'why'), say: 'お店なら、信頼を失えば客が離れるだけです。市はそうはいきません。住民はデータを<b>出さなければならない</b>のです。だからプライバシーは機能ではなく義務です。',
        on: 'tgov-a1-res tgov-a1-city tgov-a1-trust', w: 'tgov-a1-w0 tgov-a1-w1', run: function (a) {
          a.send('tgov-a1-res', 'tgov-a1-city', 'data');
          a.later(800, function () { a.send('tgov-a1-city', 'tgov-a1-res', 'サービス'); });
        } }),
      st7({ line: N7.at('h2', 'appi', 'local'), say: '2023 年までは各団体が<b>独自の個人情報保護条例</b>を持ち、ルールがばらばらでした。2023 年 4 月からは国の APPI がすべてに適用されます。',
        on: OM7.concat(['tgov-a1-old', 'tgov-a1-new', 'tgov-a1-one']), run: function (a) { a.flash('tgov-a1-one'); }, wait: 4200 }),
      st7({ line: N7.at('gate'), say: fm('福祉担当職員が世帯の所得を確認したいとします。照会は 4 つの関門を通ります：法律、目的、<b>最小限のデータ</b>（{1} 項目中 {0} 項目）、そしてログの記録です。', NEED7, ASK7),
        on: gates7.concat(['tgov-a1-ok']), w: GW7.slice(0, 3), run: function (a) {
          GN7.forEach(function (id) { K.tone(a, id, 'green'); });
          a.send('tgov-a1-off', 'tgov-a1-g3', '照会');
        }, wait: 4400 }),
      st7({ line: N7.at('gate', 'log'), say: '職員が好奇心から近所の人を検索します。案件も法的根拠もないので<b>ブロック</b>され、誰が試みたかがアクセスログに残ります。',
        on: gates7.concat(['tgov-a1-snoop', 'tgov-a1-blk']), w: GW7.slice(0, 3), run: function (a) {
          K.tone(a, 'tgov-a1-g0', 'red'); K.tone(a, 'tgov-a1-g1', 'red'); K.tone(a, 'tgov-a1-g2', 'gray'); K.tone(a, 'tgov-a1-g3', 'amber');
          a.send('tgov-a1-snoop', 'tgov-a1-g0', '検索', 'tgov-pk-bad');
        }, wait: 4200 }),
      st7({ line: N7.at('mn'), say: '<b>マイナンバー</b>を含むファイルには、より厳しいルールがあります。保有する前に、公的機関はプライバシーリスクを評価し、その評価書を公表します。',
        on: ['tgov-a1-ppc'], side: ['マイナンバーを保有する前に', 'ファイルと閲覧できる人を一覧にする', 'プライバシーリスクを評価する', '安全対策を書き出す', '評価書を公表する'], wait: 4200 }),
      st7({ line: N7.at('h3', 'layers'), say: '市区町村のネットワークは<b>三層</b>に分かれています。マイナンバー系は閉じており、職員は LGWAN で作業し、インターネットは都道府県のセキュリティクラウドを経由します。',
        on: LY7.concat(['tgov-a1-clean']), w: 'tgov-a1-wl tgov-a1-wl2', run: function (a) {
          K.tone(a, 'tgov-a1-l0', 'red'); a.flash('tgov-a1-l0');
        }, wait: 4400 }),
      st7({ line: N7.at('ismap'), say: '省庁はクラウドサービスを買う前に、セキュリティ対策が監査されたサービスの一覧である <b>ISMAP</b> を確認します。ガバメントクラウドも登録済みのサービスを使います。',
        side: ['ISMAP（2020 年から）', 'セキュリティ対策を監査', '登録サービスが標準の選択肢', '設定とアクセス管理は自分の責任', '責任共有は変わらない'], wait: 4200 }),
      st7({ line: N7.at('h4', 'inc'), say: fm('事故の多くはハッカーによるものではありません。星空市では <b>{0}%</b> が、手紙やメールの誤送付でした。送付時のチェックが最も効きます。', WRONGP7),
        on: IL7.concat(IB7, ['tgov-a1-ic']), run: function (a) { a.flash('tgov-a1-ib0'); }, wait: 4200 }),
      st7({ line: N7.at('h5', 'j1', 'j2', 'j3'), say: '住民データを使う前に 3 つを問いましょう。<b>使ってよいか</b>（法律）、<b>必要か</b>（最小限）、<b>誰が見たか</b>（ログ）。',
        on: ['tgov-a1-moral'], side: ['3 つの質問', '使ってよいか？法的根拠と目的', '必要か？最小限のデータだけ', '誰が見たか？ログと監査'] })
    ]
  });

  /* ======================= 8. Buying better: evaluation, lots and lock-in ======================= */
  var N8 = K.notes('gov-procurement-reform', [
    ['h', '# より良い調達：最低価格から最善の価値へ'],
    ['risk', '大きなリスクは 2 つ：ビッグバン失敗とロックイン'],
    ['', ''],
    ['h2', '# 総合評価'],
    ['score', '点数 = 技術点 + 価格点'],
    ['price', '価格点：最安の入札が満点'],
    ['tech', '技術点：計画、体制、セキュリティ、サポート'],
    ['', ''],
    ['h3', '# ロックインを断つ'],
    ['lots', '大きな契約を小さなロットに分ける'],
    ['data', 'データは標準形式で、発注者が所有'],
    ['exit', '契約に出口計画と引継ぎ義務'],
    ['', ''],
    ['h4', '# 小さなステップで届ける'],
    ['agile', 'まず調査、次に利用者と短いリリース'],
    ['', ''],
    ['h5', '# 日本語の用語'],
    ['j1', '総合評価落札方式 · 総合評価'],
    ['j2', '分割調達 · 分割調達'],
    ['j3', 'ベンダーロックイン · ベンダーロックイン']
  ]);
  /* Hoshizora City (fictional): a past big-bang project (¥M), and three bids for a new benefits system:
   * [vendor, price ¥M, technical points of 60]. Price points (max 40) = 40 × lowest price ÷ this price. */
  var PLAN8 = 600, ACT8 = 840;
  var OVER8 = Math.round(100 * (ACT8 - PLAN8) / PLAN8);
  var BID8 = [['ベンダー A', 150, 30], ['ベンダー B', 170, 52], ['ベンダー C', 160, 41]];
  var LOW8 = Math.min.apply(null, BID8.map(function (b) { return b[1]; }));
  var PP8 = BID8.map(function (b) { return Math.round(400 * LOW8 / b[1]) / 10; });
  var TOT8 = BID8.map(function (b, k) { return Math.round(10 * (b[2] + PP8[k])) / 10; });
  var WIN8 = TOT8.indexOf(Math.max.apply(null, TOT8));
  var LOTS8 = [['オンライン窓口', 3], ['案件管理システム', 4], ['データ基盤', 3], ['運用', 3]];
  var LAVG8 = K.sum(LOTS8.map(function (l) { return l[1]; })) / LOTS8.length;
  K.check(OVER8 === 40 && LOW8 === 150 && PP8.join() === '40,35.3,37.5' && TOT8.join() === '70,87.3,78.5' && WIN8 === 1 && LAVG8 === 3.25, 'gov-procurement-reform');
  var BL8 = K.ids('tgov-a2-bl', 3), PB8 = K.ids('tgov-a2-pb', 3), PS8 = K.ids('tgov-a2-ps', 3), TS8 = K.ids('tgov-a2-ts', 3), TT8 = K.ids('tgov-a2-tt', 3);
  var LN8 = K.ids('tgov-a2-lot', 4), RL8 = K.ids('tgov-a2-r', 5);
  var ALL8 = BL8.concat(PB8, PS8, TS8, TT8, LN8, RL8, ['tgov-a2-pc', 'tgov-a2-pl', 'tgov-a2-al', 'tgov-a2-pbar', 'tgov-a2-abar', 'tgov-a2-big', 'tgov-a2-form',
    'tgov-a2-one', 'tgov-a2-va', 'tgov-a2-vb', 'tgov-a2-data', 'tgov-a2-side', 'tgov-a2-users', 'tgov-a2-moral']);
  var W8 = ['tgov-a2-wa', 'tgov-a2-wb'];
  var st8 = K.stepper({ all: ALL8, wires: W8, side: 'tgov-a2-side' });
  var BX8 = 170, PTX8 = 4, BY8 = function (k) { return 96 + k * 64; };
  var bids8 = BL8.concat(['tgov-a2-form']);
  /* place the price-points segment: after the technical segment (withTech) or at the start */
  var pts8 = function (a, withTech) {
    BID8.forEach(function (b, k) { a.move('tgov-a2-ps' + k, BX8 + (withTech ? b[2] * PTX8 : 0), BY8(k)); });
  };
  var REL8 = [['調査', '3 か月', 'purple'], ['アルファ', '利用者 20 人で試験', 'blue'], ['リリース 1', 'オンライン申請', 'green'], ['リリース 2', '進捗の確認', 'green'], ['リリース 3', '職員の案件画面', 'green']];
  S.push({
    level: 'adv', id: 'gov-procurement-reform', title: 'より良い調達：評価、分割、ロックイン', pillar: 'リスク', file: 'buying-better.md',
    tag: '最低価格は最善の価値ではありません。<b>品質と価格</b>を採点し、小さなロットで買い、データを自ら持てばベンダーを替えられます。',
    code: N8.code,
    html: svg(wire('tgov-a2-wa', 'M 250 245 L 296 245', {}) + wire('tgov-a2-wb', 'M 504 245 L 556 245', {})) +
      cap('tgov-a2-pc', 40, 60, 720, '星空市 · 旧税務プロジェクト、一括契約 · 百万円') +
      I('tgov-a2-pl', 40, 100, '計画', { w: 120, h: 40, cls: 'tgov-blab hidden' }) +
      I('tgov-a2-pbar', BX8, 100, '<span>' + PLAN8 + '</span>', { w: PLAN8 / 2, h: 40, cls: 'tgov-bar gray hidden' }) +
      I('tgov-a2-al', 40, 156, '実績', { w: 120, h: 40, cls: 'tgov-blab hidden' }) +
      I('tgov-a2-abar', BX8, 156, '<span>' + fm('{0} · +{1}%', ACT8, OVER8) + '</span>', { w: ACT8 / 2, h: 40, cls: 'tgov-bar red hidden' }) +
      tag('tgov-a2-big', 40, 230, 720, '4 年、1 社、1 年遅れで稼働：典型的な<b>ビッグバン</b>型の失敗', 'red') +
      cap('tgov-a2-form', 40, 60, 720, '点数 = 技術点（最大 60）+ 価格点（最大 40）') +
      BID8.map(function (b, k) {
        return I('tgov-a2-bl' + k, 40, BY8(k), b[0], { w: 120, h: 40, cls: 'tgov-blab hidden' }) +
          I('tgov-a2-pb' + k, BX8, BY8(k), '<span>' + fm('¥{0}M', b[1]) + '</span>', { w: b[1] * 2, h: 40, cls: 'tgov-bar gray hidden' }) +
          I('tgov-a2-ts' + k, BX8, BY8(k), '<span>' + fm('技術 {0}', b[2]) + '</span>', { w: b[2] * PTX8, h: 40, cls: 'tgov-seg blue hidden' }) +
          I('tgov-a2-ps' + k, BX8, BY8(k), '<span>' + fm('価格 {0}', PP8[k]) + '</span>', { w: PP8[k] * PTX8, h: 40, cls: 'tgov-seg amber hidden' }) +
          I('tgov-a2-tt' + k, 560, BY8(k), '<span>' + fm('{0} 点', TOT8[k]) + '</span>', { w: 120, h: 40, cls: 'tgov-cell gray hidden' });
      }).join('') +
      node('tgov-a2-one', 40, 60, 720, 80, '<b>一括契約</b><small>窓口 + 案件管理 + データ基盤 + 運用 · 入札 1 社</small>', 'red') +
      LOTS8.map(function (l, k) { return node('tgov-a2-lot' + k, 40 + k * 186, 180, 162, 80, '<b>' + l[0] + '</b><small>' + fm('入札 {0} 社', l[1]) + '</small>', 'green'); }).join('') +
      node('tgov-a2-va', 40, 200, 210, 90, '<b>ベンダー A</b><small>契約終了</small>', 'gray') +
      node('tgov-a2-data', 300, 200, 200, 90, '<b>市のデータ</b><small>標準形式、市が所有</small>', 'green') +
      node('tgov-a2-vb', 560, 200, 200, 90, '<b>ベンダー B</b><small>数週間で引継ぎ</small>', 'blue') +
      I('tgov-a2-side', 40, 60, '', { w: 400, cls: 'card gray tgov-side hidden' }) +
      REL8.map(function (r, k) { return node('tgov-a2-r' + k, 40 + k * 146, 120, 136, 80, '<b>' + r[0] + '</b><small>' + r[1] + '</small>', r[2]); }).join('') +
      tag('tgov-a2-users', 40, 240, 720, '毎回のリリースを実際の利用者が試験し、その都度予算を止めるか続けるか決められる', 'green') +
      K.moral('tgov-a2-moral', 0, 400, 800, '価値で採点し、小さく買い、データを持ち、出口を計画する'),
    steps: [
      st8({ line: N8.at('h', 'risk'), say: fm('星空市の前回の税務プロジェクトは一括契約でした。計画 {0} 百万円に対し、実績は<b>{1} 百万円（+{2}%）</b>、稼働は 1 年遅れました。', PLAN8, ACT8, OVER8),
        on: 'tgov-a2-pc tgov-a2-pl tgov-a2-al tgov-a2-pbar tgov-a2-abar tgov-a2-big', run: function (a) { a.flash('tgov-a2-abar'); }, wait: 4200 }),
      st8({ line: N8.at('h2', 'score'), say: '新しい給付システムでは<b>総合評価</b>を使います。品質と価格の両方を採点します。3 社が入札しました。',
        on: bids8.concat(PB8), wait: 3800 }),
      st8({ line: N8.at('price'), say: fm('まず価格点です。最安の入札（{0} 百万円）が満点の 40 点、他は価格に反比例して少なくなります。', LOW8),
        on: bids8.concat(PS8), run: function (a) { pts8(a, false); } }),
      st8({ line: N8.at('tech'), say: fm('次に計画、体制、セキュリティの技術点です。最安ではないベンダー B が <b>{0}</b> 点で勝ち、最安の入札は {1} 点でした。', TOT8[WIN8], TOT8[0]),
        on: bids8.concat(PS8, TS8, TT8), run: function (a) {
          pts8(a, true);
          TT8.forEach(function (id, k) { K.tone(a, id, k === WIN8 ? 'green' : 'gray'); });
        }, wait: 4400 }),
      st8({ line: N8.at('h3', 'lots'), say: fm('次に仕事を<b>分割</b>します。巨大な一括契約は入札 1 社でしたが、4 つの小さなロットには平均 {0} 社が入札し、中小企業も競争に加われます。', LAVG8),
        on: LN8.concat(['tgov-a2-one']), run: function (a) { a.add('tgov-a2-one', 'tgov-x'); }, wait: 4400 }),
      st8({ line: N8.at('data'), say: 'データは<b>市が所有する標準形式</b>で持ちます。そうすれば契約が終わっても、別のベンダーが読み込んで引き継げます。',
        on: 'tgov-a2-va tgov-a2-data tgov-a2-vb', w: W8, run: function (a) {
          a.add('tgov-a2-va', 'tgov-x');
          a.send('tgov-a2-data', 'tgov-a2-vb', '出力');
        }, wait: 4200 }),
      st8({ line: N8.at('exit'), say: '<b>出口</b>は初日から契約に書きます。ベンダーが何を、どの形式で引き渡し、どれだけの期間支援するかです。',
        side: ['出口条項（契約条項）', '全データを標準形式で出力', '文書とテストケースを引き渡す', '引継ぎ支援 3 か月', '独自部分のソースコードの権利'], wait: 4200 }),
      st8({ line: N8.at('h4', 'agile'), say: '最後に<b>小さなステップ</b>で届けます。調査、実際の利用者とのアルファ、そして短いリリース。各リリースが、止める・直す・進むを決める地点です。',
        on: RL8.concat(['tgov-a2-users']), run: function (a) {
          RL8.forEach(function (id, k) { a.later(k * 250, function () { a.flash(id); }); });
        }, wait: 4400 }),
      st8({ line: N8.at('h5', 'j1', 'j2', 'j3'), say: '各手段がリスクを一つずつ減らします。採点は安かろう悪かろうを、分割とオープンなデータはロックインを、小さなリリースはビッグバン失敗を防ぎます。',
        on: ['tgov-a2-moral'], side: ['手段 → 減らすリスク', '総合評価 → 安いが弱い入札', '小さなロット → 入札 1 社', 'オープンなデータと出口 → ロックイン', '小さなリリース → ビッグバン失敗'] })
    ]
  });

  /* ======================= 9. AI in government: use cases and guardrails ======================= */
  var N9 = K.notes('gov-ai-use-cases', [
    ['h', '# 行政の AI'],
    ['goal', '目的：助けが必要な人のために職員の時間を空ける'],
    ['', ''],
    ['h2', '# 価値とリスクで用途を分ける'],
    ['u1', '内部文書の下書きと要約'],
    ['u2', 'コールセンターの記録と FAQ 検索'],
    ['u3', '外国人住民向けの翻訳'],
    ['', ''],
    ['h3', '# 高リスク：人に関する決定'],
    ['hi', '給付、税、取締り：人が決める'],
    ['', ''],
    ['h4', '# ガードレール'],
    ['g1', '承認済みツールのみ。無料チャットボットに住民データを入れない'],
    ['g2', '人によるレビュー。サンプルで誤りを確認'],
    ['g3', 'AI の利用を住民に伝え、記録を残す'],
    ['', ''],
    ['h5', '# パイロットを測る'],
    ['m', '削減時間、エラー率、住民満足度'],
    ['', ''],
    ['h6', '# 日本語の用語'],
    ['j1', '生成AI · 生成 AI'],
    ['j2', '人間による確認 · 人によるレビュー'],
    ['j3', 'ハルシネーション · もっともらしい作り話']
  ]);
  /* Hoshizora City call centre pilot (fictional): calls per month, wrap-up minutes before / after,
   * and a review of a sample of AI summaries: [error type, count] */
  var CALLS9 = 9000, MIN9 = [6, 2];
  var HRS9 = MIN9.map(function (m) { return CALLS9 * m / 60; });
  var SAVE9 = HRS9[0] - HRS9[1];
  var SAMPLE9 = 300, ERR9 = [['日付・金額の誤り', 4], ['依頼の見落とし', 3], ['作り話の記載', 2]], TARGET9 = 5;
  var ERRT9 = K.sum(ERR9.map(function (e) { return e[1]; }));
  var ERRP9 = Math.round(1000 * ERRT9 / SAMPLE9) / 10;
  K.check(HRS9.join() === '900,300' && SAVE9 === 600 && ERRT9 === 9 && ERRP9 === 3 && ERRP9 < TARGET9, 'gov-ai-use-cases');
  var Q9 = K.ids('tgov-a3-q', 4), QC9 = K.ids('tgov-a3-qc', 4);
  var LOW9 = [['会議メモの下書き', 0], ['通話の要約', 1], ['職員向け FAQ 検索', 2], ['お知らせの翻訳', 3]];
  var HIGH9 = [['給付の可否の決定', 0], ['不正リスクの採点', 1]];
  var UL9 = K.ids('tgov-a3-u', 4), UH9 = K.ids('tgov-a3-h', 2);
  var EL9 = K.ids('tgov-a3-el', 3), EB9 = K.ids('tgov-a3-eb', 3);
  var ALL9 = Q9.concat(QC9, UL9, UH9, EL9, EB9, ['tgov-a3-ax', 'tgov-a3-ay', 'tgov-a3-hc', 'tgov-a3-l0', 'tgov-a3-l1', 'tgov-a3-b0', 'tgov-a3-b1', 'tgov-a3-save',
    'tgov-a3-staff', 'tgov-a3-ai', 'tgov-a3-pub', 'tgov-a3-rev', 'tgov-a3-hum', 'tgov-a3-ec', 'tgov-a3-tgt', 'tgov-a3-side', 'tgov-a3-moral']);
  var W9 = ['tgov-a3-w0', 'tgov-a3-w1', 'tgov-a3-w2'];
  var st9 = K.stepper({ all: ALL9, wires: W9, side: 'tgov-a3-side' });
  var QD9 = [[120, 40, '価値 高 · リスク 低', 'green', 170], [420, 40, '価値 高 · リスク 高', 'red', 170], [120, 220, '価値 低 · リスク 低', 'gray', 150], [420, 220, '価値 低 · リスク 高', 'amber', 150]];
  var grid9 = Q9.concat(QC9, ['tgov-a3-ax', 'tgov-a3-ay']);
  var EPX9 = 60;
  S.push({
    level: 'adv', id: 'gov-ai-use-cases', title: '行政の AI：用途とガードレール', pillar: 'デジタル&AI', file: 'ai-government.md',
    tag: 'AI は<b>価値が高く、人へのリスクが低い</b>所から始め、すべての決定に人を置き、正直に測りましょう。',
    code: N9.code,
    html: svg(wire('tgov-a3-w0', 'M 200 140 L 316 100', {}) + wire('tgov-a3-w1', 'M 200 160 L 316 240', { cls: 'dashed' }) + wire('tgov-a3-w2', 'M 544 100 L 596 100', {})) +
      cap('tgov-a3-hc', 40, 60, 720, fm('コールセンター · 月 {0} 件 · 通話記録にかかる職員の時間', K.num(CALLS9))) +
      I('tgov-a3-l0', 40, 100, fm('手入力 · {0} 分', MIN9[0]), { w: 190, h: 40, cls: 'tgov-blab hidden' }) +
      I('tgov-a3-b0', 240, 100, '<span>' + fm('{0} h', HRS9[0]) + '</span>', { w: HRS9[0] / 2, h: 40, cls: 'tgov-bar gray hidden' }) +
      I('tgov-a3-l1', 40, 156, fm('AI 下書き＋職員修正 · {0} 分', MIN9[1]), { w: 190, h: 40, cls: 'tgov-blab hidden' }) +
      I('tgov-a3-b1', 240, 156, '<span>' + fm('{0} h', HRS9[1]) + '</span>', { w: HRS9[1] / 2, h: 40, cls: 'tgov-bar green hidden' }) +
      tag('tgov-a3-save', 40, 230, 720, fm('毎月 <b>{0} 時間</b>を、人の助けが必要な住民のために', SAVE9), 'green') +
      QD9.map(function (q, k) {
        return I('tgov-a3-q' + k, q[0], q[1], '', { w: 290, h: q[4], cls: 'tgov-node ' + q[3] + ' hidden' }) +
          cap('tgov-a3-qc' + k, q[0] + 10, q[1] + 6, 270, q[2]);
      }).join('') +
      cap('tgov-a3-ay', 20, 60, 96, '価値 ↑') +
      cap('tgov-a3-ax', 420, 374, 290, '人へのリスク →') +
      LOW9.map(function (u, k) { return tag('tgov-a3-u' + k, 136, 70 + k * 34, 258, u[0], 'green'); }).join('') +
      HIGH9.map(function (u, k) { return tag('tgov-a3-h' + k, 436, 70 + k * 34, 258, u[0], 'red'); }).join('') +
      tag('tgov-a3-hum', 436, 150, 258, 'AI は支援、<b>決めるのは人</b>', 'red') +
      node('tgov-a3-staff', 40, 110, 160, 80, '<b>市の職員</b><small>通話記録</small>', 'blue') +
      node('tgov-a3-ai', 320, 60, 220, 80, '<b>承認済み AI サービス</b><small>契約：データを学習に使わない</small>', 'green') +
      node('tgov-a3-pub', 320, 200, 220, 80, '<b>無料の公開チャットボット</b><small>個人データ：禁止</small>', 'red') +
      node('tgov-a3-rev', 600, 60, 160, 80, '<b>職員のレビュー</b><small>修正して保存</small>', 'purple') +
      cap('tgov-a3-ec', 40, 60, 720, fm('AI 要約 {0} 件をレビュー · 誤り {1} 件（{2}%）', SAMPLE9, ERRT9, ERRP9)) +
      ERR9.map(function (e, k) {
        return I('tgov-a3-el' + k, 40, 100 + k * 50, e[0], { w: 220, h: 34, cls: 'tgov-blab hidden' }) +
          I('tgov-a3-eb' + k, 270, 100 + k * 50, '<span>' + e[1] + '</span>', { w: e[1] * EPX9, h: 34, cls: 'tgov-bar ' + (k === 2 ? 'red' : 'amber') + ' hidden' });
      }).join('') +
      tag('tgov-a3-tgt', 40, 260, 720, fm('パイロット目標：誤り <b>{0}%</b> 未満、すべての要約を人が確認', TARGET9), 'blue') +
      I('tgov-a3-side', 40, 60, '', { w: 420, cls: 'card gray tgov-side hidden' }) +
      K.moral('tgov-a3-moral', 0, 400, 800, '低リスクから、決定には必ず人、正直な数字'),
    steps: [
      st9({ line: N9.at('h', 'goal'), say: fm('星空市のコールセンターは月 {0} 件の電話を受けます。手で記録を打つと<b>職員 {1} 時間</b>かかります。その分、人を助ける時間が減っています。', K.num(CALLS9), HRS9[0]),
        on: 'tgov-a3-hc tgov-a3-l0 tgov-a3-b0', wait: 4000 }),
      st9({ line: N9.at('h2'), say: 'ツールを選ぶ前に、アイデアを 2 つの軸で分けます。住民と職員への<b>価値</b>と、AI が間違えたときに影響を受ける人への<b>リスク</b>です。',
        on: grid9, run: function (a) { a.flash('tgov-a3-q0'); } }),
      st9({ line: N9.at('u1', 'u2', 'u3'), say: '最初に向くのは左上の用途です。下書き、要約、職員の FAQ 検索、お知らせの翻訳。使う前に必ず人が出力を読みます。',
        on: grid9.concat(UL9), run: function (a) { UL9.forEach(function (id, k) { a.later(k * 200, function () { a.flash(id); }); }); }, wait: 4200 }),
      st9({ line: N9.at('h3', 'hi'), say: '<b>給付の可否</b>や不正スコアのような人に関する決定は高リスクです。AI が職員を支えてもよいですが、決めるのは人で、理由を説明できなければなりません。',
        on: grid9.concat(UL9, UH9, ['tgov-a3-hum']), wait: 4400 }),
      st9({ line: N9.at('h4', 'g1'), say: '使うのは<b>承認済みのツール</b>だけです。データを日本のルール内に置き、モデルの学習に使わない契約が必要です。個人データを無料の公開チャットボットに入れてはいけません。',
        on: 'tgov-a3-staff tgov-a3-ai tgov-a3-pub tgov-a3-rev', w: W9, run: function (a) {
          a.send('tgov-a3-staff', 'tgov-a3-ai', '記録');
          a.later(900, function () { a.send('tgov-a3-ai', 'tgov-a3-rev', '下書き'); });
          a.flash('tgov-a3-pub');
        }, wait: 4400 }),
      st9({ line: N9.at('h5', 'm'), say: fm('パイロット：AI が記録を下書きし、職員が確認・修正します。1 件あたり {0} 分が {1} 分になり、月 <b>{2} 時間</b>が戻ります。', MIN9[0], MIN9[1], SAVE9),
        on: 'tgov-a3-hc tgov-a3-l0 tgov-a3-b0 tgov-a3-l1 tgov-a3-b1 tgov-a3-save', run: function (a) { a.flash('tgov-a3-b1'); }, wait: 4400 }),
      st9({ line: N9.at('g2'), say: fm('速さだけでは不十分です。要約 {0} 件のレビューで誤りが {1} 件、<b>{2}%</b>、うち作り話が {3} 件ありました。目標内ですが、レビューを続ける必要がある証拠です。', SAMPLE9, ERRT9, ERRP9, ERR9[2][1]),
        on: EL9.concat(EB9, ['tgov-a3-ec', 'tgov-a3-tgt']), run: function (a) { a.flash('tgov-a3-eb2'); }, wait: 4600 }),
      st9({ line: N9.at('g3'), say: 'オープンにしましょう。AI を使う場面を住民に伝え、プロンプトと出力の記録を残し、代わりに<b>人に相談</b>できる道を用意します。',
        side: ['透明性', 'AI 利用の公開リスト', 'AI が作った回答への表示', '監査用に記録を保管', '希望すれば人が対応'], wait: 4000 }),
      st9({ line: N9.at('h6', 'j1', 'j2', 'j3'), say: '低リスクから始め、決定には必ず人を置き、削減時間と同じくらい誇りをもって<b>エラー率</b>を報告しましょう。',
        on: grid9.concat(UL9, UH9, ['tgov-a3-hum', 'tgov-a3-moral']) })
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'gov-privacy-security': {
      facts: [
        ['個人情報保護法（APPI）', '日本の個人情報保護の法律。2021 年の改正で公的部門も対象となり、地方公共団体は 2023 年 4 月から適用'],
        ['個人情報保護委員会（PPC）', '個人情報とマイナンバーの取扱いを監督する独立した委員会'],
        ['特定個人情報保護評価', 'マイナンバーを含むファイルを保有する前に、機関が実施・公表するプライバシーリスク評価'],
        ['三層の対策', '市区町村のネットワークをマイナンバー系、LGWAN 接続系、インターネット接続系に分けること'],
        ['自治体情報セキュリティクラウド', '市区町村がインターネットに接続するための都道府県単位の共同ゲートウェイ'],
        ['ISMAP', '公的利用のためにクラウドサービスを評価・登録する政府の制度（2020 年から）']
      ],
      pitfalls: [
        '目的に必要な最小限ではなく、「念のため」すべての項目を集める。',
        '登録済みのクラウドサービスならそれだけで安全だと考え、設定を開いたままにする。',
        '事故の多くは誤送付や共有設定ミスなのに、ハッカーだけに注目する。'
      ],
      uses: [
        '個人データを含む手紙を送る前に、別の職員によるチェックを加える。',
        '対応する案件のない検索がないか、アクセスログを確認する。',
        '新しいマイナンバーシステムの稼働前に、プライバシー評価書を書く。'
      ],
      interview: [
        { q: '2023 年 4 月に地方公共団体で何が変わりましたか？', a: '各団体の個人情報保護条例に代わり、国の個人情報保護法が適用されるようになり、ルールが一つになりました。' },
        { q: 'なぜ市区町村のネットワークを三層に分けるのですか？', a: '最も機微なマイナンバー系をインターネットから切り離し、日常業務を閉じた LGWAN に置き、層の間を行き来するものを管理するためです。' }
      ]
    },
    'gov-procurement-reform': {
      facts: [
        ['総合評価落札方式', '総合評価：価格だけでなく、技術的な品質と価格をあわせて落札者を決める方式'],
        ['採点の計算式', '発注者によって計算式は異なる（加算方式・除算方式）。このレッスンは単純な加算方式を使う'],
        ['分割調達', '大きなシステムを別々のロットに分け、中小を含むより多くのベンダーが入札できるようにすること'],
        ['ベンダーロックイン', '現在のベンダーしか現実的にシステムを運用・変更できない状態'],
        ['出口計画', '契約終了時のデータ出力、文書、引継ぎ支援に関する契約上の義務'],
        ['アジャイルな開発', '実際の利用者で試験する短いリリース。止めたり方向を変えたりする機会がある']
      ],
      pitfalls: [
        '価格の比重を重くしすぎて、技術点が結果を変えられない。',
        'ロット間の連携に明確な責任者を置かずに分割する。',
        '形式と項目を決めずに「データ出力」に合意する。'
      ],
      uses: [
        '公告を出す前に、入札の採点表を設計する。',
        '更新をシステムの自然な境界に沿ったロットに分ける。',
        '保守契約に出口条項とデータ条項を加える。'
      ],
      interview: [
        { q: '総合評価で最安の入札が勝てないことがあるのはなぜですか？', a: '技術点も数えるからです。少し高くても、計画、体制、セキュリティがずっと良い入札なら、合計点で上回ることがあります。' },
        { q: '公的な発注者はどうすればベンダーロックインを減らせますか？', a: '小さなロットで買い、発注者が所有する標準形式でデータを持ち、出口と引継ぎの義務を契約に書き、オープンな仕様を使うことです。' }
      ]
    },
    'gov-ai-use-cases': {
      facts: [
        ['生成 AI ガイドライン（2025 年）', '2025 年、日本政府は行政における生成 AI の調達と利活用に関するガイドラインを定めた'],
        ['人の関与（ヒューマン・イン・ザ・ループ）', '人が AI の出力を確認し決定する。特に人の権利に関わる場合'],
        ['ハルシネーション', 'もっともらしいが作り話の AI 出力。サンプルのレビューで見つける'],
        ['エラー率', '見つかった誤り ÷ レビューした出力。パイロットから本番まで追跡'],
        ['データの取扱い', '契約でデータの保存場所を定め、モデルの学習への利用を禁止すべき']
      ],
      pitfalls: [
        '削減時間だけを測り、出力の品質を確認しない。',
        '職員が住民データを無料の公開チャットボットに貼り付けるのを許す。',
        '結果を説明できる人がいないまま、AI に給付や処分を決めさせる。'
      ],
      uses: [
        '職員が確認する通話記録や回答の下書き。',
        '職員向けに内部マニュアルや過去の回答を検索する。',
        '外国人住民向けにお知らせを多言語に翻訳する。'
      ],
      interview: [
        { q: '市役所で最初に取り組む AI の用途はどれですか？', a: '下書き、要約、職員の検索のような価値が高くリスクの低い用途です。すべての出力を人が確認し、住民に関する決定は自動化しません。' },
        { q: 'AI のパイロットが成功したとどう判断しますか？', a: '削減時間と、サンプルのレビューで測ったエラー率を比べ、住民満足度を確認し、ガードレールが守られたかを確かめます。' }
      ]
    }
  });
})();
