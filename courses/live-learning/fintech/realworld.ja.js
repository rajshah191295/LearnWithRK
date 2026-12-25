/* FinTech & Digital Banking track: Real world lessons (level 'pro').
 * Japan's fintech market, a client case (a retailer launches a wallet), and an incident (the ledger does not match).
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; steps find their lines by key with N.at('key').
 * Every step paints its full end state, so a deep link or a jump lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * Market figures as published (METI, Immigration Services Agency), rounded. People, companies and other
 * figures are fictional examples. General education, not legal or financial advice.
 * CSS: core.css (shared kit classes ftk-) and realworld.css (ids and classes ftr-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  /* ---------- kit (the same block opens every level file) ---------- */
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var f = function (s) { var v = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return v[+k + 1]; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var num = function (v, d) { var s = (d ? v.toFixed(d) : String(Math.round(v))); return s.replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var yen = function (v) { return (v < 0 ? '−' : '') + '¥' + num(Math.abs(v)); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (html) { return '<div class="ftk-li">' + html + '</div>'; };
  var moral = function (id, text) { return I(id, 0, 400, '<span>' + text + '</span>', { w: 800, cls: 'moral ftk-moral hidden' }); };
  var sideBox = function (id) { return I(id, 506, 14, '', { w: 274, cls: 'card gray ftk-side hidden' }); };
  /* side panel: a heading and bullet lines */
  var side = function (a, id, title, lines) { a.text(id, hd(title) + lines.map(li).join('')); };
  /* notes panel: rows of [key, text]; N.code for the panel, N.at('k1', 'k2') -> [line indexes] */
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0) throw new Error('fintech ' + name + ': notes key not found: ' + arguments[k]);
          out.push(i);
        }
        return out;
      }
    };
  };
  /* show exactly the ids in `on` (space separated) among `all` */
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };
  /* draw exactly the wires in `on` among `all` */
  var wires = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
  };

  var S = [];

  /* ======================= 1. Japan's fintech market ======================= */
  var jm = notes('japan-fintech-market', [
    ['h1', '# 日本：キャッシュレス決済比率（経産省）'],
    ['tr', '2018 24.1% → 2024 42.8%'],
    ['goal', '2025年に 40% の目標を前倒しで達成。長期目標は 80%'],
    ['b1', ''],
    ['h2', '# 市場を形づくるもの'],
    ['pts', 'ポイント経済圏とコード（QR）決済'],
    ['sal', '2023年4月からデジタル給与払いが可能に'],
    ['api', '銀行 API。資金移動業者も全銀システムに参加可能'],
    ['cash', '現金もまだ大切：高齢の顧客、小さな店、災害'],
    ['b2', ''],
    ['h3', '# ケース：Wave Remit（架空）の日本参入'],
    ['sz', '在留外国人は約 380万人（2024年末）'],
    ['rev', '190,000 人 × 10 回 × ¥800 = ¥15.2億']
  ]);
  /* cashless ratio, % of private consumption (METI figures, rounded to 0.1) */
  var JM = [['2018', 24.1], ['2020', 29.7], ['2022', 36.0], ['2024', 42.8]], JM_GOAL = 40;
  var JM_RES = 3.8, JM_SHARE = 5, JM_TX = 10, JM_FEE = 800; /* residents in millions; share %; transfers a year; ¥ per transfer */
  var JM_USERS = Math.round(JM_RES * 1e6 * JM_SHARE / 100), JM_REV = JM_USERS * JM_TX * JM_FEE / 1e9;
  if (JM[3][1] <= JM_GOAL || JM[2][1] >= JM_GOAL || JM_USERS !== 190000 || Math.round(JM_REV * 100) !== 152) throw new Error('japan-fintech-market: data');
  var JM_BASE = 300, JM_PX = 5, JM_BX = 70, JM_DX = 100, JM_BW = 64;
  var JM_B = ids('ftr-jm-b', 4), JM_V = ids('ftr-jm-v', 4), JM_Y = ids('ftr-jm-y', 4), JM_T = ids('ftr-jm-t', 4), JM_K = ids('ftr-jm-k', 3);
  var JM_CHART = JM_B.concat(JM_V, JM_Y, ['ftr-jm-cap', 'ftr-jm-ax']).join(' ');
  var JM_ALL = JM_B.concat(JM_V, JM_Y, JM_T, JM_K, ['ftr-jm-cap', 'ftr-jm-ax', 'ftr-jm-goal', 'ftr-jm-gl', 'ftr-jm-side', 'ftr-jm-moral']);
  /* trend rows: [title, detail, tone] */
  var JM_TR = [
    ['ポイントとコード決済', '大手の通信・ネット企業グループが、自社ポイントと結びついたウォレットを運営', 'purple'],
    ['デジタル給与払い', '2023年4月から、労働者が同意すれば給与を指定ウォレットに受け取れる', 'green'],
    ['銀行のオープン API と全銀システム', 'アプリは API で口座にアクセス。資金移動業者も全銀に参加可能', 'blue'],
    ['現金もまだ大切', '高齢の顧客、小さな店、災害後の停電', 'amber']
  ];
  S.push({
    level: 'pro', id: 'japan-fintech-market', title: '日本のフィンテック市場', pillar: '日本市場', file: 'japan-market.md',
    tag: '日本は急速にキャッシュレス化していますが、そのやり方は独特です：<b>ポイント</b>、<b>コード決済</b>、信頼されるブランド、銀行との密接なつながり。',
    code: jm.code,
    html:
      I('ftr-jm-cap', 20, 14, '民間最終消費支出に占めるキャッシュレス決済の割合（%）', { w: 464, cls: 'ftk-cap hidden' }) +
      I('ftr-jm-ax', 40, JM_BASE, '', { w: 430, h: 2, cls: 'ftk-axis hidden' }) +
      JM.map(function (r, k) {
        var h = Math.round(r[1] * JM_PX), x = JM_BX + k * JM_DX;
        return I('ftr-jm-b' + k, x, JM_BASE - h, '', { w: JM_BW, h: h, cls: 'ftk-bar ' + (r[1] > JM_GOAL ? 'green' : 'blue') + ' hidden' }) +
          I('ftr-jm-v' + k, x - 8, JM_BASE - h + 8, r[1].toFixed(1) + '%', { w: JM_BW + 16, cls: 'ftk-lab ftr-in hidden' }) +
          I('ftr-jm-y' + k, x, JM_BASE + 8, r[0], { w: JM_BW, cls: 'ftk-lab hidden' });
      }).join('') +
      I('ftr-jm-goal', 40, JM_BASE - JM_GOAL * JM_PX, '', { w: 430, h: 2, cls: 'ftk-axis ftr-goal hidden' }) +
      I('ftr-jm-gl', 40, JM_BASE - JM_GOAL * JM_PX - 24, '2025年の目標：40%', { w: 160, cls: 'ftk-tag amber hidden' }) +
      JM_TR.map(function (r, k) {
        return I('ftr-jm-t' + k, 20, 20 + k * 66, '<i></i><span><b>' + r[0] + '</b><br>' + r[1] + '</span>', { w: 464, h: 58, cls: 'ftk-row ' + r[2] + ' hidden' });
      }).join('') +
      I('ftr-jm-k0', 20, 120, '<small>在留外国人</small><b>' + num(JM_RES * 1e6) + '</b><i>2024年末、約</i>', { w: 148, cls: 'ftk-kpi blue hidden' }) +
      I('ftr-jm-k1', 178, 120, '<small>シェア 5% での利用者</small><b>' + num(JM_USERS) + '</b><i>仮定</i>', { w: 148, cls: 'ftk-kpi purple hidden' }) +
      I('ftr-jm-k2', 336, 120, '<small>年間収益</small><b>' + f('{1}億円', JM_REV.toFixed(2), (JM_REV * 10).toFixed(1)) + '</b><i>' + f('{0} 回 × ¥{1}', JM_TX, JM_FEE) + '</i>', { w: 148, cls: 'ftk-kpi green hidden' }) +
      sideBox('ftr-jm-side') +
      moral('ftr-jm-moral', '日本では、信頼、ライセンス、提携先がペースを決める'),
    steps: [
      { line: jm.at('h1', 'tr'), say: f('日本の<b>キャッシュレス決済比率</b>（消費支出のうち現金以外で払われた割合）は、経産省の集計で 2018年の {0}% から 2024年には <b>{1}%</b> に上がりました。', JM[0][1], JM[3][1]), run: function (a) {
        side(a, 'ftr-jm-side', 'キャッシュレス比率', ['経産省：経済産業省。', 'カード、電子マネー、コード決済を民間の支出全体と比べる。',
          '今でもクレジットカードが圧倒的に大きい。']);
        paint(a, JM_ALL, JM_CHART + ' ftr-jm-side');
      }, wait: 4400 },
      { line: jm.at('goal'), say: '政府は <b>2025年までに 40%</b> を目標とし、2024年に超えました。長期目標は 80% で、達成すれば日本は世界でも有数のキャッシュレス国になります。', run: function (a) {
        side(a, 'ftr-jm-side', '日本にとって重要な理由', ['現金はコストが高い：ATM、現金輸送、レジでの計数。', '店は人手不足。キャッシュレスのレジは時間を節約する。']);
        paint(a, JM_ALL, JM_CHART + ' ftr-jm-goal ftr-jm-gl ftr-jm-side');
      }, wait: 4400 },
      { line: jm.at('h2', 'pts'), say: '<b>コード決済</b>（アプリの QR コードで払う方法）が最も速く伸びました。大きなウォレットは通信・ネット企業グループのもので、<b>ポイント</b>が顧客を自社の経済圏にとどめます。', run: function (a) {
        side(a, 'ftr-jm-side', 'ポイント経済圏', ['買い物、携帯料金、カード、投資でポイントがたまる。', '新規参入者は 1 つのアプリではなく、経済圏全体と競う。']);
        paint(a, JM_ALL, 'ftr-jm-t0 ftr-jm-side');
      }, wait: 4400 },
      { line: jm.at('sal'), say: '2023年4月から、労働者が同意すれば、雇用主は<b>指定を受けた資金移動業者の口座</b>に給与を払えます。ウォレットもメイン口座を争えるようになりました。', run: function (a) {
        side(a, 'ftr-jm-side', 'デジタル給与払い', ['給与を受け取れるのは指定を受けた事業者だけ。', '事業者が破綻しても残高を守るルールがある。', '今のところ普及はゆっくり。']);
        paint(a, JM_ALL, 'ftr-jm-t0 ftr-jm-t1 ftr-jm-side');
      }, wait: 4400 },
      { line: jm.at('api'), say: '銀行は登録済みのアプリに<b>オープン API</b> を提供します。2022年からは、資金移動業者も国内の銀行振込の仕組みである<b>全銀システム</b>に直接つなげるようになりました。', run: function (a) {
        side(a, 'ftr-jm-side', '決済インフラ', ['全銀システム：国内の銀行振込を支える仕組み。', '直接接続でコストと、特定の銀行への依存が減る。']);
        paint(a, JM_ALL, 'ftr-jm-t0 ftr-jm-t1 ftr-jm-t2 ftr-jm-side');
      }, wait: 4200 },
      { line: jm.at('cash'), say: 'それでも<b>現金はまだ大切</b>です：現金を好む高齢者は多く、手数料を避ける小さな店もあり、地震の後の停電ではカード端末が止まることがあります。', run: function (a) {
        side(a, 'ftr-jm-side', '日本の顧客が期待すること', ['非常に高い品質と信頼性。', 'わかりやすい日本語のサポート、電話も。', '信頼できるブランドと提携先。']);
        paint(a, JM_ALL, JM_T.join(' ') + ' ftr-jm-side');
      }, wait: 4200 },
      { line: jm.at('h3', 'sz'), say: f('ケース：架空の海外送金アプリ Wave Remit が日本を調べています。在留外国人は約 <b>{0}</b> 人。シェア 5% なら利用者は {1} 人です。', num(JM_RES * 1e6), num(JM_USERS)), run: function (a) {
        side(a, 'ftr-jm-side', '市場規模の見積もり', ['市場レポートからではなく、人から始める。', '仮定には印をつけ、検証できるようにする。']);
        paint(a, JM_ALL, 'ftr-jm-k0 ftr-jm-k1 ftr-jm-side');
      }, wait: 4400 },
      { line: jm.at('rev'), say: f('年 {0} 回、1 回 ¥{1} なら、年間収益は約 <b>{2}百万円</b>。それを得るには、Wave にライセンスと現地の提携先が必要です。', JM_TX, JM_FEE, num(JM_REV * 1000)), run: function (a) {
        side(a, 'ftr-jm-side', 'Wave Remit の計画', ['資金移動業（第二種）として登録。', '提携銀行に円の口座を持つ。', '在留カードでの eKYC、多言語サポート。']);
        paint(a, JM_ALL, JM_K.join(' ') + ' ftr-jm-side');
      }, wait: 4400 },
      { line: jm.at('h1', 'goal', 'sz'), say: '日本は忍耐に報いる市場です：信頼を築き、ライセンスを正しく取り、顧客がすでに知っている企業と組めば、市場は大きい。', run: function (a) {
        side(a, 'ftr-jm-side', '参入チェックリスト', ['ライセンスと AML の体制。', '銀行と経済圏の提携先。', '初日から日本語の UX とサポート。']);
        paint(a, JM_ALL, JM_K.join(' ') + ' ftr-jm-side ftr-jm-moral');
      }, wait: 4200 }
    ]
  });

  /* ======================= 2. Case: an embedded wallet for a retailer ======================= */
  var wc = notes('embedded-wallet-case', [
    ['h1', '# 顧客：Hikari Mart（架空のスーパー）'],
    ['goal', 'アプリ会員 300万人 · カード手数料を減らし、ロイヤルティを高める'],
    ['lic', 'Hikari だけでチャージして支払う → 前払式ウォレット'],
    ['opt', 'プラットフォーム提携：18 か月ではなく 6 か月'],
    ['b1', ''],
    ['h2', '# ビジネスケース（年間）'],
    ['ben', '節約できるカード手数料：¥1,350M'],
    ['cost', 'プラットフォーム ¥144M · ポイント ¥450M · 運用 ¥200M'],
    ['net', '純効果 ¥556M · 保全額 ¥900M'],
    ['b2', ''],
    ['h3', '# 計画とリスク'],
    ['ph', 'フェーズ1 ウォレット → 2 銀行チャージ、後払い → 3 オファー'],
    ['rk', 'チャージの不正 · レジでの障害 · プライバシー']
  ]);
  var WC_MEM = 3000000, WC_ADOPT = 10, WC_SPEND = 25000, WC_FEE_BP = 150, WC_PTS_BP = 50;
  var WC_PLAT_SETUP = 150, WC_PLAT_PER = 40, WC_OPS = 200, WC_BAL = 6000; /* ¥ million; ¥ per wallet a month; ¥ million a year; ¥ average balance */
  var WC_W = WC_MEM * WC_ADOPT / 100;
  var WC_MOVED = WC_W * WC_SPEND / 1e6;           /* ¥ million a month moved to the wallet */
  var WC_BEN = WC_MOVED * 12 * WC_FEE_BP / 10000;  /* ¥ million a year */
  var WC_PLAT = WC_W * WC_PLAT_PER * 12 / 1e6, WC_PTS = WC_MOVED * 12 * WC_PTS_BP / 10000;
  var WC_NET = WC_BEN - WC_PLAT - WC_PTS - WC_OPS;
  var WC_UNUSED = WC_W * WC_BAL / 1e6, WC_DEP = WC_UNUSED / 2;
  var WC_PAYBACK = Math.ceil(WC_PLAT_SETUP / (WC_NET / 12));
  if (WC_W !== 300000 || WC_MOVED !== 7500 || WC_BEN !== 1350 || WC_PLAT !== 144 || WC_PTS !== 450 || WC_NET !== 556 || WC_UNUSED !== 1800 ||
    WC_DEP !== 900 || WC_PAYBACK !== 4) throw new Error('embedded-wallet-case: data');
  /* business case rows: [label, ¥ million a year, tone] */
  var WC_BC = [['節約できるカード手数料（移った利用額の 1.5%）', WC_BEN, 'green'], ['プラットフォーム手数料（1 ウォレット月 ¥40）', -WC_PLAT, 'gray'],
    ['ポイント（ウォレット利用額の 0.5%）', -WC_PTS, 'purple'], ['運用とサポート', -WC_OPS, 'gray'], ['純効果', WC_NET, 'blue']];
  var WC_PH = [['フェーズ1 · 0〜6 か月', 'アプリ内の前払式ウォレットとポイント'], ['フェーズ2 · 7〜12 か月', 'API で銀行からチャージ · 提携先経由の後払い'],
    ['フェーズ3 · 13〜18 か月', '同意を得た購買データによる個別オファー']];
  var WC_RK = [['盗難カードによるチャージの不正', '上限、カードの確認、新規利用者は待機時間'], ['レジでの障害', 'レジでカード払いに切り替える'],
    ['購買データのプライバシー', '個人情報保護法に沿った同意と利用目的'], ['400 店舗のスタッフ', '研修と 1 枚のガイド']];
  var wcM = function (v) { return (v < 0 ? '−' : '+') + '¥' + num(Math.abs(v)) + 'M'; };
  var WC_K = ids('ftr-wc-k', 3), WC_R = ids('ftr-wc-r', 5), WC_P = ids('ftr-wc-p', 3), WC_X = ids('ftr-wc-x', 4);
  var WC_ALL = WC_K.concat(WC_R, WC_P, WC_X, ['ftr-wc-lic', 'ftr-wc-o0', 'ftr-wc-o1', 'ftr-wc-dep', 'ftr-wc-side', 'ftr-wc-moral']);
  var WC_TOP = WC_K.join(' ') + ' ftr-wc-side';
  S.push({
    level: 'pro', id: 'embedded-wallet-case', title: 'ケース：小売業がウォレットを始める', pillar: '顧客プロジェクト', file: 'wallet-case.md',
    tag: 'スーパーのチェーンが自社のウォレットを欲しがっています。コンサルタントのように進めましょう：<b>ライセンス</b>、<b>自社開発か提携か</b>、<b>ビジネスケース</b>、計画とリスク。',
    code: wc.code,
    html:
      I('ftr-wc-k0', 20, 14, '<small>アプリ会員</small><b>' + num(WC_MEM) + '</b><i>Hikari Mart</i>', { w: 148, cls: 'ftk-kpi gray hidden' }) +
      I('ftr-wc-k1', 178, 14, '<small>10% のウォレット</small><b>' + num(WC_W) + '</b><i>1 年目の目標</i>', { w: 148, cls: 'ftk-kpi blue hidden' }) +
      I('ftr-wc-k2', 336, 14, '<small>移る利用額 / 月</small><b>' + f('{1}億円', WC_MOVED / 1000, WC_MOVED / 100) + '</b><i>' + f('1 人 {0}', yen(WC_SPEND)) + '</i>', { w: 148, cls: 'ftk-kpi green hidden' }) +
      I('ftr-wc-lic', 20, 124, 'Hikari だけでチャージして支払い、現金化なし → <b>前払式支払手段</b>', { w: 464, cls: 'ftk-tag green hidden' }) +
      I('ftr-wc-o0', 20, 182, '<i></i><span><b>自社で開発</b><br>18 か月 · 約 ¥600M · コンプライアンスも自社</span><b>✗</b>', { w: 464, h: 50, cls: 'ftk-row gray hidden' }) +
      I('ftr-wc-o1', 20, 240, '<i></i><span><b>前払式プラットフォームと提携</b><br>' + f('6 か月 · 初期 ¥{0}M + 1 ウォレット月 ¥{1}', WC_PLAT_SETUP, WC_PLAT_PER) + '</span><b>✓</b>', { w: 464, h: 50, cls: 'ftk-row green hidden' }) +
      WC_BC.map(function (r, k) {
        return I('ftr-wc-r' + k, 20, 120 + k * 42, '<i></i><span>' + r[0] + '</span><b>' + wcM(r[1]) + '</b>', { w: 464, h: 36, cls: 'ftk-row ' + r[2] + ' hidden' + (k === 4 ? ' ftr-strong' : '') });
      }).join('') +
      I('ftr-wc-dep', 20, 336, f('未使用残高 ¥{0}M → 少なくとも <b>¥{1}M</b> を保全（現金、保証、信託）', num(WC_UNUSED), WC_DEP), { w: 464, cls: 'ftk-tag amber hidden' }) +
      WC_PH.map(function (r, k) { return I('ftr-wc-p' + k, 20 + k * 158, 124, '<b>' + r[0] + '</b><small>' + r[1] + '</small>', { w: 148, h: 120, cls: 'ftk-box ' + ['green', 'blue', 'purple'][k] + ' hidden' }); }).join('') +
      WC_RK.map(function (r, k) { return I('ftr-wc-x' + k, 20, 124 + k * 52, '<i></i><span><b>' + r[0] + '</b><br>' + r[1] + '</span>', { w: 464, h: 46, cls: 'ftk-row red hidden' }); }).join('') +
      sideBox('ftr-wc-side') +
      moral('ftr-wc-moral', 'ウォレットは金融商品：ライセンス、提携先、数字、リスク'),
    steps: [
      { line: wc.at('h1', 'goal'), say: f('架空のスーパーチェーン Hikari Mart のアプリ会員は {0} 人。<b>カード手数料を減らし</b>、買い物客の定着を高めるためにウォレットを求めています。', num(WC_MEM)), run: function (a) {
        side(a, 'ftr-wc-side', '依頼内容', ['目標：決済コストを下げ、来店回数を増やす。', '予算と時期：このプロジェクトで決める。', 'ディスカバリーはあなたが主導する。']);
        paint(a, WC_ALL, 'ftr-wc-k0 ftr-wc-side');
      }, wait: 4200 },
      { line: wc.at('lic'), say: 'ディスカバリーの結果、顧客は Hikari だけでチャージして支払いたく、<b>現金化は不要</b>とわかりました。これは最も軽いライセンスである<b>前払式</b>ウォレットに合います。', run: function (a) {
        side(a, 'ftr-wc-side', 'まずライセンス', ['現金化なし、友だちへの送金なし：資金移動業は不要。', 'Hikari は前払式の発行者として届け出る。']);
        paint(a, WC_ALL, 'ftr-wc-k0 ftr-wc-side ftr-wc-lic');
      }, wait: 4200 },
      { line: wc.at('opt'), say: '自社開発か提携か？ <b>前払式プラットフォームの提携先</b>は台帳、アプリの部品、コンプライアンスの道具をそろえており、18 か月ではなく 6 か月で始められます。', run: function (a) {
        side(a, 'ftr-wc-side', '自社開発か提携か', ['Hikari の強みは小売で、台帳の運用ではない。', '提携先の稼働実績と、契約終了時の条件を確かめる。', '顧客データとブランドは自社に残す。']);
        paint(a, WC_ALL, 'ftr-wc-k0 ftr-wc-side ftr-wc-lic ftr-wc-o0 ftr-wc-o1');
      }, wait: 4400 },
      { line: wc.at('h2', 'ben'), say: f('会員 {0} 人がそれぞれ月 {1} をカードからウォレットへ移すと、月 {2}百万円。カード手数料 1.5% の節約は年 <b>¥{3}M</b> の価値です。', num(WC_W), yen(WC_SPEND), num(WC_MOVED), num(WC_BEN)), run: function (a) {
        side(a, 'ftr-wc-side', '効果', [f('{0} × {1} × 12 × 1.5% = ¥{2}M.', num(WC_W), num(WC_SPEND), num(WC_BEN)), '主な節約はカード手数料。ロイヤルティはおまけ。']);
        paint(a, WC_ALL, WC_TOP + ' ftr-wc-r0');
      }, wait: 4600 },
      { line: wc.at('cost'), say: f('コスト：プラットフォーム手数料 ¥{0}M、ウォレットを魅力的にするポイント ¥{1}M、運用 ¥{2}M（いずれも年間）。', WC_PLAT, WC_PTS, WC_OPS), run: function (a) {
        side(a, 'ftr-wc-side', 'コスト', ['最大のコストはポイント：率を試す。', '運用：サポート、照合、金融庁への定期報告。']);
        paint(a, WC_ALL, WC_TOP + ' ftr-wc-r0 ftr-wc-r1 ftr-wc-r2 ftr-wc-r3');
      }, wait: 4400 },
      { line: wc.at('net'), say: f('純効果は年 <b>¥{0}M</b> で、初期費用 ¥{1}M は約 {2} か月で回収できます。ただし未使用残高 ¥{3}M は保全が必要です。', WC_NET, WC_PLAT_SETUP, WC_PAYBACK, num(WC_UNUSED)), run: function (a) {
        side(a, 'ftr-wc-side', '資金の計画', [f('¥{0}M の半分 = <b>¥{1}M</b>。', num(WC_UNUSED), WC_DEP), '銀行保証は手数料がかかるが、現金を自由に使える。', 'CFO に両方の選択肢を示す。']);
        paint(a, WC_ALL, WC_TOP + ' ' + WC_R.join(' ') + ' ftr-wc-dep');
        a.flash('ftr-wc-r4');
      }, wait: 4600 },
      { line: wc.at('h3', 'ph'), say: '計画は<b>3 つのフェーズ</b>で進み、それぞれに実行可否の判断があります：ウォレットの開始、銀行チャージと後払いの追加、そして個別オファー。', run: function (a) {
        side(a, 'ftr-wc-side', 'フェーズ', ['フェーズ2 でお金をかける前に、フェーズ1 で利用の広がりを示す。', '後払いは Hikari 自身ではなく、ライセンスを持つ提携先を通じて提供する。']);
        paint(a, WC_ALL, WC_TOP + ' ' + WC_P.join(' '));
      }, wait: 4400 },
      { line: wc.at('rk'), say: '主な<b>リスク</b>と、それぞれの担当者と対策：チャージの不正、レジでの障害、購買データのプライバシー、スタッフの準備。', run: function (a) {
        side(a, 'ftr-wc-side', 'リスク管理表', ['影響と発生可能性でそれぞれ評価する。', '開始前にレジでの障害を予行演習する。', '2 週間ごとに管理表を見直す。']);
        paint(a, WC_ALL, WC_TOP + ' ' + WC_X.join(' '));
      }, wait: 4400 },
      { line: wc.at('h1', 'net', 'ph'), say: '運営委員会はフェーズ1 を承認しました。学ぶべきは作業の順番です：<b>ライセンス、提携先、数字、リスク</b>。', run: function (a) {
        side(a, 'ftr-wc-side', '成果物', ['弁護士の確認を受けたライセンスのメモ。', '提携先の候補リストと評価表。', 'ビジネスケース、フェーズ計画、リスク管理表。']);
        paint(a, WC_ALL, WC_TOP + ' ' + WC_P.join(' ') + ' ftr-wc-moral');
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. Incident: the ledger does not match ======================= */
  var lb = notes('ledger-break-incident', [
    ['h1', '# Kumo Rails（架空の BaaS）· 毎日の照合'],
    ['src', '台帳の合計 = 銀行の預かり金口座 = 処理会社のファイル'],
    ['brk', '差異：台帳が銀行より ¥720,000 多い'],
    ['b1', ''],
    ['h2', '# 対応'],
    ['sev', '06:20 Sev 2 を宣言 · 07:00 提携銀行に連絡'],
    ['mat', '1,240,000 件が一致 · 36 件が不一致'],
    ['rc', '根本原因：べき等キーなしで返金を再試行'],
    ['fix', '訂正仕訳で直し、削除しない · Kumo が ¥96,000 を負担'],
    ['com', '顧客にわかりやすく伝え、銀行に報告'],
    ['b2', ''],
    ['h3', '# ポストモーテムの対策'],
    ['act', 'べき等キー · 毎時の照合 · どんな差異にもアラート']
  ]);
  var LB_LED = 2450000000, LB_BANK = 2449280000, LB_REF = 40000, LB_DUP = 18, LB_MATCH = 1240000;
  var LB_FILE = [90, 3600000], LB_LEDREF = [108, 4320000], LB_SHORT = 96000, LB_SHORT_N = 3;
  var LB_DIFF = LB_LED - LB_BANK, LB_AFTER = LB_LED - LB_DIFF + LB_SHORT;
  if (LB_DIFF !== LB_DUP * LB_REF || LB_LEDREF[0] - LB_FILE[0] !== LB_DUP || LB_LEDREF[1] - LB_FILE[1] !== LB_DIFF || LB_SHORT > LB_SHORT_N * LB_REF ||
    LB_AFTER !== LB_BANK + LB_SHORT || LB_DIFF !== 720000) throw new Error('ledger-break-incident: data');
  /* timeline: [time, event] */
  var LB_TL = [['06:00', '照合ジョブが差異を検知'], ['06:20', 'Sev 2 を宣言 · インシデント責任者を指名'], ['07:00', '提携銀行に連絡'],
    ['09:30', '根本原因を特定'], ['11:00', '訂正仕訳を記帳'], ['15:00', '顧客と銀行に報告']];
  var LB_ACT = [['お金を動かすすべての呼び出しにべき等キー', 'engineering'], ['照合は 1 日 1 回ではなく毎時', 'finance ops'],
    ['¥0 を超えるどんな差異にもアラート', 'finance ops'], ['リリースごとにタイムアウトと再試行をテスト', 'QA']];
  var LB_X = [20, 178, 336];
  var LB_S = ids('ftr-lb-s', 3), LB_T = ids('ftr-lb-t', 6), LB_K = ids('ftr-lb-k', 3), LB_C = ids('ftr-lb-c', 3), LB_F = ids('ftr-lb-f', 3), LB_A = ids('ftr-lb-a', 4);
  var LB_ALL = LB_S.concat(LB_T, LB_K, LB_C, LB_F, LB_A, ['ftr-lb-alert', 'ftr-lb-ok', 'ftr-lb-side', 'ftr-lb-moral']);
  var LB_TOP = LB_S.join(' ') + ' ftr-lb-side';
  /* fixed = after the correction: ledger and bank agree */
  var lbSet = function (a, fixed) {
    a.text('ftr-lb-s0', '<small>台帳の合計</small><b>' + yen(fixed ? LB_AFTER : LB_LED) + '</b><i>' + f('返金：{0} 件 · {1}', fixed ? LB_FILE[0] : LB_LEDREF[0], yen(fixed ? LB_FILE[1] : LB_LEDREF[1])) + '</i>');
    a.text('ftr-lb-s1', '<small>銀行の預かり金口座</small><b>' + yen(fixed ? LB_AFTER : LB_BANK) + '</b><i>' + (fixed ? f('¥{0} 入金後', num(LB_SHORT)) : '明細、05:00 時点') + '</i>');
    tone(a, 'ftr-lb-s0', fixed ? 'green' : 'red'); tone(a, 'ftr-lb-s1', fixed ? 'green' : 'amber');
  };
  var lbTL = function (n) { return LB_T.slice(0, n).join(' '); };
  S.push({
    level: 'pro', id: 'ledger-break-incident', title: 'インシデント：台帳が合わない', pillar: '運用', file: 'ledger-incident.md',
    tag: 'BaaS では、台帳が誰のお金かを示し、銀行がそのお金を預かります。両者が<b>合わない</b>ことは、最も深刻なインシデントです。',
    code: lb.code,
    html:
      I('ftr-lb-s0', LB_X[0], 14, '', { w: 148, cls: 'ftk-kpi red hidden ftr-src' }) +
      I('ftr-lb-s1', LB_X[1], 14, '', { w: 148, cls: 'ftk-kpi amber hidden ftr-src' }) +
      I('ftr-lb-s2', LB_X[2], 14, '<small>処理会社の精算ファイル</small><b>' + f('返金 {0} 件', LB_FILE[0]) + '</b><i>' + yen(LB_FILE[1]) + '</i>', { w: 148, cls: 'ftk-kpi gray hidden ftr-src' }) +
      I('ftr-lb-alert', 20, 124, '<span>' + f('差異：台帳が銀行のお金より <b>{0}</b> 多い', yen(LB_DIFF)) + '</span>', { w: 464, h: 44, cls: 'ftk-alert hidden' }) +
      I('ftr-lb-ok', 20, 124, '台帳と銀行が再び一致 ✓', { w: 464, cls: 'ftk-tag green hidden' }) +
      LB_TL.map(function (r, k) { return I('ftr-lb-t' + k, 20, 180 + k * 36, '<b>' + r[0] + '</b><span>' + r[1] + '</span>', { w: 464, h: 30, cls: 'ftk-row ' + (k < 3 ? 'amber' : 'blue') + ' hidden' }); }).join('') +
      I('ftr-lb-k0', LB_X[0], 182, '<small>一致した記帳</small><b>' + num(LB_MATCH) + '</b>', { w: 148, cls: 'ftk-kpi green hidden' }) +
      I('ftr-lb-k1', LB_X[1], 182, '<small>不一致</small><b>' + LB_DUP * 2 + '</b><i>台帳側</i>', { w: 148, cls: 'ftk-kpi red hidden' }) +
      I('ftr-lb-k2', LB_X[2], 182, '<small>重複した返金</small><b>' + f('{0} × {1}', LB_DUP, yen(LB_REF)) + '</b>', { w: 148, cls: 'ftk-kpi red hidden' }) +
      I('ftr-lb-c0', 20, 290, 'POST /refunds → タイムアウト', { w: 140, cls: 'ftk-tag amber hidden' }) +
      I('ftr-lb-c1', 172, 290, '再試行、キーなし', { w: 140, cls: 'ftk-tag amber hidden' }) +
      I('ftr-lb-c2', 324, 290, '返金を二重に記帳', { w: 160, cls: 'ftk-tag red hidden' }) +
      I('ftr-lb-f0', 20, 182, '<i></i><span>' + f('重複した {0} 件の入金を訂正仕訳で打ち消す', LB_DUP) + '</span>', { w: 464, h: 40, cls: 'ftk-row blue hidden' }) +
      I('ftr-lb-f1', 20, 230, '<i></i><span>' + f('{0} 口座：残高を修正するだけ', LB_DUP - LB_SHORT_N) + '</span>', { w: 464, h: 40, cls: 'ftk-row green hidden' }) +
      I('ftr-lb-f2', 20, 278, '<i></i><span>' + f('{0} 口座はすでに使っていた：Kumo が {1} を入れる', LB_SHORT_N, yen(LB_SHORT)) + '</span>', { w: 464, h: 40, cls: 'ftk-row amber hidden' }) +
      LB_ACT.map(function (r, k) { return I('ftr-lb-a' + k, 20, 180 + k * 50, '<i></i><span>' + r[0] + '</span><em>' + r[1] + '</em>', { w: 464, h: 44, cls: 'ftk-row green hidden' }); }).join('') +
      sideBox('ftr-lb-side') +
      moral('ftr-lb-moral', 'BaaS では、台帳こそがプロダクト'),
    steps: [
      { line: lb.at('h1', 'src'), say: '架空の BaaS プラットフォーム Kumo Rails は毎朝、3 つの数字が一致するか確かめます：自社の<b>台帳</b>、提携銀行の<b>預かり金口座</b>、カード処理会社のファイル。', run: function (a) {
        lbSet(a, false); tone(a, 'ftr-lb-s0', 'blue'); tone(a, 'ftr-lb-s1', 'blue');
        side(a, 'ftr-lb-side', '照合（リコンシリエーション）', ['台帳：各顧客が持つ額。', '銀行：顧客のために預かる実際のお金。', '処理会社：昨日実際に精算された額。']);
        paint(a, LB_ALL, LB_TOP);
      }, wait: 4400 },
      { line: lb.at('brk'), say: f('今日は一致しません。台帳では、顧客が銀行の保有額より {0} 多く持っていることになっています。全員が引き出せば、誰かが足りなくなります。', yen(LB_DIFF)), run: function (a) {
        lbSet(a, false);
        side(a, 'ftr-lb-side', '深刻な理由', ['信託として預かる顧客のお金である。', '提携銀行とその規制当局が最も気にかける。', '小さな差異が大きなバグを隠していることが多い。']);
        paint(a, LB_ALL, LB_TOP + ' ftr-lb-alert');
      }, wait: 4400 },
      { line: lb.at('h2', 'sev'), say: 'オンコールのエンジニアが <b>Sev 2</b> のインシデントを宣言します。インシデント責任者が指揮し、契約どおり 1 時間以内に提携銀行に連絡します。', run: function (a) {
        lbSet(a, false);
        side(a, 'ftr-lb-side', '役割', ['インシデント責任者：決定し、時間を管理する。', '調査担当：財務オペレーションとエンジニアリング。', '連絡担当：銀行と顧客への窓口を 1 人に。']);
        paint(a, LB_ALL, LB_TOP + ' ftr-lb-alert ' + lbTL(3));
      }, wait: 4400 },
      { line: lb.at('mat'), say: f('記帳を 1 件ずつ照合：{0} 件が一致し、{1} 件が不一致。台帳に<b>2 回</b>現れる {3} の返金 {2} 件です。', num(LB_MATCH), LB_DUP * 2, LB_DUP, yen(LB_REF)), run: function (a) {
        lbSet(a, false);
        side(a, 'ftr-lb-side', '範囲を絞る', [f('ファイル：返金 {0} 件。台帳：{1} 件。', LB_FILE[0], LB_LEDREF[0]), f('{0} × {1} = {2}：差異の全額。', LB_DUP, yen(LB_REF), yen(LB_DIFF))]);
        paint(a, LB_ALL, LB_TOP + ' ftr-lb-alert ' + LB_K.join(' '));
      }, wait: 4400 },
      { line: lb.at('rc'), say: '根本原因：処理会社への返金の呼び出しが<b>タイムアウト</b>したので、Kumo が再試行しました。<b>べき等キー</b>がなかったため、台帳は再試行を新しい返金と区別できませんでした。', run: function (a) {
        lbSet(a, false);
        side(a, 'ftr-lb-side', 'べき等キー', ['リクエストごとに送る一意の ID。', '同じキーが 2 回来たら「同じリクエスト」：1 回だけ実行する。', '実は最初のリクエストは成功していた。']);
        paint(a, LB_ALL, LB_TOP + ' ftr-lb-alert ' + LB_K.join(' ') + ' ' + LB_C.join(' '));
      }, wait: 4600 },
      { line: lb.at('fix'), say: f('修正は<b>訂正仕訳</b>で行い、削除はしないので履歴が残ります。{0} 人の顧客はすでに余分なお金を使っていたため、Kumo が自ら {1} を入れます。', LB_SHORT_N, yen(LB_SHORT)), run: function (a) {
        lbSet(a, true);
        side(a, 'ftr-lb-side', '顧客を元どおりに', ['誰の残高もマイナスにしない。', 'Kumo は後で丁寧に返金をお願いすることもある。', '監査証跡がすべてのステップを示す。']);
        paint(a, LB_ALL, LB_TOP + ' ftr-lb-ok ' + LB_F.join(' '));
      }, wait: 4600 },
      { line: lb.at('com'), say: '15:00 までに、影響を受けた顧客に短くわかりやすいメッセージが届き、銀行には書面の報告が届きます。規制当局に何を伝えるかは銀行が決めます。', run: function (a) {
        lbSet(a, true);
        side(a, 'ftr-lb-side', 'よいインシデント連絡', ['何が起きたか、あなたにとっての意味、私たちがしたこと。', '責めない、専門用語を使わない。', 'このプログラムでは日本語と英語で。']);
        paint(a, LB_ALL, LB_TOP + ' ftr-lb-ok ' + lbTL(6));
      }, wait: 4400 },
      { line: lb.at('h3', 'act'), say: '<b>非難しないポストモーテム</b>は、なぜ仕組みがそれを許したかを問い、担当者つきの対策を決めます：キー、毎時の確認、アラート、再試行のテスト。', run: function (a) {
        lbSet(a, true);
        side(a, 'ftr-lb-side', 'ポストモーテム', ['時系列、影響、根本原因、対策。', '提携銀行と共有する。', '対策は完了まで追跡する。']);
        paint(a, LB_ALL, LB_TOP + ' ftr-lb-ok ' + LB_A.join(' '));
      }, wait: 4400 },
      { line: lb.at('h1', 'brk', 'act'), say: '顧客が BaaS のブランドを信頼するのは、台帳の 1 円 1 円が本当にあるときだけです。頻繁に照合し、再試行を前提に設計し、隠さずに直しましょう。', run: function (a) {
        lbSet(a, true);
        side(a, 'ftr-lb-side', '覚えておこう', ['ゼロを超える差異はインシデント。', '再試行は普通に起きる：安全にする。', '訂正し、削除しない。']);
        paint(a, LB_ALL, LB_TOP + ' ftr-lb-ok ' + LB_A.join(' ') + ' ftr-lb-moral');
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'japan-fintech-market': {
      facts: [
        ['キャッシュレス決済比率', 'キャッシュレス決済額 ÷ 民間最終消費支出（経産省の集計）'],
        ['コード決済', 'アプリで QR コードやバーコードを見せたり読み取ったりして払う方法'],
        ['ポイント経済圏', '1 つのポイントプログラムでつながった企業グループのサービス'],
        ['デジタル給与払い', '労働者の同意のもと、指定を受けた資金移動業者の口座に給与を払うこと。2023年4月から可能'],
        ['全銀システム', '日本の国内銀行振込を支えるネットワーク']
      ],
      pitfalls: [
        '現地の提携先や日本語サポートなしに、他国の製品をそのまま持ち込む。',
        '顧客が信頼性と丁寧でわかりやすい対応をどれほど期待するかを甘く見る。',
        '人と検証できる仮定からではなく、レポートから市場規模を見積もる。'
      ],
      uses: [
        '海外のフィンテックは、まずライセンスと提携銀行から日本参入を計画する。',
        '小売業はポイント経済圏に加わるか、自社のウォレットを作る。',
        '雇用主とウォレットはデジタル給与払いに備える。'
      ],
      interview: [
        { q: '日本の決済市場は何が違う？', a: '現金が長く一般的で、キャッシュレス支出ではクレジットカードが中心、2018年からコード決済が急成長し、大企業グループのポイント経済圏が顧客の習慣を形づくっています。' },
        { q: '日本向けの送金アプリの市場規模はどう見積もる？', a: '在留外国人（2024年末で約 380万人）から始め、シェア、1 人あたりの送金回数、手数料を仮定し、それぞれに印をつけて検証します。' }
      ]
    },
    'embedded-wallet-case': {
      facts: [
        ['前払式の発行者', '使えるが現金化できない残高を発行する会社'],
        ['発行保証金', '基準日ごとに、未使用残高が1,000万円を超えたらその半分を保全する仕組み'],
        ['自社開発か提携か', '自社のプラットフォームか、事業者のものかを選ぶこと'],
        ['実行可否の判断（Go/No-Go）', 'プロジェクトがさらにお金をかける前の判断ポイント'],
        ['リスク管理表', '影響、発生可能性、担当者、対策つきのリスクの一覧']
      ],
      pitfalls: [
        'ロイヤルティの効果は数えるのに、ポイントのコストを忘れる。',
        '未使用残高の保全に拘束される資金を忘れる。',
        '利用の広がりを確かめる前に、すべての機能を一度に始める。'
      ],
      uses: [
        'スーパー、ドラッグストア、鉄道会社が自社の前払式ウォレットを運営している。',
        'コンサルタントは取締役会向けにビジネスケースとフェーズ計画を書く。',
        'プラットフォームの提携先は、ウォレットごと・取引ごとに料金を決める。'
      ],
      interview: [
        { q: '小売業から、自社のウォレットを作るべきかと聞かれた。最初に何を確かめる？', a: 'ウォレットが何をするか（それがライセンスを決める）、自社開発か提携か、効果・コスト・必要資金を含むビジネスケース、そしてフェーズ計画とリスクです。' },
        { q: '前払式ウォレットに多額の資金が必要になりうるのはなぜ？', a: '基準日ごとに未使用残高の半分を、現金の供託、銀行の保証、信託のいずれかで保全する必要があるからです。残高が大きければ大きな金額になります。' }
      ]
    },
    'ledger-break-incident': {
      facts: [
        ['照合（リコンシリエーション）', '同じお金についての 2 つの記録が、1 行ずつ一致するか確かめること'],
        ['差異', '照合で見つかった差'],
        ['べき等キー', 'リクエストを繰り返しても安全にする一意の ID'],
        ['訂正仕訳', '誤った記帳を打ち消す新しい記帳。元の記帳は履歴に残る'],
        ['非難しないポストモーテム', '責める人ではなく、仕組みの中に原因を探すレビュー']
      ],
      pitfalls: [
        '小さな差異を無視する。大きくなるバグを示していることが多い。',
        '誤った記帳を削除し、監査証跡を壊す。',
        '提携銀行への連絡が遅れる、または修正後にしか伝えない。'
      ],
      uses: [
        '財務オペレーションのチームは、台帳、銀行口座、処理会社のファイルを毎日照合する。',
        '決済 API は、お金を動かすすべてのリクエストでべき等キーを受け付ける。',
        '提携銀行は BaaS 事業者にインシデント報告とポストモーテムを求める。'
      ],
      interview: [
        { q: '台帳の顧客のお金が、銀行の保有額より多い。どうする？', a: 'インシデントを宣言し、提携銀行に連絡し、記帳を照合して原因を探し、訂正仕訳で直し、顧客を元どおりにし、連絡し、非難しないポストモーテムを行います。' },
        { q: 'べき等キーとは何で、決済でなぜ重要？', a: 'リクエストと一緒に送る一意の ID で、同じキーでリクエストを繰り返しても追加の効果はありません。タイムアウト後の再試行が安全になり、お金が二重に動きません。' }
      ]
    }
  });
})();
