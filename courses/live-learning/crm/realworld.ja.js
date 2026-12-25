/* CRM & Customer Service track — Real world (level 'pro'): a CRM rollout at a Japanese B2B distributor,
 * a ticket backlog crisis, and privacy rules for customer data (Japan's APPI and the EU GDPR at a high
 * level). Stage is 800 x 450 px. Notes panel; steps find their note lines by a fixed KEY. Every number on
 * stage is computed from the data at the top of each lesson, with a check that throws if it drifts. Every
 * step sets its own end state. All companies, people and figures are fictional; legal points are a summary,
 * not legal advice. Every class and id starts with tcrm-r- (realworld.css). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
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
  var pc = function (x) { return Math.round(x) + '%'; };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }).join(' '); };
  var num = function (n) { return n.toLocaleString('en-US'); };

  var S = [];

  /* ======================= 13. CRM Rollout at a Japanese B2B Distributor ======================= */
  var jN = [
    ['t', '# ケース：Hikari Kiki のCRM'],
    ['t1', '工業部品の代理店、名古屋'],
    ['t2', '営業担当120人、それぞれExcelファイル1つ'],
    ['', ''],
    ['g', '# 目標'],
    ['g1', '- 全支店で顧客マスタを1つに'],
    ['g2', '- HQからパイプラインが見える'],
    ['g3', '- 週次報告にかける時間を削減'],
    ['', ''],
    ['a', '# 合意形成'],
    ['a1', '- 根回し：まず一人ずつ話す'],
    ['a2', '- 稟議：承認書を順に押印'],
    ['', ''],
    ['d', '# データ'],
    ['d1', '- Excelの行＋名刺（meishi）'],
    ['d2', '- 標準化、重複排除、階層を構築'],
    ['', ''],
    ['r', '# 展開'],
    ['r1', '- 1支店で試行 -> 地域 -> 全国'],
    ['r2', '- 週次アクティブな担当者を追跡'],
    ['', ''],
    ['s', '# 定着の決め手'],
    ['s1', '- 管理者がCRMで会議を運営'],
    ['s2', '- 古いExcelレポートを廃止'],
    ['s3', '- モバイル入力と名刺スキャン']
  ];
  var jAt = finder(jN, 'japan-b2b-rollout');
  var J_REPS = 120, J_ROWS = 38000, J_CARDS = 9000, J_CONTACTS = 21500, J_ACCOUNTS = 6200;
  var J_RINGI = ['課長', '営業部長', 'IT部長', '社長'];
  var J_PH = [['試行', '大阪支店', 15], ['地域', '西日本', 45], ['全国', '全9支店', 120]];
  var J_WK = [6, 7, 8, 9, 10, 11, 12, 13];   /* pilot reps active each week, of 15 */
  var J_NAT = 104, J_REP0 = 5, J_REP1 = 1.5;   /* nationwide active reps; report hours per rep per week */
  var jDup = pc((1 - J_CONTACTS / (J_ROWS + J_CARDS)) * 100);
  if (J_ROWS + J_CARDS !== 47000 || jDup !== '54%' || J_PH[2][2] !== J_REPS || pc(J_WK[0] / 15 * 100) !== '40%' ||
      pc(J_WK[7] / 15 * 100) !== '87%' || pc(J_NAT / J_REPS * 100) !== '87%') throw new Error('japan-b2b-rollout: data');
  S.push({
    level: 'pro', id: 'japan-b2b-rollout', title: 'ケース：日本でのCRM展開', pillar: 'クライアント案件', file: 'japan-b2b-rollout.md',
    tag: 'まず合意し、データを整え、1支店で<b>試行</b>し、CRMを管理者が<b>事業を運営する</b>場所にします。',
    code: notes(jN),
    html:
      I('tcrm-r-j-co', 20, 30, '<div class="hd">クライアント · Hikari Kiki</div><div class="tcrm-r-sub">工業部品の代理店、名古屋</div>' +
        '<div class="tcrm-r-xl">' + range(12).map(function () { return '<i>xlsx</i>'; }).join('') + '</div>' +
        '<div class="tcrm-r-sub">' + f('{n}人の担当者、シートは1人1枚 · HQにパイプラインは見えない', { n: J_REPS }) + '</div>', { w: 250, cls: 'card gray hidden' }) +
      I('tcrm-r-j-goal', 20, 200, '<div class="hd">目標</div><div class="tcrm-r-li">顧客マスタを1つに</div><div class="tcrm-r-li">HQからパイプラインが見える</div><div class="tcrm-r-li" id="tcrm-r-j-gl">' + f('報告：週{a}時間 → {b}時間', { a: J_REP0, b: J_REP1 }) + '</div>', { w: 250, cls: 'card blue hidden' }) +
      I('tcrm-r-j-ringi', 290, 30, '<div class="hd">稟議 · 承認ルート</div><div class="tcrm-r-route">' +
        J_RINGI.map(function (r, k) { return '<div class="tcrm-r-stamp" id="tcrm-r-j-st' + k + '"><i>印</i><span>' + r + '</span></div>'; }).join('') + '</div>' +
        '<div class="tcrm-r-sub" id="tcrm-r-j-nm">まず根回し：承認者全員が計画を一人ずつ聞きました</div>', { w: 490, cls: 'card purple hidden' }) +
      I('tcrm-r-j-data', 290, 30, '<div class="hd">データ移行</div><div class="tcrm-r-flow">' +
        '<span>' + f('Excelの{n}行', { n: num(J_ROWS) }) + '</span><span>' + f('名刺{n}枚', { n: num(J_CARDS) }) + '</span><b>→</b><span class="tcrm-r-ok">' +
        f('{c}取引先責任者（{a}取引先）', { c: num(J_CONTACTS), a: num(J_ACCOUNTS) }) + '</span></div>' +
        '<div class="tcrm-r-sub">' + f('行の{d}が重複でした', { d: jDup }) + '</div>', { w: 490, cls: 'card amber hidden' }) +
      I('tcrm-r-j-tree', 290, 150, '<div class="hd">取引先階層</div><div class="tcrm-r-tree"><b>Tokai Motors Group</b>' +
        '<div><span>豊橋工場</span><span>岐阜工場</span></div><em>代理店経由で販売：Chubu Trading</em></div>', { w: 490, cls: 'card gray hidden' }) +
      J_PH.map(function (p, k) {
        return I('tcrm-r-j-p' + k, 290 + k * 166, 150, '<b>' + p[0] + '</b><div class="tcrm-r-sub">' + p[1] + '</div><em>' + f('{n}人', { n: p[2] }) + '</em>', { w: 158, cls: 'tcrm-r-ph gray hidden' });
      }).join('') +
      I('tcrm-r-j-chart', 290, 236, '<div class="hd">試行 · 週ごとのアクティブ担当者（15人中）</div><div class="tcrm-r-cols">' +
        J_WK.map(function (n, k) { return '<div><i id="tcrm-r-j-c' + k + '"></i><span>' + pc(n / 15 * 100) + '</span></div>'; }).join('') + '</div>', { w: 490, cls: 'card gray hidden' }) +
      I('tcrm-r-j-res', 20, 300, '<div class="hd">全国 · 6か月後</div><b class="tcrm-r-big" id="tcrm-r-j-rv">—</b>', { w: 250, cls: 'card green hidden' }) +
      moral('tcrm-r-j-moral', '先に合意し、小さく試行し、CRMを仕事の場にする'),
    steps: [
      { line: jAt('t', 't1', 't2'), say: f('Hikari Kiki は<b>{n}人の担当者</b>で工業部品を販売しています。各自が顧客を自分のExcelファイルで管理しているため、HQにはパイプラインが見えません。', { n: J_REPS }), run: function (a) {
        a.show('tcrm-r-j-co'); a.hide('tcrm-r-j-goal tcrm-r-j-ringi tcrm-r-j-data tcrm-r-j-tree ' + ids('tcrm-r-j-p', 3) + ' tcrm-r-j-chart tcrm-r-j-res tcrm-r-j-moral');
      }, wait: 3600 },
      { line: jAt('g', 'g1', 'g2', 'g3'), say: f('プロジェクトはクライアントと3つの目標に合意します。そのうち1つは全担当者にとって明白です：週次報告を<b>{a}時間から{b}時間</b>へ。', { a: J_REP0, b: J_REP1 }), run: function (a) {
        a.show('tcrm-r-j-goal'); a.flash('tcrm-r-j-gl');
      }, wait: 3600 },
      { line: jAt('a', 'a1'), say: '正式な会議の前に、スポンサーは<b>根回し</b>を行います。各管理者と一対一で話し、懸念を聞いて計画を調整します。', run: function (a) {
        a.show('tcrm-r-j-ringi'); a.rm(ids('tcrm-r-j-st', 4), 'tcrm-r-on'); a.flash('tcrm-r-j-nm');
      }, wait: 3800 },
      { line: jAt('a2'), say: '続いて<b>稟議</b>書が承認のために回覧されます。先に話をしてあるので、押印は速やかに進みます。', run: function (a) {
        J_RINGI.forEach(function (r, k) { a.later(450 * k, function () { a.add('tcrm-r-j-st' + k, 'tcrm-r-on'); }); });
      }, wait: 3800 },
      { line: jAt('d', 'd1', 'd2'), say: f('Excelの{r}行と名刺{c}枚を標準化・重複排除します。<b>{d}</b>が重複で、残りは{n}の取引先責任者です。', { r: num(J_ROWS), c: num(J_CARDS), d: jDup, n: num(J_CONTACTS) }), run: function (a) {
        a.hide('tcrm-r-j-ringi'); a.show('tcrm-r-j-data tcrm-r-j-tree');
      }, wait: 4000 },
      { line: jAt('d2'), say: '取引先に<b>階層</b>を持たせます：グループ会社と各工場、そして購入先の代理店。これで全支店が顧客の全体像を見られます。', run: function (a) {
        a.flash('tcrm-r-j-tree');
      }, wait: 3600 },
      { line: jAt('r', 'r1'), say: '展開は<b>段階的</b>に：大阪支店の担当者15人で試行し、次に西日本、そして全9支店へ。', run: function (a) {
        a.hide('tcrm-r-j-tree'); a.show(ids('tcrm-r-j-p', 3)); tone(a, 'tcrm-r-j-p0', 'blue');
      }, wait: 3600 },
      { line: jAt('r2'), say: f('試行では<b>週次アクティブな担当者</b>を追跡します：担当者の要望による修正を経て、1週目の{a}から8週目の{b}へ。', { a: pc(J_WK[0] / 15 * 100), b: pc(J_WK[7] / 15 * 100) }), run: function (a) {
        a.show('tcrm-r-j-chart');
        J_WK.forEach(function (n, k) { a.later(150 * k, function () { a.css('tcrm-r-j-c' + k, 'height', Math.round(n / 15 * 100) + '%'); }); });
      }, wait: 3800 },
      { line: jAt('s', 's1', 's2', 's3'), say: '定着の決め手：管理者が週次会議を<b>CRMから</b>運営し、古いExcelレポートを廃止し、担当者は携帯で訪問を記録します。', run: function (a) {
        a.hide('tcrm-r-j-goal'); a.show('tcrm-r-j-res'); tone(a, 'tcrm-r-j-p0 tcrm-r-j-p1 tcrm-r-j-p2', 'green');
        a.set('tcrm-r-j-rv', f('{n}人がアクティブ（担当者{t}人中、{p}）', { n: J_NAT, t: J_REPS, p: pc(J_NAT / J_REPS * 100) }));
      }, wait: 4000 },
      { say: '先に合意し、<b>小さく試行</b>し、CRMを仕事の場にします。', run: function (a) { a.show('tcrm-r-j-moral'); }, wait: 3200 }
    ]
  });

  /* ======================= 14. A Ticket Backlog Crisis ======================= */
  var bN = [
    ['t', '# ケース：バックログ危機'],
    ['t1', 'Sora Mobile がアプリの新バージョンをリリース'],
    ['', ''],
    ['m', '# 計算'],
    ['m1', '- バックログは流入 − 処理で増える'],
    ['m2', '- 流入600、処理450 = 1日あたり+150'],
    ['', ''],
    ['x', '# 出血を止める'],
    ['x1', '- インシデントを宣言し、責任者を1人置く'],
    ['x2', '- トリアージ：まず優先度、次に古い順'],
    ['x3', '- 重複は1つの問題にリンクする'],
    ['', ''],
    ['f', '# 流れを直す'],
    ['f1', '- 流入を減らす：バナー、ヘルプ記事'],
    ['f2', '- 処理を増やす：スウォーミング、臨時要員'],
    ['f3', '- 根本原因（バグ）を修正する'],
    ['', ''],
    ['c', '# 伝える'],
    ['c1', '- ステータスページ、正直な日付'],
    ['', ''],
    ['l', '# 学ぶ'],
    ['l1', '- レビュー：リリースに備えて体制を計画']
  ];
  var bAt = finder(bN, 'backlog-crisis');
  /* phases: [last day, inflow per day, outflow per day] */
  var B_PH = [[10, 600, 450], [14, 400, 550], [17, 250, 550]];
  var B_START = 300, B_NORMAL = 300, B_BUG = 70;
  var bLog = [B_START];
  (function () {
    var d = 1;
    B_PH.forEach(function (p) { for (; d <= p[0]; d++) bLog.push(bLog[d - 1] + p[1] - p[2]); });
  })();
  var B_PEAK = bLog[10], B_MID = bLog[14], B_END = bLog[17];
  if (bLog.length !== 18 || B_PEAK !== 1800 || B_MID !== 1200 || B_END !== B_NORMAL || (B_MID - B_NORMAL) / (B_PH[2][2] - B_PH[2][1]) !== 3) throw new Error('backlog-crisis: data');
  var bMax = 2000;
  S.push({
    level: 'pro', id: 'backlog-crisis', title: 'ケース：チケットのバックログ危機', pillar: 'インシデント', file: 'backlog-crisis.md',
    tag: 'バックログは<b>流入 − 処理</b>で増えます。流入を減らし、処理を増やし、原因を直し、<b>顧客に伝えましょう</b>。',
    code: notes(bN),
    html:
      I('tcrm-r-b-chart', 20, 30, '<div class="hd">日別の未処理チケット</div><div class="tcrm-r-bl">' +
        bLog.map(function (n, k) { return '<div><i id="tcrm-r-b-d' + k + '"></i><span>' + k + '</span></div>'; }).join('') +
        '<em style="bottom:' + Math.round(B_NORMAL / bMax * 100) + '%"></em></div>', { w: 470, cls: 'card gray hidden' }) +
      I('tcrm-r-b-flow', 510, 30, '<div class="hd">1日あたり</div><div class="field"><i>流入</i><b id="tcrm-r-b-in">—</b></div><div class="field"><i>処理</i><b id="tcrm-r-b-out">—</b></div>' +
        '<div class="field"><i>バックログ</i><b id="tcrm-r-b-bk">—</b></div>', { w: 270, cls: 'card gray hidden' }) +
      I('tcrm-r-b-cmd', 510, 172, '<div class="hd">インシデント</div><div class="tcrm-r-li">責任者：Rina（サポートマネージャー）</div><div class="tcrm-r-li">スタンドアップ 9:00 と 16:00</div>', { w: 270, cls: 'card red hidden' }) +
      I('tcrm-r-b-tri', 20, 252, '<div class="hd">トリアージ</div><div class="tcrm-r-q"><span class="chip red">P1–P2を先に</span> <span class="chip amber">次に古い順</span> <span class="chip purple" id="tcrm-r-b-dup">' +
        f('{p}% = 同じログインのバグ → 問題1件', { p: B_BUG }) + '</span></div>', { w: 470, cls: 'card gray hidden' }) +
      I('tcrm-r-b-act', 510, 172, '<div class="hd">対応</div><div class="tcrm-r-li" id="tcrm-r-b-a0">アプリ内バナー＋ヘルプ記事</div><div class="tcrm-r-li" id="tcrm-r-b-a1">スウォーミング：製品の専門家＋臨時要員</div><div class="tcrm-r-li" id="tcrm-r-b-a2">バグ修正を14日目にリリース</div>', { w: 270, cls: 'card blue hidden' }) +
      I('tcrm-r-b-msg', 20, 252, '<div class="hd">ステータスページ</div><div class="tcrm-r-sub" id="tcrm-r-b-mt">—</div>', { w: 470, cls: 'card green hidden' }) +
      moral('tcrm-r-b-moral', '計算し、流入を減らし、処理を増やし、原因を直す'),
    steps: [
      { line: bAt('t', 't1', 'm', 'm1', 'm2'), say: f('リリース後、<b>1日{i}件のチケット</b>が届くのに、チームが処理できるのは{o}件だけ。バックログは毎日{g}件ずつ増えます。', { i: B_PH[0][1], o: B_PH[0][2], g: B_PH[0][1] - B_PH[0][2] }), run: function (a) {
        a.show('tcrm-r-b-chart tcrm-r-b-flow'); a.hide('tcrm-r-b-cmd tcrm-r-b-tri tcrm-r-b-act tcrm-r-b-msg tcrm-r-b-moral');
        bLog.forEach(function (n, k) { a.css('tcrm-r-b-d' + k, 'height', k <= 10 ? Math.round(n / bMax * 100) + '%' : '0%'); a.rm('tcrm-r-b-d' + k, 'tcrm-r-hi tcrm-r-dn'); });
        a.text('tcrm-r-b-in', String(B_PH[0][1])); a.text('tcrm-r-b-out', String(B_PH[0][2]));
        tone(a, 'tcrm-r-b-flow', 'red');
      }, wait: 3800 },
      { line: bAt('m1'), say: f('10日目には<b>{n}件の未処理チケット</b>があり、通常の6倍です。顧客は1週間以上待たされ、怒った顧客は2件目のチケットを開きます。', { n: num(B_PEAK) }), run: function (a) {
        a.set('tcrm-r-b-bk', num(B_PEAK)); a.add('tcrm-r-b-d10', 'tcrm-r-hi');
      }, wait: 3800 },
      { line: bAt('x', 'x1'), say: 'Rina が<b>インシデントを宣言</b>します：責任者は1人、スタンドアップは1日2回、各自が個別に頑張るのではなく共通の計画を1つ。', run: function (a) {
        a.show('tcrm-r-b-cmd');
      }, wait: 3600 },
      { line: bAt('x2', 'x3'), say: f('<b>トリアージ</b>：緊急のものを先に、次に古い順。チケットの{p}%は同じログインのバグなので、<b>1つの問題</b>レコードにリンクします。', { p: B_BUG }), run: function (a) {
        a.show('tcrm-r-b-tri'); a.flash('tcrm-r-b-dup');
      }, wait: 3800 },
      { line: bAt('f', 'f1', 'f2'), say: f('アプリ内バナーとヘルプ記事で流入が<b>{i}</b>に減り、専門家と臨時要員のスウォーミングで処理が<b>{o}</b>に増えます。', { i: B_PH[1][1], o: B_PH[1][2] }), run: function (a) {
        a.hide('tcrm-r-b-cmd'); a.show('tcrm-r-b-act'); a.add('tcrm-r-b-a0 tcrm-r-b-a1', 'tcrm-r-done'); a.rm('tcrm-r-b-a2', 'tcrm-r-done');
        a.set('tcrm-r-b-in', String(B_PH[1][1])); a.set('tcrm-r-b-out', String(B_PH[1][2])); tone(a, 'tcrm-r-b-flow', 'amber');
      }, wait: 3800 },
      { line: bAt('f2'), say: f('これでバックログは<b>減り</b>ます：1日{g}件ずつ、14日目は{a}件。', { g: B_PH[1][2] - B_PH[1][1], a: num(B_MID) }), run: function (a) {
        range(4).forEach(function (j) { var k = 11 + j; a.later(200 * j, function () { a.css('tcrm-r-b-d' + k, 'height', Math.round(bLog[k] / bMax * 100) + '%'); a.add('tcrm-r-b-d' + k, 'tcrm-r-dn'); }); });
        a.set('tcrm-r-b-bk', num(B_MID));
      }, wait: 3600 },
      { line: bAt('f3'), say: f('14日目に<b>バグ修正</b>がリリースされます。流入は{i}に下がり、バックログは1日{g}件減って、17日目に通常の水準（{n}）に戻ります。', { i: B_PH[2][1], g: B_PH[2][2] - B_PH[2][1], n: B_NORMAL }), run: function (a) {
        a.add('tcrm-r-b-a2', 'tcrm-r-done');
        range(3).forEach(function (j) { var k = 15 + j; a.later(200 * j, function () { a.css('tcrm-r-b-d' + k, 'height', Math.round(bLog[k] / bMax * 100) + '%'); a.add('tcrm-r-b-d' + k, 'tcrm-r-dn'); }); });
        a.set('tcrm-r-b-in', String(B_PH[2][1])); a.set('tcrm-r-b-bk', String(B_END)); tone(a, 'tcrm-r-b-flow', 'green');
      }, wait: 4000 },
      { line: bAt('c', 'c1'), say: 'その間ずっと、<b>ステータスページ</b>とメールで、バーンダウンの計算に基づく正直な日付を伝えるため、「更新はありますか？」というチケットが減ります。', run: function (a) {
        a.hide('tcrm-r-b-tri'); a.show('tcrm-r-b-msg');
        a.set('tcrm-r-b-mt', f('ログインの問題：修正をリリースしました。未処理のすべてのチケットに{d}日までに返信します。', { d: 17 }));
      }, wait: 3800 },
      { line: bAt('l', 'l1'), say: '<b>レビュー</b>では「誰が」ではなく「なぜ」を問います：今後のリリースでは追加の体制を確保し、流入が2日連続で処理を上回ると通知が出ます。', run: function (a) {
        a.flash('tcrm-r-b-chart');
      }, wait: 3800 },
      { say: '<b>計算</b>し、流入を減らし、処理を増やし、<b>原因</b>を直す。', run: function (a) { a.show('tcrm-r-b-moral'); }, wait: 3200 }
    ]
  });

  /* ======================= 15. Privacy Rules for Customer Data ======================= */
  var pN = [
    ['t', '# 顧客データのプライバシールール'],
    ['t1', '日本：個人情報保護法 · EU：GDPR（概要のみ。'],
    ['t2', '最新のガイダンスと法務担当を確認してください）'],
    ['', ''],
    ['u', '# 目的と最小限のデータ'],
    ['u1', '- 利用目的を明示し、それを守る'],
    ['u2', '- その目的に必要なものだけ収集する'],
    ['', ''],
    ['c', '# 同意'],
    ['c1', '- マーケティングメール：オプトイン'],
    ['c2', '- 第三者へのデータ提供：原則として'],
    ['c3', '  同意（個人情報保護法）、適法な根拠（GDPR）'],
    ['', ''],
    ['a', '# アクセスと保存期間'],
    ['a1', '- 各ロールは必要なものだけ見られる'],
    ['a2', '- 不要になったら削除または匿名化する'],
    ['', ''],
    ['r', '# 本人からの請求'],
    ['r1', '- 開示、訂正、利用停止、削除'],
    ['', ''],
    ['b', '# 漏えい'],
    ['b1', '- 個人情報保護法：PPCに報告し、本人に通知'],
    ['b2', '  （例：1,000人超に影響）'],
    ['b3', '- GDPR：72時間以内に監督機関へ'],
    ['', ''],
    ['x', '# 越境'],
    ['x1', '- 海外のSaaSは移転ルールを確認']
  ];
  var pAt = finder(pN, 'customer-data-privacy');
  var P_F = [['氏名', 'Aiko Ueda', 'Aiko Ueda'], ['メール', 'aiko@mail.example', 'aiko@mail.example'], ['電話', '090-1234-5678', '090-••••-5678'],
    ['注文', '注文23件', '注文23件'], ['カード', '4111 1111 1111 1111', '•••• 1111'], ['年収', '¥6–8M', ''], ['家族', '子ども2人', '']];
  var P_DROP = [5, 6];
  var P_LEAK = 1200, P_PPC = 1000, P_GDPR_H = 72, P_FINAL = 30;
  if (P_F.length !== 7 || !(P_LEAK > P_PPC) || P_DROP.some(function (k) { return P_F[k][2] !== ''; })) throw new Error('customer-data-privacy: data');
  S.push({
    level: 'pro', id: 'customer-data-privacy', title: '顧客データのプライバシールール', pillar: 'プライバシー', file: 'customer-data-privacy.md',
    tag: '<b>明示した目的</b>で収集し、必要なものだけを保持し、見られる人を限定し、<b>請求や漏えい</b>に備えます。',
    code: notes(pN),
    html:
      I('tcrm-r-p-rec', 20, 30, '<div class="hd">会員レコード · Mirai Mart</div>' +
        P_F.map(function (r, k) { return '<div class="field" id="tcrm-r-p-f' + k + '"><i>' + r[0] + '</i><b id="tcrm-r-p-v' + k + '">' + r[1] + '</b></div>'; }).join(''), { w: 280, cls: 'card blue hidden' }) +
      I('tcrm-r-p-pur', 330, 30, '<div class="hd">利用目的（プライバシー通知）</div><div class="tcrm-r-li">注文の配送とサポート対応</div><div class="tcrm-r-li">オファーの送付（同意がある場合）</div><div class="tcrm-r-li">サービスの改善（統計）</div>', { w: 450, cls: 'card purple hidden' }) +
      I('tcrm-r-p-con', 330, 168, '<div class="hd">同意</div><div class="tcrm-r-tg"><span class="tcrm-r-on">メールでのオファー</span><span>LINEでのオファー</span><span>パートナーとの共有</span></div>', { w: 450, cls: 'card gray hidden' }) +
      I('tcrm-r-p-role', 330, 30, '<div class="hd">誰が何を見られるか</div><div class="tcrm-r-roles"><div><b>サポートオペレーター</b><span>電話とカードはマスク</span></div>' +
        '<div><b>マーケティング</b><span>セグメントのみ、カードも電話もなし</span></div><div><b>データエクスポート</b><span>指名された2人、ログ記録</span></div></div>', { w: 450, cls: 'card gray hidden' }) +
      I('tcrm-r-p-ret', 330, 168, '<div class="hd">保存期間ルール（社内ポリシー）</div><div class="tcrm-r-sub">3年間購入がなければ匿名化。統計のため注文合計は保持</div>', { w: 450, cls: 'card gray hidden' }) +
      I('tcrm-r-p-req', 330, 260, '<div class="hd">Aikoからの請求</div><div class="tcrm-r-sub" id="tcrm-r-p-rq">「私のデータを送って、マーケティングをやめてください。」</div><div class="tcrm-r-steps"><span id="tcrm-r-p-s0">本人確認</span><span id="tcrm-r-p-s1">コピーを出力</span><span id="tcrm-r-p-s2">同意をオフ</span></div>', { w: 450, cls: 'card gray hidden' }) +
      I('tcrm-r-p-brc', 330, 30, '<div class="hd">漏えい · 0日目</div><div class="tcrm-r-sub">' + f('従業員が、会員{n}人分のエクスポートを個人のクラウドドライブにアップロードしました。', { n: num(P_LEAK) }) + '</div>' +
        '<div class="tcrm-r-dl" id="tcrm-r-p-d0"><b>1</b>封じ込め：ファイルを削除し、アクセス権をリセット</div>' +
        '<div class="tcrm-r-dl" id="tcrm-r-p-d1"><b>2</b>' + f('個人情報保護法：{p}人超 → PPCに速やかに報告し、確報は{d}日以内', { p: num(P_PPC), d: P_FINAL }) + '</div>' +
        '<div class="tcrm-r-dl" id="tcrm-r-p-d2"><b>3</b>影響を受けた会員に通知</div>' +
        '<div class="tcrm-r-dl" id="tcrm-r-p-d3"><b>4</b>' + f('EU居住者が含まれる？ GDPR：{h}時間以内に監督機関へ', { h: P_GDPR_H }) + '</div>', { w: 450, cls: 'card red hidden' }) +
      I('tcrm-r-p-xb', 20, 330, '<b>越境移転：</b>CRMが海外でホストされている → 外国への移転に関する個人情報保護法のルールを確認。日本とEUは互いの保護水準を認めています（2019年）。', { w: 760, cls: 'card amber hidden' }) +
      moral('tcrm-r-p-moral', '目的、最小限、アクセス、保存期間、そして請求と漏えいへの計画'),
    steps: [
      { line: pAt('t', 't1', 't2'), say: 'Mirai Mart のCRMには会員500,000人が登録されています。氏名、メール、電話、注文履歴は、日本の個人情報保護法でいう<b>個人情報</b>です。', run: function (a) {
        a.show('tcrm-r-p-rec'); a.hide('tcrm-r-p-pur tcrm-r-p-con tcrm-r-p-role tcrm-r-p-ret tcrm-r-p-req tcrm-r-p-brc tcrm-r-p-xb tcrm-r-p-moral');
        P_F.forEach(function (r, k) { a.text('tcrm-r-p-v' + k, r[1]); a.rm('tcrm-r-p-f' + k, 'tcrm-r-gone'); });
      }, wait: 3800 },
      { line: pAt('u', 'u1'), say: '会社は<b>利用目的</b>を明示して会員に伝える必要があり、通常はプライバシー通知で行います。新しい目的でデータを使うには同意が必要です。', run: function (a) {
        a.show('tcrm-r-p-pur');
      }, wait: 3800 },
      { line: pAt('u2'), say: '年収と家族の情報はそれらの目的のどれにも当てはまらないため、<b>収集をやめ</b>、削除します。', run: function (a) {
        P_DROP.forEach(function (k) { a.add('tcrm-r-p-f' + k, 'tcrm-r-gone'); });
      }, wait: 3600 },
      { line: pAt('c', 'c1', 'c2', 'c3'), say: 'Aikoが同意したのは<b>メールでのオファー</b>のみです。LINEでのオファーも、本人の同意なしのパートナーとの共有も行いません。', run: function (a) {
        a.show('tcrm-r-p-con');
      }, wait: 3800 },
      { line: pAt('a', 'a1'), say: '各<b>ロール</b>は必要なものだけを見ます：オペレーターにはマスクされた電話とカード、マーケティングにはセグメント、エクスポートは制限されログに残ります。', run: function (a) {
        a.hide('tcrm-r-p-pur tcrm-r-p-con'); a.show('tcrm-r-p-role');
        P_F.forEach(function (r, k) { if (P_DROP.indexOf(k) < 0) a.set('tcrm-r-p-v' + k, r[2]); });
      }, wait: 3800 },
      { line: pAt('a2'), say: 'データは必要な間だけ保持します。ここでは、購入なしで3年たった会員を<b>匿名化</b>するのが会社自身のルールです。', run: function (a) {
        a.show('tcrm-r-p-ret');
      }, wait: 3600 },
      { line: pAt('r', 'r1'), say: 'Aikoが自分のデータのコピーとマーケティング停止を求めます。どちらの法律でも、人々はこうした<b>請求</b>ができます。本人確認をしたうえで、遅滞なく対応します。', run: function (a) {
        a.show('tcrm-r-p-req'); a.rm('tcrm-r-p-s0 tcrm-r-p-s1 tcrm-r-p-s2', 'tcrm-r-done');
        [0, 1, 2].forEach(function (k) { a.later(450 * k, function () { a.add('tcrm-r-p-s' + k, 'tcrm-r-done'); }); });
      }, wait: 4000 },
      { line: pAt('b', 'b1', 'b2', 'b3'), say: f('<b>{n}人の会員</b>のエクスポートが漏えいします。{p}人超ならPPCへの報告と影響を受けた本人への通知が必要で、GDPRでは72時間の期限が加わります。', { n: num(P_LEAK), p: num(P_PPC) }), run: function (a) {
        a.hide('tcrm-r-p-role tcrm-r-p-ret tcrm-r-p-req'); a.show('tcrm-r-p-brc');
        [0, 1, 2, 3].forEach(function (k) { a.later(350 * k, function () { a.add('tcrm-r-p-d' + k, 'tcrm-r-on'); }); });
      }, wait: 4200 },
      { line: pAt('x', 'x1'), say: 'CRMは海外でホストされるSaaSなので、<b>越境移転</b>のルールも適用されます。契約と最新のガイダンスを法務チームと確認してください。', run: function (a) {
        a.show('tcrm-r-p-xb');
      }, wait: 3800 },
      { say: '目的、最小限、アクセス、保存期間、そして請求と漏えいへの<b>計画</b>。', run: function (a) { a.show('tcrm-r-p-moral'); }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'japan-b2b-rollout': {
      facts: [
        ['根回し（Nemawashi）', '正式な決定の前に、一対一の非公式な話し合いで合意を築くこと'],
        ['稟議（Ringi）', '承認のために、階層を上りながら押印を集めて回覧される文書の提案書'],
        ['名刺（Meishi）', '名刺。日本では連絡先データの主な入手元であることが多く、アプリでスキャンします'],
        ['取引先階層', '親グループ → 子会社・工場、および代理店とのリンク'],
        ['週次アクティブユーザー', 'その週にログインして実際に作業したユーザーの割合。導入の中核KPI'],
        ['ハイパーケア', '各フェーズの本番稼働後の最初の数週間に行う追加サポート']
      ],
      pitfalls: [
        '根回しを省き、正式な会議で管理者を驚かせてしまう：すると稟議が止まります。',
        '「念のため」にExcelの全列を移行し、古い混乱を新システムに持ち込む。',
        '古いExcelの週次レポートを残し、担当者が二重入力を強いられる。',
        '画面が実際の担当者で検証される前に、全支店へ一斉に展開する。'
      ],
      uses: [
        '試行支店のトップ担当者が、次のフェーズの社内チャンピオンになる。',
        '展示会の後、名刺スキャンから直接CRMの取引先責任者に登録する。',
        '管理者のパイプライン会議を、スライドではなくCRMダッシュボードで運営する。'
      ],
      interview: [
        { q: '従来型の日本の営業チームで、CRMの定着をどう進めますか？', a: 'まず根回しで管理者を味方につけ、古いレポートを廃止して二重入力をなくし、入力を素早くし（モバイル、名刺スキャン）、信頼される支店で試行し、すべての会議でリーダーがCRMデータを使います。' },
        { q: 'CRM展開中にどのKPIを追跡しますか？', a: '週次アクティブユーザー、担当者あたりの記録された活動数、直近14日間に更新された商談の割合、データ品質（重複、欠落項目）、そしてレポート時間の削減や予測精度などのビジネス成果です。' }
      ]
    },
    'backlog-crisis': {
      facts: [
        ['バックログ', '未解決のオープンなチケット。流入が処理を上回ると増える'],
        ['バーンダウン', 'バックログの1日あたりの減少：処理 − 流入'],
        ['問題レコード', '根本原因を1件のレコードにまとめ、多数のインシデントチケットをリンクする（ITIL）'],
        ['スウォーミング', 'チケットを階層間で回す代わりに、専門家が1つの課題に集まること'],
        ['デフレクション（自己解決への誘導）', 'チケットが作られる前にニーズに応えること：バナー、ヘルプ記事、ステータスページ'],
        ['非難しないレビュー', '責めるべき人ではなく、システムの中に原因を探す、インシデント後のレビュー']
      ],
      pitfalls: [
        '流入も体制も変えずに、全員に「もっと頑張れ」と言う。',
        '新しいチケットから先に処理し、最も古い顧客が一番長く待つことになる。',
        '重複チケットを、1つの問題にリンクせずに1件ずつ手で回答する。',
        '計算では裏付けられない楽観的な日付を顧客に伝える。'
      ],
      uses: [
        '前回のリリースのチケット曲線に基づく、リリース日の人員計画。',
        '修正がリリースされたら、問題にリンクされたすべてのチケットに一括返信する。',
        '流入が処理を2日連続で上回ったときのアラート。'
      ],
      interview: [
        { q: '未処理チケット1,800件、1日に400件届き550件解決。300件に戻るのはいつですか？', a: 'バックログは1日150件減ります。1,800 − 300 = 1,500、1,500 ÷ 150 = 10日。ほかに変化がなければです。' },
        { q: 'チケットのバックログ危機で、最初に何をしますか？', a: '責任者1人と運営リズムを決め、流入と処理を測り、優先度と経過時間でトリアージし、最大の原因を見つけて重複をリンクし、その後両面から攻めます：流入を減らし体制を増強しつつ、顧客には正直な日付を伝えます。' }
      ]
    },
    'customer-data-privacy': {
      facts: [
        ['APPI', '日本の個人情報の保護に関する法律。個人情報保護委員会（PPC）が所管'],
        ['利用目的', '個人情報保護法では、目的を特定して周知する必要があり、それ以外の利用には原則として同意が必要'],
        ['漏えい報告（個人情報保護法）', '2022年4月以降、一定の漏えい（例：1,000人超、機微データ、財産的被害のおそれ）はPPCに報告し、本人に通知する必要がある'],
        ['GDPR', 'EU一般データ保護規則。EUにいる人々のデータに適用される'],
        ['72時間', '個人データ侵害が人々にリスクとなる場合に、監督機関へ通知するGDPRの期限'],
        ['EU・日本の十分性認定', '2019年以降、EUと日本は互いのデータ保護を十分なものと認めている']
      ],
      pitfalls: [
        '明示した目的のない「あると便利」な項目を収集する。',
        'すべてのユーザーに全アクセス権と無制限のエクスポートを与える。',
        '非アクティブな顧客のデータを永久に保持する。',
        'テスト済みの漏えい対応計画がなく、議論している間に報告期限が過ぎてしまう。'
      ],
      uses: [
        'CRMで、オペレーターやマーケティング向けにマスクされた項目とロール別ビューを用意する。',
        'チャネルごと（メール、LINE、電話）の同意項目を設け、自動化が必ず確認する。',
        '本人確認を伴う請求対応プロセスと、すべての開示・削除のログ。'
      ],
      interview: [
        { q: '顧客1,200人分のCRMエクスポートが漏えいしました。日本ではどうしますか？', a: '封じ込め、露出した内容の評価を行い、1,000人を超えるため、PPCに報告（速やかな速報、続いて確報）し、影響を受けた本人に通知します。EU居住者が含まれる場合は、GDPRの72時間以内の監督機関への通知が適用される可能性があります。早めに法務を巻き込みます。' },
        { q: 'プライバシーを考慮してCRMのアクセスをどう設計しますか？', a: '最小権限：各ロールは必要な項目だけを見られ、機微なデータはマスクされ、エクスポートは制限されログに残り、アクセスは定期的に見直されます。' }
      ]
    }
  });
})();
