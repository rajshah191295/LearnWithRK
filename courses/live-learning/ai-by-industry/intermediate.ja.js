/* AI Use Cases by Industry track — Intermediate (level 'mid'): signature use cases in retail & e-commerce,
 * finance & insurance, healthcare, and manufacturing / energy / logistics. Each lesson walks the industry's
 * value chain, finds where money leaks, then plays two or three use cases: the AI at work, the data it needs
 * and the value it brings (computed from the fixed figures at the top of the lesson, checked with throw).
 * Stage is 800 x 450 px; notes panel lines are found by their exact full text (at('...')).
 * Every step calls render(a, n), which paints the complete picture for step n. Prefix: taibyindust-m-.
 * All companies, people and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'taibyindust-m-';
  var finder = function (lines, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = lines.indexOf(arguments[k]);
        if (hit < 0) throw new Error(name + ': note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  var num = function (v) { return Math.round(v).toLocaleString('en-US'); };
  var NUMS = ['①', '②', '③'];

  /* ---------- mini visuals inside a use-case card (animated by CSS when the card gets taibyindust-m-go) ---------- */
  var visual = function (v) {
    var h = '';
    if (v.kind === 'bars') {
      h = '<div class="taibyindust-m-bars">' + v.vals.map(function (x, k) {
        var last = v.fc && k === v.vals.length - 1;
        return '<i class="' + (last ? 'taibyindust-m-fc' : '') + (v.hot && v.hot.indexOf(k) >= 0 ? ' taibyindust-m-hot' : '') +
          '" style="--h:' + Math.round(x / v.max * 100) + '%;--k:' + k + '"></i>';
      }).join('') + (v.line ? '<em class="taibyindust-m-thr" style="bottom:' + Math.round(v.line / v.max * 100) + '%"></em>' : '') + '</div>';
    } else if (v.kind === 'dots') {
      var dots = '';
      for (var k = 0; k < v.n; k++) {
        dots += '<i class="' + (v.bad.indexOf(k) >= 0 ? 'taibyindust-m-bad' : v.warn && v.warn.indexOf(k) >= 0 ? 'taibyindust-m-warn' : '') + '" style="--k:' + k + '"></i>';
      }
      h = '<div class="taibyindust-m-dots">' + dots + '</div>';
    } else if (v.kind === 'rank') {
      h = '<ol class="taibyindust-m-rank">' + v.rows.map(function (r, k) {
        return '<li style="--k:' + k + '"' + (r[2] ? ' class="taibyindust-m-top"' : '') + '><span>' + r[0] + '</span><b>' + r[1] + '</b></li>';
      }).join('') + '</ol>';
    } else if (v.kind === 'doc') {
      h = '<div class="taibyindust-m-doc"><i></i><i></i><i></i><i></i><u>' + v.mark + '</u></div>';
    } else if (v.kind === 'flow') {
      h = '<div class="taibyindust-m-flow">' + v.steps.map(function (t, k) {
        return '<span class="chip' + (v.hit === k ? ' amber' : '') + '" style="--k:' + k + '">' + t + '</span>';
      }).join('<b>→</b>') + '</div>';
    } else if (v.kind === 'route') {
      h = '<svg class="taibyindust-m-route" viewBox="0 0 220 70" aria-hidden="true">' +
        '<path class="taibyindust-m-r0" pathLength="1" d="M10 60 L120 10 L40 30 L200 55 L150 12 L210 20"/>' +
        '<path class="taibyindust-m-r1" pathLength="1" d="M10 60 L40 30 L120 10 L150 12 L210 20 L200 55"/>' +
        [[10, 60], [40, 30], [120, 10], [150, 12], [210, 20], [200, 55]].map(function (p, k) {
          return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (k ? 4.5 : 6) + '"' + (k ? '' : ' class="taibyindust-m-depot"') + '/>';
        }).join('') + '</svg>';
    }
    return '<div class="taibyindust-m-vis">' + h + '</div>' + (v.cap ? '<div class="taibyindust-m-cap">' + v.cap + '</div>' : '');
  };

  /* ---------- one industry lesson from a config ----------
   * cfg.chain: value-chain stages; cfg.pain: indexes of the stages where money leaks
   * cfg.cards: [{ title, type, tone, vis, data: [...], big, small }]
   * cfg.steps: [{ st: 'state', line: [...], say }] where state is a string of flags:
   *   c = chain, p = pain, k = KPIs, w = watch-outs, m = moral, and one digit per card (0-3 = card level) */
  var industry = function (cfg) {
    var key = cfg.key, id = function (k) { return P + key + '-' + k; };
    var all = [];
    var item = function (k, x, y, html, o) { o = o || {}; all.push(id(k)); o.cls = (o.cls || '') + ' hidden'; return I(id(k), x, y, html, o); };
    var at = finder(cfg.code, cfg.id);
    var n = cfg.cards.length, GAP = 12, CW = Math.floor((772 - GAP * (n - 1)) / n);
    var sw = Math.floor((772 - 8 * (cfg.chain.length - 1)) / cfg.chain.length);
    var html = item('h', 14, 4, '<div class="taibyindust-kick">' + cfg.kick + '</div>', { w: 772 }) +
      item('ch', 14, 24, cfg.chain.map(function (c, k) {
        return '<span class="taibyindust-m-stage" id="' + id('s' + k) + '" style="width:' + sw + 'px">' + c + '</span>';
      }).join(''), { w: 772, cls: 'taibyindust-m-chain' });
    cfg.cards.forEach(function (c, k) {
      html += item('u' + k, 14 + k * (CW + GAP), n === 3 ? 70 : 80,
        '<div class="hd">' + NUMS[k] + ' ' + c.title + '</div>' +
        '<span class="chip ' + c.tone + ' taibyindust-m-type">' + c.tp + '</span>' + visual(c.vis) +
        '<div class="taibyindust-m-data"><i>データ</i>' + c.data.map(function (d) { return '<span>' + d + '</span>'; }).join('') + '</div>' +
        '<div class="taibyindust-m-val"><b>' + c.big + '</b><span>' + c.small + '</span></div>',
        { w: CW, cls: 'card taibyindust-card taibyindust-m-uc taibyindust-m-n' + n + ' ' + c.tone });
    });
    html += item('k', 14, 340, '<i class="taibyindust-m-lab">KPI</i>' + cfg.kpis.map(function (t) { return '<span class="chip blue">' + t + '</span>'; }).join(''), { w: 772, cls: 'taibyindust-m-row' }) +
      item('w', 14, 369, '<i class="taibyindust-m-lab">注意点</i>' + cfg.watch.map(function (t) { return '<span class="chip red">' + t + '</span>'; }).join(''), { w: 772, cls: 'taibyindust-m-row' }) +
      item('m', 0, 402, '<span>' + cfg.moral + '</span>', { w: 800, cls: 'moral' });
    var render = function (a, st) {
      var on = ['h'];
      if (st.indexOf('c') >= 0) on.push('ch');
      if (st.indexOf('k') >= 0) on.push('k');
      if (st.indexOf('w') >= 0) on.push('w');
      if (st.indexOf('m') >= 0) on.push('m');
      var lv = (st.match(/\d/g) || []).map(Number);
      cfg.cards.forEach(function (c, k) {
        var l = lv[k] || 0, u = id('u' + k);
        if (l) on.push('u' + k);
        a.rm(u, 'taibyindust-m-go taibyindust-m-l2 taibyindust-m-l3');
        if (l >= 1) a.add(u, 'taibyindust-m-go');
        if (l >= 2) a.add(u, 'taibyindust-m-l2');
        if (l >= 3) a.add(u, 'taibyindust-m-l3');
      });
      on = on.map(id);
      var off = all.filter(function (i) { return on.indexOf(i) < 0; });
      if (off.length) a.hide(off.join(' '));
      a.show(on.join(' '));
      cfg.chain.forEach(function (c, k) { a[st.indexOf('p') >= 0 && cfg.pain.indexOf(k) >= 0 ? 'add' : 'rm'](id('s' + k), 'taibyindust-m-pain'); });
    };
    return {
      level: 'mid', id: cfg.id, title: cfg.title, pillar: cfg.pillar, file: cfg.id + '.md', tag: cfg.tag,
      code: cfg.code.join('\n'), html: html,
      steps: cfg.steps.map(function (s, k) {
        var prev = k ? cfg.steps[k - 1].st : '';
        return { line: at.apply(null, s.line), say: s.say, wait: s.wait || 3600, run: function (a) {
          render(a, s.st);
          (s.st.match(/\d/g) || []).forEach(function (l, j) { if (l !== ((prev.match(/\d/g) || [])[j] || '0')) a.flash(id('u' + j)); });
        } };
      })
    };
  };

  var S = [];

  /* ======================= 1. Retail & E-commerce (Sakura Mart, fictional) ======================= */
  (function () {
    /* demand forecasting: fresh-food sales and waste */
    var FRESH_M = 2000, WASTE_OLD = 6.0, WASTE_NEW = 4.5;          /* ¥M a year; waste as % of fresh sales */
    var SAVE_M = FRESH_M * (WASTE_OLD - WASTE_NEW) / 100;
    var BENTO = [88, 74, 95, 81], FC = 79, FIXED = 100;              /* last four Mondays, forecast, old fixed order */
    /* recommendations: online shop */
    var VISITS = 1200000, CONV_OLD = 2.0, CONV_NEW = 2.2, AOV = 4500;
    var EXTRA_MONTH = VISITS * (CONV_NEW - CONV_OLD) / 100 * AOV;
    if (Math.round(SAVE_M) !== 30 || Math.round(EXTRA_MONTH) !== 10800000 || FC >= FIXED) throw new Error('retail-ecommerce: data');
    var code = [
      '# 小売・EC',
      '商品ごとの利益（廃棄と値下げを差し引く）',
      'バリューチェーン: 仕入 → 在庫 → 販売 → 配送 → 返品',
      '',
      '# お金が漏れる所',
      '- 在庫過多: 廃棄と値下げ',
      '- 在庫不足: 販売機会の損失',
      '- 買わずに去るオンライン訪問者',
      '',
      '# ① 需要予測（予測）',
      '- 商品・店舗・日ごとに予測',
      '- データ: POS 売上、カレンダー、天気、販促',
      '- 価値: 生鮮廃棄の削減、欠品の減少',
      '',
      '# ② 商品推薦（推薦）',
      '- 買い物客ごとに商品を順位付け',
      '- データ: クリック、過去の注文、商品カタログ',
      '- 価値: コンバージョン率と購入額の向上',
      '',
      '# KPI',
      '- 廃棄率、欠品率、予測誤差',
      '- コンバージョン率、平均注文額',
      '',
      '# 注意点',
      '- 店舗スタッフが予測を信頼する必要',
      '- 効果は A/B テストで証明'
    ];
    S.push(industry({
      key: 'ret', id: 'retail-ecommerce', title: '小売・EC', pillar: '小売', code: code,
      tag: '小売は商品ごとの利益が薄いため、AI は<b>廃棄の削減</b>と<b>来店あたりの販売増</b>で効果を出します。',
      kick: 'Sakura Mart · 120 店舗 + オンラインショップ',
      chain: ['仕入', '在庫', '販売', '配送', '返品'], pain: [1, 2],
      cards: [
        { title: '需要予測', tp: '予測', tone: 'blue',
          vis: { kind: 'bars', vals: BENTO.concat([FC]), max: FIXED, fc: true, line: FIXED, cap: '弁当の販売数（直近 4 回の月曜）→ 予測 <b>' + FC + '</b>（従来は固定 ' + FIXED + ')' },
          data: ['POS 売上', 'カレンダー', '天気', '販促'],
          big: '¥' + SAVE_M + 'M / 年', small: '廃棄 ' + WASTE_OLD.toFixed(1) + '% → ' + WASTE_NEW.toFixed(1) + '%、対象 ¥' + num(FRESH_M) + 'M の生鮮売上' },
        { title: '商品推薦', tp: '推薦', tone: 'purple',
          vis: { kind: 'rank', rows: [['トマトソース', '0.71', 1], ['パルメザン', '0.58'], ['オリーブオイル', '0.44']], cap: '買い物客がパスタを追加' },
          data: ['クリック', '過去の注文', '商品カタログ'],
          big: '+¥' + (EXTRA_MONTH / 1e6).toFixed(1) + 'M / 月', small: 'コンバージョン率 ' + CONV_OLD.toFixed(1) + '% → ' + CONV_NEW.toFixed(1) + '%、 ' + num(VISITS) + ' 訪問、購入額 ¥' + num(AOV) + ' の購入額' }
      ],
      kpis: ['廃棄率', '欠品率', '予測誤差', 'コンバージョン率', '注文額'],
      watch: ['スタッフの信頼', 'A/B テストで証明'],
      moral: '小売の AI は棚とかごで勝つ',
      steps: [
        { st: 'c', line: ['# 小売・EC', '商品ごとの利益（廃棄と値下げを差し引く）', 'バリューチェーン: 仕入 → 在庫 → 販売 → 配送 → 返品'],
          say: 'Sakura Mart は仕入先から買い、120 店舗とオンラインショップに在庫を置き、販売、配送、返品の受付を行います。各商品の<b>利益は薄い</b>です。' },
        { st: 'cp', line: ['# お金が漏れる所', '- 在庫過多: 廃棄と値下げ', '- 在庫不足: 販売機会の損失', '- 買わずに去るオンライン訪問者'],
          say: 'お金が漏れるのは<b>在庫</b>（多すぎれば廃棄、少なすぎれば販売機会の損失）と<b>販売</b>（オンライン訪問者の多くが買わずに去る）です。' },
        { st: 'cp1', line: ['# ① 需要予測（予測）', '- 商品・店舗・日ごとに予測'],
          say: 'ユースケース①: 商品・店舗・日ごとに<b>需要を予測</b>します。これまで店舗は毎週月曜に一律 ' + FIXED + ' 個の弁当を発注していましたが、予測は <b>' + FC + '</b> 個です。' },
        { st: 'cp2', line: ['- データ: POS 売上、カレンダー、天気、販促'],
          say: 'データ: <b>POS 売上</b>の履歴、カレンダー（祝日、給料日）、天気予報、予定された販促です。' },
        { st: 'cp3', line: ['- 価値: 生鮮廃棄の削減、欠品の減少'],
          say: '価値: 生鮮食品の廃棄率が ' + WASTE_OLD.toFixed(1) + '% → ' + WASTE_NEW.toFixed(1) + '%、対象 ¥' + num(FRESH_M) + 'M の売上で下がります。つまり <b>¥' + SAVE_M + 'M / 年</b>の効果です（欠品の減少は含みません）。' },
        { st: 'cp32', line: ['# ② 商品推薦（推薦）', '- 買い物客ごとに商品を順位付け', '- データ: クリック、過去の注文、商品カタログ'],
          say: 'ユースケース②: オンラインの<b>推薦</b>。買い物客がパスタを追加すると、モデルはトマトソースを首位にします。クリック、過去の注文、カタログから学習します。' },
        { st: 'cp33', line: ['- 価値: コンバージョン率と購入額の向上'],
          say: 'コンバージョン率が上がります: ' + CONV_OLD.toFixed(1) + '% → ' + CONV_NEW.toFixed(1) + '%、 ' + num(VISITS) + ' 訪問 / 月、購入額 ¥' + num(AOV) + ' で、<b>+¥' + (EXTRA_MONTH / 1e6).toFixed(1) + 'M / 月の売上増</b>です。', wait: 4000 },
        { st: 'cp33k', line: ['# KPI', '- 廃棄率、欠品率、予測誤差', '- コンバージョン率、平均注文額'],
          say: '小売の<b>KPI</b>で追跡します: 廃棄率と欠品率、予測誤差、コンバージョン率、平均注文額。' },
        { st: 'cp33kw', line: ['# 注意点', '- 店舗スタッフが予測を信頼する必要', '- 効果は A/B テストで証明'],
          say: '二つの落とし穴: 店舗スタッフは信頼できない予測を上書きしてしまいます。また、効果は<b>A/B テスト</b>で証明されて初めて本物です。' },
        { st: 'cp33kwm', line: ['商品ごとの利益（廃棄と値下げを差し引く）'],
          say: '小売の AI が勝つ場所は二つ: <b>棚</b>（適正在庫）と<b>かご</b>（来店あたりの購入増）です。', wait: 3400 }
      ]
    }));
  })();

  /* ======================= 2. Finance & Insurance (Aoba Financial, fictional) ======================= */
  (function () {
    var PAYS = 10000000, FRAUD_RATE = 0.05, AVG_FRAUD = 30000;   /* payments a month, % fraud, ¥ per fraud */
    var CATCH_RULES = 50, CATCH_MODEL = 70;                       /* % of fraud caught */
    var FRAUDS = PAYS * FRAUD_RATE / 100, LOSS = FRAUDS * AVG_FRAUD;
    var SAVED = LOSS * (CATCH_MODEL - CATCH_RULES) / 100;
    var CLAIMS = 8000, SIMPLE = 40, MIN_EACH = 45;                /* claims a month, % simple, handler minutes each */
    var HOURS = CLAIMS * SIMPLE / 100 * MIN_EACH / 60;
    if (FRAUDS !== 5000 || LOSS !== 150000000 || SAVED !== 30000000 || HOURS !== 2400) throw new Error('finance-insurance: data');
    var code = [
      '# 金融・保険',
      '利息、手数料、保険料で稼ぐ',
      '貸倒れ、不正、保険金請求で損をする',
      '',
      '# お金が漏れる所',
      '- カード決済の不正',
      '- 遅い手作業の請求処理',
      '',
      '# ① カード不正検知（検知）',
      '- 承認中に各決済をスコアリング',
      '- データ: ラベル付きの過去の決済、加盟店、端末',
      '- トレードオフ: 不正の捕捉増 vs 優良顧客のブロック',
      '',
      '# ② 請求の仕分け（自動化 + 生成）',
      '- 申請書と写真を読み、複雑さで仕分け',
      '- 単純な請求は自動で支払い',
      '- 複雑な請求: 担当者向けの要約',
      '',
      '# KPI',
      '- 不正損失、誤拒否',
      '- 請求処理時間、請求あたりのコスト',
      '',
      '# 注意点',
      '- 各判断を説明できること',
      '- モデルのドリフトとバイアスを監視'
    ];
    S.push(industry({
      key: 'fin', id: 'finance-insurance', title: '金融・保険', pillar: '金融', code: code,
      tag: '金融は信頼とリスクを売る業界なので、AI は<b>不正を止める</b>ことと<b>請求処理を速める</b>ことで効果を出します。',
      kick: 'Aoba Financial · カード決済 + 自動車保険',
      chain: ['集客', 'リスク評価', '取引', '請求', '報告'], pain: [2, 3],
      cards: [
        { title: 'カード不正検知', tp: '検知', tone: 'red',
          vis: { kind: 'dots', n: 28, bad: [6, 19], warn: [12], cap: '不正 2 件を検知、正常な決済 1 件を誤って保留' },
          data: ['ラベル付き決済', '加盟店', '端末', '位置情報'],
          big: '¥' + SAVED / 1e6 + 'M / 月', small: '回避した損失: 捕捉率 ' + CATCH_RULES + '% → ' + CATCH_MODEL + '%、対象 ¥' + LOSS / 1e6 + 'M' },
        { title: '請求の仕分け', tp: '自動化 + 生成', tone: 'amber',
          vis: { kind: 'flow', steps: ['読む', '仕分け', '支払う', '要約'], hit: 2, cap: '単純な請求は即時支払い、複雑な請求は要約' },
          data: ['請求書類', '写真', '約款', '過去の判断'],
          big: num(HOURS) + ' 時間 / 月', small: SIMPLE + '%、全 ' + num(CLAIMS) + ' 件の請求で省ける ' + MIN_EACH + ' 分の手作業' }
      ],
      kpis: ['不正損失', '誤拒否', '請求処理日数', '1 件あたりコスト'],
      watch: ['判断の説明', 'ドリフトとバイアス'],
      moral: '金融では、優良顧客をブロックせずに悪いケースを捕まえる',
      steps: [
        { st: 'c', line: ['# 金融・保険', '利息、手数料、保険料で稼ぐ', '貸倒れ、不正、保険金請求で損をする'],
          say: 'Aoba Financial はカード事業と自動車保険を営んでいます。<b>利息、手数料、保険料</b>で稼ぎ、貸倒れ、不正、保険金請求で損をします。' },
        { st: 'cp', line: ['# お金が漏れる所', '- カード決済の不正', '- 遅い手作業の請求処理'],
          say: '目立つ漏れは二つ: カード決済の<b>不正</b>と、スタッフの時間を使い顧客を苛立たせる<b>遅い手作業</b>の請求処理です。' },
        { st: 'cp1', line: ['# ① カード不正検知（検知）', '- 承認中に各決済をスコアリング'],
          say: 'ユースケース①: <b>不正の検知</b>。各決済は承認される一瞬の間にリスクスコアを付けられます。' },
        { st: 'cp2', line: ['- データ: ラベル付きの過去の決済、加盟店、端末'],
          say: '<b>ラベル付き</b>の過去の決済（不正か否か）に加え、加盟店、端末、場所から学習します。不正はまれです: ' + FRAUD_RATE + '%、全 ' + num(PAYS) + ' 件の決済。' },
        { st: 'cp3', line: ['- トレードオフ: 不正の捕捉増 vs 優良顧客のブロック'],
          say: 'モデルは不正の ' + CATCH_MODEL + '% を捕捉します（ルールでは ' + CATCH_RULES + '%）。損失は月に <b>¥' + SAVED / 1e6 + 'M</b> 減ります。ただし琥珀色の点に注目: 誠実な顧客がブロックされました。これがトレードオフです。', wait: 4200 },
        { st: 'cp31', line: ['# ② 請求の仕分け（自動化 + 生成）', '- 申請書と写真を読み、複雑さで仕分け'],
          say: 'ユースケース②: <b>請求の仕分け</b>。システムが申請書と写真を読み、保険契約を確認し、各請求を複雑さで仕分けます。' },
        { st: 'cp33', line: ['- 単純な請求は自動で支払い', '- 複雑な請求: 担当者向けの要約'],
          say: '単純な請求（' + SIMPLE + '%）は自動で支払われ、複雑な請求は生成された要約とともに担当者に回ります。これで月に <b>' + num(HOURS) + ' 時間</b>が空きます。', wait: 4000 },
        { st: 'cp33k', line: ['# KPI', '- 不正損失、誤拒否', '- 請求処理時間、請求あたりのコスト'],
          say: 'KPI は効果とそのコストを組にします: 不正損失<b>と</b>誤拒否、請求処理時間<b>と</b>請求あたりのコスト。' },
        { st: 'cp33kw', line: ['# 注意点', '- 各判断を説明できること', '- モデルのドリフトとバイアスを監視'],
          say: '規制当局と顧客は、拒否した決済や請求を<b>説明</b>すること、そしてモデルのドリフトや不公平なバイアスを監視することを求めます。' },
        { st: 'cp33kwm', line: ['貸倒れ、不正、保険金請求で損をする'],
          say: '金融での腕の見せ所は、<b>優良顧客をブロック</b>せずに<b>悪いケースを捕まえる</b>ことです。', wait: 3400 }
      ]
    }));
  })();

  /* ======================= 3. Healthcare (Minato General Hospital, fictional) ======================= */
  (function () {
    var SCANS = 300, URGENT = 3, WAIT_OLD = 4, WAIT_NEW = 0.5;      /* scans a day, % urgent, hours until read */
    var URG_N = SCANS * URGENT / 100;
    var PATIENTS = 20, MIN_SAVED = 6, DOCTORS = 40;                  /* per doctor per day */
    var MIN_DOC = PATIENTS * MIN_SAVED, HRS_ALL = MIN_DOC * DOCTORS / 60;
    if (URG_N !== 9 || MIN_DOC !== 120 || HRS_ALL !== 80) throw new Error('healthcare: data');
    var code = [
      '# 医療',
      '日本では公的保険により出来高払い',
      '医師の時間が最も希少な資源',
      '',
      '# 時間が漏れる所',
      '- 緊急の画像が長い待ち行列に',
      '- 医師が何時間も記録を書く',
      '',
      '# ① 画像トリアージ（検知）',
      '- 緊急所見の可能性がある画像にフラグ',
      '- 待ち行列の先頭へ移動',
      '- 診断は放射線科医が行う',
      '',
      '# ② 診療記録（生成）',
      '- 診察から記録の下書きを作成',
      '- 医師が確認して署名',
      '',
      '# KPI',
      '- 緊急画像の読影時間、見落とし',
      '- 診察あたりの記録作成時間',
      '',
      '# 注意点',
      '- 医療データには同意と配慮が必要',
      '- 診断ソフトは医療機器になり得る'
    ];
    S.push(industry({
      key: 'hc', id: 'healthcare', title: '医療', pillar: '医療', code: code,
      tag: '医療で希少なのは<b>臨床医の時間</b>です。AI は緊急のケースを早く見つけ、書く量を減らす手助けをします。',
      kick: 'Minato General Hospital · 医師 40 人',
      chain: ['予約', '診断', '治療', '記録', '経過観察'], pain: [1, 3],
      cards: [
        { title: '画像トリアージ', tp: '検知', tone: 'red',
          vis: { kind: 'rank', rows: [['スキャン 214 · 出血の疑い', '0.93', 1], ['スキャン 198', '0.12'], ['スキャン 201', '0.08']], cap: '緊急の可能性がある画像が列に割り込む' },
          data: ['専門医ラベル付き画像', '読影レポート', '装置の種類'],
          big: WAIT_OLD + ' h → ' + WAIT_NEW + ' h', small: '読影完了まで: 毎日 ' + URG_N + ' 件の緊急スキャン（' + URGENT + '%、全 ' + SCANS + '）' },
        { title: '診療記録', tp: '生成', tone: 'green',
          vis: { kind: 'doc', mark: '下書き · 医師が署名', cap: '診察から下書き' },
          data: ['診察の音声（同意あり）', '記録テンプレート', '医師の修正'],
          big: MIN_DOC + ' 分 / 医師 / 日', small: MIN_SAVED + ' 分短縮 × ' + PATIENTS + ' 人の患者; ' + HRS_ALL + ' h / 日、対象 ' + DOCTORS + ' 人の医師' }
      ],
      kpis: ['緊急画像の読影時間', '見落とし', '1 診療あたり記録時間'],
      watch: ['同意', '医療機器規制', '医師が判断'],
      moral: '医療の AI は臨床医に時間を与えるが、判断は奪わない',
      steps: [
        { st: 'c', line: ['# 医療', '日本では公的保険により出来高払い', '医師の時間が最も希少な資源'],
          say: 'Minato General は予約、診断、治療、記録、経過観察を行います。日本では医療は主に公的保険による<b>出来高払い</b>で、医師の時間が最も希少な資源です。', wait: 4000 },
        { st: 'cp', line: ['# 時間が漏れる所', '- 緊急の画像が長い待ち行列に', '- 医師が何時間も記録を書く'],
          say: '時間が漏れるのは<b>診断</b>（緊急の画像が通常の画像の列で何時間も待つ）と<b>記録</b>（記録作業が医師の夜を奪う）です。' },
        { st: 'cp1', line: ['# ① 画像トリアージ（検知）', '- 緊急所見の可能性がある画像にフラグ', '- 待ち行列の先頭へ移動'],
          say: 'ユースケース①: <b>画像トリアージ</b>。モデルが出血などの緊急所見の可能性がある画像にフラグを立て、読影の待ち行列の先頭に移します。' },
        { st: 'cp2', line: ['- 診断は放射線科医が行う'],
          say: 'スキャナーの種類をまたいで、<b>専門医がラベル付けした</b>画像から学習します。放射線科医は引き続きすべての画像を読影し、診断を下します。' },
        { st: 'cp3', line: ['# ① 画像トリアージ（検知）'],
          say: '価値は肝心な所でのスピードです。毎日 ' + URG_N + ' 件の緊急スキャンが約 <b>' + WAIT_NEW + ' h</b> で読影されます。以前は ' + WAIT_OLD + ' h.' },
        { st: 'cp31', line: ['# ② 診療記録（生成）', '- 診察から記録の下書きを作成'],
          say: 'ユースケース②: <b>診療記録</b>。患者の同意を得て診察を文字起こしし、病院の記録テンプレートに下書きします。' },
        { st: 'cp33', line: ['- 医師が確認して署名'],
          say: '医師が確認して署名します。患者ごとに ' + MIN_SAVED + ' 分の短縮 × ' + PATIENTS + ' 人で、医師 1 人あたり <b>' + MIN_DOC + ' 分</b> / 日、 ' + HRS_ALL + ' 時間が病院全体で生まれます。', wait: 4000 },
        { st: 'cp33k', line: ['# KPI', '- 緊急画像の読影時間、見落とし', '- 診察あたりの記録作成時間'],
          say: 'スピード<b>と</b>安全性を測ります: 緊急画像の読影時間、見落とし、診察あたりの記録時間。' },
        { st: 'cp33kw', line: ['# 注意点', '- 医療データには同意と配慮が必要', '- 診断ソフトは医療機器になり得る'],
          say: '医療データは要配慮個人情報で、同意が必要です。日本では、診断を支援するソフトウェアは薬機法上の<b>医療機器</b>として規制される場合があります。', wait: 4200 },
        { st: 'cp33kwm', line: ['医師の時間が最も希少な資源'],
          say: '医療の AI は<b>臨床医に時間を与えます</b>。判断を奪うものではありません。', wait: 3400 }
      ]
    }));
  })();

  /* ======================= 4. Manufacturing, Energy & Logistics ======================= */
  (function () {
    var STOPS = 12, HRS_STOP = 6, COST_HR = 2, AVOID = 50;          /* unplanned stops a year, hours each, ¥M an hour, % avoided */
    var PDM_M = STOPS * HRS_STOP * COST_HR * AVOID / 100;
    var VIB = [31, 33, 32, 38, 47, 58], LIMIT = 50, VMAX = 70;       /* weekly vibration (mm/s × 10), alarm level */
    var MWH_DAY = 400, ERR_OLD = 5, ERR_NEW = 3, YEN_MWH = 10000;    /* demand, forecast error %, ¥ per MWh off plan */
    var MWH_YEAR = MWH_DAY * 365, ENERGY_M = MWH_YEAR * (ERR_OLD - ERR_NEW) / 100 * YEN_MWH / 1e6;
    var LOAD = [52, 48, 61, 80, 92, 74], LMAX = 100;                 /* MW across the day */
    var TRUCKS = 40, KM = 180, SHORTER = 8, DAYS = 250;              /* km per truck per day, % shorter */
    var KM_DAY = TRUCKS * KM * SHORTER / 100, KM_YEAR = KM_DAY * DAYS;
    if (PDM_M !== 72 || Math.round(ENERGY_M * 10) !== 292 || KM_DAY !== 576 || KM_YEAR !== 144000 || VIB[VIB.length - 1] <= LIMIT) throw new Error('factory-energy-logistics: data');
    var code = [
      '# 製造・エネルギー・物流',
      '物理的資産: 機械、送配電網、トラック',
      '遊休・無駄な資産は毎時間コストを生む',
      '',
      '# ① 工場: 予知保全（予測）',
      '- 故障の数日前にセンサーが警告',
      '- データ: 振動、温度、故障記録',
      '- 他にも: カメラによる部品検査（検知）',
      '',
      '# ② エネルギー: 需要予測（予測）',
      '- 30 分コマごとに需要を予測',
      '- データ: 過去の需要、天気、カレンダー',
      '- 誤差が小さいほどインバランス費用も小さい',
      '',
      '# ③ 物流: 配送ルート計画',
      '- ルートを計画するのは ML ではなく最適化ソルバー',
      '- ML はそこに入力する所要時間を予測',
      '- ドライバーの労働時間上限で緊急性が増す',
      '',
      '# KPI',
      '- 計画外の停止時間、予測誤差',
      '- 配送あたりの km、定時率'
    ];
    S.push(industry({
      key: 'ops', id: 'factory-energy-logistics', title: '製造・エネルギー・物流', pillar: 'オペレーション', code: code,
      tag: 'お金が<b>機械、送配電網、トラック</b>にある所では、AI は資産を動かし続け、移動を減らすことで効果を出します。',
      kick: 'Hoshino Parts · Nagi Power · Tsubame Logistics',
      chain: ['製造', '電力', '輸送'], pain: [0, 1, 2],
      cards: [
        { title: '予知保全', tp: '予測', tone: 'blue',
          vis: { kind: 'bars', vals: VIB, max: VMAX, line: LIMIT, hot: [5], cap: '次の計画停止で修理' },
          data: ['振動', '温度', '故障記録'],
          big: '¥' + PDM_M + 'M / 年', small: AVOID + '%、全 ' + STOPS + ' 回の停止 × ' + HRS_STOP + ' h × ¥' + COST_HR + 'M / 時間' },
        { title: '需要予測', tp: '予測', tone: 'green',
          vis: { kind: 'bars', vals: LOAD, max: LMAX, fc: true, cap: '時間帯別の需要' },
          data: ['過去の需要', '天気', 'カレンダー'],
          big: '¥' + ENERGY_M.toFixed(1) + 'M / 年', small: '誤差 ' + ERR_OLD + '% → ' + ERR_NEW + '%、全 ' + num(MWH_YEAR) + ' MWh' },
        { title: '配送ルート計画', tp: '最適化 + 予測', tone: 'amber',
          vis: { kind: 'route', cap: '同じ配送先、短いルート' },
          data: ['注文', '住所', '所要時間'],
          big: num(KM_DAY) + ' km / 日', small: SHORTER + '% 短縮、トラック ' + TRUCKS + ' 台; ' + num(KM_YEAR) + ' km / 年' }
      ],
      kpis: ['計画外停止', '予測誤差', '配送あたり km', '定時率'],
      watch: ['センサーデータ品質', 'ドライバー労働時間上限'],
      moral: '資産を動かし続け、移動を減らす',
      steps: [
        { st: 'c', line: ['# 製造・エネルギー・物流', '物理的資産: 機械、送配電網、トラック', '遊休・無駄な資産は毎時間コストを生む'],
          say: '<b>物理的資産</b>の上に成り立つ三つの業界: Hoshino Parts は自動車部品を作り、Nagi Power は電力を供給し、Tsubame Logistics は荷物を配達します。' },
        { st: 'cp', line: ['遊休・無駄な資産は毎時間コストを生む'],
          say: '三社とも、資産が<b>遊休または無駄</b>になるとお金が漏れます: 止まったライン、悪いタイミングで買った電力、余分な km を走るトラック。' },
        { st: 'cp1', line: ['# ① 工場: 予知保全（予測）', '- 故障の数日前にセンサーが警告', '- データ: 振動、温度、故障記録'],
          say: 'ユースケース①: <b>予知保全</b>。プレス機の振動が三週間上昇し続け、警報ラインを超えました。故障後ではなく、次の計画停止で修理します。', wait: 4000 },
        { st: 'cp2', line: ['- 他にも: カメラによる部品検査（検知）'],
          say: 'センサーデータ<b>と</b>故障記録から学習します。工場ではよく二つ目のユースケースを加えます: 不良部品を<b>検知</b>するカメラです。' },
        { st: 'cp3', line: ['# ① 工場: 予知保全（予測）'],
          say: '計画外停止の回避: ' + AVOID + '%、全 ' + STOPS + ' 回 / 年（各' + HRS_STOP + ' h、¥' + COST_HR + 'M / 時間）で、価値は <b>¥' + PDM_M + 'M/年</b>です。' },
        { st: 'cp33', line: ['# ② エネルギー: 需要予測（予測）', '- 30 分コマごとに需要を予測', '- データ: 過去の需要、天気、カレンダー', '- 誤差が小さいほどインバランス費用も小さい'],
          say: 'ユースケース ②: 電力小売事業者が、過去の需要と天気から <b>30 分コマ</b> ごとの需要を予測します。誤差を ' + ERR_OLD + '% → ' + ERR_NEW + '% に下げると、インバランス費用を年間約 <b>¥' + ENERGY_M.toFixed(1) + 'M</b> 削減できます。', wait: 4400 },
        { st: 'cp333', line: ['# ③ 物流: 配送ルート計画', '- ルートを計画するのは ML ではなく最適化ソルバー', '- ML はそこに入力する所要時間を予測'],
          say: 'ユースケース ③: <b>配送ルート計画</b>。ルートそのものは機械学習ではなく最適化ソルバーが作ります。ML はソルバーが使う移動時間を予測します。ルートが ' + SHORTER + '% 短くなると、毎日 ' + num(KM_DAY) + ' km を削減できます。', wait: 4400 },
        { st: 'cp333k', line: ['- ドライバーの労働時間上限で緊急性が増す', '# KPI', '- 計画外の停止時間、予測誤差', '- 配送あたりの km、定時率'],
          say: '日本では 2024 年度に始まったトラック運転手の時間外労働の上限規制により、わずかな時間の削減も重要です。停止時間、予測誤差、配送あたりの km、定時率を追跡しましょう。', wait: 4200 },
        { st: 'cp333kw', line: ['- データ: 振動、温度、故障記録'],
          say: '要注意は<b>データ</b>です: センサーの緩みや故障記録の欠落は保全モデルを壊します。また、ルートは運転手の労働時間の上限を守る必要があります。' },
        { st: 'cp333kwm', line: ['物理的資産: 機械、送配電網、トラック'],
          say: 'お金が物理的な資産にある業界では、AI は資産を<b>止めずに動かし続け</b>、<b>移動を減らす</b>ことで成果を出します。', wait: 3400 }
      ]
    }));
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'retail-ecommerce': {
      facts: [
        ['POS データ', '販売時点の記録: 何が、どこで、いつ、いくらで売れたか。小売の需要予測の土台'],
        ['欠品', '顧客が欲しいときに商品が在庫切れの状態。売上を失い、顧客も失うことが多い'],
        ['値下げ', '定価では売れない在庫を処分するための値下げ'],
        ['コンバージョン率', '訪問のうち注文に至った割合'],
        ['平均注文額（AOV）', '売上を注文数で割った値'],
        ['A/B テスト', '訪問者の半分を無作為に選んで新バージョンを見せ、残り半分と比較する手法']
      ],
      pitfalls: [
        '意思決定は店舗別・日別なのに、チェーン全体で予測してしまう。',
        '販促や祝日を無視し、需要が無作為に「跳ねる」とモデルに学習させてしまう。',
        '売上の増加分を利益として数える。得られるのはその売上の粗利分。',
        'どうせ買われていた売れ筋商品ばかりを推薦する。'
      ],
      uses: [
        '予測を店舗の発注に変換する自動補充。例外はバイヤーが承認。',
        '夕方以降の生鮮食品の値下げ最適化。',
        'オンラインショップでの「この商品を買った人はこんな商品も」や個別化したメール配信。'
      ],
      interview: [
        { q: '推薦システムが価値を生むことを、どう証明しますか？',
          a: 'A/B テストを行います。訪問者を無作為に分け、片方のグループにだけ推薦を表示し、コンバージョン率と注文額を比較します。そのうえで増えた売上を粗利に換算します。' },
        { q: '生鮮食品が予測の最初の対象に向いているのはなぜですか？',
          a: '消費期限が短いため、誤差はどちらの方向でも高くつきます（廃棄か空の棚）。販売履歴は POS データにあり、結果は廃棄率と欠品率として簡単に測定できます。' }
      ]
    },
    'finance-insurance': {
      facts: [
        ['誤拒否', '正当な決済が不正の疑いでブロックされること。売上と顧客の信頼を失う'],
        ['クラス不均衡', '不正は決済のごく一部なので、正解率だけでは判断を誤る'],
        ['リアルタイムスコアリング', '承認処理の間に、モデルが一瞬で決済をスコアリングする'],
        ['ストレートスルー処理', '請求や取引を、手作業なしで最初から最後まで処理すること'],
        ['モデルドリフト', 'performance falls as fraud patterns or customer behaviour change'],
        ['説明可能性', 'モデルがなぜそのスコアを付けたかを説明できること']
      ],
      pitfalls: [
        '検知率だけを最適化し、多くの優良顧客をブロックしてしまう。',
        '古い不正ラベルで学習する。不正をする側は手口をすぐに変える。',
        '上限も無作為な人による監査もなしに保険金の支払いを自動化する。',
        '顧客が同意していないデータや、不公平な偏りを含むデータを使う。'
      ],
      uses: [
        '調査担当者向けに優先順位を付けたマネーロンダリング対策アラート。',
        '判断ごとに明確な理由を示す与信スコアリング。',
        '請求担当者向けの事故受付（初報）サマリーの生成。'
      ],
      interview: [
        { q: '不正検知モデルの正解率は 99.9% です。良いモデルでしょうか？',
          a: '必ずしもそうではありません。不正が決済の 0.05% なら、何も検知しないモデルでも正解率は 99.95% です。検知率（再現率）、適合率、誤拒否率を見ましょう。' },
        { q: '保険金支払いを自動化するとき、リスクをどう抑えますか？',
          a: '単純で少額の請求だけを自動化し、支払い上限を設け、無作為に抽出したサンプルを人が確認し、すべての判断を理由とともに記録し、不正率と苦情率を監視します。' }
      ]
    },
    'healthcare': {
      facts: [
        ['トリアージ', '緊急度で案件を並べ替え、最も緊急なものから対応すること'],
        ['臨床意思決定支援', '臨床医の判断を助けるツール。責任は臨床医に残る'],
        ['要配慮個人情報', '日本の個人情報保護法では病歴がこの機微な区分に入り、取得には原則として同意が必要'],
        ['薬機法', '医薬品と医療機器に関する日本の法律。一部の診断ソフトウェアは医療機器として規制される'],
        ['感度', '実際の陽性のうち検査で見つかる割合。トリアージでは緊急例の見逃しが高くつく']
      ],
      pitfalls: [
        'ある装置と病院の画像だけでテストし、ほかの病院に展開する。',
        '「正常」のスコアが高いことを理由に、臨床医が画像の読影を省いてしまう。',
        '患者の明確な同意なしに診察を録音する。',
        '削減時間だけを測り、安全面の結果を測らない。'
      ],
      uses: [
        '緊急所見の可能性がある胸部 X 線や頭部 CT を優先する。',
        '診察記録を下書きし、医師が署名するアンビエント記録。',
        '予約のオーバーブッキングを管理するための無断キャンセル予測。'
      ],
      interview: [
        { q: '画像トリアージで放射線科医が判断の輪に残るのはなぜですか？',
          a: 'モデルは所見を見逃したり誤検知を出したりします。診断を下し、その責任を負うのは臨床医でなければなりません。トリアージが変えるのは読影の順番であり、誰が決めるかではありません。' },
        { q: '記録の下書き機能を展開する前に、何を確認しますか？',
          a: '患者の同意、音声とテキストの保存場所、実際の診察での正確さ、医師が下書きをどう修正・署名するか、そして確認されないまま記録が保存されないことです。' }
      ]
    },
    'factory-energy-logistics': {
      facts: [
        ['予知保全', '故障後や固定スケジュールではなく、センサーデータから予測した故障に基づいて修理すること'],
        ['OEE', '設備総合効率: 稼働率 × 性能 × 品質'],
        ['30 分コマ', '日本では電力の需要と供給は 30 分単位で計画・精算される'],
        ['インバランス費用', '実際の需要が計画と異なったときに電力小売事業者が支払う費用'],
        ['配送計画問題', '最適化問題: 制約のもとで、すべての配送先を最少の km または時間で回る'],
        ['2024 年問題', '2024 年度からのトラック運転手の時間外労働の上限規制。配送能力が逼迫した']
      ],
      pitfalls: [
        '学習に使える故障記録がほとんどないまま故障モデルを作る。',
        '保全担当者が対応できないアラームや、誤報が多すぎるアラーム。',
        'ルート最適化ソルバーを「AI」と呼び、本当に必要な移動時間データを省いてしまう。',
        '本番でエネルギーモデルが見るのは過去の天気ではなく天気予報であることを忘れる。'
      ],
      uses: [
        '溶接、鋳物、プリント基板のカメラ検査。',
        '系統計画のための風力・太陽光発電量の予測。',
        '荷物の到着時間帯を予測し、顧客に知らせる。'
      ],
      interview: [
        { q: 'ルート最適化は機械学習ですか？',
          a: 'ほとんどの場合、違います。数理最適化（オペレーションズリサーチ）です。機械学習は移動時間や配達所要時間などの入力を予測することで役立ちます。' },
        { q: '予知保全の価値はどう見積もりますか？',
          a: '回避できた計画外停止の回数 × 停止ごとの時間 × 停止時間あたりのコストに修理費の削減を加え、センサー、モデル、追加の計画保全のコストを差し引きます。' }
      ]
    }
  });
})();
