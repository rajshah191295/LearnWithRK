/* CRM & Customer Service track — Advanced (level 'adv'): the single customer view (matching and merging),
 * marketing automation and lead scoring, CSAT / NPS / churn, and AI in customer service. Stage is
 * 800 x 450 px. Notes panel; steps find their note lines by a fixed KEY. Every number on stage is computed
 * from the data at the top of each lesson, with a check that throws if it drifts. Every step sets its own
 * end state. All companies, people and figures are fictional. Every class and id starts with tcrm-v-. */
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

  var S = [];

  /* ======================= 9. Single Customer View ======================= */
  var vN = [
    ['t', '# 顧客の統合ビュー'],
    ['t1', '1人の顧客に1つのゴールデンレコード'],
    ['', ''],
    ['p', '# 課題'],
    ['p1', '- 同じ顧客が複数のシステムに存在'],
    ['p2', '- メールが4通、全体の履歴はなし'],
    ['', ''],
    ['n', '# 1. 標準化'],
    ['n1', '- メールは小文字、電話は数字のみ'],
    ['n2', '- K.K.、Co., Ltd.、株式会社を除去'],
    ['', ''],
    ['m', '# 2. 照合'],
    ['m1', '- 完全一致：メール、電話'],
    ['m2', '- あいまい一致：氏名＋会社、スコア化'],
    ['m3', '- スコア >= 0.90 は統合、0.70-0.90 は確認'],
    ['', ''],
    ['g', '# 3. 統合（サバイバーシップ）'],
    ['g1', '- 各項目は最も信頼できるソースから'],
    ['g2', '- すべてのソースIDを相互参照として保持']
  ];
  var vAt = finder(vN, 'single-customer-view');
  /* source, company, person, email, phone */
  var V_R = [
    ['CRM', 'Hoshi Parts K.K.', 'Yuki Mori', 'yuki.mori@hoshi.example', '06-1234-5678'],
    ['Webショップ', 'HOSHI PARTS', 'Y. MORI', 'Yuki.Mori@Hoshi.example', ''],
    ['サポート', 'ホシパーツ株式会社', '森 由紀 (モリ ユキ)', '', '+81 6-1234-5678'],
    ['請求', 'Hoshi Parts Co., Ltd.', 'Mori Yuki', '', ''],
    ['CRM', 'Kumo Tools', 'Ken Sato', 'ken.sato@kumo.example', ''],
    ['Webショップ', 'Kumo Tools Inc.', 'Kenji Sato', 'k.sato@kumo.example', '']
  ];
  var normEmail = function (e) { return e.toLowerCase(); };
  var normPhone = function (p) { var d = p.replace(/\D/g, ''); return d.indexOf('81') === 0 ? '0' + d.slice(2) : d; };
  var normCo = function (c) { return c.replace(/\b(K\.K\.|Co\.,? Ltd\.|Inc\.)/gi, '').replace('株式会社', '').trim(); };
  /* matches: record, matched-to, rule, score */
  var V_M = [[1, 0, 'メール', 1.0], [2, 0, '電話', 0.95], [3, 0, '氏名＋会社', 0.93], [5, 4, '似た氏名', 0.78]];
  var V_AUTO = 0.9, V_REVIEW = 0.7;
  var V_CUST = 3;   /* Hoshi Parts (4 records) + Ken + Kenji, after review */
  if (normEmail(V_R[1][3]) !== V_R[0][3] || normPhone(V_R[2][4]) !== normPhone(V_R[0][4]) || normCo(V_R[0][1]).toLowerCase() !== normCo(V_R[3][1]).toLowerCase() ||
      !(V_M[2][3] >= V_AUTO) || !(V_M[3][3] >= V_REVIEW && V_M[3][3] < V_AUTO) || V_R.length - V_CUST !== 3) throw new Error('single-customer-view: data');
  var vY = function (k) { return 26 + k * 58; };
  var vRec = function (k, norm) {
    var r = V_R[k], key = norm ? [normEmail(r[3]), r[4] ? normPhone(r[4]) : ''] : [r[3], r[4]];
    return '<span class="tcrm-v-src">' + r[0] + '</span><b>' + (norm ? normCo(r[1]) : r[1]) + '</b> · ' + r[2] +
      '<div class="tcrm-v-key">' + (key.filter(function (x) { return x; }).join(' · ') || '—') + '</div>';
  };
  S.push({
    level: 'adv', id: 'single-customer-view', title: '顧客の統合ビュー', pillar: '顧客データ', file: 'single-customer-view.md',
    tag: '<b>標準化・照合・統合</b>：1人の顧客の複数のレコードが、1つのゴールデンレコードになります。',
    code: notes(vN),
    html:
      V_R.map(function (r, k) { return I('tcrm-v-v-r' + k, 20, vY(k), vRec(k, false), { w: 270, cls: 'tcrm-v-rec gray hidden' }); }).join('') +
      V_M.map(function (m, k) {
        return I('tcrm-v-v-m' + k, 302, vY(m[0]) + 8, f('{r} · {s}', { r: m[1 + 1], s: m[3].toFixed(2) }), { w: 196, cls: 'tcrm-v-mt ' + (m[3] >= V_AUTO ? 'green' : 'amber') + ' hidden' });
      }).join('') +
      I('tcrm-v-v-gold', 510, 26, '<div class="hd">ゴールデンレコード · Hoshi Parts</div>' +
        '<div class="field"><i>会社</i><b>Hoshi Parts Co., Ltd.</b></div>' +
        '<div class="field"><i>かな</i><b>ホシパーツ</b></div>' +
        '<div class="field"><i>取引先責任者</i><b>Yuki Mori · 森 由紀</b></div>' +
        '<div class="field"><i>メール</i><b>yuki.mori@hoshi.example</b></div>' +
        '<div class="field"><i>電話</i><b>06-1234-5678</b></div>' +
        '<div class="tcrm-v-xref">CRM-17 · WEB-902 · SUP-55 · BIL-3</div>', { w: 270, cls: 'card green hidden' }) +
      I('tcrm-v-v-rule', 510, 26, '<div class="hd">サバイバーシップルール</div><div class="tcrm-v-li">正式名称 ← 請求</div><div class="tcrm-v-li">メール ← 最新（Webショップ）</div><div class="tcrm-v-li">電話 ← CRM（営業が確認済み）</div><div class="tcrm-v-li">かな ← サポート</div>', { w: 270, cls: 'card purple hidden' }) +
      I('tcrm-v-v-stw', 510, 262, '<div class="hd">データスチュワードの確認</div><div class="tcrm-v-li">Ken ≠ Kenji：別人のため両方を保持</div>', { w: 270, cls: 'card amber hidden' }) +
      I('tcrm-v-v-cnt', 510, 336, '<b class="tcrm-v-cnt" id="tcrm-v-v-cn">—</b>', { w: 270, cls: 'card blue hidden' }) +
      moral('tcrm-v-v-moral', '標準化し、慎重に照合し、ゴールデンレコードを1つに'),
    steps: [
      { line: vAt('t', 'p', 'p1', 'p2'), say: 'Mori さんは<b>4つのシステム</b>に、それぞれ違う表記で登録されています。マーケティングは同じ内容のメールを4通送ってしまいます。', run: function (a) {
        a.show(ids('tcrm-v-v-r', 4)); a.hide('tcrm-v-v-r4 tcrm-v-v-r5 ' + ids('tcrm-v-v-m', 4) + ' tcrm-v-v-gold tcrm-v-v-rule tcrm-v-v-stw tcrm-v-v-cnt tcrm-v-v-moral');
        V_R.forEach(function (r, k) { a.text('tcrm-v-v-r' + k, vRec(k, false)); tone(a, 'tcrm-v-v-r' + k, k < 4 ? 'red' : 'gray'); });
      }, wait: 3800 },
      { line: vAt('n', 'n1', 'n2'), say: '最初に<b>標準化</b>します：メールは小文字、電話番号は数字のみ、会社名の接尾辞は除去します。', run: function (a) {
        [0, 1, 2, 3].forEach(function (k) { a.set('tcrm-v-v-r' + k, vRec(k, true)); tone(a, 'tcrm-v-v-r' + k, 'blue'); });
      }, wait: 3600 },
      { line: vAt('m', 'm1'), say: 'これで<b>完全一致</b>が使えます：Webショップのメールと CRM のメールが同じです。スコア 1.00、統合します。', run: function (a) {
        a.show('tcrm-v-v-m0'); tone(a, 'tcrm-v-v-r1', 'green');
      }, wait: 3400 },
      { line: vAt('m1'), say: 'サポートの記録は日本語ですが、どちらも数字のみにすると<b>電話番号</b>が一致します。', run: function (a) {
        a.show('tcrm-v-v-m1'); tone(a, 'tcrm-v-v-r2', 'green');
      }, wait: 3400 },
      { line: vAt('m2', 'm3'), say: f('請求にはメールも電話もありません。氏名＋会社の<b>あいまい一致</b>のスコアは {s} です。“Mori Yuki” は姓が先なだけです。', { s: V_M[2][3].toFixed(2) }), run: function (a) {
        a.show('tcrm-v-v-m2'); tone(a, 'tcrm-v-v-r3', 'green');
      }, wait: 3800 },
      { line: vAt('m3'), say: f('Ken Sato と Kenji Sato のスコアは <b>{s}</b>：<b>可能性のある</b>一致です。データスチュワードが確認し、別人だと判断します。', { s: V_M[3][3].toFixed(2) }), run: function (a) {
        a.show('tcrm-v-v-r4 tcrm-v-v-r5 tcrm-v-v-m3 tcrm-v-v-stw'); a.text('tcrm-v-v-r4', vRec(4, true)); a.text('tcrm-v-v-r5', vRec(5, true));
        tone(a, 'tcrm-v-v-r4', 'blue'); tone(a, 'tcrm-v-v-r5', 'amber');
      }, wait: 4000 },
      { line: vAt('g', 'g1'), say: '<b>サバイバーシップ</b>ルールで、項目ごとに最も信頼できるソースを選びます：正式名称は請求から、メールは最新のレコードから。', run: function (a) {
        a.show('tcrm-v-v-rule'); a.hide('tcrm-v-v-gold');
      }, wait: 3600 },
      { line: vAt('g1', 'g2'), say: '結果は1つの<b>ゴールデンレコード</b>です。すべてのソースIDを保持するため、4つのシステムすべてがこのレコードに紐づいたままです。', run: function (a) {
        a.hide('tcrm-v-v-rule'); a.show('tcrm-v-v-gold'); a.flash('tcrm-v-v-gold');
      }, wait: 3600 },
      { line: vAt('t1'), say: f('{r} 件のレコードが<b>{c} 人の顧客</b>になりました：統合された Hoshi Parts が1つ、Ken と Kenji は別々のままです。', { r: V_R.length, c: V_CUST }), run: function (a) {
        a.show('tcrm-v-v-cnt'); a.set('tcrm-v-v-cn', f('{r} 件のレコード → {c} 人の顧客', { r: V_R.length, c: V_CUST }));
      }, wait: 3600 },
      { say: '標準化し、慎重に照合し、<b>ゴールデンレコード</b>を1つに。', run: function (a) { a.show('tcrm-v-v-moral'); }, wait: 3200 }
    ]
  });

  /* ======================= 10. Marketing Automation ======================= */
  var aN = [
    ['t', '# マーケティングオートメーション'],
    ['t1', '適切なタイミングで適切なメッセージを、'],
    ['t2', '相手の行動をきっかけに'],
    ['', ''],
    ['c', '# まず同意'],
    ['c1', '- オプトインした人にだけメール'],
    ['c2', '- すべてのメールに配信停止リンク'],
    ['', ''],
    ['s', '# セグメント'],
    ['s1', '- 例：製造業、従業員50人以上'],
    ['', ''],
    ['j', '# ジャーニー（ナーチャリング）'],
    ['j1', '- トリガー -> メール -> 待機 -> 分岐'],
    ['', ''],
    ['l', '# リードスコアリング'],
    ['l1', '- 行動と適合度にポイント'],
    ['l2', '- 50点以上 = MQL（マーケティングが見極めたリード）'],
    ['l3', '- 営業が確認：SQL、そして商談'],
    ['', ''],
    ['k', '# 効果測定'],
    ['k1', '- 開封数だけでなく、面談と商談']
  ];
  var aAt = finder(aN, 'marketing-automation');
  var A_SEG = [['すべての取引先責任者', 1200], ['オプトイン済み', 900], ['セグメント', 300]];
  var A_EV = [['ガイドをダウンロード', 15], ['メールを3通開封', 6], ['料金ページを閲覧', 10], ['ウェビナーに参加', 20]];
  var A_MQL = 50;
  var aSum = function (n) { return A_EV.slice(0, n).reduce(function (s, e) { return s + e[1]; }, 0); };
  if (aSum(4) !== 51 || !(aSum(3) < A_MQL && aSum(4) >= A_MQL) || A_SEG[2][1] > A_SEG[1][1]) throw new Error('marketing-automation: data');
  var aMax = 60;
  S.push({
    level: 'adv', id: 'marketing-automation', title: 'マーケティングオートメーションとリードスコアリング', pillar: 'マーケティング', file: 'marketing-automation.md',
    tag: 'オプトインした人に<b>トリガー型ジャーニー</b>を送り、関心度をスコア化し、<b>ホットなリード</b>を営業に渡します。',
    code: notes(aN),
    html:
      svg(wire('tcrm-v-a-w0', 'M330 74 L330 96') + wire('tcrm-v-a-w1', 'M330 136 L330 156') + wire('tcrm-v-a-w2', 'M290 196 L230 222') +
        wire('tcrm-v-a-w3', 'M370 196 L430 222') + wire('tcrm-v-a-w4', 'M230 262 L310 290') + wire('tcrm-v-a-w5', 'M430 262 L350 290')) +
      A_SEG.map(function (s, k) {
        return I('tcrm-v-a-g' + k, 20, 40 + k * 58, '<span>' + s[0] + '</span><b>' + s[1].toLocaleString('en-US') + '</b><div class="tcrm-v-gb"><i style="width:' + Math.round(s[1] / A_SEG[0][1] * 100) + '%"></i></div>', { w: 150, cls: 'tcrm-v-seg hidden' });
      }).join('') +
      I('tcrm-v-a-n0', 250, 40, 'トリガー：ガイドをダウンロード', { w: 160, cls: 'tcrm-v-node blue hidden' }) +
      I('tcrm-v-a-n1', 250, 98, '0日目 · ガイドのメール', { w: 160, cls: 'tcrm-v-node blue hidden' }) +
      I('tcrm-v-a-n2', 280, 158, '開封した？', { w: 100, cls: 'tcrm-v-node tcrm-v-dia amber hidden' }) +
      I('tcrm-v-a-n3', 150, 224, 'はい · 3日目：事例紹介', { w: 160, cls: 'tcrm-v-node green hidden' }) +
      I('tcrm-v-a-n4', 350, 224, 'いいえ · 3日目：リマインド', { w: 160, cls: 'tcrm-v-node gray hidden' }) +
      I('tcrm-v-a-n5', 250, 292, '7日目 · ウェビナーのご招待', { w: 160, cls: 'tcrm-v-node purple hidden' }) +
      I('tcrm-v-a-sc', 560, 30, '<div class="hd">リードスコア · Ken Sato</div>' +
        A_EV.map(function (e, k) { return '<div class="tcrm-v-ev" id="tcrm-v-a-e' + k + '"><span>' + e[0] + '</span><b>+' + e[1] + '</b></div>'; }).join('') +
        '<div class="tcrm-v-meter"><i id="tcrm-v-a-bar"></i><em style="left:' + Math.round(A_MQL / aMax * 100) + '%"></em></div><div class="tcrm-v-tot"><b id="tcrm-v-a-tot">0</b> ' + f('/ MQL は {m} 点', { m: A_MQL }) + '</div>',
        { w: 220, cls: 'card gray hidden' }) +
      I('tcrm-v-a-h0', 540, 278, 'MQL', { w: 64, cls: 'tcrm-v-stage purple hidden' }) +
      I('tcrm-v-a-h1', 616, 278, 'SQL', { w: 64, cls: 'tcrm-v-stage blue hidden' }) +
      I('tcrm-v-a-h2', 692, 278, '商談', { w: 88, cls: 'tcrm-v-stage green hidden' }) +
      I('tcrm-v-a-task', 540, 326, 'Ben（営業）のタスク：1営業日以内に電話', { w: 240, cls: 'card green hidden' }) +
      I('tcrm-v-a-kpi', 20, 304, '<b>効果測定：</b>セグメント300人 → 面談12件 → 商談3件', { w: 210, cls: 'card purple hidden' }) +
      moral('tcrm-v-a-moral', '同意を得て、合う内容を送り、ホットなリードをすばやく営業へ'),
    steps: [
      { line: aAt('t', 't1', 't2'), say: '<b>マーケティングオートメーション</b>は、CRM のデータを使い、一人ひとりの行動をきっかけにメッセージを自動で送ります。', run: function (a) {
        a.show('tcrm-v-a-g0'); a.hide('tcrm-v-a-g1 tcrm-v-a-g2 ' + ids('tcrm-v-a-n', 6) + ' tcrm-v-a-sc tcrm-v-a-h0 tcrm-v-a-h1 tcrm-v-a-h2 tcrm-v-a-task tcrm-v-a-kpi tcrm-v-a-moral');
        a.rm(ids('tcrm-v-a-w', 6), 'drawn');
      }, wait: 3200 },
      { line: aAt('c', 'c1', 'c2'), say: f('<b>まず同意。</b>{a} 人の取引先責任者のうち、{b} 人がメールをオプトインしました。日本の特定電子メール法など多くの国の法律で、このオプトインが求められます。', { a: A_SEG[0][1].toLocaleString('en-US'), b: A_SEG[1][1] }), run: function (a) {
        a.show('tcrm-v-a-g1');
      }, wait: 3800 },
      { line: aAt('s', 's1'), say: f('<b>セグメント</b>でメッセージに合う人を選びます：従業員50人以上の製造業、<b>{n}</b> 人です。', { n: A_SEG[2][1] }), run: function (a) {
        a.show('tcrm-v-a-g2');
      }, wait: 3200 },
      { line: aAt('j', 'j1'), say: '<b>ジャーニー</b>はトリガーから始まります：Ken がガイドをダウンロードすると、すぐにガイドのメールが送られます。', run: function (a) {
        a.show('tcrm-v-a-n0 tcrm-v-a-n1'); a.draw('tcrm-v-a-w0'); a.send('tcrm-v-a-n0', 'tcrm-v-a-n1', '✉');
      }, wait: 3400 },
      { line: aAt('j1'), say: 'その後<b>待機して分岐</b>します：開封したら3日目に事例紹介、していなければリマインド。どちらもウェビナーのご招待につながります。', run: function (a) {
        a.show('tcrm-v-a-n2 tcrm-v-a-n3 tcrm-v-a-n4 tcrm-v-a-n5'); a.draw('tcrm-v-a-w1 tcrm-v-a-w2 tcrm-v-a-w3 tcrm-v-a-w4 tcrm-v-a-w5');
        a.add('tcrm-v-a-n3', 'tcrm-v-path');
      }, wait: 3800 },
      { line: aAt('l', 'l1'), say: f('<b>リードスコアリング</b>は行動ごとにポイントを加算します。3つの行動の後、Ken は {s} 点です。', { s: aSum(3) }), run: function (a) {
        a.show('tcrm-v-a-sc'); a.add('tcrm-v-a-e0 tcrm-v-a-e1 tcrm-v-a-e2', 'tcrm-v-on'); a.rm('tcrm-v-a-e3', 'tcrm-v-on');
        a.css('tcrm-v-a-bar', 'width', Math.round(aSum(3) / aMax * 100) + '%'); a.set('tcrm-v-a-tot', String(aSum(3)));
      }, wait: 3600 },
      { line: aAt('l2'), say: f('ウェビナーに参加：+{p}、合計 <b>{s}</b> 点。{m} 点を超えると、<b>MQL</b>（マーケティングが見極めたリード）になります。', { p: A_EV[3][1], s: aSum(4), m: A_MQL }), run: function (a) {
        a.add('tcrm-v-a-e3', 'tcrm-v-on'); a.css('tcrm-v-a-bar', 'width', Math.round(aSum(4) / aMax * 100) + '%'); a.set('tcrm-v-a-tot', String(aSum(4)));
        tone(a, 'tcrm-v-a-sc', 'purple'); a.show('tcrm-v-a-h0');
      }, wait: 3800 },
      { line: aAt('l3'), say: 'CRM はすぐに<b>営業へのタスク</b>を作成します。Ben が電話し、実際の案件だと確認：<b>SQL</b>、そして商談になります。', run: function (a) {
        a.show('tcrm-v-a-task tcrm-v-a-h1 tcrm-v-a-h2'); a.send('tcrm-v-a-sc', 'tcrm-v-a-task', '☎');
      }, wait: 3600 },
      { line: aAt('k', 'k1'), say: 'プログラムは開封やクリックではなく、<b>面談と商談</b>で評価します。メールが多すぎると配信停止が増えるだけです。', run: function (a) {
        a.show('tcrm-v-a-kpi');
      }, wait: 3400 },
      { say: '<b>同意</b>を得て、合う内容を送り、ホットなリードを<b>すばやく</b>営業へ。', run: function (a) { a.show('tcrm-v-a-moral'); }, wait: 3200 }
    ]
  });

  /* ======================= 11. CSAT, NPS & Churn ======================= */
  var nN = [
    ['t', '# CSAT、NPS、解約率'],
    ['t1', '役に立てたか？ 人に勧めてもらえるか？'],
    ['t2', '継続してくれたか？'],
    ['', ''],
    ['c', '# CSAT（対応の後）'],
    ['c1', '- 1-5段階；CSAT = 4と5の割合'],
    ['', ''],
    ['n', '# NPS（関係性）'],
    ['n1', '- 0-10：当社を人に勧めたいですか？'],
    ['n2', '- 9-10 推奨者、7-8 中立者、0-6 批判者'],
    ['n3', '  批判者'],
    ['n4', '- NPS = 推奨者% - 批判者%'],
    ['', ''],
    ['h', '# 解約'],
    ['h1', '- 解約率 = 失った顧客 / 期首の顧客'],
    ['h2', '- 継続率 = 100% - 解約率'],
    ['', ''],
    ['s', '# 行動につなげる'],
    ['s1', '- 批判者は解約しやすい：折り返し連絡する'],
    ['s2', '- 早期の兆候に注意：利用状況、チケット']
  ];
  var nAt = finder(nN, 'csat-nps-churn');
  var N_CS = [6, 10, 20, 64, 100];              /* answers 1..5 */
  var N_NP = [1, 1, 1, 2, 3, 5, 7, 15, 20, 20, 25]; /* answers 0..10 */
  var N_START = 400, N_LOST = 48;
  var N_DET_LOST = 6, N_PRO_LOST = 1;
  var sum = function (arr, a, b) { return arr.slice(a, b).reduce(function (s, x) { return s + x; }, 0); };
  var nCsN = sum(N_CS, 0, 5), nCsOk = sum(N_CS, 3, 5);
  var nNpN = sum(N_NP, 0, 11), nDet = sum(N_NP, 0, 7), nPas = sum(N_NP, 7, 9), nPro = sum(N_NP, 9, 11);
  var nNps = Math.round((nPro - nDet) / nNpN * 100);
  if (nCsN !== 200 || pc(nCsOk / nCsN * 100) !== '82%' || nNpN !== 100 || nDet !== 20 || nPas !== 35 || nPro !== 45 || nNps !== 25 ||
      pc(N_LOST / N_START * 100) !== '12%' || pc(N_DET_LOST / nDet * 100) !== '30%' || pc(N_PRO_LOST / nPro * 100) !== '2%') throw new Error('csat-nps-churn: data');
  var nBar = function (id, n, max, cls) { return '<i id="' + id + '" class="' + cls + '" data-h="' + Math.round(n / max * 100) + '"></i>'; };
  S.push({
    level: 'adv', id: 'csat-nps-churn', title: 'CSAT・NPS・解約率', pillar: '指標', file: 'csat-nps-churn.md',
    tag: '<b>CSAT</b> は1回の対応、<b>NPS</b> は関係性、<b>解約率</b>は実際に離れた人を示します。',
    code: notes(nN),
    html:
      I('tcrm-v-n-cs', 20, 30, '<div class="hd">CSAT · チケット後</div><div class="tcrm-v-bars tcrm-v-b5">' +
        N_CS.map(function (n, k) { return nBar('tcrm-v-n-cb' + k, n, 100, k >= 3 ? 'green' : 'gray'); }).join('') + '</div>' +
        '<div class="tcrm-v-ax">' + N_CS.map(function (n, k) { return '<span>' + (k + 1) + '</span>'; }).join('') + '</div>' +
        '<b class="tcrm-v-big" id="tcrm-v-n-csv">—</b><div class="tcrm-v-sub" id="tcrm-v-n-css">—</div>', { w: 220, cls: 'card gray hidden' }) +
      I('tcrm-v-n-np', 260, 30, '<div class="hd">NPS · 年次調査</div><div class="tcrm-v-bars tcrm-v-b11">' +
        N_NP.map(function (n, k) { return nBar('tcrm-v-n-nb' + k, n, 25, k <= 6 ? 'red' : k <= 8 ? 'gray' : 'green'); }).join('') + '</div>' +
        '<div class="tcrm-v-ax">' + N_NP.map(function (n, k) { return '<span>' + k + '</span>'; }).join('') + '</div>' +
        '<b class="tcrm-v-big" id="tcrm-v-n-npv">—</b><div class="tcrm-v-sub" id="tcrm-v-n-nps">—</div>', { w: 290, cls: 'card gray hidden' }) +
      I('tcrm-v-n-ch', 570, 30, '<div class="hd">解約 · 今年</div><div class="tcrm-v-dots" id="tcrm-v-n-dots">' +
        range(25).map(function (k) { return '<i id="tcrm-v-n-d' + k + '"></i>'; }).join('') + '</div>' +
        '<b class="tcrm-v-big" id="tcrm-v-n-chv">—</b><div class="tcrm-v-sub" id="tcrm-v-n-chs">—</div>', { w: 210, cls: 'card gray hidden' }) +
      I('tcrm-v-n-link', 20, 252, '<div class="hd">離れたのは？</div>' +
        '<div class="tcrm-v-row"><span>批判者</span><div class="tcrm-v-hb"><i class="red" id="tcrm-v-n-l0"></i></div><b id="tcrm-v-n-lv0">—</b></div>' +
        '<div class="tcrm-v-row"><span>推奨者</span><div class="tcrm-v-hb"><i class="green" id="tcrm-v-n-l1"></i></div><b id="tcrm-v-n-lv1">—</b></div>', { w: 370, cls: 'card gray hidden' }) +
      I('tcrm-v-n-act', 410, 252, '<div class="hd">ヘルススコアのシグナル</div><div class="tcrm-v-li">ログイン数が2か月で40%減少</div><div class="tcrm-v-li">今月チケット3件以上</div><div class="tcrm-v-li">NPS 0–6 → 48時間以内に電話</div>', { w: 370, cls: 'card amber hidden' }) +
      moral('tcrm-v-n-moral', '気持ちを測り、離れる前に行動する'),
    steps: [
      { line: nAt('t', 't1', 't2'), say: '3つの数字が3つの問いに答えます：役に立てたか、人に<b>勧めて</b>もらえるか、<b>継続</b>してくれたか。', run: function (a) {
        a.show('tcrm-v-n-cs tcrm-v-n-np tcrm-v-n-ch');
        a.hide('tcrm-v-n-link tcrm-v-n-act tcrm-v-n-moral');
        N_CS.forEach(function (n, k) { a.css('tcrm-v-n-cb' + k, 'height', '0%'); });
        N_NP.forEach(function (n, k) { a.css('tcrm-v-n-nb' + k, 'height', '0%'); });
        range(25).forEach(function (k) { a.rm('tcrm-v-n-d' + k, 'tcrm-v-lost'); });
        a.text('tcrm-v-n-csv tcrm-v-n-npv tcrm-v-n-chv tcrm-v-n-css tcrm-v-n-nps tcrm-v-n-chs', '—');
        tone(a, 'tcrm-v-n-cs tcrm-v-n-np tcrm-v-n-ch', 'gray');
      }, wait: 3400 },
      { line: nAt('c', 'c1'), say: f('チケットごとに、お客様が1–5で評価します。今月は <b>{n}</b> 件の回答がありました。', { n: nCsN }), run: function (a) {
        N_CS.forEach(function (n, k) { a.css('tcrm-v-n-cb' + k, 'height', Math.round(n / 100 * 100) + '%'); });
        a.text('tcrm-v-n-css', f('回答 {n} 件', { n: nCsN }));
      }, wait: 3200 },
      { line: nAt('c1'), say: f('<b>CSAT</b> = 4と5 ÷ 全回答 = {a} ÷ {n} = <b>{p}</b>。', { a: nCsOk, n: nCsN, p: pc(nCsOk / nCsN * 100) }), run: function (a) {
        a.set('tcrm-v-n-csv', pc(nCsOk / nCsN * 100)); tone(a, 'tcrm-v-n-cs', 'green');
        a.text('tcrm-v-n-css', f('{n} 件中 {a} 件が4または5', { a: nCsOk, n: nCsN }));
      }, wait: 3400 },
      { line: nAt('n', 'n1', 'n2', 'n3'), say: f('年次調査で「当社を人に勧めたいですか、0–10」と質問します。<b>推奨者</b> {p}、中立者 {s}、<b>批判者</b> {d}。', { p: nPro, s: nPas, d: nDet }), run: function (a) {
        N_NP.forEach(function (n, k) { a.css('tcrm-v-n-nb' + k, 'height', Math.round(n / 25 * 100) + '%'); });
        a.text('tcrm-v-n-nps', f('{p} · {s} · {d}', { p: nPro, s: nPas, d: nDet }));
      }, wait: 3800 },
      { line: nAt('n4'), say: f('<b>NPS</b> = 推奨者 {p}% − 批判者 {d}% = <b>+{n}</b>。−100から+100までの値で、中立者は計算に含めません。', { p: nPro, d: nDet, n: nNps }), run: function (a) {
        a.set('tcrm-v-n-npv', '+' + nNps); tone(a, 'tcrm-v-n-np', 'blue');
      }, wait: 3800 },
      { line: nAt('h', 'h1', 'h2'), say: f('年初の顧客 {s} のうち {l} が離れました：<b>解約率 {c}</b>、継続率 {r}。', { s: N_START, l: N_LOST, c: pc(N_LOST / N_START * 100), r: pc(100 - N_LOST / N_START * 100) }), run: function (a) {
        /* each dot = 16 customers: 25 dots = 400, 3 dots = 48 */
        range(25).forEach(function (k) { if (k >= 25 - N_LOST / 16) a.add('tcrm-v-n-d' + k, 'tcrm-v-lost'); });
        a.set('tcrm-v-n-chv', pc(N_LOST / N_START * 100)); tone(a, 'tcrm-v-n-ch', 'red');
        a.text('tcrm-v-n-chs', f('{s} 中 {l} が解約 · ● = 16', { l: N_LOST, s: N_START }));
      }, wait: 3800 },
      { line: nAt('s', 's1'), say: f('データをつなげます：批判者の <b>{d}</b> が離れましたが、推奨者は {p} だけです。低いスコアは早期警告です。', { d: pc(N_DET_LOST / nDet * 100), p: pc(N_PRO_LOST / nPro * 100) }), run: function (a) {
        a.show('tcrm-v-n-link');
        a.css('tcrm-v-n-l0', 'width', pc(N_DET_LOST / nDet * 100)); a.css('tcrm-v-n-l1', 'width', pc(N_PRO_LOST / nPro * 100));
        a.text('tcrm-v-n-lv0', f('{b} 中 {a}', { a: N_DET_LOST, b: nDet })); a.text('tcrm-v-n-lv1', f('{b} 中 {a}', { a: N_PRO_LOST, b: nPro }));
      }, wait: 3800 },
      { line: nAt('s2'), say: '<b>ヘルススコア</b>は、利用の減少やチケットの多さなどの早期の兆候を組み合わせ、お客様が離れる前にチームが電話できるようにします。', run: function (a) {
        a.show('tcrm-v-n-act'); a.flash('tcrm-v-n-act');
      }, wait: 3600 },
      { line: nAt('s1'), say: '<b>フォローアップする</b>：批判者全員に電話し、原因を直し、何が変わったかを伝えます。スコアを集めるだけで終わらせないでください。', run: function (a) {
        a.flash('tcrm-v-n-link');
      }, wait: 3400 },
      { say: '気持ちを<b>測り</b>、<b>離れる</b>前に行動する。', run: function (a) { a.show('tcrm-v-n-moral'); }, wait: 3200 }
    ]
  });

  /* ======================= 12. AI in Customer Service ======================= */
  var iN = [
    ['t', '# カスタマーサービスのAI'],
    ['t1', 'AIは定型業務を担い、判断は人が担う'],
    ['', ''],
    ['r', '# 1. ルーティング'],
    ['r1', '- メッセージを読み、意図にラベル付け'],
    ['r2', '- 信頼度が低い -> 人が振り分け'],
    ['', ''],
    ['b', '# 2. チャットボット'],
    ['b1', '- 承認済みの記事だけから回答'],
    ['b2', '- 要約を付けて引き継ぎ'],
    ['b3', '- 自己解決率：本当に解決した？'],
    ['', ''],
    ['g', '# 3. オペレーター支援'],
    ['g1', '- 返信案を提示、オペレーターが承認'],
    ['g2', '- 通話の要約：後処理が減る'],
    ['', ''],
    ['x', '# リスクと対策'],
    ['x1', '- でっち上げの回答：出典を明記'],
    ['x2', '- 個人情報：マスキング、承認済みツール'],
    ['x3', '- 毎週サンプルをレビュー']
  ];
  var iAt = finder(iN, 'ai-in-service');
  var I_N = 1000, I_LOW = 80, I_BOT = 400, I_BACK = 40, I_ACW0 = 60, I_ACW1 = 20, I_AHT0 = 390, I_CONF = 0.7;
  var I_REV = 50, I_BAD = 2;
  var iTrue = I_BOT - I_BACK, iAht1 = I_AHT0 - (I_ACW0 - I_ACW1);
  if (pc(I_BOT / I_N * 100) !== '40%' || pc(iTrue / I_N * 100) !== '36%' || iAht1 !== 350 || pc(I_LOW / I_N * 100) !== '8%' || I_REV !== I_N * 0.05) throw new Error('ai-in-service: data');
  S.push({
    level: 'adv', id: 'ai-in-service', title: 'カスタマーサービスのAI', pillar: 'AI', file: 'ai-in-service.md',
    tag: 'AIが<b>振り分け</b>、定型の質問に答え、<b>要約</b>します。人が確認し、残りを対応します。',
    code: notes(iN),
    html:
      svg(wire('tcrm-v-i-w0', 'M140 120 L198 120') + wire('tcrm-v-i-w1', 'M358 100 L408 70') + wire('tcrm-v-i-w2', 'M358 140 L408 200') +
        wire('tcrm-v-i-w3', 'M278 160 L278 232') + wire('tcrm-v-i-w4', 'M582 70 L596 100') + wire('tcrm-v-i-w5', 'M582 200 L596 150')) +
      I('tcrm-v-i-in', 20, 84, '<div class="hd">本日のチャット</div><b class="tcrm-v-big">' + I_N.toLocaleString('en-US') + '</b>', { w: 120, cls: 'card gray hidden' }) +
      I('tcrm-v-i-ai', 200, 80, '<div class="hd">AIルーター</div><div class="tcrm-v-sub" id="tcrm-v-i-lab">「注文はどこですか？」</div><div class="tcrm-v-intent" id="tcrm-v-i-int">—</div>', { w: 158, cls: 'card purple hidden' }) +
      I('tcrm-v-i-low', 200, 236, '<div class="hd">人が仕分け</div>' + f('信頼度 {c} 未満のチャット {n} 件', { n: I_LOW, c: I_CONF }), { w: 158, cls: 'card gray hidden' }) +
      I('tcrm-v-i-bot', 410, 30, '<div class="hd">チャットボット</div><div class="tcrm-v-sub">承認済みの120記事から回答</div><b id="tcrm-v-i-bv">—</b>', { w: 172, cls: 'card blue hidden' }) +
      I('tcrm-v-i-hum', 410, 170, '<div class="hd">オペレーターのキュー</div><div class="tcrm-v-sub">要約を受け取るので、繰り返し不要</div>', { w: 172, cls: 'card green hidden' }) +
      I('tcrm-v-i-desk', 598, 30, '<div class="hd">オペレーター支援</div><div class="tcrm-v-li" id="tcrm-v-i-g0">返信案 · オペレーターが編集 ✓</div><div class="tcrm-v-li" id="tcrm-v-i-g1">AIが作成した要約</div>' +
        '<div class="field"><i>後処理</i><b id="tcrm-v-i-acw">—</b></div><div class="field"><i>平均処理時間（AHT）</i><b id="tcrm-v-i-aht">—</b></div>', { w: 188, cls: 'card green hidden' }) +
      I('tcrm-v-i-risk', 380, 260, '<div class="hd">対策</div><div class="tcrm-v-li">出典がない → 「分かりません」＋引き継ぎ</div><div class="tcrm-v-li">氏名・電話・カード番号をマスキング</div><div class="tcrm-v-li" id="tcrm-v-i-rv">—</div>', { w: 400, cls: 'card red hidden' }) +
      moral('tcrm-v-i-moral', '定型はAI、判断は人、両方にチェックを'),
    steps: [
      { line: iAt('t', 't1'), say: f('サポートチームには1日に <b>{n} 件のチャット</b>が届きます。AI は3つの場面で役立ちます：振り分け、回答、支援です。', { n: I_N.toLocaleString('en-US') }), run: function (a) {
        a.show('tcrm-v-i-in'); a.hide('tcrm-v-i-ai tcrm-v-i-low tcrm-v-i-bot tcrm-v-i-hum tcrm-v-i-desk tcrm-v-i-risk tcrm-v-i-moral');
        a.rm(ids('tcrm-v-i-w', 6), 'drawn');
      }, wait: 3200 },
      { line: iAt('r', 'r1'), say: 'AIモデルが各メッセージを読み、信頼度スコア付きで<b>意図</b>にラベルを付けます。ここでは「注文状況」、0.94 です。', run: function (a) {
        a.show('tcrm-v-i-ai'); a.draw('tcrm-v-i-w0'); a.set('tcrm-v-i-int', '注文状況 · 0.94');
        a.send('tcrm-v-i-in', 'tcrm-v-i-ai', '💬');
      }, wait: 3600 },
      { line: iAt('r2'), say: f('信頼度が {c} 未満の場合（{n} 件、{p}）は、推測せずに<b>人</b>が振り分けます。', { c: I_CONF, n: I_LOW, p: pc(I_LOW / I_N * 100) }), run: function (a) {
        a.show('tcrm-v-i-low'); a.draw('tcrm-v-i-w3');
      }, wait: 3400 },
      { line: iAt('b', 'b1'), say: '定型の質問は<b>チャットボット</b>に回されます。ボットは承認済みのナレッジ記事だけから回答し、リンクを示します。', run: function (a) {
        a.show('tcrm-v-i-bot'); a.draw('tcrm-v-i-w1'); a.text('tcrm-v-i-bv', '—');
      }, wait: 3400 },
      { line: iAt('b3'), say: f('ボットは {b} 件（{p}）のチャットを完了扱いにします。しかし {k} 件は7日以内に再問い合わせがあるため、<b>実際の自己解決率は {t}</b> です。', { b: I_BOT, p: pc(I_BOT / I_N * 100), k: I_BACK, t: pc(iTrue / I_N * 100) }), run: function (a) {
        a.set('tcrm-v-i-bv', f('実際に解決 {t}', { t: pc(iTrue / I_N * 100) }));
      }, wait: 3800 },
      { line: iAt('b2'), say: 'ボットが対応できない場合は、会話履歴と要約を付けて<b>引き継ぎ</b>ます。お客様は最初からやり直す必要がありません。', run: function (a) {
        a.show('tcrm-v-i-hum'); a.draw('tcrm-v-i-w2'); a.send('tcrm-v-i-ai', 'tcrm-v-i-hum', '📝');
      }, wait: 3600 },
      { line: iAt('g', 'g1', 'g2'), say: f('<b>オペレーター支援</b>はオペレーターが確認する返信案を作成し、通話の要約も作ります：後処理は {a} 秒から {b} 秒に短縮されます。', { a: I_ACW0, b: I_ACW1 }), run: function (a) {
        a.show('tcrm-v-i-desk'); a.draw('tcrm-v-i-w4 tcrm-v-i-w5');
        a.set('tcrm-v-i-acw', f('{a} → {b} s', { a: I_ACW0, b: I_ACW1 })); a.set('tcrm-v-i-aht', f('{a} → {b} s', { a: I_AHT0, b: iAht1 }));
      }, wait: 3800 },
      { line: iAt('x', 'x1', 'x2'), say: 'リスク：モデルは<b>もっともらしい誤答</b>をしたり、<b>個人情報</b>を漏らしたりします。そのため、回答には出典を付け、データはマスキングし、ツールは承認済みのものを使います。', run: function (a) {
        a.show('tcrm-v-i-risk'); a.text('tcrm-v-i-rv', '—');
      }, wait: 3800 },
      { line: iAt('x3'), say: f('毎週、人が {r} 件の回答（5%）をレビューします。{b} 件が誤りで、2つの記事を修正します。<b>責任は人が持ち続けます。</b>', { r: I_REV, b: I_BAD }), run: function (a) {
        a.set('tcrm-v-i-rv', f('週次レビュー：回答 {r} 件、誤り {b} 件 → 記事を修正', { r: I_REV, b: I_BAD }));
      }, wait: 3800 },
      { say: '<b>定型</b>はAI、<b>判断</b>は人、両方にチェックを。', run: function (a) { a.show('tcrm-v-i-moral'); }, wait: 3200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'single-customer-view': {
      facts: [
        ['顧客の統合ビュー', 'すべてのシステムから作る、顧客1人につき1つの完全で最新のレコード'],
        ['ゴールデンレコード', '顧客の最良の統合版で、すべてのシステムが使う'],
        ['確定的照合', 'メール、電話、顧客番号などの信頼できるキーでの完全一致'],
        ['確率的（あいまい）照合', '複数項目にわたる類似度スコア。不確実なペアは確認に回す'],
        ['サバイバーシップ（項目ごとの採用ルール）', '統合時に、項目ごとにどのソースを採用するかを決めるルール'],
        ['MDM', 'マスターデータ管理：ゴールデンレコードを整った状態に保つツールとプロセス']
      ],
      pitfalls: [
        '弱いルール（同じ姓）で統合し、別の顧客を1人にしてしまうこと。元に戻すのは困難です。',
        'かな読みなし、または全角と半角が混在したままで日本語データを照合すること。',
        '一度きれいにして終わりにすること：入力画面で照合チェックをしないと、重複は再び発生します。',
        'ソースIDを捨ててしまい、各システムが自分のレコードを見つけられなくなること。'
      ],
      uses: [
        'マーケティングが、4通ではなく1人に1通のメールを送る。',
        'サービスが、オンライン注文と店舗来店を同じレコードで確認できる。',
        '経理と営業が、有効な顧客数について同じ数字で合意できる。'
      ],
      interview: [
        { q: '照合結果を自動で統合せず、人に回すのはどんな場合ですか？', a: 'スコアが不確実な帯、たとえば 0.70–0.90 にあるときです。同じ会社の似た氏名は別人かもしれません。誤った統合はコストが大きく元に戻しにくいため、データスチュワードが確認します。' },
        { q: 'サバイバーシップルールとは何ですか？', a: 'ゴールデンレコードを作るための項目ごとのルールです。正式名称は請求から、メールは最新のもの、電話は営業が確認したものを採用します。これにより統合が一貫し、説明可能になります。' }
      ]
    },
    'marketing-automation': {
      facts: [
        ['マーケティングオートメーション', 'トリガーとルールに基づいてメッセージを送り、レコードを更新するソフトウェア'],
        ['オプトイン', 'マーケティングメールを受け取ることへの明確な事前同意。日本ではほとんどのマーケティングメールで必須'],
        ['セグメント', '項目や行動（例：業種と規模）で選んだ取引先責任者のグループ'],
        ['ナーチャリングジャーニー', '待機と分岐を含む、計画されたメッセージの連続'],
        ['リードスコアリング', '適合度（役職、規模）と行動（閲覧、ダウンロード）に対するポイント'],
        ['MQL / SQL', 'MQL（スコアで準備完了と判断したリード）/ SQL（営業が確認したリード）']
      ],
      pitfalls: [
        'メールリストを購入し、同意していない人に送ること。',
        'メールの開封を重く評価すること。メールアプリのプライバシー機能で、開封数は当てになりません。',
        '合意した対応時間なしで MQL を営業に渡し、ホットなリードが冷めてしまうこと。',
        '誰もメンテナンスしない複雑なジャーニーを作ること。まず2〜3本から始めましょう。'
      ],
      uses: [
        '新規トライアル利用者向けのウェルカムシリーズ：1日目、3日目、7日目にヒントを送る。',
        '契約終了の90日前に更新リマインドを送り、担当者にタスクを作る。',
        'ウェビナーのフォロー：参加者には録画を、不参加者には短い要約を送る。'
      ],
      interview: [
        { q: 'リードスコアリングはどのように設定しますか？', a: '良いリードとは何かを営業と合意します。適合度と、料金ページの閲覧やデモ依頼などの購買シグナルにポイントを付け、適合しない場合は減点し、MQL のしきい値を決めます。その後、毎月 MQL のうち何件が商談になるかを確認して調整します。' },
        { q: 'なぜ同意はマーケティングオートメーションの中心なのですか？', a: '日本のマーケティングメールのオプトイン規則を含め、多くの国で法的要件だからです。同意していない人に送ると、到達率と信頼も損ないます。' }
      ]
    },
    'csat-nps-churn': {
      facts: [
        ['CSAT', '顧客満足度：1–5段階で4–5と答えた割合。通常は対応の後に聞く'],
        ['NPS', 'ネット・プロモーター・スコア：推奨者（9–10）% − 批判者（0–6）%、−100から+100'],
        ['CES', '顧客努力指標：問題の解決がどれだけ簡単だったか'],
        ['解約率', '一定期間に失った顧客 ÷ 期首の顧客'],
        ['ネット売上継続率', 'アップセルを含め、既存顧客から維持した売上から、失った分を引いたもの'],
        ['ヘルススコア', '利用状況、チケット、スコアを組み合わせ、リスクのある取引先を示す指標']
      ],
      pitfalls: [
        '国ごとにNPSを無造作に比較すること：日本では極端な回答を避ける傾向があり、スコアは低めになりがちです。',
        'オペレーターのボーナスをCSATだけに結びつけること。高い評価をお願いする行為を招きます。',
        'スコアを集めても、批判者に折り返し連絡しないこと。',
        'ロゴ（社数）だけで解約を測り、大口顧客が静かに支出を減らしているのを見逃すこと。'
      ],
      uses: [
        'チケットが解決したときに送る短いCSAT調査。',
        '主要な取引先の意思決定者に対する、年1回または半年に1回のNPS調査。',
        '失った顧客の直近6か月のシグナルを比較する、月次の解約レビュー。'
      ],
      interview: [
        { q: '推奨者45%、中立者35%、批判者20%。NPSはいくつですか？', a: '45 − 20 = +25。中立者は計算式に含めません。' },
        { q: '解約の早期警告として優れているのは、CSATと利用データのどちらですか？', a: 'ログイン減少や主要ユーザーの退職など、利用や行動のデータのほうが先に動くことが多いです。CSATやNPSも役立ちますが、不満を持つ多くの顧客は調査に答えません。ヘルススコアでは両方を使います。' }
      ]
    },
    'ai-in-service': {
      facts: [
        ['意図分類', 'AIモデルがメッセージの内容にラベルを付け、振り分けや回答に使う'],
        ['自己解決率（デフレクション）', '人を介さずに解決した問い合わせの割合。再問い合わせも確認する'],
        ['検索拡張生成（RAG）', 'モデルが記憶だけでなく、検索した承認済み文書から回答する'],
        ['引き継ぎ', '文脈を付けて、会話をボットから人に渡すこと'],
        ['オペレーター支援', '人が主導権を持ったまま、AIが返信や記事を提案する'],
        ['ハルシネーション（もっともらしい誤答）', '流暢だが誤った回答。根拠付けとレビューで減らせるが、ゼロにはならない']
      ],
      pitfalls: [
        'ボットのチャットが「解決」で終わったものをすべて数えること。お客様があきらめた場合も含まれます。',
        '人に繋がりにくくすること。お客様は怒り、解約します。',
        '個人情報を未承認のAIツールに貼り付けること。',
        'ボットが決められない返金や法的見解を約束してしまうこと。'
      ],
      uses: [
        'メールを意図と言語で自動タグ付けして振り分ける。',
        'チャットとLINEでの注文状況・パスワード再設定の回答。必要に応じて人に引き継ぐ。',
        '自動の通話要約をCRMレコードに保存する。'
      ],
      interview: [
        { q: 'ベンダーが「ボットの自己解決率は40%」と言っています。何を尋ねますか？', a: '測定方法です：数日以内に別のチャネルで再度連絡してくる顧客はいるか、ボットのCSATはどうか、人に繋がるのはどれだけ簡単か。本当の自己解決率は、実際に解決した問題だけを数えます。' },
        { q: 'AIの誤った回答のリスクをどう減らしますか？', a: '承認済みの記事を出典付きで根拠にし、ボットが「分かりません」と答えて引き継げるようにし、重要なテーマの回答は人が承認し、毎週サンプルをレビューしてナレッジベースを直します。' }
      ]
    }
  });
})();
