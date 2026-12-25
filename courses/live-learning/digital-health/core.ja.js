/* Digital Health & Telemedicine track: Foundations lessons (level 'core'): who pays (B2C, B2B2C, provider
 * tools), an online consultation step by step, and the map of product types and terms.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; each step highlights the note line(s) it
 * illustrates, looked up by their full text with a finder (throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest; wires()
 * draws exactly the listed wires), so a deep link or a jump lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples. General education, not medical or legal advice.
 * CSS: core.css (shared classes tdigitalhea-*, ids tdigitalhea-c-*). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var C = 'tdigitalhea-', P = C + 'c-';
  var TONES = 'gray blue green red amber purple';
  var $ = function (k) { return P + k; };
  var $$ = function (ks) { return ks.map($).join(' '); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var keys = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  /* f('Saved {0} minutes', 95): whole sentences stay one string for translation */
  var f = function (s) { var args = arguments; return s.replace(/\{(\d+)\}/g, function (m, i) { return args[+i + 1]; }); };
  var num = function (n) { return n.toLocaleString('en-US'); };
  var yen = function (n) { return (n < 0 ? '−¥' : '¥') + num(Math.abs(n)); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h) { return '<div class="' + C + 'li">' + h + '</div>'; };
  var tone = function (a, k, t) { a.rm($(k), TONES); if (t) a.add($(k), t); };
  var finder = function (name, lines) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = lines.indexOf(arguments[k]);
        if (hit < 0) throw new Error('digital-health ' + name + ': note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  var paint = function (a, all, on) {
    var off = all.filter(function (k) { return on.indexOf(k) < 0; });
    if (off.length) a.hide($$(off));
    if (on.length) a.show($$(on));
  };
  var wires = function (a, all, on) { all.forEach(function (k) { if (on.indexOf(k) >= 0) a.draw($(k)); else a.rm($(k), 'drawn'); }); };
  var mark = function (a, all, on) { all.forEach(function (k) { if (on.indexOf(k) >= 0) a.add($(k), C + 'on'); else a.rm($(k), C + 'on'); }); };
  var node = function (k, x, y, w, h, t, s, tn) {
    return I($(k), x, y, '<b>' + t + '</b>' + (s ? '<small>' + s + '</small>' : ''), { w: w, h: h, cls: C + 'node ' + tn + ' hidden' });
  };
  var bar = function (k, x, y, w, h, t, tn, mid) { return I($(k), x, y, '<span>' + t + '</span>', { w: w, h: h, cls: C + 'bar ' + tn + (mid ? ' ' + C + 'mid' : '') + ' hidden' }); };
  var lab = function (k, x, y, w, h, t) { return I($(k), x, y, t, { w: w, h: h, cls: C + 'blab hidden' }); };
  var tag = function (k, x, y, w, t, tn) { return I($(k), x, y, t, { w: w, cls: C + 'tag ' + tn + ' hidden' }); };
  var cap = function (k, x, y, w, t) { return I($(k), x, y, t, { w: w, cls: C + 'cap hidden' }); };
  var card = function (k, x, y, w, html, tn) { return I($(k), x, y, html, { w: w, cls: 'card ' + tn + ' ' + C + 'card hidden' }); };
  var side = function () { return I($('side'), 470, 30, '', { w: 310, cls: 'card gray ' + C + 'side hidden' }); };
  var moral = function (t) { return I($('moral'), 20, 396, '<span>' + t + '</span>', { w: 760, cls: 'moral ' + C + 'moral hidden' }); };
  var say = function (a, title, items) { a.text($('side'), hd(title) + items.map(li).join('')); };

  var S = [];

  /* ======================= 1. Who pays: three business models ======================= */
  var mdCode = [
    '# 収益を得る 3 つの方法',
    '- B2C：利用者が払う（サブスクリプションまたは受診ごと）',
    '- B2B2C：雇用主や保険者が加入者の分を払う',
    '- 医療機関向けツール：クリニックがソフトに払う',
    '',
    '# B2C：ホシ睡眠アプリ（架空）',
    '- 月 ¥980、利用者は平均 5 か月続ける',
    '- 顧客生涯価値（LTV）= ¥980 × 5 = ¥4,900',
    '- 有料利用者 1 人あたりの広告費 ¥6,000（CAC）',
    '- LTV が CAC を下回る：新規利用者ごとに赤字',
    '',
    '# B2B2C：雇用主向けホシ',
    '- 従業員 1 人あたり月 ¥300、従業員 2,000 人',
    '- 使っても使わなくても月 ¥600,000',
    '- 登録は 30% だけ → 登録者 1 人あたり ¥1,000',
    '',
    '# 医療機関向けツール',
    '- クリニックがオンライン診療ソフトに月 ¥40,000 を払う',
    '- 行った診療は引き続き保険に請求する',
    '',
    '# バリューチェーン',
    '獲得 → 登録 → 継続利用 → 医療提供 → 測定 → 収益化',
    '',
    '# まとめ',
    '利用者、支払者、購入者は別々の人であることが多い'
  ];
  var mdAt = finder('dh-models', mdCode);
  var MD_PRICE = 980, MD_MONTHS = 5, MD_LTV = MD_PRICE * MD_MONTHS, MD_CAC = 6000, MD_GAP = MD_LTV - MD_CAC;
  var MD_PEPM = 300, MD_EMP = 2000, MD_CONTRACT = MD_PEPM * MD_EMP, MD_ENROL = 30, MD_ENROLLED = MD_EMP * MD_ENROL / 100;
  var MD_PER_ENROLLED = MD_CONTRACT / MD_ENROLLED, MD_SQ = 20, MD_PER_SQ = MD_EMP / MD_SQ, MD_SQ_ON = MD_ENROLLED / MD_PER_SQ;
  var MD_CLINIC = 40000;
  if (MD_LTV !== 4900 || MD_GAP !== -1100 || MD_CONTRACT !== 600000 || MD_ENROLLED !== 600 || MD_PER_ENROLLED !== 1000 ||
    MD_PER_SQ !== 100 || MD_SQ_ON !== 6) throw new Error('dh-models: data drifted');
  /* rows: [model, payer, payer note, product, product note, user, user note, tone] */
  var MD_ROWS = [
    ['B2C・利用者が払う', '利用者', 'サブスク', 'アプリ', '睡眠コーチング', '利用者', '同じ人', 'blue'],
    ['B2B2C・加入者の分を誰かが払う', '雇用主・保険者', '加入者ごと', 'アプリ', '無料の福利厚生', '従業員', '無料で使う', 'green'],
    ['医療機関向けツール・クリニックが払う', 'クリニック', '月額料金', 'ソフトウェア', 'オンライン診療', '医師と患者', '診療で使う', 'purple']
  ];
  var MD_CHAIN = [['獲得', '広告、雇用主、医師', 'blue'], ['登録', 'サインアップ、同意', 'blue'], ['継続利用', 'リマインダー、コンテンツ', 'green'],
    ['医療提供', '診察、コーチング、アラート', 'green'], ['測定', '利用と成果', 'amber'], ['収益化', '料金、契約、保険請求', 'purple']];
  /* snake layout: 0 1 2 on the top row, 3 4 5 right-to-left on the bottom row */
  var MD_CX = [0, 1, 2, 2, 1, 0], MD_CY = [0, 0, 0, 1, 1, 1];
  var mdX = function (k) { return 20 + MD_CX[k] * 150; }, mdY = function (k) { return 90 + MD_CY[k] * 130; };
  var MD_ROW_IDS = []; MD_ROWS.forEach(function (r, i) { MD_ROW_IDS.push('rc' + i, 'pa' + i, 'pr' + i, 'us' + i); });
  var mdRow = function (i) { return ['rc' + i, 'pa' + i, 'pr' + i, 'us' + i]; };
  var MD_ALL = MD_ROW_IDS.concat(keys('mo', MD_MONTHS), ['bh', 'l1', 'l2', 'cac', 'gap', 'gh', 'g1', 'g2', 'prov'],
    keys('sq', MD_SQ), keys('ch', 6), ['who0', 'who1', 'who2', 'side', 'moral']);
  var MD_W = [];
  MD_ROWS.forEach(function (r, i) { MD_W.push('wa' + i, 'wb' + i); });
  var MD_CW = keys('cw', 5);
  var mdRows = function (a, hi) {
    var on = []; range(3).forEach(function (i) { on = on.concat(mdRow(i)); });
    range(3).forEach(function (i) { mdRow(i).forEach(function (k) { if (hi >= 0 && i !== hi) a.add($(k), C + 'dim'); else a.rm($(k), C + 'dim'); }); });
    return on;
  };
  var mdSq = function (a, on) { range(MD_SQ).forEach(function (k) { tone(a, 'sq' + k, on && k < MD_SQ_ON ? 'green' : 'gray'); if (on && k >= MD_SQ_ON) a.add($('sq' + k), C + 'dim'); else a.rm($('sq' + k), C + 'dim'); }); };
  S.push({
    level: 'core', id: 'dh-models', title: 'デジタルヘルスは誰が払う？3 つのビジネスモデル', pillar: 'ビジネス', file: 'models.md',
    tag: 'デジタルヘルスは<b>主に 3 つの方法</b>で収益を得ます。製品を使う人と払う人は別のことが多いです。',
    code: mdCode.join('\n'),
    html: svg(MD_ROWS.map(function (r, i) {
        var y = 86 + i * 100;
        return wire($('wa' + i), 'M 140 ' + y + ' L 168 ' + y, {}) + wire($('wb' + i), 'M 282 ' + y + ' L 308 ' + y, {});
      }).join('') +
      range(5).map(function (k) {
        var x1 = mdX(k), y1 = mdY(k), x2 = mdX(k + 1), y2 = mdY(k + 1), p;
        if (MD_CY[k] !== MD_CY[k + 1]) p = 'M ' + (x1 + 65) + ' ' + (y1 + 60) + ' L ' + (x2 + 65) + ' ' + (y2 - 4);
        else if (x2 > x1) p = 'M ' + (x1 + 132) + ' ' + (y1 + 30) + ' L ' + (x2 - 4) + ' ' + (y2 + 30);
        else p = 'M ' + x1 + ' ' + (y1 + 30) + ' L ' + (x2 + 134) + ' ' + (y2 + 30);
        return wire($('cw' + k), p, {});
      }).join('')) +
      MD_ROWS.map(function (r, i) {
        var y = 56 + i * 100;
        return cap('rc' + i, 20, y - 24, 420, r[0]) +
          node('pa' + i, 20, y, 120, 60, r[1], r[2], r[7]) +
          node('pr' + i, 170, y, 110, 60, r[3], r[4], 'gray') +
          node('us' + i, 310, y, 130, 60, r[5], r[6], r[7]);
      }).join('') +
      cap('bh', 20, 50, 420, 'ホシ睡眠・有料利用者 1 人（架空）') +
      lab('l1', 20, 90, 110, 36, '顧客生涯価値') +
      range(MD_MONTHS).map(function (k) { return bar('mo' + k, 140 + k * 49, 90, 47, 36, yen(MD_PRICE), 'green', true); }).join('') +
      lab('l2', 20, 140, 110, 36, '獲得コスト') +
      bar('cac', 140, 140, Math.round(MD_CAC * 0.05), 36, yen(MD_CAC), 'red') +
      tag('gap', 20, 200, 420, f('LTV {0} − CAC {1} = 有料利用者 1 人あたり {2}', yen(MD_LTV), yen(MD_CAC), yen(MD_GAP)), 'red') +
      cap('gh', 20, 50, 420, f('雇用主との契約・従業員 {0} 人（1 マス = {1} 人）', num(MD_EMP), MD_PER_SQ)) +
      range(MD_SQ).map(function (k) { return I($('sq' + k), 20 + (k % 10) * 42, 90 + Math.floor(k / 10) * 42, '', { w: 36, h: 36, cls: C + 'sq gray hidden' }); }).join('') +
      tag('g1', 20, 190, 420, f('{0} × 従業員 {1} 人 = 月 {2}', yen(MD_PEPM), num(MD_EMP), yen(MD_CONTRACT)), 'green') +
      tag('g2', 20, 236, 420, f('{0} 人が登録（{1}%）→ 登録者 1 人あたり月 {2}', num(MD_ENROLLED), MD_ENROL, yen(MD_PER_ENROLLED)), 'amber') +
      card('prov', 20, 50, 420, hd('医療機関向けツール・みどりクリニック（架空）') +
        li(f('オンライン診療ソフトに<b>月 {0}</b> を払う。', yen(MD_CLINIC))) +
        li('得るもの：無断キャンセルの減少、夜間の自宅からの再診。') +
        li('診療ごとに<b>保険請求</b>は続ける。ソフトはコスト。') +
        li('だから受診が増えるか、職員の時間が減るなら導入する。'), 'purple') +
      MD_CHAIN.map(function (c, k) { return node('ch' + k, mdX(k), mdY(k), 130, 60, (k + 1) + ' · ' + c[0], c[1], c[2]); }).join('') +
      node('who0', 20, 120, 130, 80, '利用者', '毎日使う', 'blue') +
      node('who1', 165, 120, 130, 80, '支払者', 'お金の出どころ', 'purple') +
      node('who2', 310, 120, 130, 80, '購入者', '契約にサインする', 'amber') +
      side() + moral('利用者・支払者・購入者：作る前に 3 者すべてを知る'),
    steps: [
      { line: mdAt('# 収益を得る 3 つの方法', '- B2C：利用者が払う（サブスクリプションまたは受診ごと）', '- B2B2C：雇用主や保険者が加入者の分を払う', '- 医療機関向けツール：クリニックがソフトに払う'), say: 'デジタルヘルスには<b>主に 3 つのビジネスモデル</b>があります。各行でお金の流れを追いましょう：誰が、何に払い、誰が使うか。', run: function (a) {
        say(a, '3 つのモデル', ['<b>B2C</b>：消費者に直接売る。', '<b>B2B2C</b>：企業に売り、企業が人々に提供する。', '<b>医療機関向けツール</b>：クリニックや病院にソフトを売る。']);
        paint(a, MD_ALL, mdRows(a, -1).concat(['side'])); wires(a, MD_W.concat(MD_CW), MD_W);
      }, wait: 3800 },
      { line: mdAt('# B2C：ホシ睡眠アプリ（架空）', '- 月 ¥980、利用者は平均 5 か月続ける'), say: f('<b>B2C</b> では利用者が払います。ホシ睡眠は月 {0}、利用者は約 {1} か月続けます。', yen(MD_PRICE), MD_MONTHS), run: function (a) {
        say(a, 'B2C', ['単純：1 人が使って払う。', '難しい点：目新しさが薄れると<b>解約</b>される。', '多くの健康アプリは、この方法では本格的な医療を支えるほど稼げない。']);
        paint(a, MD_ALL, mdRows(a, 0).concat(['side'])); wires(a, MD_W.concat(MD_CW), ['wa0', 'wb0']);
        a.send($('us0'), $('pr0'), yen(MD_PRICE));
      }, wait: 3600 },
      { line: mdAt('- 顧客生涯価値（LTV）= ¥980 × 5 = ¥4,900', '- 有料利用者 1 人あたりの広告費 ¥6,000（CAC）', '- LTV が CAC を下回る：新規利用者ごとに赤字'), say: f('有料利用者 1 人がもたらすのは合計 <b>{0}</b>、広告費は <b>{1}</b>。新規利用者ごとに {2} の赤字です。', yen(MD_LTV), yen(MD_CAC), yen(-MD_GAP)), run: function (a) {
        say(a, 'ユニットエコノミクス', ['<b>LTV</b>（顧客生涯価値）：1 人の利用者が利用期間全体で払う額。', '<b>CAC</b>（顧客獲得コスト）：有料利用者 1 人を獲得する費用。', '健全な事業には CAC を大きく上回る LTV が必要で、目安は 3 倍以上。']);
        paint(a, MD_ALL, keys('mo', MD_MONTHS).concat(['bh', 'l1', 'l2', 'cac', 'gap', 'side'])); wires(a, MD_W.concat(MD_CW), []);
        a.flash($('gap'));
      }, wait: 4200 },
      { line: mdAt('# B2B2C：雇用主向けホシ', '- 従業員 1 人あたり月 ¥300、従業員 2,000 人', '- 使っても使わなくても月 ¥600,000'), say: f('そこでホシは<b>雇用主</b>に売ります：従業員 1 人あたり月 {0} × {1} 人 = 月 <b>{2}</b>。', yen(MD_PEPM), num(MD_EMP), yen(MD_CONTRACT)), run: function (a) {
        say(a, 'B2B2C', ['雇用主（または健康保険者）が払い、従業員は無料で使う。', '1 件の契約で数千人の利用者が得られ、1 人あたり CAC が下がる。', '価格は<b>従業員 1 人あたり月額</b>（PEPM）が多い。']);
        mdSq(a, false);
        paint(a, MD_ALL, keys('sq', MD_SQ).concat(['gh', 'g1', 'side'])); wires(a, MD_W.concat(MD_CW), []);
      }, wait: 4000 },
      { line: mdAt('- 登録は 30% だけ → 登録者 1 人あたり ¥1,000'), say: f('しかし登録するのは従業員の <b>{0}%</b> だけ。購入者は実際に使う 1 人あたり {1} を払うことになります。', MD_ENROL, yen(MD_PER_ENROLLED)), run: function (a) {
        say(a, '購入者の問い', ['何人が<b>登録</b>し、何人が続けているか？', '<b>医療費</b>や<b>病欠日数</b>は減ったか？', '答えがなければ、翌年の契約は更新されない。']);
        mdSq(a, true);
        paint(a, MD_ALL, keys('sq', MD_SQ).concat(['gh', 'g1', 'g2', 'side'])); wires(a, MD_W.concat(MD_CW), []);
        a.flash($('g2'));
      }, wait: 4000 },
      { line: mdAt('# 医療機関向けツール', '- クリニックがオンライン診療ソフトに月 ¥40,000 を払う', '- 行った診療は引き続き保険に請求する'), say: '<b>医療機関向けツール</b>はクリニックにソフトを売ります。クリニックは診療で報酬を得て、ソフトは料金分を稼ぎ出す必要があります。', run: function (a) {
        say(a, '医療機関向けツール', ['オンライン診療、予約、記録、遠隔モニタリングのダッシュボード。', '<b>SaaS</b> として販売：クリニックごと、医師ごとの月額料金。', '売りは健康効果ではなく、クリニックの時間と収益。']);
        paint(a, MD_ALL, ['prov', 'side']); wires(a, MD_W.concat(MD_CW), []);
      }, wait: 3800 },
      { line: mdAt('# バリューチェーン', '獲得 → 登録 → 継続利用 → 医療提供 → 測定 → 収益化'), say: 'どのモデルも同じ<b>バリューチェーン</b>を回します：利用者を獲得し、使い続けてもらい、医療を提供し、測定し、収益を得る。', run: function (a) {
        say(a, 'モデルの違い', ['<b>獲得</b>：広告（B2C）、契約（B2B2C）、営業チーム（医療機関向け）。', '<b>測定</b>：支払者は利用だけでなく成果を求める。', '<b>収益化</b>：サブスクリプション、契約、または保険請求。']);
        paint(a, MD_ALL, keys('ch', 6).concat(['side'])); wires(a, MD_W.concat(MD_CW), MD_CW);
        range(5).forEach(function (k) { a.later(k * 320, function () { a.send($('ch' + k), $('ch' + (k + 1)), '▪'); }); });
      }, wait: 4200 },
      { line: mdAt('# まとめ', '利用者、支払者、購入者は別々の人であることが多い'), say: '要点：<b>利用者、支払者、購入者</b>は別々の 3 人であることがあり、それぞれ求めるものが違います。', run: function (a) {
        say(a, '3 人、3 つのニーズ', ['<b>利用者</b>：今日、簡単で役に立つ。', '<b>支払者</b>：コスト削減、実証された成果。', '<b>購入者</b>（人事、保険者、院長）：導入しやすく、リスクが低い。']);
        paint(a, MD_ALL, ['who0', 'who1', 'who2', 'side', 'moral']); wires(a, MD_W.concat(MD_CW), []);
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. An online consultation, step by step ======================= */
  var vsCode = [
    '# みどりクリニックのオンライン診療（架空）',
    '- アプリで枠を予約する',
    '- 本人確認と保険の確認',
    '- 問診票に記入する',
    '- 医師とビデオで診察',
    '- 処方箋を電子で薬局へ送る',
    '- 薬剤師がビデオで薬を説明する',
    '- 薬を自宅に配送し、カードで支払う',
    '',
    '# 時間はどこにかかるか（再診 1 回）',
    '- 対面：移動と待ち時間を含めて 120 分',
    '- オンライン：25 分、移動なし',
    '',
    '# 同期型と非同期型',
    '- 同期型：今、ライブのビデオ',
    '- 非同期型：メッセージや写真、後で回答',
    '',
    '# すべてがオンラインに向くわけではない',
    '- 触診も検査もできない：医師が「来院してください」と言うこともある',
    '- 対面診療への切り替えも流れの一部',
    '',
    '# まとめ',
    'オンライン診療は鎖であり、最も弱い工程が体験を決める'
  ];
  var vsAt = finder('dh-visit', vsCode);
  /* chain: [title, note, tone] */
  var VS_STEPS = [['枠を予約', 'アプリで', 'blue'], ['本人・保険の確認', 'カードかコード', 'blue'], ['問診', '症状、服用中の薬', 'blue'],
    ['ビデオ診察', '医師と患者', 'green'], ['e-Prescription', '薬局へ送信', 'purple'], ['薬剤師のビデオ説明', '薬を説明', 'purple'],
    ['配送と支払い', 'カード、自宅配送', 'amber']];
  var VS_ACT = [['患者', '自宅', 'blue'], ['クリニック', '医師 + 職員', 'green'], ['薬局', '薬剤師', 'purple'], ['配送業者', '配送', 'amber']];
  /* minutes: [label, in person, online, tone] */
  var VS_T = [['移動', 40, 0, 'gray'], ['待ち時間', 50, 10, 'red'], ['診察', 10, 8, 'green'], ['薬局', 20, 7, 'purple']];
  var VS_IN = sum(VS_T.map(function (t) { return t[1]; })), VS_ON = sum(VS_T.map(function (t) { return t[2]; })), VS_SAVED = VS_IN - VS_ON;
  if (VS_IN !== 120 || VS_ON !== 25 || VS_SAVED !== 95 || VS_STEPS.length !== 7) throw new Error('dh-visit: data drifted');
  var VS_PX = 400 / VS_IN;
  var vsSeg = function (col) {
    var x = 20, out = [];
    VS_T.forEach(function (t) { var w = Math.round(t[col] * VS_PX); out.push([x, w]); x += w; });
    return out;
  };
  var VS_SIN = vsSeg(1), VS_SON = vsSeg(2);
  var VS_SEGS = keys('si', 4).concat(keys('so', 3));
  var VS_ALL = keys('st', 7).concat(keys('ac', 4), VS_SEGS, keys('lg', 4), ['ci', 'co', 'tsave', 'sync', 'async', 'vc', 'ok', 'in', 'side', 'moral']);
  var VS_W = ['wok', 'win'];
  var vsChain = function (a, upto, hi) {
    mark(a, keys('st', 7), hi.map(function (k) { return 'st' + k; }));
    return range(upto + 1).map(function (k) { return 'st' + k; }).concat(keys('ac', 4), ['side']);
  };
  S.push({
    level: 'core', id: 'dh-visit', title: 'オンライン診療をステップごとに', pillar: '流れ', file: 'visit.md',
    tag: 'オンライン診療は予約から玄関先の薬まで<b>7 つの工程の鎖</b>です。どれか 1 つでも切れると成り立ちません。',
    code: vsCode.join('\n'),
    html: svg(wire($('wok'), 'M 200 112 L 120 196', {}) + wire($('win'), 'M 260 112 L 340 196', {})) +
      VS_STEPS.map(function (s, k) { return node('st' + k, 20, 34 + k * 48, 250, 42, (k + 1) + ' · ' + s[0], s[1], s[2]); }).join('') +
      VS_ACT.map(function (s, k) { return node('ac' + k, 300, 40 + k * 86, 140, 56, s[0], s[1], s[2]); }).join('') +
      cap('ci', 20, 56, 420, f('対面・{0} 分', VS_IN)) +
      cap('co', 20, 150, 420, f('オンライン・{0} 分', VS_ON)) +
      VS_T.map(function (t, k) { return bar('si' + k, VS_SIN[k][0], 80, VS_SIN[k][1], 40, t[1], t[3], true); }).join('') +
      VS_T.slice(1).map(function (t, k) { return bar('so' + k, VS_SON[k + 1][0], 174, VS_SON[k + 1][1], 40, t[2], t[3], true); }).join('') +
      VS_T.map(function (t, k) { return tag('lg' + k, 20 + k * 106, 236, 100, t[0], t[3]); }).join('') +
      tag('tsave', 20, 290, 420, f('1 回あたり {0} 分の節約、体調が悪いときに移動しなくてよい', VS_SAVED), 'green') +
      card('sync', 20, 40, 420, hd('同期型・ライブ') + li('予約した時間にビデオ（認められる場合は電話）。') + li('本格的な診察に最適：医師が見て、質問できる。'), 'green') +
      card('async', 20, 200, 420, hd('非同期型・蓄積転送') + li('メッセージ、写真、問診票。数時間以内に回答。') + li('皮膚の写真、再診時の質問、処方の継続に向く。'), 'blue') +
      node('vc', 140, 60, 180, 52, 'ビデオ診察', '医師が判断', 'green') +
      node('ok', 20, 200, 200, 60, 'オンラインで治療', '助言、電子処方箋', 'green') +
      node('in', 240, 200, 200, 60, '来院してください', '診察、検査、または緊急', 'amber') +
      side() + moral('対面診療への切り替えも含め、すべての工程を設計する'),
    steps: [
      { line: vsAt('# みどりクリニックのオンライン診療（架空）', '- アプリで枠を予約する'), say: 'みどりクリニックの患者が再診を必要としています。最初の工程：ほかのオンライン予約と同じように、アプリで<b>枠を予約</b>します。', run: function (a) {
        say(a, '4 者の登場人物', ['自宅にいる<b>患者</b>。', '<b>クリニック</b>：医師と受付職員。', '<b>薬局</b>と、薬を運ぶ<b>配送業者</b>。']);
        paint(a, VS_ALL, vsChain(a, 0, [0])); wires(a, VS_W, []);
        a.send($('ac0'), $('ac1'), '予約');
      }, wait: 3600 },
      { line: vsAt('- 本人確認と保険の確認'), say: '次にクリニックが<b>本人確認と保険の確認</b>をします。オンラインでは、窓口でカードを見ることができません。', run: function (a) {
        say(a, 'オンラインでの本人確認', ['写真付き身分証やデジタル ID カードをカメラに示す、または認証済みログイン。', '保険が有効でなければ、クリニックは診療を請求できない。', '間違えると安全上のリスクにもなる：別人の記録。']);
        paint(a, VS_ALL, vsChain(a, 1, [1])); wires(a, VS_W, []);
        a.send($('ac0'), $('ac1'), 'ID');
      }, wait: 3800 },
      { line: vsAt('- 問診票に記入する'), say: '患者は<b>問診票</b>に記入します：症状、服用中の薬、アレルギー、自宅での測定値。', run: function (a) {
        say(a, '問診が大切な理由', ['医師が通話前に読むので、通話は短く的を絞れる。', '危険な兆候の回答（例：胸の痛み）でオンラインの流れを早めに止められる。']);
        paint(a, VS_ALL, vsChain(a, 2, [2])); wires(a, VS_W, []);
        a.send($('ac0'), $('ac1'), '回答');
      }, wait: 3600 },
      { line: vsAt('- 医師とビデオで診察'), say: f('<b>ビデオ診察</b>自体は短く、{0} 分です。医師は見て、尋ね、判断します。', VS_T[2][2]), run: function (a) {
        say(a, '診察', ['ビデオなら顔色、呼吸、動きが見える。', '医師は通常の診察と同じように記録を書く。', '接続不良は IT だけでなく臨床上の問題。']);
        paint(a, VS_ALL, vsChain(a, 3, [3])); wires(a, VS_W, []);
        a.send($('ac1'), $('ac0'), 'ビデオ');
      }, wait: 3600 },
      { line: vsAt('- 処方箋を電子で薬局へ送る', '- 薬剤師がビデオで薬を説明する'), say: '<b>処方箋は電子で</b>薬局に届き、薬剤師がビデオで薬を説明します。', run: function (a) {
        say(a, '出かけずに薬を受け取る', ['持ち運ぶ紙の処方箋はなく、薬局が処方箋を受け取る。', '薬剤師は引き続き処方を確認し、用量と副作用を説明する。']);
        paint(a, VS_ALL, vsChain(a, 5, [4, 5])); wires(a, VS_W, []);
        a.send($('ac1'), $('ac2'), 'Rx');
        a.later(800, function () { a.send($('ac2'), $('ac0'), 'ビデオ'); });
      }, wait: 4000 },
      { line: vsAt('- 薬を自宅に配送し、カードで支払う'), say: '最後に薬が<b>自宅に届き</b>、患者は自己負担分をカードで払います。', run: function (a) {
        say(a, 'ループを閉じる', ['支払い：クリニックと薬局がそれぞれ患者負担分を請求する。', '配送：当日または翌日。冷蔵が必要な薬もある。', '残りはクリニックが保険に請求する。']);
        paint(a, VS_ALL, vsChain(a, 6, [6])); wires(a, VS_W, []);
        a.send($('ac3'), $('ac0'), '薬');
      }, wait: 3800 },
      { line: vsAt('# 時間はどこにかかるか（再診 1 回）', '- 対面：移動と待ち時間を含めて 120 分', '- オンライン：25 分、移動なし'), say: f('患者にとって、対面の再診は <b>{0} 分</b>かかりましたが、オンラインでは <b>{1} 分</b>です。節約の大半は移動と待ち時間です。', VS_IN, VS_ON), run: function (a) {
        say(a, '患者に好まれる理由', [f('1 回あたり <b>{0} 分</b>の節約。', VS_SAVED), '具合が悪いときに移動せず、咳をする人だらけの待合室もない。', '医師にとって、診察時間はほぼ同じ。']);
        paint(a, VS_ALL, VS_SEGS.concat(keys('lg', 4), ['ci', 'co', 'tsave', 'side'])); wires(a, VS_W, []);
      }, wait: 4200 },
      { line: vsAt('# 同期型と非同期型', '- 同期型：今、ライブのビデオ', '- 非同期型：メッセージや写真、後で回答'), say: '遠隔診療には<b>同期型</b>（ライブ）と<b>非同期型</b>（今送って後で回答）があります。多くのサービスは両方を組み合わせます。', run: function (a) {
        say(a, 'どちらをいつ使う？', ['ライブ：新しい症状、質問が必要な診察。', '非同期：発疹の写真、処方の継続、経過確認のメッセージ。', '何を診察とみなすかのルールは国によって違う。']);
        paint(a, VS_ALL, ['sync', 'async', 'side']); wires(a, VS_W, []);
      }, wait: 4000 },
      { line: vsAt('# すべてがオンラインに向くわけではない', '- 触診も検査もできない：医師が「来院してください」と言うこともある', '- 対面診療への切り替えも流れの一部', '# まとめ', 'オンライン診療は鎖であり、最も弱い工程が体験を決める'), say: 'よいサービスは出口を計画します：医師が<b>診察や検査</b>を必要とするとき、すぐに対面の予約を入れます。', run: function (a) {
        say(a, '来院が必要な理由', ['診察や検査が必要。', '危険な兆候：ビデオ通話ではなく救急対応。', 'ビデオや本人確認がうまくいかなかった。']);
        paint(a, VS_ALL, ['vc', 'ok', 'in', 'side', 'moral']); wires(a, VS_W, VS_W);
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. The digital health map ======================= */
  var mpCode = [
    '# テレヘルスと遠隔診療',
    '- 遠隔診療（テレメディシン）：臨床医が離れた場所から診断・治療する',
    '- テレヘルス：より広く、教育、モニタリング、事務も含む',
    '',
    '# 2 つの質問でどの製品も位置づけられる',
    '- 誰が使うか：消費者か、臨床医か？',
    '- 何をうたうか：ウェルネスか、医療か？',
    '',
    '# 6 つの製品タイプ',
    '- ウェルネスアプリ：歩数、睡眠、食事。医療上の効能はうたわない',
    '- PHR：患者自身が管理する個人の健康記録',
    '- オンライン診療：ビデオやメッセージによる医療',
    '- 遠隔患者モニタリング（RPM）',
    '- 臨床用ソフト：記録、予約管理、ダッシュボード',
    '- デジタル治療（DTx）：エビデンスのある、治療するソフト',
    '',
    '# 重要な境界線',
    '- 医療上の効能をうたうと、ソフトが規制対象の医療機器になりうる',
    '- 同じセンサーでも、うたう内容でウェルネスにも医療にもなる',
    '',
    '# まとめ',
    '誰が使い、何をうたうかで製品を位置づける'
  ];
  var mpAt = finder('dh-landscape', mpCode);
  /* products: [key, label, x, y, tone] on a map from x 30..450, y 40..360; the line is y = 200 */
  var MP_P = [['pwl', 'ウェルネスアプリ', 45, 290, 'blue'], ['pphr', 'PHR', 45, 230, 'blue'], ['ponl', 'オンライン診療', 165, 150, 'green'],
    ['prpm', '遠隔モニタリング', 300, 80, 'red'], ['pcs', '臨床用ソフト', 300, 290, 'gray'], ['pdtx', 'デジタル治療', 45, 80, 'purple']];
  var MP_LINE = 200;
  MP_P.forEach(function (p) { if (p[2] < 30 || p[2] + 120 > 450 || p[3] < 40 || p[3] + 44 > 360) throw new Error('dh-landscape: product off the map'); });
  var mpAbove = MP_P.filter(function (p) { return p[3] + 44 <= MP_LINE; }).length;
  if (mpAbove !== 3) throw new Error('dh-landscape: data drifted');
  var MP_KEYS = MP_P.map(function (p) { return p[0]; });
  var MP_FRAME = ['frame', 'axt', 'axb', 'axl', 'axr'];
  var MP_ALL = MP_KEYS.concat(MP_FRAME, ['big', 'small', 'watch', 'wtag', 'side', 'moral']);
  var MP_W = ['wv', 'wh'];
  var mpWatch = function (a, med) {
    a.move($('watch'), 165, med ? 46 : 232);
    tone(a, 'watch', med ? 'red' : 'amber');
    a.text($('watch'), '<b>心拍計ウォッチ</b><small>' + (med ? 'うたう内容：不整脈を見つける' : 'うたう内容：脈拍を表示する') + '</small>');
  };
  S.push({
    level: 'core', id: 'dh-landscape', title: 'デジタルヘルスの地図と用語', pillar: '用語', file: 'map.md',
    tag: '<b>誰が使うか</b>、そして健康のために<b>何をうたうか</b>。この 2 つの質問でどの製品も地図に置けます。',
    code: mpCode.join('\n'),
    html: svg(wire($('wv'), 'M 240 44 L 240 356', { marker: 'none', cls: 'dashed' }) + wire($('wh'), 'M 34 ' + MP_LINE + ' L 446 ' + MP_LINE, { marker: 'none', cls: 'dashed' })) +
      I($('big'), 40, 34, '<b>テレヘルス</b><small>教育、モニタリング、事務、そして…</small>', { w: 380, h: 340, cls: C + 'ring blue hidden' }) +
      I($('small'), 120, 150, '<b>遠隔診療</b><small>離れた場所からの診断と治療</small>', { w: 220, h: 170, cls: C + 'ring green hidden' }) +
      I($('frame'), 30, 40, '', { w: 420, h: 320, cls: C + 'frame hidden' }) +
      I($('axt'), 300, 50, '医療上の効能 ↑', { w: 140, cls: C + 'axis hidden' }) +
      I($('axb'), 250, 338, 'ウェルネス ↓', { w: 190, cls: C + 'axis hidden' }) +
      I($('axl'), 30, 366, '← 消費者が使う', { w: 200, cls: C + 'axis hidden' }) +
      I($('axr'), 250, 366, '臨床医が使う →', { w: 200, cls: C + 'axis hidden' }) +
      MP_P.map(function (p) { return node(p[0], p[2], p[3], 120, 44, p[1], '', p[4]); }).join('') +
      I($('watch'), 165, 232, '<b>心拍計ウォッチ</b><small>うたう内容：脈拍を表示する</small>', { w: 120, cls: C + 'node amber hidden' }) +
      tag('wtag', 300, 212, 140, '線より上：医療機器のルール', 'red') +
      side() + moral('誰が使い、何をうたうか：それがルールを決める'),
    steps: [
      { line: mpAt('# テレヘルスと遠隔診療', '- 遠隔診療（テレメディシン）：臨床医が離れた場所から診断・治療する', '- テレヘルス：より広く、教育、モニタリング、事務も含む'), say: '<b>遠隔診療</b>は離れた場所からの医療で、臨床医が診断や治療を行います。<b>テレヘルス</b>はそれを含む、より広い分野です。', run: function (a) {
        say(a, '混同されやすい 2 つの言葉', ['<b>遠隔診療</b>（狭い意味での遠隔医療）：医師が遠隔で治療する。', '<b>テレヘルス</b>：健康教育、モニタリング、事務も含む。', '<b>デジタルヘルス</b>：アプリやデータを含む分野全体。']);
        paint(a, MP_ALL, ['big', 'small', 'side']); wires(a, MP_W, []);
      }, wait: 4000 },
      { line: mpAt('# 2 つの質問でどの製品も位置づけられる', '- 誰が使うか：消費者か、臨床医か？', '- 何をうたうか：ウェルネスか、医療か？'), say: '製品を位置づけるには、<b>誰が使うか</b>と<b>何をうたうか</b>の 2 つを問います。', run: function (a) {
        say(a, '地図', ['左から右へ：消費者から臨床医へ。', '下から上へ：ウェルネスから医療上の効能へ。', 'うたう内容とは、製造者が製品の働きとして示すもの：箱、ストアのページ、広告。']);
        paint(a, MP_ALL, MP_FRAME.concat(['side'])); wires(a, MP_W, MP_W);
      }, wait: 4000 },
      { line: mpAt('# 6 つの製品タイプ', '- ウェルネスアプリ：歩数、睡眠、食事。医療上の効能はうたわない', '- PHR：患者自身が管理する個人の健康記録'), say: '左下：<b>ウェルネスアプリ</b>と <b>PHR</b>。消費者が使い、病気を治すとはうたいません。', run: function (a) {
        say(a, '消費者側', ['<b>ウェルネスアプリ</b>：歩数、睡眠、食事、瞑想。', '<b>PHR</b>（個人の健康記録）：健診結果、薬、測定値を患者自身が持つ記録。', '通常は医療機器として規制されないが、プライバシーのルールは適用される。']);
        paint(a, MP_ALL, MP_FRAME.concat(['pwl', 'pphr', 'side'])); wires(a, MP_W, MP_W);
      }, wait: 4000 },
      { line: mpAt('- オンライン診療：ビデオやメッセージによる医療'), say: '<b>オンライン診療</b>は中央にあります。患者と医師の両方が使い、本物の医療を提供します。', run: function (a) {
        say(a, 'オンライン診療', ['プラットフォームは道具で、<b>医師</b>がそれを通じて医療を行う。', 'だからルールの多くは機器ではなく、医療行為のルール。']);
        paint(a, MP_ALL, MP_FRAME.concat(['pwl', 'pphr', 'ponl', 'side'])); wires(a, MP_W, MP_W);
        a.flash($('ponl'));
      }, wait: 3800 },
      { line: mpAt('- 遠隔患者モニタリング（RPM）', '- 臨床用ソフト：記録、予約管理、ダッシュボード'), say: '右側：臨床医のための道具。<b>遠隔モニタリング</b>は医療上の測定をし、<b>臨床用ソフト</b>は業務を回します。', run: function (a) {
        say(a, '臨床医側', ['<b>RPM</b>：自宅での血圧、体重、酸素、心拍リズムをケアチームが確認する。', '<b>臨床用ソフト</b>：記録、予約、ダッシュボード。通常は医療上の効能をうたわない。']);
        paint(a, MP_ALL, MP_FRAME.concat(['pwl', 'pphr', 'ponl', 'prpm', 'pcs', 'side'])); wires(a, MP_W, MP_W);
      }, wait: 3800 },
      { line: mpAt('- デジタル治療（DTx）：エビデンスのある、治療するソフト'), say: '左上：<b>デジタル治療</b>。患者が使いますが、<b>病気を治療する</b>とうたうため、エビデンスと承認が必要です。', run: function (a) {
        say(a, 'デジタル治療（DTx）', ['治療するソフト：例として不眠症や禁煙のためのプログラム。', '臨床試験で検証され、医療機器として承認される。', '医師が処方することが多く、保険が適用される国もある。']);
        paint(a, MP_ALL, MP_FRAME.concat(MP_KEYS, ['side'])); wires(a, MP_W, MP_W);
        a.flash($('pdtx'));
      }, wait: 4000 },
      { line: mpAt('# 重要な境界線', '- 医療上の効能をうたうと、ソフトが規制対象の医療機器になりうる'), say: '重要なのは中央の線です：その上では、<b>医療上の効能</b>によってソフトが<b>規制対象の医療機器</b>になりえます。', run: function (a) {
        say(a, '医療機器としてのソフトウェア', ['病気の診断、治療、予防を目的とするなら、当局は機器として扱うことがある。', 'その場合、品質システム、エビデンス、多くは承認が必要。', '詳細は国によって違う。医療機器トラックでさらに詳しく学べる。']);
        mpWatch(a, false);
        paint(a, MP_ALL, MP_FRAME.concat(MP_KEYS, ['wtag', 'side'])); wires(a, MP_W, MP_W);
        a.flash($('wtag'));
      }, wait: 4200 },
      { line: mpAt('- 同じセンサーでも、うたう内容でウェルネスにも医療にもなる'), say: '同じセンサーがどちら側にもなりえます。<b>脈拍を表示する</b>ウォッチはウェルネスです…', run: function (a) {
        say(a, '同じハードウェア…', ['脈拍センサー、歩数計、睡眠スコア。', 'うたう内容：「自分の体をもっと知る」。', 'ウェルネス：その表示に承認は不要。']);
        mpWatch(a, false);
        paint(a, MP_ALL, MP_FRAME.concat(MP_KEYS, ['watch', 'wtag', 'side'])); wires(a, MP_W, MP_W);
      }, wait: 3600 },
      { line: mpAt('# まとめ', '誰が使い、何をうたうかで製品を位置づける'), say: '…しかし<b>心房細動を検出する</b>とうたえば、線の上に移り、医療機器の機能になります。', run: function (a) {
        say(a, '…違う表示', ['うたう内容：「不整脈を検出する」。', '臨床的な検証と規制当局の承認が必要になる。', '製品、マーケティング、法務がすべての表示に合意する必要がある。']);
        mpWatch(a, true);
        paint(a, MP_ALL, MP_FRAME.concat(MP_KEYS, ['watch', 'wtag', 'side', 'moral'])); wires(a, MP_W, MP_W);
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'dh-models': {
      facts: [['B2C', '企業から消費者へ：利用者がサブスクリプションや受診ごとに払う'],
        ['B2B2C', '企業から企業を経て消費者へ：雇用主や保険者が払い、加入者が使う'],
        ['PEPM / PMPM', '従業員（加入者）1 人あたり月額：B2B2C 契約の一般的な価格単位'],
        ['LTV と CAC', '顧客の生涯価値と、1 人を獲得するコスト。LTV は CAC を大きく上回るべき'],
        ['SaaS', 'サービスとしてのソフトウェア：クリニックごと、利用者ごとの月額料金']],
      pitfalls: ['医師が必要な病気向けに B2C アプリを作り、利用者が長く払ってくれないと後で気づく。',
        'PEPM 契約を結んで売上を喜ぶが、登録率は 10% のまま：契約は更新されない。',
        '購入者（人事、保険者）と利用者を混同する：人事は喜ぶが利用者が飽きるアプリは、両方で失敗する。'],
      uses: ['製品ロードマップを書く前に、市場投入のモデルを選ぶ。',
        'ユニットエコノミクスが誰が払うかで決まる理由を、投資家や顧客に説明する。'],
      interview: [{ q: 'なぜ多くの消費者向け健康アプリは B2B2C に移るのですか？', a: '消費者が獲得コストを回収できるほど長く払うことはまれで、健康の成果が出るには時間がかかります。雇用主や保険者には払う理由（コスト削減、病欠の減少）があり、1 件の契約で多くの利用者をもたらします。ただし、登録と成果の証拠を求められます。' }]
    },
    'dh-visit': {
      facts: [['オンライン診療', '医師がライブのビデオ（または認められた手段）で患者を診て治療する'],
        ['問診票', '受診前に記入する質問：症状、薬、アレルギー'],
        ['e-Prescription', '紙の処方箋の代わりに、データとして薬局に送る処方箋'],
        ['同期型 / 非同期型', 'ライブのやり取り / 今送って後で回答（蓄積転送）'],
        ['バーチャル待合室', '医師が通話に参加するまで患者がオンラインで待つ場所']],
      pitfalls: ['ビデオ通話だけを設計し、本人確認、支払い、薬の配送を忘れる。',
        '対面診療への明確な道筋がなく、危険な兆候のある患者がオンラインにとどまりすぎる。',
        '電話、チャット、ビデオがどこでも認められると思い込む：ルールは国によって違う。'],
      uses: ['ベンダーを選ぶ前に、クリニックのオンラインサービスを端から端まで図にする。',
        '患者が離脱する場所を見つける：予約、本人確認、接続、薬局。'],
      interview: [{ q: 'あるクリニックが、オンライン診療が混乱していると言います。まずどこを見ますか？', a: 'ビデオだけでなく鎖全体をたどります：予約、本人・保険の確認、問診、通話、処方箋、薬局、配送。各工程の離脱と遅れを測ります。医師が読まない問診や、バーチャル待合室を見ている職員がいないことが原因であることがよくあります。' }]
    },
    'dh-landscape': {
      facts: [['遠隔診療', '臨床医が離れた場所から行う診断と治療'],
        ['テレヘルス', 'より広い用語：遠隔での教育、モニタリング、事務も含む'],
        ['PHR', '個人の健康記録：患者自身が集めた健康データ'],
        ['RPM', '遠隔患者モニタリング：自宅での測定値をケアチームが確認する'],
        ['DTx', 'デジタル治療：臨床エビデンスに裏付けられた、病気を治療するソフト'],
        ['SaMD', '医療機器としてのソフトウェア：使用目的が医療であるソフト']],
      pitfalls: ['ウェルネスアプリを「治療する」「診断する」といった言葉で宣伝し、機器のルールに踏み込む。',
        'スマートフォンで動くから規制とは無関係だと思い込む。',
        '契約書や提案書で「テレヘルス」と「遠隔診療」をあいまいに使う。'],
      uses: ['顧客のアイデアを地図に置き、どのルールと購入者が関わるかを見る。',
        '発売前に、ストアの文言や広告に医療上の効能がないかを確認する。'],
      interview: [{ q: '健康アプリが医療機器かどうかは何で決まりますか？', a: '主に使用目的で、それは表示する内容に表れます。病気の診断、治療、予防を目的とするなら、技術にかかわらず当局は機器として扱うことがあります。「もっと動こう」と言う歩数計は通常ウェルネスで、同じセンサーでも心拍リズムの異常を検出するとうたえば通常は機器の機能です。詳細は各国のルールによります。' }]
    }
  });
})();
