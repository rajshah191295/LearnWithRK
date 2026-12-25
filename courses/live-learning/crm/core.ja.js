/* CRM & Customer Service track — Foundations (level 'core'): what CRM is, the core records, the sales
 * pipeline and the customer journey. Stage is 800 x 450 px. The right panel is a NOTES panel; each step
 * finds its note lines by a fixed KEY (not by text, so the Japanese copy stays aligned).
 * Every number on stage is computed from the fixed data at the top of each lesson, with a check that
 * throws if it drifts. Every step sets its own end state, so a deep link lands on the same picture.
 * All companies, people and figures are fictional. Every class and id starts with tcrm-c- (core.css). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  /* f('Total: {v}', { v: 3 }) — one whole sentence per translatable string */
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
  var M = function (k) { return '¥' + (k / 1000).toFixed(2) + 'M'; };   /* ¥ thousands -> ¥M */
  var pc = function (x) { return Math.round(x) + '%'; };

  var S = [];

  /* ======================= 1. What Is CRM? ======================= */
  var wN = [
    ['t', '# CRMとは？'],
    ['t1', '顧客関係管理（CRM）：'],
    ['t2', 'すべての顧客を1つの共有レコードで'],
    ['', ''],
    ['p', '# CRMがないと'],
    ['p1', '- 情報が表計算、受信箱、メモに散在'],
    ['p2', '- お客様が同じ説明を繰り返す'],
    ['', ''],
    ['d', '# CRMがあると'],
    ['d1', '- 会社と個人ごとに1つのレコード'],
    ['d2', '- すべての電話、メール、商談を記録'],
    ['d3', '- 全員が同じ履歴を見られる'],
    ['', ''],
    ['u', '# 誰が使う？'],
    ['u1', '- 営業：リードと商談'],
    ['u2', '- マーケティング：キャンペーンとセグメント'],
    ['u3', '- サービス：ケースとチケット'],
    ['', ''],
    ['s', '# 3つの要素'],
    ['s1', '- ソフトウェア（例：Salesforce、HubSpot、'],
    ['s2', '  Dynamics 365、Zoho）'],
    ['s3', '- 仕事の進め方と、整ったデータ']
  ];
  var wAt = finder(wN, 'what-is-crm');
  var W_SRC = ['leads.xlsx', 'Ken の受信箱', '付箋', 'Mia のスマホ'];
  var W_FIELDS = [['会社', 'Hoshi Parts'], ['取引先責任者', 'Mori さん（購買担当）'], ['商談', '進行中 1件 · ¥1.20M'], ['チケット', '対応中 1件 · 納品遅延']];
  var W_HIST = ['5月2日 · メール：見積送付', '5月9日 · 電話：注文受領', '5月20日 · チケット：納品遅延'];
  var W_BEFORE = 15, W_AFTER = 1;   /* minutes to find the history */
  if (W_SRC.length !== 4 || W_FIELDS.length !== 4 || !(W_AFTER < W_BEFORE)) throw new Error('what-is-crm: data');
  var wSrcPos = [[20, 150], [20, 208], [20, 266], [20, 324]];
  S.push({
    level: 'core', id: 'what-is-crm', title: 'CRMとは？', pillar: '基本', file: 'what-is-crm.md',
    tag: '<b>CRM</b>は、あらゆる顧客情報を1つの共有レコードにまとめ、営業・マーケティング・サービスの全員が使えるようにします。',
    code: notes(wN),
    html:
      svg(wire('tcrm-c-w-w0', 'M530 190 L598 118') + wire('tcrm-c-w-w1', 'M530 215 L598 215') + wire('tcrm-c-w-w2', 'M530 240 L598 312')) +
      I('tcrm-c-w-cust', 20, 40, '<div class="hd">顧客</div><b>Hoshi Parts</b><div class="tcrm-c-sub">Mori さんが注文について電話してきました</div>', { w: 200, cls: 'card amber hidden' }) +
      W_SRC.map(function (s, k) {
        return I('tcrm-c-w-s' + k, wSrcPos[k][0], wSrcPos[k][1], s, { w: 200, cls: 'card gray tcrm-c-src hidden' });
      }).join('') +
      I('tcrm-c-w-time', 250, 40, '<div class="hd">履歴を探す時間</div><div class="tcrm-c-bar"><i id="tcrm-c-w-tf" class="red"></i></div><b id="tcrm-c-w-tv">0 分</b>', { w: 270, cls: 'card gray hidden' }) +
      I('tcrm-c-w-rec', 250, 132, '<div class="hd">CRMレコード</div>' +
        W_FIELDS.map(function (r, k) { return '<div class="field"><i>' + r[0] + '</i><b id="tcrm-c-w-f' + k + '">—</b></div>'; }).join('') +
        '<div class="tcrm-c-hist" id="tcrm-c-w-hist">' + W_HIST.map(function (h) { return '<div>' + h + '</div>'; }).join('') + '</div>',
        { w: 270, cls: 'card blue hidden' }) +
      I('tcrm-c-w-t0', 600, 88, '<b>営業</b><div class="tcrm-c-sub">リード、商談、見積</div>', { w: 180, cls: 'card green hidden' }) +
      I('tcrm-c-w-t1', 600, 186, '<b>マーケティング</b><div class="tcrm-c-sub">キャンペーン、セグメント</div>', { w: 180, cls: 'card purple hidden' }) +
      I('tcrm-c-w-t2', 600, 284, '<b>サービス</b><div class="tcrm-c-sub">ケース、チケット</div>', { w: 180, cls: 'card amber hidden' }) +
      I('tcrm-c-w-sys', 20, 40, '<div class="hd">CRMとは</div><span class="chip blue">ソフトウェア</span> <span class="chip green">プロセス</span> <span class="chip purple">整ったデータ</span>', { w: 200, cls: 'card gray hidden' }) +
      moral('tcrm-c-w-moral', '1つの共有顧客レコードを、すべてのチームが使う'),
    steps: [
      { line: wAt('p', 'p1'), say: 'Hoshi Parts から注文について電話があります。購入内容や約束した内容は<b>4か所</b>に散らばっています。', run: function (a) {
        a.show('tcrm-c-w-cust tcrm-c-w-s0 tcrm-c-w-s1 tcrm-c-w-s2 tcrm-c-w-s3'); tone(a, 'tcrm-c-w-cust', 'amber');
        a.hide('tcrm-c-w-time tcrm-c-w-rec tcrm-c-w-t0 tcrm-c-w-t1 tcrm-c-w-t2 tcrm-c-w-sys tcrm-c-w-moral');
        a.rm('tcrm-c-w-w0 tcrm-c-w-w1 tcrm-c-w-w2', 'drawn');
      }, wait: 3400 },
      { line: wAt('p2'), say: f('履歴を探すのに<b>{n} 分</b>かかり、Mori さんはすべてをもう一度説明しなければなりません。', { n: W_BEFORE }), run: function (a) {
        a.show('tcrm-c-w-time'); a.css('tcrm-c-w-tf', 'width', '100%'); a.set('tcrm-c-w-tv', f('{n} 分', { n: W_BEFORE }));
        tone(a, 'tcrm-c-w-cust', 'red');
        [0, 1, 2, 3].forEach(function (k) { a.later(200 * k, function () { a.flash('tcrm-c-w-s' + k); }); });
      }, wait: 3600 },
      { line: wAt('t', 't1', 't2'), say: '<b>CRM</b>は顧客関係管理のこと：すべての顧客について<b>1つの共有レコード</b>を持ちます。', run: function (a) {
        a.show('tcrm-c-w-rec'); a.add('tcrm-c-w-hist', 'tcrm-c-off');
        W_FIELDS.forEach(function (r, k) { a.text('tcrm-c-w-f' + k, '—'); });
      }, wait: 3400 },
      { line: wAt('d', 'd1'), say: 'ばらばらだった情報がレコードに集約されます：<b>1つの会社、1人の取引先責任者</b>、その商談とチケット。', run: function (a) {
        [0, 1, 2, 3].forEach(function (k) { a.move('tcrm-c-w-s' + k, 285, 200); });
        a.later(650, function () {
          a.hide('tcrm-c-w-s0 tcrm-c-w-s1 tcrm-c-w-s2 tcrm-c-w-s3');
          [0, 1, 2, 3].forEach(function (k) { a.move('tcrm-c-w-s' + k, wSrcPos[k][0], wSrcPos[k][1]); });
          W_FIELDS.forEach(function (r, k) { a.set('tcrm-c-w-f' + k, r[1]); });
        });
      }, wait: 3600 },
      { line: wAt('d2', 'd3'), say: 'すべてのメール、電話、チケットが<b>レコードに記録</b>されるので、誰でも経緯を順番に読めます。', run: function (a) {
        a.rm('tcrm-c-w-hist', 'tcrm-c-off'); a.flash('tcrm-c-w-hist');
      }, wait: 3400 },
      { line: wAt('u', 'u1', 'u2', 'u3'), say: '3つのチームが同じレコードで働きます：<b>営業</b>（商談）、<b>マーケティング</b>（キャンペーン）、<b>サービス</b>（チケット）。', run: function (a) {
        a.show('tcrm-c-w-t0 tcrm-c-w-t1 tcrm-c-w-t2'); a.draw('tcrm-c-w-w0 tcrm-c-w-w1 tcrm-c-w-w2');
        a.later(500, function () { a.send('tcrm-c-w-rec', 'tcrm-c-w-t2', '履歴'); });
      }, wait: 3600 },
      { line: wAt('s', 's1', 's2', 's3'), say: 'CRMは<b>ソフトウェア</b>であると同時に、<b>仕事の進め方</b>と<b>整ったデータ</b>でもあります。ツールだけでは何も解決しません。', run: function (a) {
        a.hide('tcrm-c-w-cust'); a.show('tcrm-c-w-sys'); a.flash('tcrm-c-w-sys');
      }, wait: 3600 },
      { line: wAt('d3'), say: f('次に Mori さんから電話があったとき、オペレーターは<b>{n} 分</b>で履歴を確認し、納品遅延を解決します。', { n: W_AFTER }), run: function (a) {
        a.hide('tcrm-c-w-sys'); a.show('tcrm-c-w-cust'); tone(a, 'tcrm-c-w-cust', 'green');
        a.css('tcrm-c-w-tf', 'width', Math.round(W_AFTER / W_BEFORE * 100) + '%'); a.rm('tcrm-c-w-tf', 'red'); a.add('tcrm-c-w-tf', 'green');
        a.set('tcrm-c-w-tv', f('{n} 分', { n: W_AFTER }));
      }, wait: 3400 },
      { say: '1つの<b>共有顧客レコード</b>を、すべてのチームが使う。', run: function (a) { a.show('tcrm-c-w-moral'); }, wait: 3200 }
    ]
  });

  /* ======================= 2. Leads, Contacts, Accounts, Opportunities ======================= */
  var rN = [
    ['t', '# 主要なレコード'],
    ['t1', 'CRMの大半は4種類のレコードでできている'],
    ['', ''],
    ['l', '# リード'],
    ['l1', '- 購入の可能性がある人（未確認）'],
    ['l2', '- 例：Webフォームや展示会の名刺'],
    ['', ''],
    ['q', '# 見極めてから変換'],
    ['q1', '- 本当のニーズは？ 予算は？ 時期は？ 決裁者は？'],
    ['q2', '- 変換：リード -> 取引先 + 取引先責任者'],
    ['q3', '  + 商談'],
    ['', ''],
    ['a', '# 取引先と取引先責任者'],
    ['a1', '- 取引先：会社'],
    ['a2', '- 取引先責任者：その担当者（1取引先に複数）'],
    ['', ''],
    ['o', '# 商談'],
    ['o1', '- 見込みの販売：金額、ステージ、日付'],
    ['o2', '- 金額 = 数量 x 単価'],
    ['', ''],
    ['v', '# 活動'],
    ['v1', '- 電話、メール、会議、タスク'],
    ['v2', '- 関連するレコードに紐づく']
  ];
  var rAt = finder(rN, 'crm-records');
  var R_UNITS = 50, R_PRICE = 50;   /* units, ¥ thousands each */
  var R_AMOUNT = R_UNITS * R_PRICE; /* ¥ thousands */
  var R_Q = ['ニーズ：スキャナー50台', '予算：承認済み', '時期：9月まで', '決裁者：Abe さん'];
  if (R_AMOUNT !== 2500 || R_Q.length !== 4) throw new Error('crm-records: data');
  S.push({
    level: 'core', id: 'crm-records', title: 'リード、取引先責任者、取引先、商談', pillar: 'レコード', file: 'crm-records.md',
    tag: '確認済みの<b>リード</b>は、<b>取引先</b>、<b>取引先責任者</b>、<b>商談</b>になり、すべて紐づきます。',
    code: notes(rN),
    html:
      svg(wire('tcrm-c-r-w0', 'M226 110 L318 80') + wire('tcrm-c-r-w1', 'M226 130 L318 215') + wire('tcrm-c-r-w2', 'M532 80 L582 80') +
        wire('tcrm-c-r-w3', 'M425 132 L425 178', { marker: 'none', cls: 'tcrm-c-link' }) + wire('tcrm-c-r-w4', 'M322 112 C 290 170 290 260 320 300', { marker: 'none', cls: 'tcrm-c-link' })) +
      I('tcrm-c-r-lead', 20, 50, '<div class="hd">リード · Webフォーム</div><b>Ken Sato</b><div class="tcrm-c-sub">Kumo Tools · 「ハンディスキャナー50台が必要」</div>', { w: 206, cls: 'card gray hidden' }) +
      I('tcrm-c-r-q', 20, 190, '<div class="hd">見極め</div>' + R_Q.map(function (q, k) { return '<div class="tcrm-c-chk" id="tcrm-c-r-q' + k + '">' + q + '</div>'; }).join(''), { w: 206, cls: 'card amber hidden' }) +
      I('tcrm-c-r-acc', 320, 40, '<div class="hd">取引先</div><b>Kumo Tools</b><div class="tcrm-c-sub">工具メーカー · 大阪</div>', { w: 212, cls: 'card blue hidden' }) +
      I('tcrm-c-r-c0', 320, 182, '<div class="hd">取引先責任者</div><b>Ken Sato</b><div class="tcrm-c-sub">エンジニア · 利用者</div>', { w: 212, cls: 'card blue hidden' }) +
      I('tcrm-c-r-c1', 320, 278, '<div class="hd">取引先責任者</div><b>Yui Abe</b><div class="tcrm-c-sub">購買 · 決裁者</div>', { w: 212, cls: 'card blue hidden' }) +
      I('tcrm-c-r-opp', 584, 40, '<div class="hd">商談</div><b>スキャナー50台</b>' +
        '<div class="field"><i>金額</i><b id="tcrm-c-r-amt">—</b></div><div class="field"><i>ステージ</i><b>見極め</b></div><div class="field"><i>クローズ予定</i><b>9月30日</b></div>', { w: 200, cls: 'card green hidden' }) +
      I('tcrm-c-r-act', 584, 236, '<div class="hd">活動</div><div id="tcrm-c-r-a0">☎ Ken と電話</div><div id="tcrm-c-r-a1">✉ Abe さんへ見積</div><div id="tcrm-c-r-a2">◷ 9月5日にデモ</div>', { w: 200, cls: 'card purple tcrm-c-acts hidden' }) +
      moral('tcrm-c-r-moral', 'リードが入り、取引先・取引先責任者・商談がすべて紐づく'),
    steps: [
      { line: rAt('t', 't1', 'l', 'l1', 'l2'), say: 'Ken が Web フォームに入力します。彼は<b>リード</b>になります：購入するかもしれないが、まだ確認されていない人です。', run: function (a) {
        a.show('tcrm-c-r-lead'); a.hide('tcrm-c-r-q tcrm-c-r-acc tcrm-c-r-c0 tcrm-c-r-c1 tcrm-c-r-opp tcrm-c-r-act tcrm-c-r-moral');
        a.rm('tcrm-c-r-w0 tcrm-c-r-w1 tcrm-c-r-w2 tcrm-c-r-w3 tcrm-c-r-w4', 'drawn');
      }, wait: 3200 },
      { line: rAt('q', 'q1'), say: '営業担当が<b>見極め</b>ます：本当のニーズ、予算、時期、決裁者はあるでしょうか？', run: function (a) {
        a.show('tcrm-c-r-q'); a.rm('tcrm-c-r-q0 tcrm-c-r-q1 tcrm-c-r-q2 tcrm-c-r-q3', 'tcrm-c-ok');
        [0, 1, 2, 3].forEach(function (k) { a.later(350 * k, function () { a.add('tcrm-c-r-q' + k, 'tcrm-c-ok'); }); });
      }, wait: 3800 },
      { line: rAt('q2', 'q3'), say: '4つの確認がすべて通ったので、担当者はリードを<b>変換</b>します。ワンクリックで、紐づいた3つのレコードができます。', run: function (a) {
        a.add('tcrm-c-r-q0 tcrm-c-r-q1 tcrm-c-r-q2 tcrm-c-r-q3', 'tcrm-c-ok'); a.add('tcrm-c-r-lead', 'tcrm-c-dim');
        a.spawn('tcrm-c-r-acc', 'tcrm-c-r-lead'); a.spawn('tcrm-c-r-c0', 'tcrm-c-r-lead');
        a.draw('tcrm-c-r-w0 tcrm-c-r-w1');
      }, wait: 3400 },
      { line: rAt('a', 'a1'), say: '<b>取引先</b>は会社、Kumo Tools です。商談、契約、チケットはすべてこの取引先にぶら下がります。', run: function (a) {
        a.flash('tcrm-c-r-acc'); a.draw('tcrm-c-r-w3');
      }, wait: 3200 },
      { line: rAt('a2'), say: '1つの取引先には<b>複数の取引先責任者</b>がいます。スキャナーを使うのは Ken ですが、注文に署名するのは購買の Abe さんです。', run: function (a) {
        a.show('tcrm-c-r-c1'); a.draw('tcrm-c-r-w3 tcrm-c-r-w4'); a.flash('tcrm-c-r-c1');
      }, wait: 3400 },
      { line: rAt('o', 'o1'), say: '<b>商談</b>は見込みの販売そのもので、金額、ステージ、クローズ予定日があります。', run: function (a) {
        a.show('tcrm-c-r-opp'); a.draw('tcrm-c-r-w2'); a.text('tcrm-c-r-amt', '—');
      }, wait: 3200 },
      { line: rAt('o2'), say: f('金額 = {u} 台 × {p} = <b>{t}</b>。売上予測はこれらの金額を合計したものです。', { u: R_UNITS, p: '¥' + R_PRICE + 'k', t: M(R_AMOUNT) }), run: function (a) {
        a.set('tcrm-c-r-amt', M(R_AMOUNT));
      }, wait: 3400 },
      { line: rAt('v', 'v1', 'v2'), say: '<b>活動</b>（電話、メール、会議）は関連するレコードに記録され、次の担当者が経緯を把握できます。', run: function (a) {
        a.show('tcrm-c-r-act'); a.hide('tcrm-c-r-q');
        a.send('tcrm-c-r-act', 'tcrm-c-r-c1', '✉');
      }, wait: 3600 },
      { say: 'リードが入り、<b>取引先、取引先責任者、商談</b>がすべて紐づく。', run: function (a) { a.show('tcrm-c-r-moral'); }, wait: 3200 }
    ]
  });

  /* ======================= 3. The Sales Pipeline ======================= */
  var pN = [
    ['t', '# 営業パイプライン'],
    ['t1', '進行中の商談をステージ別にまとめる'],
    ['', ''],
    ['s', '# ステージと受注確度'],
    ['s1', '- 見極め 10% · ヒアリング 25%'],
    ['s2', '- 提案 50% · 交渉 75% · 受注'],
    ['', ''],
    ['n', '# 2つの合計'],
    ['n1', '- パイプライン = 全金額の合計'],
    ['n2', '- 加重 = 金額 x 確度 の合計'],
    ['', ''],
    ['c', '# カバレッジ'],
    ['c1', '- パイプライン / 目標；約3倍が一般的な'],
    ['c2', '  目安'],
    ['', ''],
    ['h', '# 健全に保つ'],
    ['h1', '- 活動のない商談にフラグを付ける'],
    ['h2', '- 実際の根拠がある時だけ商談を進める'],
    ['h3', '- 金額と受注予定日を更新する']
  ];
  var pAt = finder(pN, 'sales-pipeline');
  var P_ST = [['見極め', 10], ['ヒアリング', 25], ['提案', 50], ['交渉', 75], ['受注', 100]];
  /* deals: company, amount (¥ thousands), stage index */
  var P_D = [['Hoshi Parts', 4000, 0], ['Sora Clinic', 3000, 1], ['Kumo Tools', 2500, 2], ['Taka Logistics', 2000, 2], ['Mori Foods', 1200, 3], ['Nami Hotels', 800, 3]];
  var P_TARGET = 4000, P_STUCK = 1, P_STUCK_DAYS = 45, P_WIN = 2;
  var pTotal = P_D.reduce(function (s, d) { return s + d[1]; }, 0);
  var pWeight = function (moved) {
    return P_D.reduce(function (s, d, k) { return s + d[1] * P_ST[k === moved ? 4 : d[2]][1] / 100; }, 0);
  };
  var pW0 = pWeight(-1), pW1 = pWeight(P_WIN);
  var pCov = (pTotal / P_TARGET).toFixed(1);
  if (pTotal !== 13500 || pW0 !== 4900 || pW1 !== 6150 || pCov !== '3.4') throw new Error('sales-pipeline: data');
  var pColX = function (s) { return 10 + s * 158; };
  var pSlot = function (k) {   /* position of deal k inside its column */
    var st = P_D[k][2], row = 0;
    for (var j = 0; j < k; j++) if (P_D[j][2] === st) row++;
    return [pColX(st) + 8, 96 + row * 52];
  };
  S.push({
    level: 'core', id: 'sales-pipeline', title: '営業パイプライン', pillar: '営業', file: 'sales-pipeline.md',
    tag: '商談は<b>ステージ</b>を進みます。金額×受注確度で<b>加重</b>予測が求まります。',
    code: notes(pN),
    html:
      P_ST.map(function (s, k) {
        return I('tcrm-c-p-col' + k, pColX(k), 40, '<div class="hd">' + s[0] + '</div><div class="tcrm-c-prob">' + s[1] + '%</div>',
          { w: 148, h: 248, cls: 'tcrm-c-col ' + (k === 4 ? 'green' : 'gray') + ' hidden' });
      }).join('') +
      P_D.map(function (d, k) {
        var p = pSlot(k);
        return I('tcrm-c-p-d' + k, p[0], p[1], '<b>' + d[0] + '</b><span>' + M(d[1]) + '</span>', { w: 132, cls: 'tcrm-c-deal blue hidden' });
      }).join('') +
      I('tcrm-c-p-s0', 10, 302, '<div class="hd">パイプライン</div><b class="tcrm-c-big" id="tcrm-c-p-v0">—</b>', { w: 250, cls: 'card gray hidden' }) +
      I('tcrm-c-p-s1', 275, 302, '<div class="hd">加重予測</div><b class="tcrm-c-big" id="tcrm-c-p-v1">—</b>', { w: 250, cls: 'card purple hidden' }) +
      I('tcrm-c-p-s2', 540, 302, '<div class="hd">目標に対するカバレッジ</div><b class="tcrm-c-big" id="tcrm-c-p-v2">—</b><div class="tcrm-c-sub">' + f('目標 {t}', { t: M(P_TARGET) }) + '</div>', { w: 250, cls: 'card amber hidden' }) +
      I('tcrm-c-p-flag', 176, 148, f('⚠ {d}日間、活動なし', { d: P_STUCK_DAYS }), { w: 132, cls: 'tcrm-c-flag hidden' }) +
      moral('tcrm-c-p-moral', 'すべての商談を確度で重み付けし、データを最新に保つ'),
    steps: [
      { line: pAt('t', 't1', 's'), say: '<b>パイプライン</b>は、進み具合ごとにグループ化した未成立の商談をすべて表示します。', run: function (a) {
        a.show('tcrm-c-p-col0 tcrm-c-p-col1 tcrm-c-p-col2 tcrm-c-p-col3 tcrm-c-p-col4');
        a.hide('tcrm-c-p-d0 tcrm-c-p-d1 tcrm-c-p-d2 tcrm-c-p-d3 tcrm-c-p-d4 tcrm-c-p-d5 tcrm-c-p-s0 tcrm-c-p-s1 tcrm-c-p-s2 tcrm-c-p-flag tcrm-c-p-moral');
      }, wait: 3000 },
      { line: pAt('s1', 's2'), say: '各ステージには過去の商談に基づく<b>受注確度</b>があります。見極めは10%、交渉は最大75%です。', run: function (a) {
        a.flash('tcrm-c-p-col0 tcrm-c-p-col1 tcrm-c-p-col2 tcrm-c-p-col3');
        P_D.forEach(function (d, k) { a.later(180 * k, function () { a.show('tcrm-c-p-d' + k); }); });
      }, wait: 3600 },
      { line: pAt('n', 'n1'), say: f('金額をすべて合計するとパイプラインは<b>{v}</b>です。ただし、すべての商談が成立するわけではありません。', { v: M(pTotal) }), run: function (a) {
        a.show('tcrm-c-p-s0'); a.set('tcrm-c-p-v0', M(pTotal));
      }, wait: 3400 },
      { line: pAt('n2'), say: f('各金額にステージの確度を掛けて合計すると、<b>加重予測</b>は{v}です。', { v: M(pW0) }), run: function (a) {
        a.show('tcrm-c-p-s1'); a.set('tcrm-c-p-v1', M(pW0));
        a.flash('tcrm-c-p-d0 tcrm-c-p-d1 tcrm-c-p-d2 tcrm-c-p-d3 tcrm-c-p-d4 tcrm-c-p-d5');
      }, wait: 3800 },
      { line: pAt('c', 'c1', 'c2'), say: f('四半期目標は{t}です。{p} ÷ {t} = <b>{c}×</b> のカバレッジで、一般的な目安の3×を上回っています。', { t: M(P_TARGET), p: M(pTotal), c: pCov }), run: function (a) {
        a.show('tcrm-c-p-s2'); a.set('tcrm-c-p-v2', pCov + '×');
      }, wait: 3800 },
      { line: pAt('h', 'h1'), say: f('{c}は<b>{d}日間活動がありません</b>。停滞した商談は、予測を実際よりよく見せてしまいます。', { c: P_D[P_STUCK][0], d: P_STUCK_DAYS }), run: function (a) {
        a.show('tcrm-c-p-flag'); tone(a, 'tcrm-c-p-d' + P_STUCK, 'red');
      }, wait: 3600 },
      { line: pAt('h2'), say: f('{c}が契約します。受注書が署名されたので、その商談は確度100%の<b>受注</b>に移ります。', { c: P_D[P_WIN][0] }), run: function (a) {
        a.move('tcrm-c-p-d' + P_WIN, pColX(4) + 8, 96); tone(a, 'tcrm-c-p-d' + P_WIN, 'green');
      }, wait: 3400 },
      { line: pAt('n2'), say: f('加重予測は{a}から<b>{b}</b>に増えます。{c}の金額が全額計上されるためです。', { a: M(pW0), b: M(pW1), c: P_D[P_WIN][0] }), run: function (a) {
        a.set('tcrm-c-p-v1', M(pW1));
      }, wait: 3400 },
      { line: pAt('h3'), say: 'パイプラインはデータの質で決まります。顧客と接触するたびに<b>金額・ステージ・日付を更新</b>しましょう。', run: function (a) {
        a.flash('tcrm-c-p-flag');
      }, wait: 3200 },
      { say: 'すべての商談を<b>確度</b>で重み付けし、データを最新に保つ。', run: function (a) { a.show('tcrm-c-p-moral'); }, wait: 3200 }
    ]
  });

  /* ======================= 4. The Customer Journey ======================= */
  var jN = [
    ['t', '# カスタマージャーニー'],
    ['t1', '初めて知ってからファンになるまでの全ステップ'],
    ['', ''],
    ['s', '# 5つのステージ'],
    ['s1', '- 認知: 会社を知る'],
    ['s2', '- 検討: 比較する'],
    ['s3', '- 購入: 契約する'],
    ['s4', '- オンボーディング: 使い始める'],
    ['s5', '- ロイヤルティ: 更新し、紹介する'],
    ['', ''],
    ['o', '# タッチポイントと担当'],
    ['o1', '- マーケティング: 広告、Web、イベント'],
    ['o2', '- 営業: デモ、見積、契約'],
    ['o3', '- サービス: 設定、サポート、更新'],
    ['', ''],
    ['f', '# 各ステップを測る'],
    ['f1', '- 転換率 = 次のステージ / このステージ'],
    ['f2', '- 最も多くの人が離脱するステップを探す'],
    ['', ''],
    ['m', '# 決定的瞬間'],
    ['m1', '- 悪いオンボーディングは良い販売を台無しにする']
  ];
  var jAt = finder(jN, 'customer-journey');
  var J_ST = ['認知', '検討', '購入', 'オンボーディング', 'ロイヤルティ'];
  var J_TP = ['広告、Webサイト', 'デモ、見積', '契約', '設定、研修', '更新、紹介'];
  var J_OWN = [['マーケティング', 'purple'], ['営業', 'green'], ['営業', 'green'], ['サービス', 'amber'], ['サービス', 'amber']];
  var J_REC = ['キャンペーン反応', 'リード → 商談', '受注した商談', 'オンボーディング案件', '更新商談'];
  /* people reaching each stage this year */
  var J_N = [2000, 160, 40, 12, 9];
  var J_N2 = 11;   /* loyal customers after the onboarding fix */
  var jRate = function (k, n) { return pc((n === undefined ? J_N[k + 1] : n) / J_N[k] * 100); };
  if (jRate(0) !== '8%' || jRate(1) !== '25%' || jRate(2) !== '30%' || jRate(3) !== '75%' || jRate(3, J_N2) !== '92%') throw new Error('customer-journey: data');
  var jX = function (k) { return 10 + k * 158; };
  S.push({
    level: 'core', id: 'customer-journey', title: 'カスタマージャーニー', pillar: 'ジャーニー', file: 'customer-journey.md',
    tag: '顧客が通る各<b>ステージ</b>、その担当、そして人が<b>離脱</b>する場所を整理します。',
    code: notes(jN),
    html:
      svg(J_ST.slice(0, 4).map(function (s, k) { return wire('tcrm-c-j-w' + k, 'M' + (jX(k) + 148) + ' 70 L' + (jX(k + 1)) + ' 70'); }).join('')) +
      J_ST.map(function (s, k) {
        return I('tcrm-c-j-s' + k, jX(k), 46, '<b>' + s + '</b>', { w: 148, cls: 'card gray tcrm-c-stg hidden' }) +
          I('tcrm-c-j-tp' + k, jX(k), 104, '<div class="tcrm-c-sub">' + J_TP[k] + '</div><span class="chip ' + J_OWN[k][1] + '">' + J_OWN[k][0] + '</span>', { w: 148, cls: 'tcrm-c-tp hidden' }) +
          I('tcrm-c-j-r' + k, jX(k), 176, '<span>CRM</span> ' + J_REC[k], { w: 148, cls: 'tcrm-c-rec hidden' }) +
          I('tcrm-c-j-n' + k, jX(k), 232, '<div class="tcrm-c-fun"><i id="tcrm-c-j-b' + k + '"></i></div><b id="tcrm-c-j-v' + k + '">' + J_N[k].toLocaleString('en-US') + '</b>', { w: 148, cls: 'tcrm-c-num hidden' }) +
          (k < 4 ? I('tcrm-c-j-c' + k, jX(k) + 104, 282, '<span id="tcrm-c-j-cv' + k + '">' + jRate(k) + '</span>', { w: 96, cls: 'tcrm-c-conv gray hidden' }) : '');
      }).join('') +
      I('tcrm-c-j-dot', jX(0) + 66, 20, '●', { w: 18, cls: 'tcrm-c-dot hidden' }) +
      I('tcrm-c-j-pain', 330, 332, '<b>課題:</b> 設定に6週間かかった', { w: 300, cls: 'card red hidden' }) +
      moral('tcrm-c-j-moral', 'すべてのステップ、その担当、離脱する場所を把握する'),
    steps: [
      { line: jAt('t', 't1', 's'), say: '<b>カスタマージャーニー</b>とは、顧客が会社を初めて知ってから他の人に薦めるまでに辿るすべてのステップです。', run: function (a) {
        a.show('tcrm-c-j-s0 tcrm-c-j-s1 tcrm-c-j-s2 tcrm-c-j-s3 tcrm-c-j-s4 tcrm-c-j-dot'); a.draw('tcrm-c-j-w0 tcrm-c-j-w1 tcrm-c-j-w2 tcrm-c-j-w3');
        a.move('tcrm-c-j-dot', jX(0) + 66, 20);
        a.hide('tcrm-c-j-tp0 tcrm-c-j-tp1 tcrm-c-j-tp2 tcrm-c-j-tp3 tcrm-c-j-tp4 tcrm-c-j-r0 tcrm-c-j-r1 tcrm-c-j-r2 tcrm-c-j-r3 tcrm-c-j-r4');
        a.hide('tcrm-c-j-n0 tcrm-c-j-n1 tcrm-c-j-n2 tcrm-c-j-n3 tcrm-c-j-n4 tcrm-c-j-c0 tcrm-c-j-c1 tcrm-c-j-c2 tcrm-c-j-c3 tcrm-c-j-pain tcrm-c-j-moral');
      }, wait: 3200 },
      { line: jAt('s1', 's2', 's3', 's4', 's5'), say: '1人の購入者が<b>認知・検討・購入・オンボーディング・ロイヤルティ</b>を進みます。', run: function (a) {
        [1, 2, 3, 4].forEach(function (k) { a.later(450 * k, function () { a.move('tcrm-c-j-dot', jX(k) + 66, 20); a.flash('tcrm-c-j-s' + k); }); });
      }, wait: 3800 },
      { line: jAt('o', 'o1', 'o2', 'o3'), say: '各ステージには<b>タッチポイント</b>(広告、デモ、設定の電話)と、それを<b>担当</b>するチームがあります。', run: function (a) {
        a.show('tcrm-c-j-tp0 tcrm-c-j-tp1 tcrm-c-j-tp2 tcrm-c-j-tp3 tcrm-c-j-tp4');
      }, wait: 3600 },
      { line: jAt('t1'), say: 'CRMは各ステージを記録します。キャンペーン反応、リードと商談、受注した商談、オンボーディング案件、そして<b>更新</b>です。', run: function (a) {
        a.show('tcrm-c-j-r0 tcrm-c-j-r1 tcrm-c-j-r2 tcrm-c-j-r3 tcrm-c-j-r4');
      }, wait: 3800 },
      { line: jAt('f'), say: f('今年の各ステージの人数を数えます。{a}人が広告を見て、<b>{b}</b>人がロイヤルティを保ちました。', { a: J_N[0].toLocaleString('en-US'), b: J_N[4] }), run: function (a) {
        a.show('tcrm-c-j-n0 tcrm-c-j-n1 tcrm-c-j-n2 tcrm-c-j-n3 tcrm-c-j-n4');
        J_N.forEach(function (n, k) { a.css('tcrm-c-j-b' + k, 'width', Math.max(4, Math.round(Math.sqrt(n / J_N[0]) * 100)) + '%'); });
        a.text('tcrm-c-j-v4', String(J_N[4]));
      }, wait: 3600 },
      { line: jAt('f1'), say: f('<b>転換率</b> = 次のステージ ÷ このステージ。オンボーディング後も継続する新規顧客は{r}だけです。', { r: jRate(3) }), run: function (a) {
        a.show('tcrm-c-j-c0 tcrm-c-j-c1 tcrm-c-j-c2 tcrm-c-j-c3'); a.text('tcrm-c-j-cv3', jRate(3));
        tone(a, 'tcrm-c-j-c3', 'red');
      }, wait: 3600 },
      { line: jAt('f2', 'm', 'm1'), say: '落ち込みは<b>オンボーディング</b>にあります。設定に6週間かかりました。悪いスタートは良い販売を台無しにします。', run: function (a) {
        a.show('tcrm-c-j-pain'); tone(a, 'tcrm-c-j-s3', 'red'); a.flash('tcrm-c-j-s3');
      }, wait: 3600 },
      { line: jAt('o3'), say: f('サービス部門が2週間の設定計画を加えます。来年は{n}人({t}人中)が継続し、<b>{r}</b>になります({o}から改善)。', { n: J_N2, t: J_N[3], r: jRate(3, J_N2), o: jRate(3) }), run: function (a) {
        a.hide('tcrm-c-j-pain'); tone(a, 'tcrm-c-j-s3', 'green'); tone(a, 'tcrm-c-j-c3', 'green');
        a.set('tcrm-c-j-cv3', jRate(3, J_N2)); a.set('tcrm-c-j-v4', String(J_N2));
        a.css('tcrm-c-j-b4', 'width', Math.max(4, Math.round(Math.sqrt(J_N2 / J_N[0]) * 100)) + '%');
      }, wait: 3800 },
      { say: 'すべてのステップ、その<b>担当</b>、そして<b>離脱</b>する場所を把握する。', run: function (a) { a.show('tcrm-c-j-moral'); }, wait: 3200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'what-is-crm': {
      facts: [
        ['CRM', '顧客関係管理(Customer Relationship Management): すべての顧客について共有された1つのビューを保つ取り組み、およびそのソフトウェア'],
        ['レコード', '会社または個人1件分の入力。項目(名前、電話)と活動の履歴を持つ'],
        ['オペレーショナルCRM', '日々の業務を動かす: 営業の商談、マーケティングのキャンペーン、サービスのチケット'],
        ['アナリティカルCRM', 'データをレポートや洞察に使う: 誰が買い、誰が離れ、何が効くか'],
        ['SaaS CRM', 'ユーザーごとに月額でクラウド上に借りる。例: Salesforce、HubSpot、Microsoft Dynamics 365、Zoho'],
        ['顧客管理 (kokyaku kanri)', '顧客管理を指す日常的な日本語の用語。CRMもそのまま使われる']
      ],
      pitfalls: [
        'ソフトウェアを買えば、乱れたプロセスがひとりでに直ると期待すること。',
        '各チームに「とりあえず」自分のスプレッドシートを持たせること。共有ビューはすぐに崩れます。',
        '通話後に何も記録せず、必要な時に履歴が空になっていること。',
        '誰も入力しない項目を何十個も追跡すること。実際に使われる少数の項目から始めましょう。'
      ],
      uses: [
        'オペレーターが、挨拶をする前に過去の注文と未解決のチケットを確認できる。',
        '営業マネージャーが、1つの会議で1つの画面からすべての進行中の商談を確認する。',
        'マーケティングが、契約が来四半期に終わる顧客にだけ更新のご案内を送る。'
      ],
      interview: [
        { q: 'CRMはどんな問題を解決しますか?', a: '顧客の情報が人やツールに散らばる問題です。CRMは顧客ごとに共有された最新の記録を1つ保つので、どのチームも同じ履歴を見られ、顧客が同じ説明を繰り返さずに済みます。' },
        { q: '良いソフトウェアがあってもCRMプロジェクトが失敗するのはなぜですか?', a: '定着率の低さとデータの質の悪さです。各自が自分の表を持ち、記録が更新されず、プロセスが合意されていません。成功には、明確なプロセス、シンプルな画面、研修、そしてデータを使うリーダーが必要です。' }
      ]
    },
    'crm-records': {
      facts: [
        ['リード', 'まだ見極めていない(クオリファイしていない)見込み客。フォーム、イベント、リストから来ることが多い'],
        ['取引先', '販売先の会社(または世帯)。取引先責任者、商談、ケースの親にあたる'],
        ['取引先責任者', '個人。通常は取引先に紐づく。1つの取引先に多数の取引先責任者がいる'],
        ['商談', '金額、ステージ、受注予定日を持つ、見込みの販売'],
        ['変換(コンバート)', '見極め済みのリードを、取引先、取引先責任者、そして(多くの場合)商談に変えること'],
        ['BANT', '昔ながらの見極めチェック: Budget(予算)、Authority(決裁権)、Need(必要性)、Timing(時期)']
      ],
      pitfalls: [
        'リードごとに新しい取引先を作り、1つの会社が5回現れること。',
        '見極めていないリードを変換し、パイプラインが偽の商談で埋まること。',
        'すべての取引先責任者を商談に紐づけても、実際に誰が決めるのかを書かないこと。',
        '活動を個人のメールだけに記録し、他の人が見られないこと。'
      ],
      uses: [
        '展示会で集めた名刺をリードとして取り込み、2日以内に確認する。',
        '取引先ページで、すべての取引先責任者、進行中の商談、サポートケースを一目で確認できる。',
        'マネージャーが、直近30日間に活動が記録されていない商談を確認できる。'
      ],
      interview: [
        { q: 'リードと取引先責任者の違いは何ですか?', a: 'リードは、顧客データとは別に管理される、見極め前の見込み客です。見極めて変換されると、その人は取引先に紐づく取引先責任者になり、通常は商談も作られます。' },
        { q: '取引先と商談を分けるのはなぜですか?', a: '取引先は何年も続きますが、商談は1つの見込みの販売です。1つの取引先には、受注・失注を問わず、時間とともに多数の商談ができ、履歴は取引先に残ります。' }
      ]
    },
    'sales-pipeline': {
      facts: [
        ['パイプライン', 'ステージごとにグループ化した、すべての進行中の商談'],
        ['ステージ確度', 'そのステージの商談が通常受注になる割合。自社の履歴に基づく'],
        ['加重パイプライン', '金額 × 確度の合計。簡易的な予測'],
        ['パイプラインカバレッジ', 'パイプライン ÷ 目標。約3×が一般的な目安だが、受注率による'],
        ['受注率', '一定期間の 受注 ÷ (受注 + 失注) の商談'],
        ['営業サイクル', '商談の作成から受注までの平均期間']
      ],
      pitfalls: [
        '署名された注文書や合意済みの提案書といった根拠ではなく、期待で商談を進めること。',
        '終わった商談を開いたままにし、パイプラインと予測を膨らませること。',
        '自社の過去の受注率ではなく、でっち上げのステージ確度を使うこと。',
        '変わらない受注予定日: すべての商談が「今月受注」になる。'
      ],
      uses: [
        '最近の活動がない商談に注目する、週次のパイプラインレビュー。',
        '加重パイプラインに、営業マネージャーの判断を加えて作る四半期予測。',
        '多くの商談が止まるステージを見つけ、そのステップ(例: 遅い見積)を改善すること。'
      ],
      interview: [
        { q: 'パイプラインに、確度50%の¥10Mと確度25%の¥4Mがあります。加重値はいくらですか?', a: '¥10M × 0.5 + ¥4M × 0.25 = ¥5M + ¥1M = ¥6M.' },
        { q: 'カバレッジは4×なのに、チームは目標を達成できません。なぜでしょうか?', a: 'パイプラインに古い商談や見極め前の商談が混じって膨らんでいる、受注率が想定より低い、または受注予定日が非現実的、といった可能性があります。パイプラインを整理し、実際の受注率を使いましょう。' }
      ]
    },
    'customer-journey': {
      facts: [
        ['カスタマージャーニー', '認知からロイヤルティまで、顧客が通るステージ'],
        ['タッチポイント', '顧客と自社の間のあらゆる接点: 広告、Webサイト、電話、請求書'],
        ['ジャーニーマップ', 'ステージ、タッチポイント、担当、感情、課題を描いた図'],
        ['転換率', '次のステージに進む人数 ÷ このステージの人数'],
        ['決定的瞬間', '顧客の印象を強く左右するタッチポイント。例: 最初のトラブル'],
        ['ファネル', '最初の接触から購入まで、人数が絞られていく様子']
      ],
      pitfalls: [
        '営業のステージだけを描き、オンボーディングと更新を忘れること。',
        '顧客の声ではなく、社内の視点でジャーニーを描くこと。',
        '各チームを自分のステージだけで評価し、引き継ぎを誰も担当しないこと。',
        '本当の離脱はジャーニーの後半にあるのに、最も大きな数字(広告)を直すこと。'
      ],
      uses: [
        'マーケティングとサービスが、最初の1週間に誰が新規顧客に電話するかを決める。',
        'ダッシュボードで、各ステージ間の転換率を月ごとに表示する。',
        '失注した顧客へのインタビューで、オンボーディングの分かりにくいステップが分かる。'
      ],
      interview: [
        { q: 'カスタマージャーニーで最も弱いステップはどう見つけますか?', a: '各ステージの顧客数を数え、次のステージへの転換率を計算し、最大の落ち込みを探します。そのうえで、そのステップにいる顧客に理由を聞きます。' },
        { q: 'B2Bでオンボーディングがそれほど重要なのはなぜですか?', a: '顧客は利用開始後の最初の数週間で購入を評価します。遅く分かりにくいスタートは、利用の低下と更新の喪失につながり、素晴らしい販売の後でも起こります。' }
      ]
    }
  });
})();
