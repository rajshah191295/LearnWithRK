/* SaaS Business track — Real world (level 'pro'): a client case on SMB churn, selling SaaS in Japan, and a
 * board decision between growth and efficiency.
 * Stage is 800 x 450 px. The right panel is a NOTES panel; each step finds its note lines by a fixed KEY.
 * Every number on stage is computed from the fixed data at the top of each lesson, with a check that throws
 * if it drifts. Every step paints its full end state (paintAt(a, n)), so a deep link lands on the same picture.
 * People, companies and figures are fictional examples; prices are example prices.
 * Every class and id starts with tsaasbusine- (shared styles in core.css, own styles in realworld.css). */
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
  var yM = function (m) { return '¥' + cm(m) + 'M'; };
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
  var hbar = function (id, label, pct, max, val, tn) {
    return '<div class="tsaasbusine-hr" id="' + id + '"><i>' + label + '</i><div class="tsaasbusine-ht"><b class="' + tn + '" id="' + id + 'w" style="width:' +
      Math.round(pct / max * 100) + '%"></b></div><span id="' + id + 'v">' + val + '</span></div>';
  };

  var S = [];

  /* ======================= 11. Client Case: Cutting SMB Churn ======================= */
  (function () {
    var P = 'tsaasbusine-p-ch-';
    var N = [
      ['t', '# 事例：SMBの解約を減らす'],
      ['t1', 'クライアント：Kumo Schedule、クリニック、'],
      ['t2', 'サロン、スタジオ向けの予約ソフト'],
      ['', ''],
      ['b', '# 依頼内容'],
      ['b1', '- 顧客1,500社、各社月¥20k'],
      ['b2', '- 毎月4.0%の顧客が解約'],
      ['b3', '- 目標：原因を見つけ、四半期で直す'],
      ['', ''],
      ['d', '# データで診断する'],
      ['d1', '- 新規顧客を最初の週の設定で分ける：'],
      ['d2', '  7日以内にカレンダーを連携したか'],
      ['d3', '- アクティベート済みの解約率1.0%、他は6.0%'],
      ['d4', '- アクティベートするのは40%だけ'],
      ['', ''],
      ['i', '# 顧客の声を聞く'],
      ['i1', '- カレンダー設定にIT担当者が必要'],
      ['i2', '- 過去の予約を取り込む手助けがない'],
      ['', ''],
      ['f', '# 直して測る'],
      ['f1', '- ガイド付き設定と予約の取り込み'],
      ['f2', '- 全顧客に1週目の設定サポート電話'],
      ['f3', '- 目標：アクティベーション、毎週確認'],
      ['', ''],
      ['r', '# 2つのコホートの後の結果'],
      ['r1', '- アクティベーション 40% → 70%'],
      ['r2', '- 解約率 月4.0% → 2.5%'],
      ['r3', '- 引き継ぎ：ダッシュボード、責任者、見直し日']
    ];
    var at = finder(N, 'churn-rescue');
    var CUST = 1500, ARPA = 20, GM = 80;
    var CH_ACT = 1.0, CH_NOT = 6.0, ACT0 = 40, ACT1 = 70;
    var churn = function (act) { return Math.round((act * CH_ACT + (100 - act) * CH_NOT)) / 100; };
    var C0 = churn(ACT0), C1 = churn(ACT1);
    var MRR = CUST * ARPA;
    var LOST0 = Math.round(MRR * C0 / 100), LOST1 = Math.round(MRR * C1 / 100);
    var LIFE0 = Math.round(100 / C0), LIFE1 = Math.round(100 / C1);
    var GP = ARPA * GM / 100, LTV0 = GP * LIFE0, LTV1 = GP * LIFE1;
    if (C0 !== 4 || C1 !== 2.5 || MRR !== 30000 || LOST0 !== 1200 || LOST1 !== 750 || LIFE0 !== 25 || LIFE1 !== 40 || LTV0 !== 400 || LTV1 !== 640) {
      throw new Error('churn-rescue: data drifted');
    }
    var paintAt = stager(P, {
      br: 0, b4: 0, sp: 1, s0: 2, s1: 2, s2: 2, iv: [3, 3], pl: [4, 6], res: 5, r2: 6, r3: 6, ho: 7, moral: 8
    }, function (a, n) {
      var act = n >= 5 ? ACT1 : ACT0;
      a.text(P + 's2', f('新規顧客のアクティベーション率：<b>{a}%</b>', { a: act }));
      tone(a, P + 's2', n >= 5 ? 'green' : 'amber');
      a.css(P + 's0w', 'width', n >= 2 ? Math.round(CH_ACT / 7 * 100) + '%' : '0%');
      a.css(P + 's1w', 'width', n >= 2 ? Math.round(CH_NOT / 7 * 100) + '%' : '0%');
      a.text(P + 'b4v', n >= 6 ? f('{a}% → <b>{b}%</b>', { a: C0.toFixed(1), b: C1.toFixed(1) }) : C0.toFixed(1) + '%');
      tone(a, P + 'b4', n >= 6 ? 'green' : 'red');
    });
    S.push({
      level: 'pro', id: 'churn-rescue', title: 'クライアント事例：SMBの解約を減らす', pillar: 'クライアント事例', file: 'churn-rescue.md',
      tag: 'コンサルティングの事例：小さな顧客が<b>なぜ</b>解約するのかを見つけ、最初の週を直し、コホートで結果を証明します。',
      code: notes(N),
      html:
        I(P + 'br', 20, 16, '<div class="hd">' + 'クライアント：Kumo Schedule' + '</div>' +
          row(P + 'b0', '顧客数', 'SMB', cm(CUST)) +
          row(P + 'b1', '価格', '月額', yk(ARPA)) +
          row(P + 'b2', 'MRR', '', yk(MRR)) +
          '<div class="tsaasbusine-row red" id="' + P + 'b4"><i>' + '月次解約率' + '</i><span></span><b id="' + P + 'b4v"></b></div>',
          { w: 340, cls: 'card gray hidden' }) +
        I(P + 'sp', 380, 16, '<div class="hd">' + '最初の週の設定別の解約率' + '</div>' +
          hbar(P + 's0', 'アクティベート', CH_ACT, 7, f('月{c}%', { c: CH_ACT.toFixed(1) }), 'green') +
          hbar(P + 's1', '未アクティベート', CH_NOT, 7, f('月{c}%', { c: CH_NOT.toFixed(1) }), 'red') +
          '<div class="tsaasbusine-chip-l amber" id="' + P + 's2"></div>',
          { w: 400, cls: 'card blue hidden' }) +
        I(P + 'iv', 20, 196, '<div class="hd">' + '顧客の声' + '</div>' +
          '<div class="tsaasbusine-q">' + '「IT担当者がカレンダーを連携するのを1週間待ちました。」' + '</div>' +
          '<div class="tsaasbusine-q">' + '「2年分の過去の予約を手で入力？あきらめました。」' + '</div>',
          { w: 760, cls: 'card amber hidden' }) +
        I(P + 'pl', 20, 196, '<div class="hd">' + '対策' + '</div>' +
          '<div class="tsaasbusine-chip-l blue">' + 'ガイド付き設定：3クリックでカレンダー連携' + '</div>' +
          '<div class="tsaasbusine-chip-l blue">' + '表計算ファイルから過去の予約を取り込む' + '</div>' +
          '<div class="tsaasbusine-chip-l blue">' + '1週目に20分の設定サポート電話' + '</div>',
          { w: 340, cls: 'card blue hidden' }) +
        I(P + 'res', 380, 196, '<div class="hd">' + '前 → 後' + '</div>' +
          row(P + 'r0', 'アクティベーション', '', f('{a}% → {b}%', { a: ACT0, b: ACT1 })) +
          row(P + 'r1', '失うMRR / 月', '', yk(LOST0) + ' → ' + yk(LOST1)) +
          row(P + 'r2', '顧客の継続期間', '', f('{a} → {b}か月', { a: LIFE0, b: LIFE1 })) +
          row(P + 'r3', 'LTV（粗利）', '', yk(LTV0) + ' → ' + yk(LTV1)),
          { w: 400, cls: 'card green hidden' }) +
        I(P + 'ho', 20, 196, '<div class="hd">' + '引き継ぎ' + '</div>' +
          '<div class="tsaasbusine-txt">' + '週次のアクティベーション・ダッシュボード · 責任者：CS責任者 · さらに3コホート後に見直し' + '</div>',
          { w: 340, cls: 'card purple hidden' }) +
        moral(P + 'moral', '顧客がつまずく瞬間を見つけて直し、コホートで証明する'),
      steps: [
        step(at('t', 't1', 't2', 'b', 'b1', 'b2'), f('Kumo Scheduleには小規模な顧客が{n}社います。毎月<b>{c}%</b>が解約し、MRR {l}を失っています。', { n: cm(CUST), c: C0.toFixed(1), l: yk(LOST0) }), paintAt, 0),
        step(at('b3', 'd', 'd1', 'd2'), '意見ではなくデータから始めます。新規顧客を最初の週の1つの行動で分けます：<b>カレンダーを連携</b>したか？', paintAt, 1),
        step(at('d3', 'd4'), f('アクティベートした顧客の解約率は月<b>{a}%</b>、残りは<b>{b}%</b>。アクティベートするのは{p}%だけです。', { a: CH_ACT.toFixed(1), b: CH_NOT.toFixed(1), p: ACT0 }), paintAt, 2),
        step(at('i', 'i1', 'i2'), 'インタビューが数字を説明します：設定に<b>IT担当者</b>が必要で、過去の予約の取り込みを誰も手伝わないのです。', paintAt, 3),
        step(at('f', 'f1', 'f2', 'f3'), '対策は最初の週に絞ります：<b>ガイド付き設定</b>、予約の取り込み、短い電話。目標はアクティベーションです。', paintAt, 4),
        step(at('r', 'r1'), f('2つの月次コホートの後、アクティベーションは{a}%から<b>{b}%</b>に上がります。', { a: ACT0, b: ACT1 }), paintAt, 5),
        step(at('r2'), f('解約率は<b>{c}%</b>に下がります。継続期間は{l0}か月から{l1}か月に延び、LTVは{v0}から<b>{v1}</b>になります。', { c: C1.toFixed(1), l0: LIFE0, l1: LIFE1, v0: yk(LTV0), v1: yk(LTV1) }), paintAt, 6),
        step(at('r3'), '去る前に：ダッシュボード、名前のある<b>責任者</b>、見直し日。そうすれば成果が薄れません。', paintAt, 7),
        step(at('t'), '顧客がつまずく瞬間を見つけて直し、<b>コホートで証明</b>しましょう。', paintAt, 8)
      ]
    });
  })();

  /* ======================= 12. Selling SaaS in Japan ======================= */
  (function () {
    var P = 'tsaasbusine-p-jp-';
    var N = [
      ['t', '# 日本でSaaSを売る'],
      ['t1', '同じ製品でも、買い方が違う'],
      ['', ''],
      ['h', '# 企業の買い方'],
      ['h1', '- 稟議：複数の管理職が承認する'],
      ['h2', '  書面の提案'],
      ['h3', '- 多くの会計年度は4月に始まる'],
      ['h4', '- B2Bは請求書払いと銀行振込が多い'],
      ['h5', '- 2023年10月から適格請求書（インボイス）'],
      ['', ''],
      ['c', '# 販売チャネル'],
      ['c1', '- パートナーと販売代理店が'],
      ['c2', '  信頼と販路をもたらす'],
      ['c3', '- パートナーは各取引からマージンを得る'],
      ['', ''],
      ['m', '# 必須事項'],
      ['m1', '- 日本語のUI、文書、サポート'],
      ['m2', '- 求められればデータを日本に保存'],
      ['m3', '- 試用 → PoC → 契約'],
      ['m4', '- 有名な日本企業の導入事例']
    ];
    var at = finder(N, 'japan-saas-market');
    var SIGNUPS = 2000, PAID = 20, PAID_PCT = Math.round(PAID / SIGNUPS * 1000) / 10;
    var APPROVERS = ['担当者', '課長', '部長', '情報システム部', '役員'];
    var LIST = 1200, MARGIN = 25, NET = LIST * (100 - MARGIN) / 100;
    var DIRECT = 8, PARTNER = 30, TD = DIRECT * LIST, TP = PARTNER * NET;
    if (PAID_PCT !== 1 || NET !== 900 || TD !== 9600 || TP !== 27000) throw new Error('japan-saas-market: data drifted');
    var MONTHS = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];
    var paintAt = stager(P, {
      in: [0, 0], rg: [1, 6], cal: 2, pay: 3, pq: 4, chn: 5, pm: 6, mh: 7, moral: 8
    }, function (a, n) {
      APPROVERS.forEach(function (x, k) { tone(a, P + 'a' + k, n >= 1 ? 'green' : 'gray'); });
      tone(a, P + 'pq', n >= 4 ? 'green' : 'gray');
    });
    S.push({
      level: 'pro', id: 'japan-saas-market', title: '日本でSaaSを売る', pillar: '日本市場', file: 'japan-saas-market.md',
      tag: '日本ではB2B SaaSは<b>稟議</b>、予算サイクル、請求書、パートナーを通じて買われます。顧客の買い方に合わせて計画しましょう。',
      code: notes(N),
      html:
        I(P + 'in', 20, 16, '<div class="hd">' + 'Lumen Desk · シンガポール発のヘルプデスクSaaS' + '</div>' +
          row(P + 'i0', '日本からの登録', '無料試用', cm(SIGNUPS)) +
          row(P + 'i1', 'クレジットカードで支払い', '', f('{n} ({p}%)', { n: PAID, p: PAID_PCT }), 'tsaasbusine-hot'),
          { w: 760, cls: 'card gray hidden' }) +
        I(P + 'rg', 20, 16, '<div class="hd">' + '稟議：1つの提案に5つの承認' + '</div><div class="tsaasbusine-stamps">' +
          APPROVERS.map(function (x, k) { return '<div class="tsaasbusine-stamp gray" id="' + P + 'a' + k + '">' + x + '</div>'; }).join('<i>→</i>') + '</div>',
          { w: 760, cls: 'card gray hidden' }) +
        I(P + 'cal', 20, 128, '<div class="hd">' + 'よくある予算の1年' + '</div><div class="tsaasbusine-cal">' +
          MONTHS.map(function (m, k) { return '<span class="' + (k < 3 ? 'amber' : k === 3 ? 'green' : 'gray') + '">' + m + '</span>'; }).join('') + '</div>' +
          '<div class="tsaasbusine-sub">' + '1〜3月：翌年度の予算を決定 · 4月：新年度' + '</div>',
          { w: 370, cls: 'card amber hidden' }) +
        I(P + 'pay', 410, 128, '<div class="hd">' + '希望する支払い方法' + '</div>' +
          row(P + 'p0', 'クレジットカード、月払い', '', '少ない', 'tsaasbusine-strike') +
          row(P + 'p1', '請求書 + 銀行振込', '', '年払い') +
          '<div class="tsaasbusine-chip-l gray" id="' + P + 'pq">' + '登録番号入りの適格請求書' + '</div>',
          { w: 370, cls: 'card blue hidden' }) +
        I(P + 'chn', 20, 262, '<div class="hd">' + '年間の受注件数' + '</div>' +
          hbar(P + 'c0', '直販', DIRECT, PARTNER, String(DIRECT), 'blue') +
          hbar(P + 'c1', 'パートナー', PARTNER, PARTNER, String(PARTNER), 'green'),
          { w: 370, cls: 'card green hidden' }) +
        I(P + 'pm', 410, 262, '<div class="hd">' + f('パートナーの取り分 {m}%', { m: MARGIN }) + '</div>' +
          row(P + 'm0', 'パートナー経由1件の純額', yk(LIST) + ' 定価', yk(NET)) +
          row(P + 'm1', '直販の合計', DIRECT + ' × ' + yk(LIST), yk(TD)) +
          row(P + 'm2', 'パートナーの合計', PARTNER + ' × ' + yk(NET), yk(TP), 'tsaasbusine-tot'),
          { w: 370, cls: 'card purple hidden' }) +
        I(P + 'mh', 20, 16, '<div class="hd">' + 'ローンチ前の必須事項' + '</div><div class="tsaasbusine-g4">' +
          ['日本語のUI、文書、サポート', '求められればデータを日本に保存', '試用の後、PoC', '日本企業の導入事例'].map(function (g) { return '<span>' + g + '</span>'; }).join('') + '</div>',
          { w: 760, cls: 'card green hidden' }) +
        moral(P + 'moral', '日本の顧客の買い方で売る：稟議、予算、請求書、パートナー'),
      steps: [
        step(at('t', 't1'), f('Lumen Deskはシンガポールではカード登録で成功しています。日本では{s}社が試しますが、カードで支払うのはわずか<b>{n}社</b>です。', { s: cm(SIGNUPS), n: PAID }), paintAt, 0),
        step(at('h', 'h1', 'h2'), '日本企業はよく<b>稟議</b>を通じて購入します：複数の管理職が順に承認する書面の提案です。', paintAt, 1),
        step(at('h3'), '多くの企業は<b>4月</b>に会計年度を始め、1〜3月に予算を決めます。その時期を逃すと1年待つことになります。', paintAt, 2),
        step(at('h4'), 'B2Bの買い手は、毎月のクレジットカードではなく、年払いの<b>請求書と銀行振込</b>を望むことが多いです。', paintAt, 3),
        step(at('h5'), '2023年10月以降、買い手が消費税の仕入税額控除を受けるには、売り手の登録番号が入った<b>適格請求書</b>が必要です。', paintAt, 4),
        step(at('c', 'c1', 'c2'), f('Lumen Deskは<b>パートナー</b>と契約します：システムインテグレーターと販売代理店です。パートナーは年{p}件、直販は{d}件を受注します。', { p: PARTNER, d: DIRECT }), paintAt, 5),
        step(at('c3'), f('パートナーは{l}の取引ごとに{m}%を受け取るので、Lumenの取り分は{n}。それでもパートナー経由は直販の{td}に対して<b>{tp}</b>をもたらします。', { m: MARGIN, l: yk(LIST), n: yk(NET), tp: yk(TP), td: yk(TD) }), paintAt, 6),
        step(at('m', 'm1', 'm2', 'm3', 'm4'), 'ローンチ前に：日本語のUIと<b>サポート</b>、求められれば日本でのデータ保存、PoC、国内の導入事例。', paintAt, 7),
        step(at('t', 't1'), '日本の顧客の買い方で売りましょう：<b>稟議、予算、請求書、パートナー</b>。', paintAt, 8)
      ]
    });
  })();

  /* ======================= 13. Board Decision: Growth vs Efficiency ======================= */
  (function () {
    var P = 'tsaasbusine-p-bd-';
    var N = [
      ['t', '# 取締役会の判断：成長か効率か'],
      ['t1', 'Hikari Cloud、ARR ¥1,000M'],
      ['', ''],
      ['k', '# 2つの健康診断'],
      ['k1', '- Rule of 40：成長率% + 利益率%'],
      ['k2', '  が40以上であるべき'],
      ['k3', '- バーンマルチプル：純バーン ÷ 純新規ARR'],
      ['k4', '  （低いほど良く、1未満は効率的）'],
      ['k5', '- ランウェイ：現金 ÷ 月のバーン'],
      ['', ''],
      ['o', '# 来年の3つのプラン'],
      ['o1', '- A：営業を急いで採用し、成長優先'],
      ['o2', '- B：コストを削り、利益優先'],
      ['o3', '- C：継続率を直してから成長'],
      ['', ''],
      ['d', '# トリガー付きで決める'],
      ['d1', '- Cを選び、四半期ごとに見直す'],
      ['d2', '- Q2までにNRR < 106%ならBに切り替え']
    ];
    var at = finder(N, 'board-tradeoff');
    var ARR = 1000, CASH = 600;
    /* plan: growth %, operating margin % (on revenue of about ¥1,000M) */
    var NOW = [30, -15];
    var PLANS = [['A', 45, -40], ['B', 25, 5], ['C', 35, -5]];
    var r40 = function (g, m) { return g + m; };
    var burn = function (m) { return m < 0 ? -m * ARR / 100 : 0; };
    var runway = function (m) { var b = burn(m); return b ? Math.round(CASH / (b / 12)) : 0; };
    var bmul = function (g, m) { var b = burn(m); return b ? (b / (g * ARR / 100)).toFixed(2) : '—'; };
    var R0 = r40(NOW[0], NOW[1]), B0 = burn(NOW[1]), RW0 = runway(NOW[1]), BM0 = bmul(NOW[0], NOW[1]);
    var PR = PLANS.map(function (p) { return [r40(p[1], p[2]), burn(p[2]), runway(p[2]), bmul(p[1], p[2])]; });
    if (R0 !== 15 || B0 !== 150 || RW0 !== 48 || BM0 !== '0.50' ||
      PR.map(function (r) { return r.join('/'); }).join() !== '5/400/18/0.89,30/0/0/—,30/50/144/0.14') throw new Error('board-tradeoff: data drifted');
    var sg = function (v) { return (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v) + '%'; };
    var RL = ['成長率', '利益率', 'Rule of 40', 'バーン / 年', 'ランウェイ'];
    var cellv = function (k, r) {
      var p = PLANS[k], x = PR[k];
      return [sg(p[1]), sg(p[2]), String(x[0]), yM(x[1]), x[2] ? f('{m}か月', { m: x[2] }) : 'バーンなし'][r];
    };
    var PN = ['急成長', '利益優先', '継続率、次に成長'];
    var grid = '<div class="tsaasbusine-grid tsaasbusine-pg"><div class="tsaasbusine-gh"></div>' +
      PLANS.map(function (p, k) { return '<div class="tsaasbusine-gh" id="' + P + 'h' + k + '"><b>' + f('プラン{p}', { p: p[0] }) + '</b><span>' + PN[k] + '</span></div>'; }).join('') +
      RL.map(function (l, r) {
        return '<div class="tsaasbusine-gm gray">' + l + '</div>' +
          PLANS.map(function (p, k) { return '<div class="tsaasbusine-gc gray" id="' + P + 'c' + k + r + '">' + cellv(k, r) + '</div>'; }).join('');
      }).join('') + '</div>';
    var MAP = { now: 0, r40: [1, 6], bm: [2, 6], pl: 3, dec: 7, moral: 8 };
    PLANS.forEach(function (p, k) { MAP['h' + k] = 3 + k; RL.forEach(function (l, r) { MAP['c' + k + r] = 3 + k; }); });
    var paintAt = stager(P, MAP, function (a, n) {
      PLANS.forEach(function (p, k) {
        RL.forEach(function (l, r) {
          var t = 'gray';
          if (n >= 6 && r === 2) t = PR[k][0] >= 30 ? 'green' : 'red';
          if (n >= 6 && r === 4) t = k === 0 ? 'red' : 'green';
          if (n >= 6 && r === 0) t = k === 1 ? 'amber' : 'gray';
          if (n >= 7 && k === 2) t = 'green';
          tone(a, P + 'c' + k + r, t);
        });
      });
      tone(a, P + 'r40', n >= 1 ? 'red' : 'gray');
    });
    S.push({
      level: 'pro', id: 'board-tradeoff', title: '取締役会の判断：成長か効率か', pillar: 'トレードオフ', file: 'board-tradeoff.md',
      tag: '急成長か、稼ぐか？<b>Rule of 40</b>、バーンマルチプル、ランウェイでプランを比べ、トリガーを付けて決めましょう。',
      code: notes(N),
      html:
        I(P + 'now', 20, 16, '<div class="hd">' + 'Hikari Cloud · 現在' + '</div>' +
          row(P + 'n0', 'ARR', '', yM(ARR)) +
          row(P + 'n1', '成長率 / 利益率', '', sg(NOW[0]) + ' / ' + sg(NOW[1])) +
          row(P + 'n2', '現金', f('年{b}のバーン', { b: yM(B0) }), yM(CASH)),
          { w: 360, cls: 'card gray hidden' }) +
        I(P + 'r40', 400, 16, '<div class="hd">' + 'Rule of 40' + '</div>' +
          '<div class="tsaasbusine-big">' + f('{g} + ({m}) = {r}', { g: NOW[0], m: '−' + Math.abs(NOW[1]), r: R0 }) + '</div>' +
          '<div class="tsaasbusine-sub">' + '目標：40以上' + '</div>' +
          '<div class="tsaasbusine-row" id="' + P + 'bm"><i>' + 'バーンマルチプル' + '</i><span>' + yM(B0) + ' ÷ ' + yM(NOW[0] * ARR / 100) + '</span><b>' + BM0 + '</b></div>',
          { w: 380, cls: 'card gray hidden' }) +
        I(P + 'dec', 400, 16, '<div class="hd">' + '取締役会の決定' + '</div>' +
          '<div class="tsaasbusine-txt">' + '<b>プランC</b>、四半期ごとに見直し。トリガー：Q2までにNRRが106%未満ならプランBに切り替え。' + '</div>',
          { w: 380, cls: 'card green hidden' }) +
        I(P + 'pl', 20, 164, grid, { w: 760, cls: 'card gray hidden' }) +
        moral(P + 'moral', '継続率が成長を定着させるときだけ、成長にお金を払う'),
      steps: [
        step(at('t', 't1'), f('Hikari CloudはARR <b>{a}</b>、年{g}で成長し、利益率は{m}、現金は{c}です。', { a: yM(ARR), g: sg(NOW[0]), m: sg(NOW[1]), c: yM(CASH) }), paintAt, 0),
        step(at('k', 'k1', 'k2'), f('<b>Rule of 40</b>：成長率 + 利益率 = {g} − {m} = <b>{r}</b>。40を大きく下回ります。', { g: NOW[0], m: Math.abs(NOW[1]), r: R0 }), paintAt, 1),
        step(at('k3', 'k4', 'k5'), f('<b>バーンマルチプル</b>：新規ARR {n}のために{b}を使い = {x}。今は効率的で、ランウェイは{w}か月です。', { b: yM(B0), n: yM(NOW[0] * ARR / 100), x: BM0, w: RW0 }), paintAt, 2),
        step(at('o', 'o1'), f('<b>プランA</b>：営業を急いで採用。成長率{g}、ただし利益率{m}：ランウェイは<b>{w}か月</b>に縮みます。', { g: sg(PLANS[0][1]), m: sg(PLANS[0][2]), w: PR[0][2] }), paintAt, 3),
        step(at('o2'), f('<b>プランB</b>：コスト削減。利益率{m}で黒字、Rule of 40 = {r}。ただし成長は{g}に鈍り、競合がシェアを伸ばします。', { m: sg(PLANS[1][2]), r: PR[1][0], g: sg(PLANS[1][1]) }), paintAt, 4),
        step(at('o3'), f('<b>プランC</b>：まずオンボーディングと拡大を直し、それから成長。成長率{g}、利益率{m}、ランウェイ{w}か月。', { g: sg(PLANS[2][1]), m: sg(PLANS[2][2]), w: PR[2][2] }), paintAt, 5),
        step(at('k1', 'k5'), 'BとCはどちらも<b>30</b>。Aは5で、18か月以内に、その時の市場環境がどうであれ新たな資金が必要です。', paintAt, 6),
        step(at('d', 'd1', 'd2'), '取締役会は書面のトリガー付きで<b>C</b>を選びます。プランは気分ではなくデータで変わります。', paintAt, 7, function (a) { a.flash(P + 'dec'); }),
        step(at('t'), '<b>継続率</b>が成長を定着させるときだけ、成長にお金を払いましょう。', paintAt, 8)
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'churn-rescue': {
      facts: [
        ['アクティベーション', '顧客が残ることを予測する最初の週の行動（ここではカレンダー連携）'],
        ['コホート', '同じ月に開始した顧客を、時間を追って比べたもの'],
        ['ロゴ解約率', '期間中に解約した顧客の割合'],
        ['顧客の継続期間', '約1 ÷ 月次解約率：4% → 25か月'],
        ['先行指標', '解約より先に動く指標。早めに手を打てる']
      ],
      pitfalls: [
        '顧客がどこでつまずくかをデータが示す前に、解決策（「機能を増やす」）から始める。',
        'コホート全体を比べず、良かった1か月で成功を主張する。',
        '相関と因果を混同する：新しいコホートで対策を試して比べましょう。',
        '責任者を決めずに去り、プロジェクト後にダッシュボードが見られなくなる。'
      ],
      uses: [
        'カスタマーサクセスとプロダクトのチームは、アクティベーション指標を1つ選び毎週見直します。',
        'コンサルタントは効果の証拠として、前後のコホートのグラフを示します。',
        'オンボーディングの再設計は、解約した顧客へのインタビューから始まることが多いです。'
      ],
      interview: [
        { q: '顧客の40%がアクティベートして解約率1%、残りは6%。全体の解約率は？', a: '0.4 × 1% + 0.6 × 6% = 月4.0%。アクティベーション率70%なら2.5%に下がります。' },
        { q: 'オンボーディングの対策で解約が減ったことをどう証明しますか？', a: '対策後に開始したコホートを、それ以前のコホートと同じ月数で比べ、まずアクティベーション率が動いたかを確かめ、少なくとも2〜3のコホートを見ます。' }
      ]
    },
    'japan-saas-market': {
      facts: [
        ['稟議', '購入前に複数の管理職へ回して承認を得る書面の提案'],
        ['会計年度', '多くの日本企業は4月〜3月で、予算は暦年の早い時期に決まる'],
        ['請求書払い', '請求書に対して銀行振込で支払うこと。B2Bで一般的'],
        ['インボイス制度（適格請求書等保存方式）', '2023年10月1日以降、買い手が仕入税額控除を受けるには、売り手の登録番号が入った請求書が必要'],
        ['販売代理店', '自社製品を販売し、マージンを得るパートナー'],
        ['PoC（概念実証）', '本契約の前に、実際の業務で行う短い有料または無料の試行']
      ],
      pitfalls: [
        'セルフサービスのカード登録が、他の市場と同じように有料化すると期待する。',
        'UIは翻訳したのに、サポート、契約、請求書は英語のまま。',
        '4月の予算がすでに固まった2月に提案する。',
        '研修なしに多くのパートナーと契約し、誰も売らない。'
      ],
      uses: [
        '海外のSaaS企業は、国内パートナーと日本語のサポートチームを持って日本に参入することが多いです。',
        '営業チームは稟議に使える資料を用意します：費用、効果、セキュリティの回答、導入事例。',
        '請求チームは請求書払いと銀行振込、年間契約を追加します。'
      ],
      interview: [
        { q: 'パートナーが¥1,200kの取引の25%を受け取ります。ベンダーの取り分は？それでもパートナーを使う理由は？', a: '¥900k。パートナーは信頼、国内の販路、サポートの体制をもたらします。¥900kのパートナー経由30件は、¥1,200kの直販8件を上回ります。' },
        { q: 'セルフサービスのSaaSを日本で売るために、何を変えますか？', a: '日本語のUIとサポート、適格請求書による請求書払い、年間契約、稟議に合う資料、そして販路のためのパートナー。' }
      ]
    },
    'board-tradeoff': {
      facts: [
        ['Rule of 40', '売上成長率% + 利益率%（EBITDAやフリーキャッシュフローを使うことが多い）。40以上がよくある目標'],
        ['バーンマルチプル', '純キャッシュバーン ÷ 純新規ARR。1未満は効率的、2超は警告のサイン'],
        ['ランウェイ', '現在のバーンで現金が尽きるまでの月数'],
        ['NRR', '売上純継続率。NRRが高いほど、成長1円あたりのコストが安くなる'],
        ['トリガー', 'プランを切り替える、事前に合意した指標と期日']
      ],
      pitfalls: [
        'ランウェイが短いのに成長を追い、後で資金調達できることを期待する。',
        '利益率の目標を達成するためにカスタマーサクセスを削り、翌年の解約を増やす。',
        '異なる利益指標を使ったRule of 40のスコアを比べる。',
        '見直しの時点がない計画を立て、失敗しているプランが1年間続く。'
      ],
      uses: [
        '取締役会と投資家は、Rule of 40とバーンマルチプルでSaaS企業を比べます。',
        'CFOは年間計画の前に、ランウェイを含む2〜3のシナリオを作ります。',
        '経営陣は採用のペースについて四半期ごとのトリガーを設定します。'
      ],
      interview: [
        { q: '成長率35%、利益率−5%。Rule of 40のスコアは？', a: '35 +（−5）= 30、目標の40を下回ります。' },
        { q: '2つのプランのRule of 40のスコアが同じです。どう選びますか？', a: 'ランウェイとリスク、成長の持続性（継続率）、プランが外れたら何が起きるかを見ます。そのうえで切り替えのトリガーを加えます。' }
      ]
    }
  });
})();
