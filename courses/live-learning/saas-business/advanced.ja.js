/* SaaS Business track — Advanced (level 'adv'): security reviews and data privacy, SLAs and the risk register,
 * and AI features with their effect on gross margin.
 * Stage is 800 x 450 px. The right panel is a NOTES panel; each step finds its note lines by a fixed KEY.
 * Every number on stage is computed from the fixed data at the top of each lesson, with a check that throws
 * if it drifts. Every step paints its full end state (paintAt(a, n)), so a deep link lands on the same picture.
 * People, companies and figures are fictional examples; prices are example prices.
 * Every class and id starts with tsaasbusine- (shared styles in core.css, own styles in advanced.css). */
(function () {
  'use strict';
  var I = LL.item;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var f = function (s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k]; }); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var notes = function (N) { return N.map(function (r) { return r[1]; }).join('\n'); };
  var finder = function (N, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < N.length; j++) if (N[j][0] === arguments[k]) { hit = j; break; }
        if (hit < 0) throw new Error(name + ': note key not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  var cm = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var yk = function (k) { return '¥' + cm(k) + 'k'; };
  var stager = function (pre, MAP, extra) {
    return function (a, n) {
      var on = [], off = [];
      Object.keys(MAP).forEach(function (k) {
        var r = MAP[k], lo = typeof r === 'number' ? r : r[0], hi = typeof r === 'number' ? 99 : r[1];
        (n >= lo && n <= hi ? on : off).push(pre + k);
      });
      if (off.length) a.hide(off.join(' '));
      if (on.length) a.show(on.join(' '));
      if (extra) extra(a, n);
    };
  };
  var step = function (line, say, paint, n, fx, wait) {
    return { line: line, say: say, run: function (a) { paint(a, n); if (fx) fx(a); }, wait: wait || 3600 };
  };
  var row = function (id, l, m, r, cls) {
    return '<div class="tsaasbusine-row ' + (cls || '') + '" id="' + id + '"><i>' + l + '</i><span>' + m + '</span><b>' + r + '</b></div>';
  };

  var S = [];

  /* ======================= 8. Security Reviews and Data Privacy ======================= */
  (function () {
    var P = 'tsaasbusine-a-sc-';
    var N = [
      ['t', '# 機能だけでなく信頼を売る'],
      ['t1', 'エンタープライズの買い手は契約前に'],
      ['t2', 'セキュリティを確認する'],
      ['', ''],
      ['q', '# セキュリティ審査'],
      ['q1', '- 買い手がセキュリティ質問票を送る'],
      ['q2', '- ベンダーが回答し、証拠を共有する'],
      ['q3', '- 法務がデータ処理契約を結ぶ'],
      ['', ''],
      ['e', '# 時間を短縮する証拠'],
      ['e1', '- SOC 2 Type II：監査人が統制の有効性を'],
      ['e2', '  数か月にわたって検証する'],
      ['e3', '- ISO/IEC 27001：認証を受けた情報セキュリティ'],
      ['e4', '  マネジメントシステム（ISMS）'],
      ['e5', '- ISMAP：政府調達向けに評価された'],
      ['e6', '  日本のクラウドサービスのリスト'],
      ['e7', '- 回答ライブラリで過去の回答を再利用する'],
      ['', ''],
      ['p', '# プライバシー法はデータについて回る'],
      ['p1', '- 日本：個人情報保護法（APPI）'],
      ['p2', '- EU在住者：GDPR'],
      ['p3', '- 買い手はデータの保存場所を尋ねる'],
      ['', ''],
      ['s', '# 責任共有'],
      ['s1', '- ベンダー：基盤、暗号化、バックアップ'],
      ['s2', '- 顧客：ユーザー、アクセス権、データ']
    ];
    var at = finder(N, 'security-compliance');
    /* sales cycle in days: demo, security review, legal */
    var BEFORE = [20, 75, 25], AFTER = [20, 30, 25];
    var QUESTIONS = 240, REUSED = 180;
    var sum = function (a) { return a.reduce(function (s, v) { return s + v; }, 0); };
    var TB = sum(BEFORE), TA = sum(AFTER), SAVED = TB - TA, REUSE_PCT = Math.round(REUSED / QUESTIONS * 100);
    if (TB !== 120 || TA !== 75 || SAVED !== 45 || REUSE_PCT !== 75) throw new Error('security-compliance: data drifted');
    var PXD = 2.4, SEGT = ['blue', 'red', 'purple'];
    var seg = function (pre, D) {
      return '<div class="tsaasbusine-seg">' + D.map(function (d, k) {
        return '<div class="tsaasbusine-sg ' + SEGT[k] + '" id="' + pre + k + '" style="width:' + (d * PXD) + 'px"><span>' + d + '</span></div>';
      }).join('') + '</div>';
    };
    var tl = function (id, label, pre, D, tot) {
      return '<div class="tsaasbusine-tl" id="' + id + '"><i>' + label + '</i>' + seg(pre, D) + '<b id="' + tot + '">' + f('{n}日', { n: sum(D) }) + '</b></div>';
    };
    var EV = [['SOC 2 Type II', '数か月間の統制に関する監査報告書'], ['ISO/IEC 27001', '認証済みのセキュリティ管理体制'], ['ISMAP', '日本の政府向けクラウドのリスト']];
    var paintAt = stager(P, {
      tl: 0, ta: 0, a0: 0, a1: 1, a2: 2, at: 2, leg: 0,
      q: 0, q0: 5, q1: 5,
      tb: 5, b0: 5, b1: 5, b2: 5, bt: 5, save: 5,
      ev: 3, e0: 3, e1: 4, e2: 4,
      pv: 6, sr: 7, moral: 8
    }, function (a, n) {
      tone(a, P + 'a1', n >= 1 ? 'red' : 'gray');
      tone(a, P + 'ev', n >= 5 ? 'green' : 'blue');
    });
    S.push({
      level: 'adv', id: 'security-compliance', title: 'セキュリティ審査、コンプライアンス、データプライバシー', pillar: '規制', file: 'security-compliance.md',
      tag: 'エンタープライズ顧客は<b>信頼</b>を買います。監査報告書、プライバシー条項、明確な役割分担がセキュリティ審査を短くします。',
      code: notes(N),
      html:
        I(P + 'tl', 20, 16, '<div class="hd">' + '星野銀行との商談 · 契約までの日数' + '</div>' +
          tl(P + 'ta', '導入前', P + 'a', BEFORE, P + 'at') +
          tl(P + 'tb', '導入後', P + 'b', AFTER, P + 'bt') +
          '<div class="tsaasbusine-legend" id="' + P + 'leg"><span class="chip blue">' + 'デモ' + '</span> <span class="chip red">' + 'セキュリティ審査' + '</span> <span class="chip purple">' + '法務' + '</span></div>' +
          '<div class="tsaasbusine-sub tsaasbusine-good" id="' + P + 'save">' + f('契約まで{n}日短縮', { n: SAVED }) + '</div>',
          { w: 480, cls: 'card gray hidden' }) +
        I(P + 'q', 520, 16, '<div class="hd">' + 'セキュリティ質問票' + '</div>' +
          '<div class="tsaasbusine-big">' + f('{n}問', { n: QUESTIONS }) + '</div>' +
          row(P + 'q0', 'ライブラリから', REUSE_PCT + '%', String(REUSED)) +
          row(P + 'q1', '新規に作成', (100 - REUSE_PCT) + '%', String(QUESTIONS - REUSED)),
          { w: 260, cls: 'card amber hidden' }) +
        I(P + 'ev', 20, 184, '<div class="hd">' + '共有する証拠' + '</div>' +
          EV.map(function (e, k) { return '<div class="tsaasbusine-chip-l" id="' + P + 'e' + k + '"><b>' + e[0] + '</b> · ' + e[1] + '</div>'; }).join(''),
          { w: 370, cls: 'card blue hidden' }) +
        I(P + 'pv', 410, 184, '<div class="hd">' + '誰のデータか、誰のルールか' + '</div>' +
          row(P + 'p0', '星野銀行', '', '管理者') +
          row(P + 'p1', 'Tsubame Works', '', '処理者') +
          row(P + 'p2', 'クラウド事業者 · 東京', '', '再委託先'),
          { w: 370, cls: 'card purple hidden' }) +
        I(P + 'sr', 20, 324, '<div class="tsaasbusine-two"><div><b>' + 'ベンダーの担当' + '</b>' + '基盤、暗号化、バックアップ、パッチ適用' + '</div><div><b>' + '顧客の担当' + '</b>' + 'ユーザー、アクセス権、入れるデータ' + '</div></div>',
          { w: 760, cls: 'card green hidden' }) +
        moral(P + 'moral', 'セキュリティの証拠は製品の一部：すべての大型商談を短くします'),
      steps: [
        step(at('q', 'q1'), f('星野銀行はデモを気に入りました。契約の前に、同行のセキュリティチームが<b>{n}問</b>の質問票を送ってきます。', { n: QUESTIONS }), paintAt, 0),
        step(at('q2'), f('証拠が用意されていないため、回答と追加の打ち合わせに<b>{d}日</b>かかります。商談はセキュリティ審査で止まります。', { d: BEFORE[1] }), paintAt, 1),
        step(at('q3'), f('次に法務がデータ処理契約をまとめ、さらに{d}日。デモから契約まで<b>{t}日</b>です。', { d: BEFORE[2], t: TB }), paintAt, 2),
        step(at('e', 'e1', 'e2'), '<b>SOC 2 Type II</b>報告書は、セキュリティ統制が一日だけでなく数か月にわたり機能していたことを、独立した監査人が検証したものです。', paintAt, 3),
        step(at('e3', 'e4', 'e5', 'e6'), '<b>ISO/IEC 27001</b>はセキュリティ管理体制を認証します。日本の公的機関は<b>ISMAP</b>のリストからクラウドサービスを調達します。', paintAt, 4),
        step(at('e7'), f('Tsubame Worksは報告書を共有し、{q}問のうち{r}問をライブラリから再利用します。審査は{d}日になり、<b>{s}日短縮</b>されます。', { r: REUSED, q: QUESTIONS, d: AFTER[1], s: SAVED }), paintAt, 5),
        step(at('p', 'p1', 'p2', 'p3'), 'プライバシー法はデータの中の<b>人</b>について回ります。日本ではAPPI、EU在住者にはGDPR。銀行はデータが<b>どこに</b>保存されるかも尋ねます。', paintAt, 6),
        step(at('s', 's1', 's2'), '<b>責任共有</b>：ベンダーが基盤を守り、誰がアクセスできるか、どんなデータを入れるかは顧客が管理し続けます。', paintAt, 7),
        step(at('t', 't1', 't2'), 'セキュリティの証拠は<b>製品の一部</b>です。すべての大型商談を短くします。', paintAt, 8)
      ]
    });
  })();

  /* ======================= 9. SLAs, Downtime and the Risk Register ======================= */
  (function () {
    var P = 'tsaasbusine-a-sl-';
    var N = [
      ['t', '# SLA、ダウンタイム、サービスクレジット'],
      ['t1', 'SLAはお金が絡む約束です'],
      ['', ''],
      ['u', '# 稼働率を分で考える'],
      ['u1', '- 30日の月 = 43,200分'],
      ['u2', '- 99.9%なら停止は43.2分まで'],
      ['u3', '- 9が一つ増えるごとに許容時間は1/10'],
      ['', ''],
      ['i', '# 6月の障害'],
      ['i1', '- 95分の停止 → 稼働率99.78%'],
      ['i2', '- 99.9%未満：料金の10%をクレジット'],
      ['i3', '- クレジットは小さく、失う更新は大きい'],
      ['', ''],
      ['r', '# リスク登録簿'],
      ['r1', '- 障害、情報漏えい、主要顧客の離脱、'],
      ['r2', '  クラウド費用の急増、価格競争'],
      ['r3', '- スコア = 発生可能性 × 影響度（各1〜5）'],
      ['r4', '- 上位リスクには必ず責任者と対策を']
    ];
    var at = finder(N, 'sla-reliability');
    var MIN = 30 * 24 * 60;
    var LEVELS = [99, 99.9, 99.95, 99.99];
    var ALLOW = LEVELS.map(function (p) { return Math.round(MIN * (100 - p) / 100 * 100) / 100; });
    var DOWN = 95, UP = ((MIN - DOWN) / MIN * 100).toFixed(2);
    var CUST = 8, FEE = 250, CREDIT_PCT = 10;
    var SLA_MRR = CUST * FEE, CREDIT = SLA_MRR * CREDIT_PCT / 100, AT_RISK = FEE * 12;
    /* risks: likelihood, impact */
    var RISKS = [['システム障害', 3, 4], ['情報漏えい', 2, 5], ['主要顧客の離脱', 2, 4], ['クラウド費用の急増', 3, 2], ['価格競争', 2, 3]];
    var SC = RISKS.map(function (r) { return r[1] * r[2]; });
    if (MIN !== 43200 || ALLOW.join() !== '432,43.2,21.6,4.32' || UP !== '99.78' || SLA_MRR !== 2000 || CREDIT !== 200 || AT_RISK !== 3000 ||
      SC.join() !== '12,10,8,6,6') throw new Error('sla-reliability: data drifted');
    var PXM = 2;
    var paintAt = stager(P, {
      up: 0, u0: 1, u1: 0, u2: 2, u3: 2,
      g: 3, credit: [4, 5], c2: 5, risk: 6, mx: 6, r0: 7, moral: 8
    }, function (a, n) {
      tone(a, P + 'u1', 'blue');
      tone(a, P + 'u3', n >= 2 ? 'purple' : 'gray');
      tone(a, P + 'g', n >= 3 ? 'red' : 'gray');
      [0, 1, 2, 3, 4].forEach(function (k) { tone(a, P + 'd' + k, n >= 7 && k === 0 ? 'red' : 'amber'); tone(a, P + 'rr' + k, n >= 7 && k === 0 ? 'red' : 'gray'); });
    });
    var cell = 48, ch = 28;
    var matrix = '<div class="tsaasbusine-mx">' +
      [0, 1, 2, 3, 4].map(function (y) { return [0, 1, 2, 3, 4].map(function (x) {
        var s = (x + 1) * (5 - y), t = s >= 12 ? 'red' : s >= 6 ? 'amber' : 'green';
        return '<i class="' + t + '"></i>';
      }).join(''); }).join('') +
      RISKS.map(function (r, k) {
        var dx = k === 4 ? 10 : k === 2 ? -10 : 0;
        return '<b class="tsaasbusine-dot amber" id="' + P + 'd' + k + '" style="left:' + ((r[1] - 1) * cell + cell / 2 - 11 + dx) + 'px;bottom:' + ((r[2] - 1) * ch + ch / 2 - 11) + 'px">' + (k + 1) + '</b>';
      }).join('') + '</div>';
    S.push({
      level: 'adv', id: 'sla-reliability', title: 'SLA、ダウンタイム、リスク登録簿', pillar: 'リスク', file: 'sla-reliability.md',
      tag: '<b>SLA</b>は稼働率をお金に変えます。失ってよい分数、未達のコスト、重要なリスクを把握しましょう。',
      code: notes(N),
      html:
        I(P + 'up', 20, 16, '<div class="hd">' + '30日あたりの許容停止時間' + '</div>' +
          LEVELS.map(function (p, k) { return row(P + 'u' + k, p + '%', k === 1 ? 'BusinessプランのSLA' : '', f('{m}分', { m: ALLOW[k] }), 'gray'); }).join(''),
          { w: 300, cls: 'card gray hidden' }) +
        I(P + 'g', 340, 16, '<div class="hd">' + '6月 · 43,200分' + '</div>' +
          '<div class="tsaasbusine-gb"><i>' + '許容' + '</i><div><b class="green" style="width:' + (ALLOW[1] * PXM) + 'px"></b></div><span>' + f('{m}分', { m: ALLOW[1] }) + '</span></div>' +
          '<div class="tsaasbusine-gb"><i>' + '停止' + '</i><div><b class="red" style="width:' + (DOWN * PXM) + 'px"></b></div><span>' + f('{m}分', { m: DOWN }) + '</span></div>' +
          '<div class="tsaasbusine-big">' + f('稼働率 {u}%', { u: UP }) + '</div>',
          { w: 440, cls: 'card gray hidden' }) +
        I(P + 'credit', 340, 176, '<div class="hd">' + '未達のコスト' + '</div>' +
          row(P + 'c0', 'Business顧客', CUST + ' × ' + yk(FEE), yk(SLA_MRR)) +
          row(P + 'c1', f('クレジット {p}%', { p: CREDIT_PCT }), '1か月分', '−' + yk(CREDIT)) +
          row(P + 'c2', '更新リスク', 'あおばクリニック、ARR', yk(AT_RISK), 'tsaasbusine-hot'),
          { w: 440, cls: 'card red hidden' }) +
        I(P + 'mx', 20, 196, '<div class="hd">' + '影響度 ↑ · 発生可能性 →' + '</div>' + matrix, { w: 300, cls: 'card gray hidden' }) +
        I(P + 'risk', 340, 176, '<div class="hd">' + 'リスク登録簿 · 上位5件' + '</div>' +
          RISKS.map(function (r, k) { return row(P + 'rr' + k, (k + 1) + '. ' + r[0], r[1] + ' × ' + r[2], String(SC[k])); }).join('') +
          '<div class="tsaasbusine-sub" id="' + P + 'r0">' + '責任者：CTO · 対策：四半期ごとのフェイルオーバー訓練' + '</div>',
          { w: 440, cls: 'card amber hidden' }) +
        moral(P + 'moral', '停止の許容量を知り、未達に値段をつけ、上位リスクに責任者を'),
      steps: [
        step(at('t', 't1'), 'Tsubame WorksのBusinessプランは毎月<b>99.9%の稼働率</b>を約束しています。未達なら顧客に返金されます。', paintAt, 0),
        step(at('u', 'u1', 'u2'), f('30日の月は<b>{m}分</b>です。99.9%なら停止は<b>{a}分</b>しか許されません。', { m: cm(MIN), a: ALLOW[1] }), paintAt, 1),
        step(at('u3'), f('9が一つ増えるごとに許容時間は1/10。99.99%ではわずか<b>{a}分</b>で、運用コストもはるかに高くなります。', { a: ALLOW[3] }), paintAt, 2),
        step(at('i', 'i1'), f('6月12日、データベースのフェイルオーバーに<b>{d}分</b>かかります。稼働率は<b>{u}%</b>に下がり、SLA未達です。', { d: DOWN, u: UP }), paintAt, 3, function (a) { a.flash(P + 'g'); }),
        step(at('i2'), f('Business顧客{n}社の月額は合計{m}。{p}%のクレジットで売上が<b>{c}</b>減ります。', { n: CUST, m: yk(SLA_MRR), p: CREDIT_PCT, c: yk(CREDIT) }), paintAt, 4),
        step(at('i3'), f('より大きなコスト：あおばクリニックは更新の前に障害報告書を求めます。ARR <b>{a}</b>が危険にさらされます。', { a: yk(AT_RISK) }), paintAt, 5, function (a) { a.flash(P + 'c2'); }),
        step(at('r', 'r1', 'r2'), '障害は多くのリスクの一つです。<b>リスク登録簿</b>はすべてを並べ、発生可能性と影響度で位置づけます。', paintAt, 6),
        step(at('r3', 'r4'), f('スコア = 発生可能性 × 影響度。障害は<b>{s}</b>で最も高いため、<b>責任者</b>と対策が割り当てられます。', { s: SC[0] }), paintAt, 7, function (a) { a.flash(P + 'rr0'); }),
        step(at('t', 't1'), '停止の許容量を知り、<b>未達に値段をつけ</b>、上位リスクに責任者を置きましょう。', paintAt, 8)
      ]
    });
  })();

  /* ======================= 10. AI Features and Gross Margin ======================= */
  (function () {
    var P = 'tsaasbusine-a-ai-';
    var N = [
      ['t', '# AI機能：価値、コスト、利益率'],
      ['t1', 'AIはリクエストごとにコストがかかる。'],
      ['t2', '通常のソフトウェア機能はほぼかからない'],
      ['', ''],
      ['u', '# SaaSでよくあるAIの使い道'],
      ['u1', '- 返信の下書きと要約'],
      ['u2', '- 顧客データを横断するスマート検索'],
      ['u3', '- 利用状況からの解約アラート'],
      ['', ''],
      ['c', '# コストは利用量に比例する'],
      ['c1', '- 基本の提供コスト：1ワークスペース¥16k'],
      ['c2', '- AI：1リクエスト¥2（モデル＋ホスティング）'],
      ['c3', '- ヘビーユーザーは利益率を半分にしうる'],
      ['', ''],
      ['p', '# 利用量に値段をつける'],
      ['p1', '- プランに5,000リクエストを含める'],
      ['p2', '- 超過1リクエストにつき¥4'],
      ['', ''],
      ['g', '# ガードレール'],
      ['g1', '- 同意なしに顧客データで学習しない'],
      ['g2', '- 顧客への返信は人が確認する'],
      ['g3', '- リリース前に評価セットでテストする'],
      ['g4', '- ワークスペースごとの利用上限']
    ];
    var at = finder(N, 'ai-features-margin');
    var PRICE = 80, BASE = 16, PER_REQ = 2, INCL = 5000, OVER = 4;
    /* segment: requests per month, share of workspaces (%) */
    var SEG = [['ライト', 1500, 50], ['標準', 4000, 35], ['ヘビー', 12000, 15]];
    var AI = SEG.map(function (s) { return s[1] * PER_REQ / 1000; });
    var COST = AI.map(function (c) { return BASE + c; });
    var EXTRA = SEG.map(function (s) { return Math.max(0, s[1] - INCL) * OVER / 1000; });
    var REV = EXTRA.map(function (e) { return PRICE + e; });
    var gm = function (r, c) { return Math.round((r - c) / r * 100); };
    var GM0 = Math.round((PRICE - BASE) / PRICE * 100);
    var GM1 = COST.map(function (c) { return gm(PRICE, c); });
    var GM2 = COST.map(function (c, k) { return gm(REV[k], c); });
    var wavg = function (A) { return SEG.reduce(function (s, x, k) { return s + A[k] * x[2] / 100; }, 0); };
    var BL1 = gm(PRICE, wavg(COST)), BL2 = gm(wavg(REV), wavg(COST));
    if (AI.join() !== '3,8,24' || GM0 !== 80 || GM1.join() !== '76,70,50' || EXTRA.join() !== '0,0,28' || GM2[2] !== 63 || BL1 !== 70 || BL2 !== 72) {
      throw new Error('ai-features-margin: data drifted');
    }
    var PX = 1.4, B0 = 56, SL = ['1,500', '4,000', '12,000'];
    var chart = '<div class="hd">' + 'Teamワークスペースの月額コスト（¥k）' + '</div>' +
      '<div class="tsaasbusine-chart" style="height:228px">' +
      '<div class="tsaasbusine-pl" style="bottom:' + (B0 + PRICE * PX) + 'px"><span>' + f('Teamプラン価格 {p}', { p: yk(PRICE) }) + '</span></div>' +
      SEG.map(function (s, k) {
        var x = 30 + k * 140;
        return '<div class="tsaasbusine-bar gray" id="' + P + 'b' + k + '" style="left:' + x + 'px;width:56px;bottom:' + B0 + 'px;height:' + (BASE * PX) + 'px"></div>' +
          '<div class="tsaasbusine-bar amber" id="' + P + 'a' + k + '" style="left:' + x + 'px;width:56px;bottom:' + (B0 + BASE * PX) + 'px;height:' + (AI[k] * PX) + 'px"><span>' + yk(COST[k]) + '</span></div>' +
          (EXTRA[k] ? '<div class="tsaasbusine-bar green" id="' + P + 'x' + k + '" style="left:' + (x + 62) + 'px;width:40px;bottom:' + (B0 + PRICE * PX) + 'px;height:' + (EXTRA[k] * PX) + 'px"><span>+' + yk(EXTRA[k]) + '</span></div>' : '') +
          '<div class="tsaasbusine-xl" style="left:' + (x - 22) + 'px;width:100px;bottom:22px">' + s[0] + '<br>' + f('{r}件', { r: SL[k] }) + '</div>' +
          '<div class="tsaasbusine-gmk" id="' + P + 'm' + k + '" style="left:' + (x - 22) + 'px;width:100px"></div>';
      }).join('') + '</div>';
    var UC = ['返信の下書き', '要約', 'スマート検索', '解約アラート'];
    var paintAt = stager(P, {
      uc: 0, ch: 1, b0: 1, b1: 1, b2: 1, a0: 2, a1: 2, a2: 2, m0: 3, m1: 3, m2: 3,
      bl: 4, x2: 5, fix: [5, 6], gr: 7, moral: 8
    }, function (a, n) {
      SEG.forEach(function (s, k) {
        var g = n >= 5 ? GM2[k] : GM1[k];
        a.text(P + 'm' + k, f('粗利 {g}%', { g: g }));
        tone(a, P + 'm' + k, g >= 70 ? 'green' : g >= 60 ? 'amber' : 'red');
      });
      a.text(P + 'blv', n >= 6 ? f('{a}% → {b}% → <b>{c}%</b>', { a: GM0, b: BL1, c: BL2 }) : f('{a}% → <b>{b}%</b>', { a: GM0, b: BL1 }));
      tone(a, P + 'bl', n >= 6 ? 'green' : 'red');
    });
    S.push({
      level: 'adv', id: 'ai-features-margin', title: 'AI機能：価値、コスト、粗利率', pillar: 'AI', file: 'ai-features-margin.md',
      tag: 'AI機能は<b>動くたびに</b>お金がかかります。利用量に値段をつけないと、ヘビーユーザーが静かに粗利を食いつぶします。',
      code: notes(N),
      html:
        I(P + 'uc', 20, 16, '<div class="hd">' + '予約管理SaaSのAI' + '</div>' +
          UC.map(function (u) { return '<div class="tsaasbusine-chip-l blue">' + u + '</div>'; }).join(''),
          { w: 230, cls: 'card blue hidden' }) +
        I(P + 'ch', 270, 16, chart, { w: 510, cls: 'card gray hidden' }) +
        I(P + 'bl', 20, 196, '<div class="hd">' + '全体の粗利率' + '</div><div class="tsaasbusine-big" id="' + P + 'blv"></div>' +
          '<div class="tsaasbusine-sub">' + '構成：ライト50%、標準35%、ヘビー15%' + '</div>',
          { w: 230, cls: 'card red hidden' }) +
        I(P + 'fix', 270, 308, '<div class="hd">' + 'Teamプランの新条件' + '</div><div class="tsaasbusine-txt">' +
          f('AIリクエスト{n}件込み · 超過1件¥{o}', { n: cm(INCL), o: OVER }) + '</div>',
          { w: 510, cls: 'card green hidden' }) +
        I(P + 'gr', 20, 308, '<div class="hd">' + 'ガードレール' + '</div><div class="tsaasbusine-g4">' +
          ['同意なしに顧客データで学習しない', '顧客への返信は人が確認', 'リリースごとに評価セット', 'ワークスペースごとの利用上限'].map(function (g) { return '<span>' + g + '</span>'; }).join('') + '</div>',
          { w: 760, cls: 'card purple hidden' }) +
        moral(P + 'moral', 'AIは生み出す利用量で値付けし、セグメント別の粗利率を見る'),
      steps: [
        step(at('u', 'u1', 'u2', 'u3'), '顧客が価値を感じるAI機能：<b>返信の下書き</b>、要約、スマート検索、解約しそうな顧客のアラート。', paintAt, 0),
        step(at('c', 'c1'), f('現在、Teamワークスペースは月{p}を支払い、提供コストは約{b}。<b>粗利率は{g}%</b>です。', { p: yk(PRICE), b: yk(BASE), g: GM0 }), paintAt, 1),
        step(at('c2'), f('AIリクエストは1件約¥{c}。ライトユーザーは{a}件、ヘビーユーザーは<b>{h}件</b>で、AIコストは{x}です。', { c: PER_REQ, a: SL[0], h: SL[2], x: yk(AI[2]) }), paintAt, 2),
        step(at('c3'), f('セグメント別の粗利率：{a}%、{b}%、同じ価格でヘビーユーザーはわずか<b>{c}%</b>。', { a: GM1[0], b: GM1[1], c: GM1[2] }), paintAt, 3),
        step(at('c3'), f('構成全体では粗利率が{a}%から<b>{b}%</b>に下がります。10ポイント失われ、利用が増えるほど悪化します。', { a: GM0, b: BL1 }), paintAt, 4, function (a) { a.flash(P + 'bl'); }),
        step(at('p', 'p1', 'p2'), f('新条件：{n}件まで込み、以降1件¥{o}。ヘビーなワークスペースは<b>+{x}</b>を支払い、粗利率は{g}%に上がります。', { n: cm(INCL), o: OVER, x: yk(EXTRA[2]), g: GM2[2] }), paintAt, 5),
        step(at('p2'), f('ライトと標準のユーザーは追加負担なし。全体の粗利率は<b>{c}%</b>に回復し、価格が価値に連動します。', { c: BL2 }), paintAt, 6),
        step(at('g', 'g1', 'g2', 'g3', 'g4'), '<b>ガードレール</b>で信頼を守ります：顧客データで学習する前の同意、人による確認、評価セット、利用上限。', paintAt, 7),
        step(at('t', 't1', 't2'), 'AIは<b>生み出す利用量</b>で値付けし、セグメント別の粗利率を見ましょう。', paintAt, 8)
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'security-compliance': {
      facts: [
        ['セキュリティ質問票', 'ベンダーが答える必要がある、買い手のセキュリティとプライバシーの質問リスト'],
        ['SOC 2 Type I / Type II', '統制に関する監査報告書：Type Iは一時点、Type IIは一定期間'],
        ['ISO/IEC 27001', '情報セキュリティマネジメントシステム（ISMS）の国際規格。監査により認証される'],
        ['ISMAP', '政府機関が調達するクラウドサービスを対象とした日本のセキュリティ評価制度'],
        ['APPI', '日本の個人情報の保護に関する法律（個人情報保護法）'],
        ['DPA', 'データ処理契約：ベンダーが顧客の個人データをどう扱うかを定める契約'],
        ['トラストセンター', 'セキュリティ文書、再委託先、稼働状況を載せたベンダーのWebページ。NDAの後に公開されることも多い']
      ],
      pitfalls: [
        '大型商談で求められてから監査を始める：Type II報告書には数か月分の証拠が先に必要です。',
        '確認済みの回答ライブラリを持たず、質問票ごとに一から回答する。',
        'アーキテクチャで守れないデータ所在地を商談で約束する。',
        '何でもベンダーの責任だと思い込み、顧客側のアクセス見直しを誰も担当しない。'
      ],
      uses: [
        'セールスエンジニアとセキュリティチームは、大型商談の早い段階でトラストセンターのリンクを共有します。',
        '法務は標準のDPAと、公開された再委託先リストを持っています。',
        '日本の公的機関に売るベンダーはISMAP登録を計画します。'
      ],
      interview: [
        { q: 'SOC 2 Type IとType IIの違いは何ですか？', a: 'Type Iは一時点で統制が適切に設計されているかを確認します。Type IIは一定期間実際に機能したかを検証するため、買い手の信頼が高くなります。' },
        { q: '商談のセキュリティ審査をどう短くしますか？', a: '監査報告書を取得し、トラストセンターを公開し、確認済みの回答ライブラリを持ち、標準のDPAを提示します。そうすれば多くの質問に聞かれる前に答えられます。' }
      ]
    },
    'sla-reliability': {
      facts: [
        ['SLA', 'サービスレベル契約：契約に書かれた稼働率や応答の約束と、その救済措置'],
        ['SLO / SLI', '社内目標 / その裏にある測定値。SLOは通常SLAより厳しい'],
        ['エラーバジェット', '目標が許す停止時間：30日の99.9% = 43.2分'],
        ['サービスクレジット', 'SLA未達のときの将来の請求の割引。通常は上限あり'],
        ['リスク登録簿', '発生可能性、影響度、責任者、対策を記したリスクの一覧。定期的に見直す'],
        ['集中リスク', '少数の顧客に売上が偏り、1社を失うと大きな打撃になること']
      ],
      pitfalls: [
        '競合がそうしているからと、実現できるアーキテクチャなしに99.99%を約束する。',
        '顧客側ではなく、データセンターの内側だけで稼働率を測る。',
        'サービスクレジットを障害のコストのすべてと考え、更新リスクを無視する。',
        '監査のために一度書いたきり見直さないリスク登録簿。'
      ],
      uses: [
        'エンタープライズ契約ではSLAの水準、クレジットの段階、上限を交渉します。',
        'エンジニアリングはエラーバジェットを使い、リリースを減らして信頼性を直す時期を決めます。',
        '経営陣は四半期ごとに上位リスクとその責任者を見直します。'
      ],
      interview: [
        { q: '30日の月で、99.95%は何分の停止を許しますか？', a: '43,200 × 0.0005 = 21.6分。' },
        { q: 'なぜSLAは通常、社内のSLOより緩いのですか？', a: 'SLAにはお金と法的な義務が伴うため、目指す水準より低く約束します。その差が、未達でクレジットが発生する前に対応する余地になります。' }
      ]
    },
    'ai-features-margin': {
      facts: [
        ['推論コスト', 'モデル呼び出し1回ごとのコスト：計算資源やAPI料金で、機能が動くたびに発生する'],
        ['粗利率', '（売上 − 売上原価）÷ 売上。AIの利用は売上原価に含まれる'],
        ['クレジット / 利用枠', '追加料金が始まる前にプランに含まれるAI利用回数'],
        ['超過料金', '利用枠を超えた1単位あたりの価格'],
        ['評価セット', 'モデルやプロンプトの変更を出す前に品質を確かめる固定のテストケース'],
        ['ヒューマン・イン・ザ・ループ', 'AIの出力が顧客に届く前、または判断に使われる前に人が確認すること']
      ],
      pitfalls: [
        '定額でAIを無制限に使わせ、少数のヘビーユーザーが利益率を押し下げる。',
        'AIコストを合計でしか追わず、セグメント別やワークスペース別に見ない。',
        '明確な契約条項や同意なしに、顧客データでモデルを改善する。',
        '評価セットでテストせずに、プロンプトやモデルの変更を出す。'
      ],
      uses: [
        'プロダクトチームはAI機能に利用枠と超過料金を加えます。',
        '財務は毎月、プラン別・利用セグメント別の粗利率を報告します。',
        'カスタマーサクセスはAIの解約アラートを使い、リスクのある顧客への働きかけを計画します。'
      ],
      interview: [
        { q: 'プランは¥80k、基本コスト¥16k、あるワークスペースが1件¥2のAIリクエストを12,000件使います。粗利率は？', a: 'AIコスト¥24k、総コスト¥40k、粗利率は（80 − 40）÷ 80 = 50%。' },
        { q: '利用量にばらつきがあるAI機能をどう値付けしますか？', a: '大半のユーザーをカバーする利用枠を含め、超過分は単位ごとに課金し、ワークスペースごとに上限を設け、セグメント別に粗利率を追います。' }
      ]
    }
  });
})();
