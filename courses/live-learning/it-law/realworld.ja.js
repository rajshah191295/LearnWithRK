/* Contracts & IT Law Basics track: Real world lessons (level 'pro'): reviewing a foreign SaaS contract for a
 * Japanese retailer, handling a vendor data breach, structuring an offshore development deal.
 * Uses the stage kit window.TITLAW from core.js. Every class and id starts with titlaw- (CSS: realworld.css).
 * Every step paints its full end state. People, companies and figures are fictional examples.
 * General education, not legal advice: laws change, so check the official source (as of 2026). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var K = window.TITLAW, tone = K.tone, st = K.st, card = K.card, row = K.row, yen = K.yen;
  var S = [];

  /* ======================= 10. Reviewing a SaaS Contract ======================= */
  var sr = K.notes('saas-review', [
    ['t', '# SaaS契約のレビュー'],
    ['t2', 'みなと小売が米国ベンダーの分析サービスを買う'],
    '',
    ['h1', '# リスクを採点'],
    ['sc', '- 条項ごとに 1 低 · 2 中 · 3 高'],
    ['tt', '- 交渉前の合計：24点中18点'],
    '',
    ['h2', '# 要求'],
    ['mf', '- 必ず直す：3点すべて'],
    ['sf', '- 直したい：重要な2点'],
    ['gv', '- 譲る：受け入れられるもの'],
    '',
    ['h3', '# 結果'],
    ['rs', '- 交渉後の合計：24点中9点'],
    ['so', '- 承認：法務、プライバシー、予算責任者'],
    '',
    ['h4', '# ポイント'],
    ['tk', '- 採点、順位付け、取引：重要な少数を直す']
  ]);
  /* clause, risk before, risk after, what changed */
  var SR = [
    ['準拠法：カリフォルニア州、米国の裁判所', 2, 1, 'シンガポールでの仲裁'],
    ['上限：直近3か月の料金', 3, 1, '12か月 + データのスーパーキャップ'],
    ['自動更新、90日前の通知', 1, 1, '受け入れ'],
    ['データは米国、再委託先の一覧なし', 3, 1, '日本リージョン + 一覧'],
    ['ベンダーは「サービス改善」にデータを使える', 3, 1, 'オプトインなしの学習は禁止'],
    ['SLA 99.5%、クレジットが唯一の救済', 2, 2, '受け入れ'],
    ['ベンダーは30日前の通知で終了できる', 2, 1, '180日'],
    ['価格はいつでも上げられる', 2, 1, '年5%まで、更新時のみ']
  ];
  var BEFORE = SR.reduce(function (s, r) { return s + r[1]; }, 0), AFTER = SR.reduce(function (s, r) { return s + r[2]; }, 0), MAXS = SR.length * 3;
  var MUST = SR.filter(function (r) { return r[1] === 3; }).length;
  if (BEFORE !== 18 || AFTER !== 9 || MAXS !== 24 || MUST !== 3) throw new Error('saas-review: data');
  var RT = ['', 'green', 'amber', 'red'];
  var srRows = SR.map(function (r, k) { return '<div class="titlaw-row" id="titlaw-sr-r' + k + '"><span>' + r[0] + '</span><b class="titlaw-score" id="titlaw-sr-s' + k + '">–</b></div>'; }).join('');
  var srAll = 'titlaw-sr-doc titlaw-sr-tot titlaw-sr-ask titlaw-sr-moral';
  var srPaint = K.painter(srAll);
  /* phase: 0 none scored, 1 first four, 2 all, 3 after */
  var srScore = function (a, phase, hi) {
    SR.forEach(function (r, k) {
      var v = phase === 3 ? r[2] : (phase === 2 || (phase === 1 && k < 4)) ? r[1] : 0;
      a.text('titlaw-sr-s' + k, v ? String(v) : '–'); tone(a, 'titlaw-sr-s' + k, RT[v]);
      st(a, 'titlaw-sr-r' + k, hi ? hi(r, k) : '');
    });
    var tot = phase === 3 ? AFTER : phase === 2 ? BEFORE : phase === 1 ? SR.slice(0, 4).reduce(function (s, r) { return s + r[1]; }, 0) : 0;
    a.text('titlaw-sr-tv', tot + ' / ' + MAXS);
    a.css('titlaw-sr-tb', 'width', Math.round(tot / MAXS * 100) + '%'); tone(a, 'titlaw-sr-tb', phase === 3 ? 'green' : 'red');
  };
  var srAsk = function (a, n, gave) {
    for (var k = 0; k < 6; k++) a.css('titlaw-sr-a' + k, 'display', k < n ? '' : 'none');
    a.css('titlaw-sr-a6', 'display', gave ? '' : 'none');
  };
  S.push({
    level: 'pro', id: 'saas-review', title: 'SaaS契約のレビュー', pillar: '事例', file: 'saas-review.md',
    tag: '東京の小売企業が米国ベンダーの標準約款をレビューします。各条項を<b>採点</b>し、高リスクを直し、残りは取引します。',
    code: sr.code,
    html:
      card('titlaw-sr-doc', 20, 14, 470, 'ノースビーム・アナリティクス · 標準約款', srRows, 'gray') +
      card('titlaw-sr-tot', 510, 14, 270, 'リスク点数',
        '<div class="titlaw-big" id="titlaw-sr-tv">0 / 24</div><div class="titlaw-trk"><i id="titlaw-sr-tb" class="red"></i></div>' +
        '<div class="titlaw-cap">8条項の合計 · 1 低、3 高</div>', 'gray') +
      card('titlaw-sr-ask', 510, 132, 270, 'みなとの要求リスト',
        '<div class="titlaw-row bad" id="titlaw-sr-a0"><span>上限：12か月 + スーパーキャップ</span></div>' +
        '<div class="titlaw-row bad" id="titlaw-sr-a1"><span>データ：日本リージョン + 一覧</span></div>' +
        '<div class="titlaw-row bad" id="titlaw-sr-a2"><span>自社データでの学習禁止</span></div>' +
        '<div class="titlaw-row warn" id="titlaw-sr-a3"><span>中立的な仲裁</span></div>' +
        '<div class="titlaw-row warn" id="titlaw-sr-a4"><span>終了は180日前の通知</span></div>' +
        '<div class="titlaw-row warn" id="titlaw-sr-a5"><span>値上げの上限</span></div>' +
        '<div class="titlaw-row ok" id="titlaw-sr-a6"><span>譲る：更新とSLAはそのまま</span></div>', 'blue') +
      K.moral('titlaw-sr-moral', '採点、順位付け、取引：本当に重要な少数の条項を直す'),
    steps: [
      { line: sr.at('t', 't2'), say: 'みなと小売（120店舗）は米国ベンダーの<b>ノースビーム</b>から分析サービスを導入したいと考えています。法務にベンダーの標準約款が届きました。主な条項は8つです。', run: function (a) {
        srPaint(a, 'titlaw-sr-doc'); srScore(a, 0); srAsk(a, 0, false);
      }, wait: 3600 },
      { line: sr.at('h1', 'sc'), say: '各条項に<b>リスク点数</b>を付けます。1 低、2 中、3 高。上限とデータの保管場所は3点です。', run: function (a) {
        srPaint(a, 'titlaw-sr-doc titlaw-sr-tot'); srScore(a, 1); srAsk(a, 0, false);
      }, wait: 3800 },
      { line: sr.at('tt'), say: 'データ利用の条項も3点です。「サービス改善」は、みなとの売上データでのモデル学習を意味しうるからです。合計：<b>24点中18点</b>。', run: function (a) {
        srPaint(a, 'titlaw-sr-doc titlaw-sr-tot'); srScore(a, 2); srAsk(a, 0, false);
      }, wait: 4000 },
      { line: sr.at('h2', 'mf'), say: '3点はすべて<b>必ず直す</b>点です。これらの変更がなければ、みなとは署名すべきではありません。', run: function (a) {
        srPaint(a, 'titlaw-sr-doc titlaw-sr-tot titlaw-sr-ask'); srScore(a, 2, function (r) { return r[1] === 3 ? 'bad' : 'dim'; }); srAsk(a, 3, false);
      }, wait: 3600 },
      { line: sr.at('sf'), say: '2点のいくつかは<b>直したい</b>点です。中立的な仲裁、ベンダーが抜ける前の長めの通知、値上げの上限です。', run: function (a) {
        srPaint(a, 'titlaw-sr-doc titlaw-sr-tot titlaw-sr-ask'); srScore(a, 2, function (r) { return r[1] === 3 ? 'bad' : r[1] === 2 && r[2] === 1 ? 'warn' : 'dim'; }); srAsk(a, 6, false);
      }, wait: 4000 },
      { line: sr.at('gv'), say: '交渉は取引です。みなとは受け入れられる自動更新とSLAで<b>譲り</b>、重要な点を勝ち取ります。', run: function (a) {
        srPaint(a, 'titlaw-sr-doc titlaw-sr-tot titlaw-sr-ask'); srScore(a, 2, function (r) { return r[2] === r[1] ? 'ok' : ''; }); srAsk(a, 6, true);
      }, wait: 3800 },
      { line: sr.at('h3', 'rs'), say: '2回のやり取りで、ベンダーはほとんどの要求に応じました。採点し直すと、契約は<b>24点中9点</b>です。', run: function (a) {
        srPaint(a, 'titlaw-sr-doc titlaw-sr-tot titlaw-sr-ask'); srScore(a, 3, function (r) { return r[2] < r[1] ? 'ok' : ''; }); srAsk(a, 6, true);
      }, wait: 3800 },
      { line: sr.at('so'), say: '署名の前に、法務、<b>プライバシー</b>チーム（ベンダーのサポートによる海外からのアクセスは、まだ個人情報保護法の確認が必要）、予算責任者が承認します。', run: function (a) {
        srPaint(a, 'titlaw-sr-doc titlaw-sr-tot titlaw-sr-ask'); srScore(a, 3, function (r) { return r[2] < r[1] ? 'ok' : ''; }); srAsk(a, 6, true);
        st(a, 'titlaw-sr-r3', 'warn');
      }, wait: 4000 },
      { line: sr.at('h4', 'tk'), say: 'すべての行で争わないでください。<b>採点し、順位を付け、取引する</b>。重要な少数の条項に力を使いましょう。', run: function (a) {
        srPaint(a, 'titlaw-sr-doc titlaw-sr-tot titlaw-sr-moral'); srScore(a, 3, function (r) { return r[2] < r[1] ? 'ok' : ''; }); srAsk(a, 6, true);
      }, wait: 3400 }
    ]
  });

  /* ======================= 11. A Vendor Data Breach ======================= */
  var br = K.notes('breach-response', [
    ['t', '# ベンダーのデータ漏えい'],
    ['t2', 'メール配信ベンダーが顧客データを公開状態にする'],
    '',
    ['h1', '# 最初の数時間'],
    ['ct', '- 封じ込め：アクセスを閉じ、ログを保存'],
    ['nt', '- ベンダーは24時間以内に顧客へ通知（契約）'],
    ['as', '- 評価：3,400人 → 報告対象'],
    '',
    ['h2', '# 報告'],
    ['qr', '- 数日以内に個人情報保護委員会へ速報'],
    ['pp', '- 本人に通知'],
    ['fr', '- 30日以内に確報'],
    '',
    ['h3', '# お金'],
    ['mo', '- 費用と上限：スーパーキャップが決める'],
    ['lf', '- 監督を直す：確認、監査'],
    '',
    ['h4', '# ポイント'],
    ['tk', '- 最初の1週間は起きる前に計画する']
  ]);
  var REC = 3400, LIMIT = 1000, PER = 2000, FORENSIC = 4.0, MONTH_FEE = 0.8;
  var NOTIFY = REC * PER / 1e6, COST = NOTIFY + FORENSIC, BCAP = MONTH_FEE * 12, BSUPER = BCAP * 2;
  if (!(REC > LIMIT) || Math.round(NOTIFY * 10) !== 68 || Math.round(COST * 10) !== 108 || Math.round(BCAP * 10) !== 96 || Math.round(BSUPER * 10) !== 192 || !(COST > BCAP && COST < BSUPER)) throw new Error('breach-response: data');
  var TX = [30, 180, 330, 480, 630];
  var TD = [['0日目', '発見、封じ込め'], ['1日目', 'ベンダーがみなとへ通知'], ['3日目', '速報'], ['7日目', '本人に通知'], ['30日目', '確報']];
  var brHtml = I('titlaw-br-line', 60, 52, '<div class="titlaw-tl"></div>', { w: 680, cls: 'hidden' });
  TD.forEach(function (d, k) { brHtml += I('titlaw-br-d' + k, TX[k], 40, '<i></i>' + d[0] + '<small>' + d[1] + '</small>', { w: 140, cls: 'titlaw-tick gray hidden' }); });
  brHtml +=
    I('titlaw-br-now', 20, 112, '', { w: 400, cls: 'card gray hidden' }) +
    card('titlaw-br-con', 440, 112, 340, '風メールとの契約',
      row('titlaw-br-c0', '漏えいをみなとへ報告', '24時間以内') + row('titlaw-br-c1', '上限：12 × 料金¥0.8M', '¥9.6M') +
      row('titlaw-br-c2', 'データ漏えいのスーパーキャップ：2 ×', '¥19.2M') + row('titlaw-br-c3', 'みなとは風を監査できる', '年1回'), 'blue') +
    card('titlaw-br-cost', 20, 262, 400, 'みなとにかかる費用',
      row('titlaw-br-m0', '通知状 + コールセンター：3,400 × ¥2,000', '¥6.8M') + row('titlaw-br-m1', 'フォレンジック調査', '¥4.0M') +
      row('titlaw-br-m2', '合計、風に請求', '¥10.8M'), 'red') +
    K.stamp('titlaw-br-ok', 470, 296, 280, '¥9.6Mの上限を超え、¥19.2Mのスーパーキャップの範囲内', 'green') +
    K.moral('titlaw-br-moral', '漏えいの最初の1週間を契約と手順書に書いておく');
  var brAll = 'titlaw-br-line titlaw-br-d0 titlaw-br-d1 titlaw-br-d2 titlaw-br-d3 titlaw-br-d4 titlaw-br-now titlaw-br-con titlaw-br-cost titlaw-br-ok titlaw-br-moral';
  var brPaint = K.painter(brAll);
  var brDays = function (n) { var o = ['titlaw-br-line']; for (var k = 0; k < n; k++) o.push('titlaw-br-d' + k); return o.join(' '); };
  var brTick = function (a, n, cur) { TD.forEach(function (d, k) { tone(a, 'titlaw-br-d' + k, k === cur ? 'red' : k < n ? 'green' : 'gray'); }); };
  var brNow = function (a, head, big, small, t) {
    a.set('titlaw-br-now', '<div class="hd">' + head + '</div><div class="titlaw-big">' + big + '</div><div class="titlaw-sm">' + small + '</div>'); tone(a, 'titlaw-br-now', t);
  };
  var brCon = function (a, s) { for (var k = 0; k < 4; k++) st(a, 'titlaw-br-c' + k, s[k] || ''); };
  S.push({
    level: 'pro', id: 'breach-response', title: 'ベンダーのデータ漏えい', pillar: '事例', file: 'breach-response.md',
    tag: 'ベンダーが3,400件の顧客記録を漏えいします。<b>最初の1週間</b>は法律の期限と契約の条項で動きます。',
    code: br.code,
    html: brHtml,
    steps: [
      { line: br.at('t', 't2'), say: '0日目の夜：みなとのメール配信ベンダーである風メールが、<b>公開</b>状態のストレージフォルダを見つけます。3,400人の顧客の氏名、住所、注文が入っています。', run: function (a) {
        brPaint(a, brDays(1) + ' titlaw-br-now'); brTick(a, 0, 0);
        brNow(a, '0日目 · 風メール', '3,400件が露出', '氏名、住所、注文履歴。カード番号はなし。', 'red');
      }, wait: 4000 },
      { line: br.at('h1', 'ct'), say: 'まず<b>封じ込め</b>：すぐにアクセスを閉じ、アクセスログを保存します。誰が何をダウンロードしたかがわかります。', run: function (a) {
        brPaint(a, brDays(1) + ' titlaw-br-now'); brTick(a, 1, -1);
        brNow(a, '0日目 · 封じ込め', '40分で閉鎖', 'ログを証拠として保存：不明なダウンロード2件。', 'amber');
      }, wait: 3800 },
      { line: br.at('nt'), say: '1日目：風は契約が求める<b>24時間</b>以内にみなとへ知らせます。データを持つのはみなとなので、対応を主導するのはみなとです。', run: function (a) {
        brPaint(a, brDays(2) + ' titlaw-br-now titlaw-br-con'); brTick(a, 2, 1); brCon(a, ['on', 'dim', 'dim', 'dim']);
        brNow(a, '1日目 · みなと', 'みなとが主導', '期限内に事業者へ知らせた委託先は、別に報告しません。', 'blue');
      }, wait: 4000 },
      { line: br.at('as'), say: '評価：<b>3,400人</b>は1,000人の線を超え、不明なダウンロードもありました。報告が必要です。', run: function (a) {
        brPaint(a, brDays(2) + ' titlaw-br-now titlaw-br-con'); brTick(a, 2, 1); brCon(a, ['ok', 'dim', 'dim', 'dim']);
        brNow(a, '評価', '報告対象', '3,400は1,000を超えるので、個人情報保護委員会への報告が必要です。', 'red');
      }, wait: 3800 },
      { line: br.at('h2', 'qr'), say: '3日目：その時点でわかっていることで、個人情報保護委員会へ<b>速報</b>します。全容がわかるのを待ちません。', run: function (a) {
        brPaint(a, brDays(3) + ' titlaw-br-now titlaw-br-con'); brTick(a, 3, 2); brCon(a, ['ok', 'dim', 'dim', 'dim']);
        brNow(a, '3日目 · 委員会', '速報を送付', '何が起きたか、何人か、これまでに何をしたか。', 'blue');
      }, wait: 3800 },
      { line: br.at('pp'), say: '7日目までに、影響を受けた顧客全員に手紙かメールを送り、<b>コールセンター</b>が質問に答えます。', run: function (a) {
        brPaint(a, brDays(4) + ' titlaw-br-now titlaw-br-con'); brTick(a, 4, 3); brCon(a, ['ok', 'dim', 'dim', 'dim']);
        brNow(a, '7日目 · 顧客', '本人に通知済み', '何が漏れたか、リスク（詐欺メールなど）、連絡先。', 'blue');
      }, wait: 3800 },
      { line: br.at('fr'), say: '30日目：<b>確報</b>。原因（設定の誤り）、影響、とった措置です。', run: function (a) {
        brPaint(a, brDays(5) + ' titlaw-br-now titlaw-br-con'); brTick(a, 5, 4); brCon(a, ['ok', 'dim', 'dim', 'dim']);
        brNow(a, '30日目 · 委員会', '確報を送付', '原因、影響、措置、その確認方法。', 'green');
      }, wait: 3800 },
      { line: br.at('h3', 'mo'), say: '費用は<b>¥10.8M</b>に達します。¥9.6Mの一般上限を超えますが、¥19.2Mのデータ漏えいのスーパーキャップの範囲内です。みなとは全額を回収できます。', run: function (a) {
        brPaint(a, brDays(5) + ' titlaw-br-con titlaw-br-cost titlaw-br-ok'); brTick(a, 5, -1); brCon(a, ['ok', 'warn', 'ok', 'dim']);
      }, wait: 4200 },
      { line: br.at('lf'), say: 'みなとは委託先への責任を負い続けます。<b>監査権</b>を使い、ストレージ設定の自動チェックを追加します。', run: function (a) {
        brPaint(a, brDays(5) + ' titlaw-br-now titlaw-br-con titlaw-br-cost'); brTick(a, 5, -1); brCon(a, ['ok', '', 'ok', 'on']);
        brNow(a, 'その後', '委託先を監督する', '年1回の監査、設定のチェック、漏えい訓練。', 'green');
      }, wait: 3800 },
      { line: br.at('h4', 'tk'), say: '法律は<b>日単位の期限</b>を定めます。最初の1週間を、必要になる前に契約と手順書に入れておきましょう。', run: function (a) {
        brPaint(a, brDays(5) + ' titlaw-br-con titlaw-br-cost titlaw-br-moral'); brTick(a, 5, -1); brCon(a, ['ok', 'ok', 'ok', 'ok']);
      }, wait: 3400 }
    ]
  });

  /* ======================= 12. An Offshore Development Deal ======================= */
  var od = K.notes('offshore-dev', [
    ['t', '# オフショア開発の取引'],
    ['t2', '東京の顧客、東京の元請け、ベトナムのチーム'],
    '',
    ['h1', '# 形'],
    ['lb', '- 準委任のラボチーム、月額払い'],
    ['fd', '- すべての義務を再委託先へフローダウン'],
    '',
    ['h2', '# IP'],
    ['as', '- 27条と28条の権利を明記して著作権を譲渡'],
    ['mr', '- 著作者人格権：行使しないと約束'],
    '',
    ['h3', '# データと人'],
    ['pd', '- マスクしたテストデータ。実データは個人情報保護法の手続き'],
    ['bs', '- 指示はブリッジSEを通す'],
    '',
    ['h4', '# 紛争'],
    ['ar', '- 仲裁：判断は海外でも執行可能'],
    '',
    ['h5', '# ポイント'],
    ['tk', '- 鎖は一番弱い契約と同じ強さ']
  ]);
  var TEAM = 6, RATE = 550000, MONTHLY = TEAM * RATE;
  if (MONTHLY !== 3300000) throw new Error('offshore-dev: data');
  var odWire = svg(wire('titlaw-od-w0', 'M 190 66 L 316 66', { cls: 'titlaw-w-blue' }) + wire('titlaw-od-w1', 'M 474 66 L 600 66', { cls: 'titlaw-w-blue' }));
  var ODC = ['秘密保持', 'セキュリティルール', 'データの取扱い', '監査権', 'IPの譲渡'];
  var odFlow = function (p) { return ODC.map(function (t, k) { return '<span class="chip gray" id="titlaw-od-' + p + k + '">' + t + '</span>'; }).join(' '); };
  var odAll = 'titlaw-od-cl titlaw-od-pr titlaw-od-of titlaw-od-f0 titlaw-od-f1 titlaw-od-cost titlaw-od-rule titlaw-od-moral';
  var odPaint = K.painter(odAll);
  var odFl = function (a, n0, n1) {
    ODC.forEach(function (t, k) { tone(a, 'titlaw-od-a' + k, k < n0 ? 'blue' : 'gray'); tone(a, 'titlaw-od-b' + k, k < n1 ? 'blue' : 'red'); });
  };
  var odRule = function (a, head, big, small, t) {
    a.set('titlaw-od-rule', '<div class="hd">' + head + '</div><div class="titlaw-big">' + big + '</div><div class="titlaw-sm">' + small + '</div>'); tone(a, 'titlaw-od-rule', t);
  };
  var ODB = 'titlaw-od-cl titlaw-od-pr titlaw-od-of';
  S.push({
    level: 'pro', id: 'offshore-dev', title: 'オフショア開発の取引', pillar: '事例', file: 'offshore-dev.md',
    tag: '保険会社、東京の元請け、ベトナムのチーム。<b>すべての義務は鎖を下へ流し</b>、IPは上へ戻さなければなりません。',
    code: od.code,
    html:
      odWire +
      K.party('titlaw-od-cl', 40, 22, 'H', 'ひかり保険', '顧客 · 東京', 'amber') +
      K.party('titlaw-od-pr', 320, 22, 'T', '東京のSIer', '元請け', 'blue') +
      K.party('titlaw-od-of', 600, 22, 'R', 'リバーサイド・コード', 'オフショア · ベトナム', 'purple') +
      card('titlaw-od-f0', 20, 128, 370, '顧客 → 元請けの契約', '<div class="titlaw-chips">' + odFlow('a') + '</div>', 'gray') +
      card('titlaw-od-f1', 410, 128, 370, '元請け → リバーサイドの契約', '<div class="titlaw-chips">' + odFlow('b') + '</div>', 'gray') +
      card('titlaw-od-cost', 410, 236, 370, 'ラボチーム（準委任）',
        row('titlaw-od-k0', 'エンジニア6人 × ¥550,000', '¥3.3M / 月') + row('titlaw-od-k1', '東京のブリッジSE', '唯一の窓口'), 'purple') +
      I('titlaw-od-rule', 20, 236, '', { w: 370, cls: 'card gray hidden' }) +
      K.moral('titlaw-od-moral', '義務は鎖を下へ、権利は上へ戻る'),
    steps: [
      { line: od.at('t', 't2'), say: 'ひかり保険は<b>東京の元請け</b>に発注し、元請けはベトナムのリバーサイド・コードに開発を再委託します。', run: function (a) {
        odPaint(a, ODB); a.draw('titlaw-od-w0'); a.draw('titlaw-od-w1');
      }, wait: 3400 },
      { line: od.at('h1', 'lb'), say: 'チームは準委任の<b>ラボ</b>として働きます。エンジニア6人、1人月¥550,000、合計¥3.3Mで、ブリッジSEを通して管理します。', run: function (a) {
        odPaint(a, ODB + ' titlaw-od-cost'); a.draw('titlaw-od-w0'); a.draw('titlaw-od-w1'); st(a, 'titlaw-od-k0', 'on'); st(a, 'titlaw-od-k1', '');
      }, wait: 3800 },
      { line: od.at('fd'), say: 'ひかりの契約は元請けに義務を課します。元請けは同じ義務をリバーサイドへ<b>フローダウン</b>しなければ、その差を一人で負います。', run: function (a) {
        odPaint(a, ODB + ' titlaw-od-f0 titlaw-od-f1'); a.draw('titlaw-od-w0'); a.draw('titlaw-od-w1'); odFl(a, 5, 3);
        a.send('titlaw-od-f0', 'titlaw-od-f1', '→');
      }, wait: 4000 },
      { line: od.at('fd'), say: '再委託契約で2つの義務が抜けていました。<b>監査権</b>とIPの譲渡です。作業開始前に穴をふさぎます。', run: function (a) {
        odPaint(a, ODB + ' titlaw-od-f0 titlaw-od-f1'); a.draw('titlaw-od-w0'); a.draw('titlaw-od-w1'); odFl(a, 5, 5);
        a.flash('titlaw-od-b3'); a.flash('titlaw-od-b4');
      }, wait: 3800 },
      { line: od.at('h2', 'as'), say: 'IPは上へ戻さなければなりません。日本法では、譲渡で<b>27条と28条の権利を明記</b>（翻案など）しないと、著作者側に留保されたものと推定されます。', run: function (a) {
        odPaint(a, ODB + ' titlaw-od-f0 titlaw-od-f1 titlaw-od-rule'); a.draw('titlaw-od-w0'); a.draw('titlaw-od-w1'); odFl(a, 5, 5);
        odRule(a, 'IPの譲渡', '27条 + 28条を明記', 'そうしないと、コードを改変する権利は移っていないと推定されます。', 'blue');
      }, wait: 4400 },
      { line: od.at('mr'), say: '<b>著作者人格権</b>（改変に異議を述べる権利など）は譲渡できないので、著作者側が行使しないと約束します。', run: function (a) {
        odPaint(a, ODB + ' titlaw-od-f0 titlaw-od-f1 titlaw-od-rule'); a.draw('titlaw-od-w0'); a.draw('titlaw-od-w1'); odFl(a, 5, 5);
        odRule(a, '著作者人格権', '不行使に合意', '法律上は著作者に残るので、約束で対応します。', 'purple');
      }, wait: 4000 },
      { line: od.at('h3', 'pd'), say: '<b>マスクしたデータ</b>でテストします。実際の顧客データをベトナムに送るなら、個人情報保護法の海外移転のルールと委託先の監督が適用されます。', run: function (a) {
        odPaint(a, ODB + ' titlaw-od-f0 titlaw-od-f1 titlaw-od-rule titlaw-od-cost'); a.draw('titlaw-od-w0'); a.draw('titlaw-od-w1'); odFl(a, 5, 5);
        st(a, 'titlaw-od-k0', ''); st(a, 'titlaw-od-k1', '');
        odRule(a, '個人データ', 'まずマスクする', '実データを海外へ：国の情報を伝えて同意、または同等の措置。', 'amber');
      }, wait: 4000 },
      { line: od.at('bs'), say: 'ひかりの社員はリバーサイドのエンジニアに日々の指示を出してはいけません。依頼は<b>ブリッジSE</b>を通し、契約類型を守ります。', run: function (a) {
        odPaint(a, ODB + ' titlaw-od-f0 titlaw-od-f1 titlaw-od-rule titlaw-od-cost'); a.draw('titlaw-od-w0'); a.draw('titlaw-od-w1'); odFl(a, 5, 5);
        st(a, 'titlaw-od-k1', 'on');
        odRule(a, '指示', '窓口は1つ', '顧客 → 元請け → ブリッジSE → チーム。', 'blue');
      }, wait: 4000 },
      { line: od.at('h4', 'ar'), say: '国をまたぐ紛争には<b>仲裁</b>がよく使われます。日本とベトナムがともに加盟するニューヨーク条約により、仲裁判断はそれぞれの国で執行できます。', run: function (a) {
        odPaint(a, ODB + ' titlaw-od-f0 titlaw-od-f1 titlaw-od-rule titlaw-od-cost'); a.draw('titlaw-od-w0'); a.draw('titlaw-od-w1'); odFl(a, 5, 5);
        st(a, 'titlaw-od-k1', '');
        odRule(a, '紛争', '仲裁', '仲裁機関と仲裁地を明記。例えば東京やシンガポール。', 'green');
      }, wait: 4400 },
      { line: od.at('h5', 'tk'), say: '鎖は<b>一番弱い契約</b>と同じ強さです。義務は下へ、権利は上へ。', run: function (a) {
        odPaint(a, ODB + ' titlaw-od-f0 titlaw-od-f1 titlaw-od-cost titlaw-od-moral'); a.draw('titlaw-od-w0'); a.draw('titlaw-od-w1'); odFl(a, 5, 5);
      }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'saas-review': {
      facts: [['標準約款', 'ベンダー自身の契約書。大きな取引では交渉できることが多い'], ['リスク点数', '作業に順位を付けるための、条項ごとの1〜3の簡単な評価'],
        ['必ず直す点', 'それがなければ署名しない変更'], ['譲歩案', '受け入れられる次善の立場'],
        ['再委託先の一覧', '自社データを扱うベンダーの再委託先']],
      pitfalls: ['すべての条項を同じ熱量で争うこと。', '「サービス改善」の文言を、何を含むか聞かずに受け入れること。',
        'プライバシーとセキュリティがデータ条項を確認する前に署名すること。'],
      uses: ['調達でのベンダー導入。', '標準の要求と譲歩案をまとめたチームの手引き。'],
      interview: [{ q: '時間がないとき、ベンダーの標準契約をどうレビューしますか？', a: '主な条項を並べ、それぞれリスクを採点し、必ず直す点に印を付け、それと直したい点をいくつか求め、低リスクの点で譲り、承認前に採点し直します。' }]
    },
    'breach-response': {
      facts: [['封じ込め', '証拠を残しながら、さらなる露出を止めること'], ['速報', '数日以内の個人情報保護委員会への最初の報告'],
        ['確報', '30日以内（攻撃なら60日）。原因と措置を含む'], ['漏えい通知条項', 'ベンダーが顧客に知らせる契約上の期限'],
        ['フォレンジック', '何が起き、何が持ち出されたかの調査']],
      pitfalls: ['「片付け」の途中でログを消すこと。', '全容がわかるまで速報を待つこと。',
        '事業者が委託先への責任を負い続けることを忘れること。'],
      uses: ['インシデント対応の手順書。', '法務、IT、カスタマーサポートでの漏えい訓練。'],
      interview: [{ q: 'ベンダーから、顧客データを漏えいしたと連絡が来ました。最初の対応は？', a: 'アクセスが閉じられログが保存されたか確認し、誰の何が影響を受けたか評価し、報告対象か判断し、数日以内に個人情報保護委員会へ速報し、本人に通知し、費用と上限について契約を確認します。' }]
    },
    'offshore-dev': {
      facts: [['フローダウン', '元の契約の義務を再委託先に引き継ぐこと'], ['27条 / 28条の権利', '著作物を翻案する権利と二次的著作物の権利。移すには明記が必要'],
        ['著作者人格権', '譲渡できない。不行使の約束で対応する'], ['ブリッジSE', '顧客側とオフショアチームをつなぐエンジニア'],
        ['ニューヨーク条約', '加盟国で仲裁判断を執行するための条約']],
      pitfalls: ['「すべての権利」と書きながら27条と28条を明記しないIP条項。', 'テストのために本番データを海外へ送ること。',
        '顧客の社員がチャットで毎日オフショアのエンジニアに指示すること。'],
      uses: ['ベトナム、インド、フィリピンでのオフショア・ニアショア開発。', '日本のシステム開発における多重下請け。'],
      interview: [{ q: '日本の開発契約のIP条項に必ず入れるものは？', a: '27条と28条の権利を明記した著作権の明確な譲渡、著作者人格権を行使しない約束、ベンダーが保持するもの（自社のツールやライブラリ）です。' }]
    }
  });
})();
