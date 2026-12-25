/* How to Learn a New Domain Fast track: Foundations lessons (level 'core'):
 * why domain knowledge matters, the five questions, building a glossary.
 * Running example: Hoshi Foods (a regional food wholesaler in Osaka) and its vendor Sakura Systems
 * (Aya, team lead; Ken, developer). People, companies and figures are fictional examples.
 * Stage is 800 x 450 px. The right panel is a NOTES panel; each step finds its note lines by their FULL
 * text (at(...) throws if a line is missing, and identical strings translate identically).
 * Every step paints its full end state from a visibility table (VIS: key -> [first step, last step]),
 * so a deep link lands on the same picture as playback. Every class and id starts with tlearnadoma-c-
 * (CSS: core.css). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'tlearnadoma-c-';
  var TONES = 'gray blue green red amber purple';

  /* ids('a b') -> 'tlearnadoma-c-a tlearnadoma-c-b' */
  var ids = function (keys) { return keys.split(' ').map(function (k) { return P + k; }).join(' '); };
  var tone = function (a, keys, t) { a.rm(ids(keys), TONES); a.add(ids(keys), t); };
  /* show every key whose [from, to] range holds step k, hide the rest */
  var vis = function (a, k, table) {
    Object.keys(table).forEach(function (key) {
      var r = table[key];
      if (k >= r[0] && k <= r[1]) a.show(P + key); else a.hide(P + key);
    });
  };
  var finder = function (lines, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var j = lines.indexOf(arguments[k]);
        if (j < 0) throw new Error(name + ': note line not found: ' + arguments[k]);
        out.push(j);
      }
      return out;
    };
  };
  var moral = function (key, text) { return I(P + key, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var yen = function (n) { return '¥' + n.toLocaleString('en-US'); };
  /* run fn(a, k) for every step k of a lesson, so each step repaints everything */
  var steps = function (list, paint) {
    return list.map(function (s, k) {
      return { line: s[0], say: s[1], wait: s[2] || 3400, run: function (a) { paint(a, k); } };
    });
  };

  var S = [];

  /* ======================= 1. Why Domain Knowledge Matters ======================= */
  var N1 = [
    '# なぜドメイン知識が大切か',
    'コードは、ビジネスが必要とすることではなく、私たちが理解したことを実行する',
    '',
    '# 請求書のチケット',
    '- チケット:顧客ごとに月1回の請求書',
    '- Ken は暦月ごとに納品を合計する',
    '- テストは通る:コードは Ken が書いたとおりに動く',
    '',
    '# 抜けていたルール',
    '- Hoshi Foods は毎月20日に締める(締め日)',
    '- 11月21日と11月28日は次の請求書に載る',
    '- 同じきれいなコード、違う答え:¥250,000 対 ¥120,000',
    '',
    '# 遅く見つかるほど高くつく',
    '- 要件の打ち合わせで見つかれば:数分',
    '- 本番稼働後に見つかれば:修正、請求書の再発行、信頼の低下',
    '',
    '# より良い質問をする',
    '- 「月の締めはいつですか?」',
    '- 「20日が休日のときは?」',
    '- 「請求書を出す前に誰が確認しますか?」',
    '',
    '# まとめ',
    '- コードを信じる前に、業務ルールを学ぶ'
  ];
  var at1 = finder(N1, 'why-domain-knowledge');
  var CLOSE = 20;
  var DELIV = [{ label: '11月18日', day: 18, yen: 120000 }, { label: '11月21日', day: 21, yen: 80000 }, { label: '11月28日', day: 28, yen: 50000 }];
  var sum = function (rows) { return rows.reduce(function (s, r) { return s + r.yen; }, 0); };
  var IN_P = DELIV.filter(function (d) { return d.day <= CLOSE; }), NEXT_P = DELIV.filter(function (d) { return d.day > CLOSE; });
  /* illustrative relative cost of fixing one wrong rule, by the phase where it is found */
  var COST = [1, 3, 10, 25, 60];
  var PHASE = ['要件', '設計', '開発', 'テスト', '本番'];
  if (sum(DELIV) !== 250000 || sum(IN_P) !== 120000 || sum(NEXT_P) !== 130000 || NEXT_P.length !== 2 ||
      COST[4] / COST[0] !== 60 || COST.length !== PHASE.length) throw new Error('why-domain-knowledge: data drifted');
  var HOME1 = DELIV.map(function (d, k) { return [34, 150 + k * 40]; });
  var DEST1 = DELIV.map(function (d, k) { return d.day <= CLOSE ? [554, 96] : [554, 252 + (k - IN_P.length) * 40]; });
  var V1 = {
    tk: [0, 6], dv: [0, 2], d0: [0, 7], d1: [0, 7], d2: [0, 7], ken: [1, 6], rule: [2, 5],
    ba: [3, 7], bb: [3, 7], sa: [4, 7], sb: [4, 7], cost: [6, 7], qs: [7, 7], m1: [8, 8]
  };
  var paint1 = function (a, k) {
    vis(a, k, V1);
    DELIV.forEach(function (d, j) { var p = k >= 3 ? DEST1[j] : HOME1[j]; a.move(P + 'd' + j, p[0], p[1]); });
    tone(a, 'ken', k >= 3 ? 'red' : 'blue');
    a.text(P + 'kst', k >= 5 ? 'コード ✓ · 業務ルール ✗' : k >= 3 ? '✗ 2件の納品を早く請求' : 'テスト合格 ✓');
    tone(a, 'kst', k >= 3 ? 'red' : 'green');
    a[k >= 5 && k <= 6 ? 'add' : 'rm'](P + 'rule', 'glow');
    COST.forEach(function (c, j) { a.css(P + 'cb' + j, 'height', (k >= 6 ? Math.round(c / COST[4] * 120) : 2) + 'px'); });
    a[k >= 6 ? 'add' : 'rm'](P + 'cc4', 'tlearnadoma-c-hot');
    if (k === 1) a.flash(P + 'kst');
    if (k === 2) a.flash(P + 'rule');
    if (k === 4) a.flash(ids('sa sb'));
    if (k === 7) a.flash(P + 'qs');
  };
  S.push({
    level: 'core', id: 'why-domain-knowledge', title: 'なぜドメイン知識が大切か', pillar: '考え方', file: 'why-domain-knowledge.md',
    tag: '業務ルールが1つ抜けるだけで、きれいなコードでも<b>間違った答え</b>を出します。',
    code: N1.join('\n'),
    html:
      I(P + 'tk', 20, 20, '<div class="hd">チケット #112 · Ken</div><div class="tlearnadoma-c-big">顧客ごとに月1回の請求書</div>', { w: 250, cls: 'card blue hidden' }) +
      I(P + 'dv', 20, 106, '<div class="hd">Café Mori · 納品</div>', { w: 250, h: 170, cls: 'card gray hidden' }) +
      DELIV.map(function (d, k) {
        return I(P + 'd' + k, HOME1[k][0], HOME1[k][1], '<b>' + d.label + '</b><span>' + yen(d.yen) + '</span>', { w: 222, cls: 'tlearnadoma-c-dl hidden' });
      }).join('') +
      I(P + 'ken', 290, 20, '<div class="hd">Ken のコード</div><div class="tlearnadoma-c-mono">sum(deliveries in Nov)</div>' +
        '<div class="tlearnadoma-c-tot">= <b>' + yen(sum(DELIV)) + '</b></div><div class="tlearnadoma-c-st green" id="' + P + 'kst"></div>', { w: 230, cls: 'card blue hidden' }) +
      I(P + 'rule', 290, 176, '<div class="hd">Hoshi Foods 経理</div><div>締め日:毎月<b>20日</b></div>' +
        '<div class="tlearnadoma-c-sm">1枚の請求書 = 10月21日~11月20日</div>', { w: 230, cls: 'card amber hidden' }) +
      I(P + 'ba', 540, 20, '<div class="hd">11月20日締めの請求書</div><div class="tlearnadoma-c-sum hidden" id="' + P + 'sa">' + yen(sum(IN_P)) + '</div>', { w: 242, h: 136, cls: 'card green hidden' }) +
      I(P + 'bb', 540, 170, '<div class="hd">12月20日締めの請求書</div><div class="tlearnadoma-c-sum hidden" id="' + P + 'sb">' + yen(sum(NEXT_P)) + '</div>', { w: 242, h: 174, cls: 'card purple hidden' }) +
      I(P + 'cost', 20, 176, '<div class="hd">誤ったルール1つの修正コスト(イメージ)</div><div class="tlearnadoma-c-cols">' +
        COST.map(function (c, j) {
          return '<div class="tlearnadoma-c-col" id="' + P + 'cc' + j + '"><i id="' + P + 'cb' + j + '"></i><span>' + PHASE[j] + '</span></div>';
        }).join('') + '</div>', { w: 500, h: 208, cls: 'card gray hidden' }) +
      I(P + 'qs', 20, 20, '<div class="hd">Ken のより良い質問</div>' +
        '<div class="tlearnadoma-c-q">月の締めはいつですか?</div>' +
        '<div class="tlearnadoma-c-q">20日が休日のときは?</div>' +
        '<div class="tlearnadoma-c-q">請求書を出す前に誰が確認しますか?</div>', { w: 500, cls: 'card blue hidden' }) +
      moral('m1', 'コードを信じる前に、業務ルールを学ぶ'),
    steps: steps([
      [at1('# なぜドメイン知識が大切か', '# 請求書のチケット', '- チケット:顧客ごとに月1回の請求書'), 'Sakura Systems の開発者 Ken は、Hoshi Foods から簡単なチケットを受け取ります。顧客ごとに<b>月1回の請求書</b>を作ることです。'],
      [at1('- Ken は暦月ごとに納品を合計する', '- テストは通る:コードは Ken が書いたとおりに動く'), 'Ken は Café Mori の11月の納品をすべて合計します:<b>¥250,000</b>。テストは通ります。Ken が書いたとおりのことを確かめているからです。'],
      [at1('# 抜けていたルール', '- Hoshi Foods は毎月20日に締める(締め日)'), '次に Hoshi Foods の経理が確認します。請求は暦どおりではありません。<b>締め日は20日</b>です。'],
      [at1('- 11月21日と11月28日は次の請求書に載る'), 'そのため、<b>11月21日と11月28日</b>の納品は、12月20日に締める次の請求書に載ります。', 3800],
      [at1('- 同じきれいなコード、違う答え:¥250,000 対 ¥120,000'), '正しい請求額は ¥250,000 ではなく <b>¥120,000</b> です。Café Mori には ¥130,000 を早く請求するところでした。', 3800],
      [at1('コードは、ビジネスが必要とすることではなく、私たちが理解したことを実行する'), 'コードに誤りはありません。抜けていたのは<b>業務ルール</b>です。コードは私たちが理解したとおりに動きます。', 3600],
      [at1('# 遅く見つかるほど高くつく', '- 要件の打ち合わせで見つかれば:数分', '- 本番稼働後に見つかれば:修正、請求書の再発行、信頼の低下'), '誤ったルールは、見つかるのが遅いほど高くつきます。1週目の質問1つで済むか、本番後に<b>請求書の再発行と信頼の低下</b>を招くかです。', 3800],
      [at1('# より良い質問をする', '- 「月の締めはいつですか?」', '- 「20日が休日のときは?」', '- 「請求書を出す前に誰が確認しますか?」'), 'ドメインを知るエンジニアは、1行も書く前に<b>より良い質問</b>をします。', 3600],
      [at1('# まとめ', '- コードを信じる前に、業務ルールを学ぶ'), 'コードを信じる前に、<b>業務ルール</b>を学びましょう。', 3200]
    ], paint1)
  });

  /* ======================= 2. The Five Questions ======================= */
  var N2 = [
    '# 5つの質問',
    '最初の1週間で5つの質問に答える',
    '',
    '# 1. 誰が払うか?',
    '- 約1,200のスーパーと飲食店',
    '# 2. 何に払うか?',
    '- 生鮮・冷凍食品、翌朝配送、小口',
    '# 3. お金はどう流れるか?',
    '- 顧客が Hoshi に払い、Hoshi がメーカーに払う',
    '- 請求は20日締め、翌月末払い',
    '# 4. 主要な業務プロセスは?',
    '- 受注 → ピッキング → 出荷 → 納品 → 請求 → 回収',
    '# 5. 重要な数字は?',
    '- 売上 年¥4,800M、粗利率15% = ¥720M',
    '- トラック40台、商品約3,000点',
    '',
    '# 1枚のキャンバス',
    '- 質問ごとに1マス、顧客と一緒に確認',
    '- 分からないことは推測でなく質問として書く',
    '',
    '# まとめ',
    '- まず顧客、モノ、お金の流れを追う'
  ];
  var at2 = finder(N2, 'five-questions');
  var SALES = 4800, MARGIN = 15, GP = SALES * MARGIN / 100, CUSTOMERS = 1200, TRUCKS = 40;
  var PROC = ['受注', 'ピッキング', '出荷', '納品', '請求', '回収'];
  if (GP !== 720 || 100 - MARGIN !== 85 || PROC.length !== 6 || CUSTOMERS !== 1200 || TRUCKS !== 40) throw new Error('five-questions: data drifted');
  var cell = function (n, x, y, w, h, q, ans) {
    return I(P + 'c' + n, x, y, '<div class="hd">' + q + '</div><div class="tlearnadoma-c-ans hidden" id="' + P + 'a' + n + '">' + ans + '</div>', { w: w, h: h, cls: 'card gray hidden' });
  };
  var node = function (key, x, title, sub) {
    return I(P + key, x, 24, '<div class="hd center">' + title + '</div><div class="tlearnadoma-c-sub">' + sub + '</div>', { w: 190, cls: 'card blue hidden' });
  };
  var V2 = {
    c1: [0, 7], c2: [0, 7], c3: [0, 7], c4: [0, 7], c5: [0, 7],
    a1: [1, 7], cu: [1, 7], a2: [2, 7], mk: [2, 7], hs: [2, 7], lg: [2, 7], lm: [3, 7],
    a3: [3, 7], a4: [4, 7], a5: [5, 7], bar: [6, 7], rv: [7, 7], m2: [8, 8]
  };
  var paint2 = function (a, k) {
    vis(a, k, V2);
    a[k >= 2 && k <= 7 ? 'add' : 'rm'](ids('g0 g1'), 'drawn');
    a[k >= 3 && k <= 7 ? 'add' : 'rm'](ids('w0 w1'), 'drawn');
    for (var n = 1; n <= 5; n++) tone(a, 'c' + n, k >= 7 ? 'green' : k >= n ? 'blue' : 'gray');
    if (k === 3) { a.send(P + 'cu', P + 'hs', '¥'); a.later(800, function () { a.send(P + 'hs', P + 'mk', '¥'); }); }
    if (k === 4) PROC.forEach(function (p, j) { a.later(200 * j, function () { a.flash(P + 'p' + j); }); });
    if (k === 6) a.flash(P + 'bk');
    if (k >= 1 && k <= 5) a.flash(P + 'a' + k);
  };
  S.push({
    level: 'core', id: 'five-questions', title: '5つの質問', pillar: 'フレームワーク', file: 'five-questions.md',
    tag: '誰が払うか、何に払うか、お金の流れ、主要プロセス、重要な数字。ビジネスを<b>1枚のキャンバス</b>にまとめます。',
    code: N2.join('\n'),
    html:
      svg(wire(P + 'g0', 'M212 50 L298 50', { cls: 'tlearnadoma-c-wg' }) + wire(P + 'g1', 'M502 50 L588 50', { cls: 'tlearnadoma-c-wg' }) +
        wire(P + 'w1', 'M588 82 L502 82', { cls: 'tlearnadoma-c-wm' }) + wire(P + 'w0', 'M298 82 L212 82', { cls: 'tlearnadoma-c-wm' })) +
      node('mk', 20, 'メーカー', '農家 · 食品工場') +
      node('hs', 305, 'Hoshi Foods', '卸売 · 大阪') +
      node('cu', 590, '顧客', '店舗 · 飲食店') +
      I(P + 'lg', 20, 114, '<span class="chip green">モノ →</span>', { cls: 'hidden' }) +
      I(P + 'lm', 140, 114, '<span class="chip amber">← お金</span>', { cls: 'hidden' }) +
      I(P + 'rv', 540, 114, '<span class="chip green">✓ Hoshi Foods と確認済み</span>', { cls: 'hidden' }) +
      cell(1, 20, 152, 245, 102, '1 · 誰が払う?', '約<b>1,200</b>のスーパーと飲食店') +
      cell(2, 277, 152, 245, 102, '2 · 何に払う?', '生鮮・冷凍食品を、小口で翌朝に配送') +
      cell(3, 534, 152, 246, 102, '3 · お金の流れは?', '請求は20日締め、翌月末までに入金') +
      I(P + 'c4', 20, 264, '<div class="hd">4 · 主要プロセスは?</div><div class="tlearnadoma-c-flow hidden" id="' + P + 'a4">' +
        PROC.map(function (p, j) { return '<span class="chip blue" id="' + P + 'p' + j + '">' + p + '</span>'; }).join('<i>→</i>') +
        '</div>', { w: 502, h: 128, cls: 'card gray hidden' }) +
      I(P + 'c5', 534, 264, '<div class="hd">5 · 重要な数字は?</div><div class="tlearnadoma-c-ans hidden" id="' + P + 'a5">' +
        '<div>売上 年<b>¥4,800M</b></div><div>粗利率15% = <b>¥720M</b></div><div>トラック40台 · 商品約3,000点</div></div>' +
        '<div class="tlearnadoma-c-bar hidden" id="' + P + 'bar"><i style="width:' + (100 - MARGIN) + '%">¥85 はメーカーへ</i><i id="' + P + 'bk" style="width:' + MARGIN + '%">¥15</i></div>',
        { w: 246, h: 128, cls: 'card gray hidden' }) +
      moral('m2', 'まず顧客、モノ、お金の流れを追う'),
    steps: steps([
      [at2('# 5つの質問', '最初の1週間で5つの質問に答える'), 'Aya のチームが Hoshi Foods のプロジェクトを始めます。コードを書く前に、Aya は<b>5つの質問</b>に1枚で答えます。'],
      [at2('# 1. 誰が払うか?', '- 約1,200のスーパーと飲食店'), '<b>誰が払うか?</b> 約1,200のスーパーと飲食店です。その注文がすべてを動かす顧客です。'],
      [at2('# 2. 何に払うか?', '- 生鮮・冷凍食品、翌朝配送、小口'), '<b>何に払うか?</b> 単なる食品ではありません。生鮮・冷凍品を<b>翌朝</b>に小口で届けること。それが顧客の払うサービスです。', 3800],
      [at2('# 3. お金はどう流れるか?', '- 顧客が Hoshi に払い、Hoshi がメーカーに払う', '- 請求は20日締め、翌月末払い'), '<b>お金はどう流れるか?</b> モノは一方へ、お金は逆方向へ流れます。請求は20日締めで、翌月末までに支払われます。', 4000],
      [at2('# 4. 主要な業務プロセスは?', '- 受注 → ピッキング → 出荷 → 納品 → 請求 → 回収'), '<b>主要プロセス:</b>受注、ピッキング、出荷、納品、請求、回収。チームが作るシステムは、どれもこのどこかに関わります。', 3800],
      [at2('# 5. 重要な数字は?', '- 売上 年¥4,800M、粗利率15% = ¥720M', '- トラック40台、商品約3,000点'), '<b>重要な数字:</b>年間売上 ¥4,800M、トラック40台、商品約3,000点。'],
      [at2('- 売上 年¥4,800M、粗利率15% = ¥720M'), '売上 ¥100 のうち、約 ¥85 はメーカーへ行きます。Hoshi に残るのは <b>¥15</b>。年 ¥720M で、トラック、倉庫、給与のすべてをまかないます。', 4000],
      [at2('# 1枚のキャンバス', '- 質問ごとに1マス、顧客と一緒に確認', '- 分からないことは推測でなく質問として書く'), 'Aya はこの1枚を<b>顧客と一緒に</b>確認します。まだ分からないことは、推測でなく質問として書きます。', 3600],
      [at2('# まとめ', '- まず顧客、モノ、お金の流れを追う'), 'まず<b>顧客、モノ、お金</b>の流れを追いましょう。', 3200]
    ], paint2)
  });

  /* ======================= 3. Building a Glossary ======================= */
  var N3 = [
    '# 用語集を作る',
    'どのドメインにも独自の言葉がある',
    '',
    '# 集める',
    '- 初めて聞いた言葉はすべて書き留める',
    '- メール、帳票、画面、会議から',
    '',
    '# 定義する',
    '- 用語(日本語)· 英語 · 意味 · 担当者',
    '- 受注 juchū = order received',
    '',
    '# 同義語:言葉は多く、モノは1つ',
    '- 「PO」「order」「受注」:優先する用語を1つ選ぶ',
    '',
    '# 同音異義語:言葉は1つ、モノは2つ',
    '- 「delivery」:トラックが出る(出荷)のか、届く(納品)のか?',
    '- Hoshi は納品日で請求:11月21日は次の請求書に載る',
    '',
    '# 生きた用語集にする',
    '- 請求 invoice · 締め日 closing date(20日)',
    '- 用語ごとに担当者、例、版を持たせる',
    '- チケット、画面、テストで同じ言葉を使う',
    '',
    '# まとめ',
    '- 1つの言葉に1つの意味、書いて残す'
  ];
  var at3 = finder(N3, 'glossary-building');
  var SHIP_DAY = 20, ARRIVE_DAY = 21;
  if (!(SHIP_DAY <= CLOSE && ARRIVE_DAY > CLOSE)) throw new Error('glossary-building: data drifted');
  /* stickies: text, home x, y, row they end in */
  var STK = [['受注', 38, 60, 0], ['PO', 150, 70, 0], ['order', 50, 128, 0], ['出荷', 150, 138, 1],
    ['delivery', 36, 200, 2], ['納品', 150, 212, 2], ['請求', 46, 270, 3], ['締め日', 140, 278, 4]];
  var ROWS = [
    ['受注', 'juchū', 'order received', '営業が受け付けた顧客の注文', '営業'],
    ['出荷', 'shukka', 'shipment', '商品が自社倉庫を出る', '倉庫'],
    ['納品', 'nōhin', 'delivery', '商品が顧客に届く', '営業'],
    ['請求', 'seikyū', 'invoice', '顧客に送る月次の請求', '経理'],
    ['締め日', 'shimebi', 'closing date', '請求期間の最終日:20日', '経理']
  ];
  var ROW_Y = function (r) { return 56 + r * 50; };
  /* the step at which each row appears, and each sticky is filed */
  var ROW_AT = [1, 4, 4, 5, 5];
  var STK_AT = [1, 2, 2, 4, 4, 4, 5, 5];
  if (ROWS.length !== ROW_AT.length || STK.length !== STK_AT.length) throw new Error('glossary-building: tables drifted');
  var V3 = { heard: [0, 7], th: [1, 7], syn: [2, 7], hm: [3, 5], hr: [4, 5], ft: [6, 7], use: [7, 7], m3: [8, 8] };
  ROWS.forEach(function (r, j) { V3['r' + j] = [ROW_AT[j], 7]; });
  STK.forEach(function (s, j) { V3['s' + j] = [0, STK_AT[j] - 1]; });
  var paint3 = function (a, k) {
    vis(a, k, V3);
    STK.forEach(function (s, j) {
      if (k >= STK_AT[j]) a.move(P + 's' + j, 280, ROW_Y(s[3]) + 6); else a.move(P + 's' + j, s[1], s[2]);
    });
    tone(a, 's4', k === 3 ? 'red' : 'amber');
    a[k === 3 ? 'add' : 'rm'](ids('s3 s5'), 'glow');
    ROWS.forEach(function (r, j) { tone(a, 'r' + j, k >= 7 ? 'green' : 'blue'); a[k >= 6 ? 'add' : 'rm'](P + 'r' + j, 'tlearnadoma-c-own'); });
    if (k === 3) a.flash(P + 's4', 'shake');
    if (k === 2) a.flash(P + 'r0');
    if (k === 4) a.flash(ids('r1 r2'));
    if (k === 5) a.flash(ids('r3 r4'));
  };
  S.push({
    level: 'core', id: 'glossary-building', title: '用語集を作る', pillar: '言葉', file: 'glossary-building.md',
    tag: '新しい言葉をすべて集め、日本語と英語で一度だけ定義し、<b>同義語と同音異義語</b>を整理します。1つの言葉に1つの意味です。',
    code: N3.join('\n'),
    html:
      I(P + 'heard', 20, 20, '<div class="region-l">1週目に聞いた言葉</div>', { w: 224, h: 310, cls: 'region hidden' }) +
      STK.map(function (s, j) { return I(P + 's' + j, s[1], s[2], s[0], { cls: 'tlearnadoma-c-stk amber hidden' }); }).join('') +
      I(P + 'th', 258, 20, '<span>用語</span><span>英語</span><span>意味</span><span>担当</span>', { w: 522, cls: 'tlearnadoma-c-gr tlearnadoma-c-th hidden' }) +
      ROWS.map(function (r, j) {
        return I(P + 'r' + j, 258, ROW_Y(j), '<span><b>' + r[0] + '</b><small>' + r[1] + '</small></span><span>' + r[2] +
          (j === 0 ? '<small class="hidden" id="' + P + 'syn">別名:PO、order</small>' : '') + '</span><span>' + r[3] + '</span><span class="tlearnadoma-c-ow">' + r[4] + '</span>',
          { w: 522, cls: 'tlearnadoma-c-gr blue hidden' });
      }).join('') +
      I(P + 'hm', 258, 310, '<div class="hd">「delivery」= ?</div><div class="tlearnadoma-c-two">' +
        '<span>倉庫:トラックが出るのは<b>11月20日</b>(出荷)</span><span>営業:顧客が受け取るのは<b>11月21日</b>(納品)</span></div>' +
        '<div class="tlearnadoma-c-sm hidden" id="' + P + 'hr">Hoshi は納品日で請求するので、12月20日締めの請求書に載ります。</div>',
        { w: 522, cls: 'card red hidden' }) +
      I(P + 'ft', 258, 312, '<div class="hd">用語集 v1.0 · Hoshi Foods 確認済み ✓</div><div>用語ごとに<b>担当者</b>、例、版があります。</div>', { w: 522, cls: 'card green hidden' }) +
      I(P + 'use', 20, 346, '<span class="chip purple">チケット · 画面 · テスト · DB列で使う</span>', { cls: 'hidden' }) +
      moral('m3', '1つの言葉に1つの意味、書いて残す'),
    steps: steps([
      [at3('# 用語集を作る', 'どのドメインにも独自の言葉がある', '# 集める', '- 初めて聞いた言葉はすべて書き留める', '- メール、帳票、画面、会議から'), '1週目が終わると、Ken のノートはメールや帳票、会議で聞いた新しい言葉でいっぱいです。第1歩:すべて<b>集め</b>ます。', 3600],
      [at3('# 定義する', '- 用語(日本語)· 英語 · 意味 · 担当者', '- 受注 juchū = order received'), '第2歩:1つずつ<b>定義</b>します。1行に日本語の用語、英語、平易な意味、担当者を書きます。', 3600],
      [at3('# 同義語:言葉は多く、モノは1つ', '- 「PO」「order」「受注」:優先する用語を1つ選ぶ'), '<b>同義語:</b>「PO」「order」「受注」はすべて同じものです。優先する用語を1つ選び、ほかは別名として載せます。', 3600],
      [at3('# 同音異義語:言葉は1つ、モノは2つ', '- 「delivery」:トラックが出る(出荷)のか、届く(納品)のか?'), '<b>同音異義語</b>はもっと厄介です。倉庫にとって「delivery」はトラックが出ること、営業にとっては顧客が商品を受け取ることです。', 4000],
      [at3('- Hoshi は納品日で請求:11月21日は次の請求書に載る'), '2つの用語に分けます:11月20日の<b>出荷 shipment</b> と、11月21日の<b>納品 delivery</b>。締め日が20日なので、この1日で売上が次の請求書に移ります。', 4400],
      [at3('# 生きた用語集にする', '- 請求 invoice · 締め日 closing date(20日)'), '<b>請求 invoice</b> と <b>締め日 closing date</b> を加えます。これでお金の言葉も、モノの言葉と同じくらい明確になります。'],
      [at3('- 用語ごとに担当者、例、版を持たせる'), '用語ごとに、質問に答えられる<b>担当者</b>、例、版を持たせます。Hoshi Foods が一覧を確認します。', 3600],
      [at3('- チケット、画面、テストで同じ言葉を使う'), 'そしてチームは、チケット、画面ラベル、テスト、データベースの列など、あらゆる場所で<b>同じ言葉</b>を使います。', 3600],
      [at3('# まとめ', '- 1つの言葉に1つの意味、書いて残す'), '<b>1つの言葉に1つの意味</b>、書いて残しましょう。', 3200]
    ], paint3)
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'why-domain-knowledge': {
      facts: [
        ['業務ルール', '業務が従うルール。締め日、価格のルール、承認の上限など'],
        ['締め日', '日本の企業間取引では、請求を暦月ではなく締め日(例:20日や月末)でまとめることが多い'],
        ['要件の欠陥', '依頼内容や理解の誤り。コードがすべてのテストに通っても間違っていることがある'],
        ['遅い修正のコスト', '経験則:欠陥は見つかるのが遅いほど、その上に積まれた作業が多く、修正に費用がかかる']
      ],
      pitfalls: [
        '暦月、通常の税率、通常の営業日を、確かめずに前提にすること。',
        '自分の理解だけでテストを書くこと。同じ誤りを確認するだけになります。',
        '業務アナリストがいるからと、ドメインの質問を「自分の仕事ではない」と扱うこと。'
      ],
      uses: [
        'チケットを見積もる前に、依存する業務ルールを書き出し、1つずつ顧客に確認する。',
        '設計レビューで実物の例(実際の請求書や注文)を1つもらい、設計に沿ってたどってみる。'
      ],
      interview: [
        { q: 'コーディングのミスではなかったバグについて話してください。', a: 'コードは書いたとおりに動いたがルールの理解が誤っていた事例、それをどう見つけたか、防ぐために今は早めにどんな質問をしているかを話します。' },
        { q: '開発者はなぜ業務を学ぶべきですか?', a: '正しい答えは、コードには分からないルールで決まるからです。ルールを知れば、より良い質問ができ、誤った要件に早く気づき、高くつく手戻りを避けられます。' }
      ]
    },
    'five-questions': {
      facts: [
        ['誰が払うか?', 'お金で事業を支える顧客。利用者とは限らない'],
        ['何に払うか?', '顧客が本当に買う価値。製品だけでなく、速さや確実さなどのサービスであることが多い'],
        ['お金の流れ', '誰が誰に、いつ、どんな条件で払うか。モノとは逆向きにたどる'],
        ['粗利率', '売上から売上原価を引き、売上に対する割合で表したもの:(売上 − 原価)÷ 売上'],
        ['バリューチェーン', '仕入先から顧客までの、価値を生む一連の工程:仕入、保管、ピッキング、出荷、納品、請求']
      ],
      pitfalls: [
        '利用者と支払者を混同すること。多くのシステムでは別の人です。',
        '単位や期間なしで数字を写すこと(「4,800」は何の、どの期間の数字?)。',
        'キャンバスに、質問ではなく推測を事実として書くこと。'
      ],
      uses: [
        'どの顧客プロジェクトでも最初の週に:キャンバスを埋め、顧客と一緒に確認する。',
        '新メンバーの受け入れ:コードより先に1枚のキャンバスを渡す。'
      ],
      interview: [
        { q: '知らない業界のプロジェクトに参加しました。まず何をしますか?', a: '誰が払うか、何に払うか、お金の流れ、主要プロセス、重要な数字を調べ、1枚にまとめて顧客と確認します。' },
        { q: '開発者はなぜ事業の利益率を知る必要があるのですか?', a: '本当に大事なことが分かるからです。利益率の低い事業では小さな誤りや遅れが利益を食うため、正確さと効率を上げる機能の価値が大きくなります。' }
      ]
    },
    'glossary-building': {
      facts: [
        ['用語集', 'それぞれに合意した1つの意味を持つ、共有の用語リスト'],
        ['同義語', '1つのモノに複数の言葉:優先する用語を1つ選び、ほかを併記する'],
        ['同音異義語', '1つの言葉で複数のモノ:別々の用語に分ける'],
        ['ユビキタス言語', 'ドメイン駆動設計の考え方:会話、文書、コードで同じ用語を使う'],
        ['出荷 / 納品', '出荷(自社倉庫を出る)/ 納品(顧客に届く)']
      ],
      pitfalls: [
        '逐語訳すること:英語の「delivery」には2つの異なる日本語の用語が隠れています。',
        '誰も管理しない用語集:数週間で古くなります。',
        '未定義の用語を使って用語を定義すること。'
      ],
      uses: [
        'データベースの列名や API の項目名を決める(shipped_at と delivered_at)。',
        '日英バイリンガルのチームで、日本語と英語の文書、UI ラベル、テストをそろえる。'
      ],
      interview: [
        { q: '部署によって意味が違う用語は、どう扱いますか?', a: '同音異義語として扱います。名前の違う2つの用語に分け、それぞれ定義と担当者を書き、チケット、コード、画面で新しい名前を使います。' },
        { q: '良い用語集の項目には何を書きますか?', a: '用語(と日本語表記)、平易な定義、同義語、例、質問に答えられる担当者、版または日付です。' }
      ]
    }
  });
})();
