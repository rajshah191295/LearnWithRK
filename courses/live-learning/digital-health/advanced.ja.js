/* Digital Health & Telemedicine track: Advanced lessons (level 'adv'): the three sets of rules (medical
 * practice, medical devices, health data), privacy and a data incident, and AI use cases with their limits.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; each step highlights the note line(s) it
 * illustrates, looked up by their full text with a finder (throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest; wires()
 * draws exactly the listed wires), so a deep link or a jump lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples. General education, not medical or legal advice.
 * CSS: shared classes in core.css (tdigitalhea-*); ids tdigitalhea-a-*. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var C = 'tdigitalhea-', P = C + 'a-';
  var TONES = 'gray blue green red amber purple';
  var $ = function (k) { return P + k; };
  var $$ = function (ks) { return ks.map($).join(' '); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var keys = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var f = function (s) { var args = arguments; return s.replace(/\{(\d+)\}/g, function (m, i) { return args[+i + 1]; }); };
  var num = function (n) { return n.toLocaleString('en-US'); };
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
  var dim = function (a, all, on) { all.forEach(function (k) { if (on && on.indexOf(k) < 0) a.add($(k), C + 'dim'); else a.rm($(k), C + 'dim'); }); };
  var node = function (k, x, y, w, h, t, s, tn) {
    return I($(k), x, y, '<b>' + t + '</b>' + (s ? '<small>' + s + '</small>' : ''), { w: w, h: h, cls: C + 'node ' + tn + ' hidden' });
  };
  var bar = function (k, x, y, w, h, t, tn, out) { return I($(k), x, y, '<span>' + t + '</span>', { w: w, h: h, cls: C + 'bar ' + tn + (out ? ' ' + C + 'out' : ' ' + C + 'mid') + ' hidden' }); };
  var lab = function (k, x, y, w, h, t) { return I($(k), x, y, t, { w: w, h: h, cls: C + 'blab hidden' }); };
  var tag = function (k, x, y, w, t, tn) { return I($(k), x, y, t, { w: w, cls: C + 'tag ' + tn + ' hidden' }); };
  var cap = function (k, x, y, w, t) { return I($(k), x, y, t, { w: w, cls: C + 'cap hidden' }); };
  var card = function (k, x, y, w, html, tn) { return I($(k), x, y, html, { w: w, cls: 'card ' + tn + ' ' + C + 'card hidden' }); };
  var side = function () { return I($('side'), 470, 30, '', { w: 310, cls: 'card gray ' + C + 'side hidden' }); };
  var moral = function (t) { return I($('moral'), 20, 396, '<span>' + t + '</span>', { w: 760, cls: 'moral ' + C + 'moral hidden' }); };
  var say = function (a, title, items) { a.text($('side'), hd(title) + items.map(li).join('')); };

  var S = [];

  /* ======================= 7. The rules around online care ======================= */
  var rlCode = [
    '# 3 種類のルール',
    '- 医療行為：誰が、どのように遠隔で治療できるか',
    '- 医療機器：医療上の効能をうたうソフトウェア',
    '- 健康データ：プライバシーとセキュリティ',
    '',
    '# オンラインでの医療行為',
    '- オンライン診療がこの患者に適しているかは医師が判断する',
    '- 限界を説明し、対面診療に切り替える計画を合意する',
    '- 双方の本人確認を行う',
    '',
    '# 医療機器としてのソフトウェア（SaMD）',
    '- 使用目的：情報提供か、診療の方向づけか、治療・診断か？',
    '- そして病状はどのくらい重いか？',
    '- カテゴリーが高いほど、より多くのエビデンスと審査',
    '- 新しい効能表示で製品のカテゴリーが変わることがある',
    '',
    '# 健康データ',
    '- ほとんどのプライバシー法は健康データを機微な情報として扱う',
    '- 日本（個人情報保護法）：取得には本人の同意が必要',
    '- EU（GDPR）：個人データの特別な種類',
    '- 米国（HIPAA）：医療機関、保険者とその委託先へのルール',
    '',
    '# ソラヘルスの機能レビュー（架空）',
    '- 予定している 5 機能を 3 つの質問で確認',
    '',
    '# まとめ',
    'どの機能にも問う：医療行為、医療機器、データ'
  ];
  var rlAt = finder('dh-rules', rlCode);
  /* IMDRF-style grid: rows = state of the condition, columns = what the software does */
  var RL_ROWS = ['重篤', '重い', '重くない'];
  var RL_COLS = ['情報提供', '方向づけ', '治療・診断'];
  var RL_G = [['II', 'III', 'IV'], ['I', 'II', 'III'], ['I', 'I', 'II']];
  var RL_TONE = { I: 'green', II: 'blue', III: 'amber', IV: 'red' };
  if (RL_G[0][2] !== 'IV' || RL_G[2][0] !== 'I' || RL_G[1][1] !== 'II') throw new Error('dh-rules: grid drifted');
  /* feature review: [feature, practice, device, data] */
  var RL_F = [['睡眠スコア', 0, 0, 1], ['オンライン診療の予約', 1, 0, 1], ['診察後の医師チャット', 1, 0, 1],
    ['不整脈アラート', 0, 1, 1], ['結果を雇用主と共有', 0, 0, 1]];
  var RL_N = [1, 2, 3].map(function (c) { return sum(RL_F.map(function (r) { return r[c]; })); });
  if (RL_N.join(',') !== '2,1,5') throw new Error('dh-rules: feature counts drifted');
  var RL_CELLS = []; range(3).forEach(function (r) { range(3).forEach(function (c) { RL_CELLS.push('g' + r + c); }); });
  var RL_GRID = ['gcap'].concat(keys('gh', 3), keys('gr', 3), RL_CELLS);
  var RL_TAB = ['th0', 'th1', 'th2', 'kc']; RL_F.forEach(function (r, i) { RL_TAB.push('fl' + i); range(3).forEach(function (c) { RL_TAB.push('k' + i + c); }); });
  var RL_ALL = ['p0', 'p1', 'p2', 'pc', 'gx', 'jp', 'eu', 'us', 'side', 'moral'].concat(RL_GRID, RL_TAB);
  var rlGrid = function (a, r, c, text, tn) {
    dim(a, RL_CELLS, r < 0 ? null : ['g' + r + c]);
    mark(a, RL_CELLS, r < 0 ? [] : ['g' + r + c]);
    if (text) { a.text($('gx'), text); tone(a, 'gx', tn); }
    return RL_GRID.concat(text ? ['gx', 'side'] : ['side']);
  };
  S.push({
    level: 'adv', id: 'dh-rules', title: 'オンライン医療を取り巻くルール', pillar: '規制', file: 'rules.md',
    tag: 'デジタルヘルスのどの機能も、医療行為、医療機器、健康データという <b>3 種類のルール</b>に関わります。',
    code: rlCode.join('\n'),
    html: node('p0', 20, 60, 130, 80, '医療行為', '誰が、どう治療するか', 'green') +
      node('p1', 165, 60, 130, 80, '医療機器', '医療上の効能をうたうソフト', 'purple') +
      node('p2', 310, 60, 130, 80, '健康データ', 'プライバシーとセキュリティ', 'blue') +
      card('pc', 20, 170, 420, hd('オンライン診療：医師向けの一般的なルール') +
        li('この患者とこの症状にオンラインが<b>適切</b>かを判断する。') +
        li('<b>限界</b>を説明し、対面診療への切り替え方を合意する。') +
        li('通話の双方に<b>誰</b>がいるかを確認する。'), 'green') +
      cap('gcap', 20, 34, 420, 'IMDRF のリスク分類（共通の参照枠）') +
      RL_COLS.map(function (t, c) { return I($('gh' + c), 130 + c * 104, 64, t, { w: 96, cls: C + 'axis hidden' }); }).join('') +
      RL_ROWS.map(function (t, r) { return lab('gr' + r, 20, 92 + r * 58, 100, 50, t); }).join('') +
      RL_CELLS.map(function (k) { var r = +k[1], c = +k[2], v = RL_G[r][c]; return node(k, 130 + c * 104, 92 + r * 58, 96, 50, v, '', RL_TONE[v]); }).join('') +
      tag('gx', 20, 280, 420, '', 'gray') +
      node('jp', 20, 60, 130, 120, '日本・個人情報保護法', '健康データは「要配慮個人情報」：取得に同意が必要', 'red') +
      node('eu', 165, 60, 130, 120, 'EU・GDPR', '健康データは特別な種類：利用の根拠が厳しい', 'blue') +
      node('us', 310, 60, 130, 120, '米国・HIPAA', '医療機関、保険者とその委託先へのルール', 'purple') +
      ['医療行為', '機器', 'データ'].map(function (t, c) { return I($('th' + c), 236 + c * 70, 40, t, { w: 64, cls: C + 'axis hidden' }); }).join('') +
      RL_F.map(function (r, i) {
        return lab('fl' + i, 20, 64 + i * 50, 200, 40, r[0]) +
          range(3).map(function (c) { return node('k' + i + c, 236 + c * 70, 64 + i * 50, 64, 40, r[c + 1] ? '✓' : '·', '', r[c + 1] ? ['green', 'purple', 'blue'][c] : 'gray'); }).join('');
      }).join('') +
      tag('kc', 20, 330, 420, f('医療行為 {0} · 機器 {1} · データ {2}（全 {3} 機能）', RL_N[0], RL_N[1], RL_N[2], RL_F.length), 'amber') +
      side() + moral('医療行為・機器・データ：どの機能にも 3 つの質問'),
    steps: [
      { line: rlAt('# 3 種類のルール', '- 医療行為：誰が、どのように遠隔で治療できるか', '- 医療機器：医療上の効能をうたうソフトウェア', '- 健康データ：プライバシーとセキュリティ'), say: 'オンラインの健康製品は、医療行為、医療機器、健康データという <b>3 種類のルール</b>に関わります。', run: function (a) {
        say(a, '3 つの質問', ['<b>医療行為</b>：医師がこれを通じて診療しているか？', '<b>機器</b>：ソフトが医療上の効能をうたっているか？', '<b>データ</b>：どの健康データを扱い、誰が見るか？']);
        mark(a, ['p0', 'p1', 'p2'], []);
        paint(a, RL_ALL, ['p0', 'p1', 'p2', 'side']);
      }, wait: 3800 },
      { line: rlAt('# オンラインでの医療行為', '- オンライン診療がこの患者に適しているかは医師が判断する', '- 限界を説明し、対面診療に切り替える計画を合意する', '- 双方の本人確認を行う'), say: 'オンライン診療も<b>医療行為</b>です。患者に適しているかを医師が判断し、対面への切り替えを計画します。', run: function (a) {
        say(a, '医療行為のルール', ['多くの国が法律や国の指針で定めています。', '日本にはオンライン診療に関する国の指針があります。', 'プラットフォームはこの手順を省くのではなく、やりやすくすべきです。']);
        mark(a, ['p0', 'p1', 'p2'], ['p0']);
        paint(a, RL_ALL, ['p0', 'p1', 'p2', 'pc', 'side']);
      }, wait: 4200 },
      { line: rlAt('# 医療機器としてのソフトウェア（SaMD）', '- 使用目的：情報提供か、診療の方向づけか、治療・診断か？', '- そして病状はどのくらい重いか？'), say: '医療上の効能をうたうソフトでは、<b>何をするか</b>と、病状が<b>どれほど重いか</b>の 2 つでリスクが決まります。', run: function (a) {
        say(a, '共通の参照枠', ['規制当局のフォーラム IMDRF がこの表を公表しました。', 'カテゴリー I が最も低リスク、IV が最も高リスクです。', '各国はこれを自国のクラスと手続きに当てはめます。']);
        paint(a, RL_ALL, rlGrid(a, -1, 0, ''));
      }, wait: 4200 },
      { line: rlAt('- 使用目的：情報提供か、診療の方向づけか、治療・診断か？'), say: 'ソラ日記は睡眠日誌を医師と共有します。重くない症状の診療に<b>情報を提供</b>するので、カテゴリー <b>I</b> です。', run: function (a) {
        say(a, '低いカテゴリー', ['判断はすべて医師が行います。', '求められるエビデンスは軽めでも、品質システムは必要です。']);
        paint(a, RL_ALL, rlGrid(a, 2, 0, f('ソラ日記：{0} · {1} → {2}', RL_COLS[0], RL_ROWS[2], RL_G[2][0]), 'green'));
      }, wait: 3800 },
      { line: rlAt('- カテゴリーが高いほど、より多くのエビデンスと審査'), say: 'ソラドーズはインスリン量を計算します。重篤になりうる状態を<b>治療</b>するので、カテゴリー <b>IV</b>、最も多くのエビデンスが必要です。', run: function (a) {
        say(a, '高いカテゴリー', ['誤った出力が患者に直接害を与えかねません。', '臨床エビデンス、厳格な試験、当局の審査。', 'ソフトの更新には毎回、変更管理が必要です。']);
        paint(a, RL_ALL, rlGrid(a, 0, 2, f('ソラドーズ：{0} · {1} → {2}', RL_COLS[2], RL_ROWS[0], RL_G[0][2]), 'red'));
      }, wait: 4000 },
      { line: rlAt('- 新しい効能表示で製品のカテゴリーが変わることがある'), say: 'ソラパルスは脈拍を表示するだけのウェルネス製品でした。新しい表示<b>「不整脈の可能性を医師に知らせる」</b>で表の中に入ります。', run: function (a) {
        say(a, '表示が製品を動かす', ['同じセンサー、同じコード。ストアの文言だけが新しい。', f('今は重い病状の診療を方向づけます：カテゴリー {0}。', RL_G[1][1]), '広告文も製品の変更と同じようにレビューします。']);
        paint(a, RL_ALL, rlGrid(a, 1, 1, f('新しい表示のソラパルス：{0} · {1} → {2}', RL_COLS[1], RL_ROWS[1], RL_G[1][1]), 'blue'));
      }, wait: 4200 },
      { line: rlAt('# 健康データ', '- ほとんどのプライバシー法は健康データを機微な情報として扱う', '- 日本（個人情報保護法）：取得には本人の同意が必要', '- EU（GDPR）：個人データの特別な種類', '- 米国（HIPAA）：医療機関、保険者とその委託先へのルール'), say: 'ほぼすべてのプライバシー法が<b>健康データを機微な情報</b>として扱います。同意、セキュリティ、報告のすべてがより厳しくなります。', run: function (a) {
        say(a, '市場を知る', ['日本の個人情報保護法では「要配慮個人情報」と呼びます。', '日本には医療情報システムの安全管理ガイドラインもあります。', '海外で売るなら、各市場の法律を専門家と確認しましょう。']);
        paint(a, RL_ALL, ['jp', 'eu', 'us', 'side']);
      }, wait: 4200 },
      { line: rlAt('# ソラヘルスの機能レビュー（架空）', '- 予定している 5 機能を 3 つの質問で確認'), say: f('ソラは<b>予定中の {0} 機能</b>をレビューします。すべてが健康データに関わり、機器の問題は 1 つだけです。', RL_F.length), run: function (a) {
        say(a, '表の読み方', ['<b>データ</b>はすべてに当てはまる：最初からプライバシーを設計する。', '結果を雇用主と共有するには、明確で別個の同意が必要です。', '不整脈アラートは、発売前に規制対応の計画が必要です。']);
        paint(a, RL_ALL, RL_TAB.concat(['side']));
        a.flash($('k31'));
      }, wait: 4400 },
      { line: rlAt('# まとめ', 'どの機能にも問う：医療行為、医療機器、データ'), say: 'どの機能でも、<b>医療行為・機器・データ</b>の 3 つの質問を早めに問いましょう。答えが遅れると数か月を失います。', run: function (a) {
        say(a, '誰に聞くか', ['医療行為は医師、機器は薬事の専門家、データは個人情報保護の担当者に。', 'このレッスンは一般的な教育であり、法的助言ではありません。']);
        mark(a, ['p0', 'p1', 'p2'], ['p0', 'p1', 'p2']);
        paint(a, RL_ALL, ['p0', 'p1', 'p2', 'pc', 'side', 'moral']);
      }, wait: 4000 }
    ]
  });

  /* ======================= 8. Health data: privacy and a breach ======================= */
  var pvCode = [
    '# 健康データが特別な理由',
    '- 漏れた診断名はパスワードのように変更できない',
    '- 仕事、保険、家族に影響しうる',
    '',
    '# 設計段階で集める量を減らす',
    '- 目的に必要なものだけを集める',
    '- 本人情報と診療データを分けて保管する（仮名化）',
    '',
    '# 同意と目的',
    '- 何を集め、なぜ集め、誰が見るかを伝える',
    '- 新しい目的（研究、広告）には新しい根拠が必要',
    '',
    '# アクセス制御',
    '- 役割ごと：看護師は担当患者だけを見て、全員は見ない',
    '- すべてのアクセスを記録し、不審なものを確認する',
    '',
    '# ソラヘルスのインシデント（架空）',
    '- データベースのテスト用コピーが公開状態のクラウドバケットにあった',
    '- 12,000 件の記録、うち 3,000 件に診断名',
    '- 9 日後に外部の研究者が発見した',
    '',
    '# 対応',
    '- 封じ込め → 評価 → 通知 → 原因の修正',
    '',
    '# まとめ',
    'データは最小限、アクセスも最小限、そして漏れた日のための計画'
  ];
  var pvAt = finder('dh-privacy', pvCode);
  var PV_REC = 12000, PV_DX = 3000, PV_DXPCT = 100 * PV_DX / PV_REC, PV_DAYS = 9;
  if (PV_DXPCT !== 25) throw new Error('dh-privacy: data drifted');
  /* access matrix: roles x data [clinical, contact, billing]; 1 = allowed */
  var PV_ROLES = [['医師', [1, 1, 0]], ['看護師', [1, 1, 0]], ['受付', [0, 1, 1]], ['エンジニア', [0, 0, 0]]];
  var PV_DATA = ['診療', '連絡先', '請求'];
  var PV_OK = sum(PV_ROLES.map(function (r) { return sum(r[1]); }));
  if (PV_OK !== 6) throw new Error('dh-privacy: matrix drifted');
  var PV_MX = ['mh0', 'mh1', 'mh2']; PV_ROLES.forEach(function (r, i) { PV_MX.push('ml' + i); range(3).forEach(function (c) { PV_MX.push('m' + i + c); }); });
  var PV_TL = ['th', 'tday'].concat(keys('d', PV_DAYS + 1), ['e0', 'e1', 'rb0', 'rb1', 'rl0', 'rl1']);
  var PV_RS = keys('r', 4);
  var PV_ALL = ['rec', 'w0', 'w1', 'idc', 'clc', 'key', 'c0', 'c1', 'c2', 'c3', 'log', 'odd', 'side', 'moral'].concat(PV_MX, PV_TL, PV_RS);
  var PV_W = ['wk0', 'wk1', 'wr0', 'wr1', 'wr2'];
  var PV_FULL = hd('患者記録') + li('氏名・生年月日・住所') + li('診断名・薬') + li('職業・趣味') + li('電話の連絡先リスト');
  var PV_MIN = hd('患者記録') + li('氏名・生年月日・住所') + li('診断名・薬') + li('<s>職業・趣味</s>：不要') + li('<s>電話の連絡先リスト</s>：不要');
  S.push({
    level: 'adv', id: 'dh-privacy', title: '健康データ：同意、アクセス、そして漏えい', pillar: 'リスク', file: 'privacy.md',
    tag: '<b>データを減らし、アクセスを減らし</b>、漏えいの日に備えて試した計画を持つことで健康データを守ります。',
    code: pvCode.join('\n'),
    html: svg(wire($('wk0'), 'M 200 160 L 200 196', {}) + wire($('wk1'), 'M 260 160 L 260 196', {}) +
        wire($('wr0'), 'M 120 120 L 133 120', {}) + wire($('wr1'), 'M 223 120 L 236 120', {}) + wire($('wr2'), 'M 326 120 L 339 120', {})) +
      card('rec', 20, 50, 260, PV_FULL, 'blue') +
      tag('w0', 300, 70, 140, 'パスワードのように変更できない', 'red') +
      tag('w1', 300, 150, 140, '仕事、保険、家族に影響しうる', 'red') +
      card('idc', 20, 50, 200, hd('本人情報') + li('氏名・生年月日') + li('ID <b>P-0427</b>'), 'gray') +
      card('clc', 240, 50, 200, hd('診療') + li('ID <b>P-0427</b>') + li('診断名・薬'), 'blue') +
      tag('key', 120, 200, 220, '厳重に管理した鍵だけが両者をつなぐ', 'amber') +
      node('c0', 20, 60, 130, 70, '何を', '集めるデータ', 'blue') +
      node('c1', 165, 60, 130, 70, 'なぜ', '目的', 'blue') +
      node('c2', 310, 60, 130, 70, '誰が見るか', '医師、委託先', 'blue') +
      node('c3', 100, 170, 260, 70, '新しい目的：広告や研究', '新しい根拠、多くは新たな同意が必要', 'red') +
      PV_DATA.map(function (t, c) { return I($('mh' + c), 150 + c * 98, 44, t, { w: 90, cls: C + 'axis hidden' }); }).join('') +
      PV_ROLES.map(function (r, i) {
        return lab('ml' + i, 20, 70 + i * 52, 120, 42, r[0]) +
          range(3).map(function (c) { return node('m' + i + c, 150 + c * 98, 70 + i * 52, 90, 42, r[1][c] ? '✓' : '—', '', r[1][c] ? 'green' : 'gray'); }).join('');
      }).join('') +
      card('log', 20, 50, 420, hd('アクセスログ・火曜日') +
        '<div class="' + C + 'mono">09:12  加藤医師    P-0427  診療\n09:40  小野看護師  P-0427  診療\n11:05  受付 阿部   P-0519  連絡先\n02:10  受付 阿部   40 件     診療</div>', 'gray') +
      tag('odd', 20, 230, 420, '受付が 02:10 に診療記録を 40 件開いた：要確認', 'red') +
      cap('th', 20, 40, 420, 'ソラヘルス・公開されていた期間（架空）') +
      range(PV_DAYS + 1).map(function (k) { return I($('d' + k), 20 + k * 42, 76, String(k), { w: 36, h: 36, cls: C + 'sq red hidden' }); }).join('') +
      I($('tday'), 20, 118, '日目', { w: 60, cls: C + 'xl hidden' }) +
      tag('e0', 20, 140, 180, '0 日目：テスト用コピーが公開状態に', 'red') +
      tag('e1', 240, 140, 200, f('{0} 日目：発見、2 時間で閉鎖', PV_DAYS), 'green') +
      lab('rl0', 20, 200, 110, 34, '記録') + bar('rb0', 140, 200, 300, 34, num(PV_REC), 'amber') +
      lab('rl1', 20, 244, 110, 34, '診断名あり') + bar('rb1', 140, 244, Math.round(300 * PV_DX / PV_REC), 34, f('{0} ({1}%)', num(PV_DX), PV_DXPCT), 'red', true) +
      ['封じ込め', '評価', '通知', '修正'].map(function (t, k) {
        var s = ['バケットを閉じる', '誰の、どのデータ', '当局、本人', '根本原因'][k];
        return node('r' + k, 20 + k * 103, 90, 100, 60, t, s, ['red', 'amber', 'purple', 'green'][k]);
      }).join('') +
      side() + moral('データは最小限、アクセスも最小限、そして漏れた日のための計画'),
    steps: [
      { line: pvAt('# 健康データが特別な理由', '- 漏れた診断名はパスワードのように変更できない', '- 仕事、保険、家族に影響しうる'), say: '漏れたパスワードは変更できます。漏れた<b>診断名</b>は変更できず、一生ついて回ることもあります。', run: function (a) {
        say(a, '何が懸かっているか', ['心の健康、HIV の状況、妊娠、遺伝子検査の結果。', '害：差別、恥ずかしい思い、詐欺。', '一度の漏えいで失った信頼は、取り戻すのに時間がかかります。']);
        a.text($('rec'), PV_FULL);
        paint(a, PV_ALL, ['rec', 'w0', 'w1', 'side']); wires(a, PV_W, []);
      }, wait: 4000 },
      { line: pvAt('# 設計段階で集める量を減らす', '- 目的に必要なものだけを集める'), say: '最も安全なデータは<b>集めなかった</b>データです。項目ごとに、目的に必要かを問いましょう。', run: function (a) {
        say(a, 'データの最小化', ['睡眠コーチに必要なのは睡眠データで、連絡先リストではありません。', '項目が少なければ、守るものも説明するものも減ります。', '不要になったデータには削除日を決めます。']);
        a.text($('rec'), PV_MIN);
        paint(a, PV_ALL, ['rec', 'side']); wires(a, PV_W, []);
      }, wait: 4000 },
      { line: pvAt('- 本人情報と診療データを分けて保管する（仮名化）'), say: '<b>仮名化</b>：氏名と診療データを別々に保管し、ID と厳重に管理した鍵だけでつなぎます。', run: function (a) {
        say(a, '仮名化', ['分析者やエンジニアは氏名ではなく <b>P-0427</b> で作業します。', 'つながりが残るので、多くの法律では今も個人データです。', '片方の保管先だけが漏れても、害はずっと小さくなります。']);
        paint(a, PV_ALL, ['idc', 'clc', 'key', 'side']); wires(a, PV_W, ['wk0', 'wk1']);
      }, wait: 4000 },
      { line: pvAt('# 同意と目的', '- 何を集め、なぜ集め、誰が見るかを伝える', '- 新しい目的（研究、広告）には新しい根拠が必要'), say: '<b>何を</b>集め、<b>なぜ</b>集め、<b>誰が</b>見るかを伝えます。広告のような新しい目的には新しい根拠が必要です。', run: function (a) {
        say(a, '意味のある同意', ['40 ページの規約ではなく、平易な言葉で。', '選択肢を分ける：診療、研究、マーケティング。', '撤回しやすく、システムがそれを確実に反映すること。']);
        paint(a, PV_ALL, ['c0', 'c1', 'c2', 'c3', 'side']); wires(a, PV_W, []);
        a.flash($('c3'));
      }, wait: 4000 },
      { line: pvAt('# アクセス制御', '- 役割ごと：看護師は担当患者だけを見て、全員は見ない'), say: '<b>役割に基づくアクセス</b>：各役割は仕事に必要なものだけを見ます。本番環境でエンジニアに診療データは一切不要です。', run: function (a) {
        say(a, '最小権限', [f('{1} マスのうち {0} マスだけ許可、残りは閉じています。', PV_OK, PV_ROLES.length * 3), '医師と看護師：自分の担当患者だけ。', '緊急時の「ブレイク・ザ・グラス」アクセスは記録され、確認されます。']);
        paint(a, PV_ALL, PV_MX.concat(['side'])); wires(a, PV_W, []);
      }, wait: 4200 },
      { line: pvAt('- すべてのアクセスを記録し、不審なものを確認する'), say: '<b>すべてのアクセス</b>を記録し、不審なものを確認します。漏えいの多くは、好奇心やミスによる内部からです。', run: function (a) {
        say(a, 'ログを見る', ['不審な例：深夜、大量の記録、有名人の患者。', 'アラートは IT だけでなく個人情報保護の担当者にも届きます。', 'アクセスが記録されると知っている職員は、のぞき見が減ります。']);
        paint(a, PV_ALL, ['log', 'odd', 'side']); wires(a, PV_W, []);
        a.flash($('odd'));
      }, wait: 4000 },
      { line: pvAt('# ソラヘルスのインシデント（架空）', '- データベースのテスト用コピーが公開状態のクラウドバケットにあった', '- 12,000 件の記録、うち 3,000 件に診断名', '- 9 日後に外部の研究者が発見した'), say: f('ソラでは、実データの<b>テスト用コピー</b>が {0} 日間公開状態のバケットにありました：{1} 件、うち {2} 件に診断名。', PV_DAYS, num(PV_REC), num(PV_DX)), run: function (a) {
        say(a, '何がまずかったか', ['実際の患者データをテストに使っていた。', 'バケットの設定を自動で確認する仕組みがなかった。', '自社のアラートではなく、外部の人から知らされた。']);
        paint(a, PV_ALL, PV_TL.concat(['side'])); wires(a, PV_W, []);
      }, wait: 4400 },
      { line: pvAt('# 対応', '- 封じ込め → 評価 → 通知 → 原因の修正'), say: '対応は順番に進めます：<b>封じ込め</b>、評価、当局と本人への<b>通知</b>、そして原因の修正。', run: function (a) {
        say(a, '期限内に通知', ['日本：個人情報保護委員会に報告し、本人に通知します。', 'EU の GDPR：必要な場合は 72 時間以内に当局へ通知します。', '修正：テストに実データを使わず、保管先を自動チェックする。']);
        paint(a, PV_ALL, PV_RS.concat(['side'])); wires(a, PV_W, ['wr0', 'wr1', 'wr2']);
        range(3).forEach(function (k) { a.later(k * 400, function () { a.send($('r' + k), $('r' + (k + 1)), '▪'); }); });
      }, wait: 4400 },
      { line: pvAt('# まとめ', 'データは最小限、アクセスも最小限、そして漏れた日のための計画'), say: 'プライバシーは設計に組み込みます：<b>データは最小限、アクセスも最小限</b>、そして訓練済みのインシデント計画。', run: function (a) {
        say(a, 'チェックリスト', ['すべての項目に目的と削除日がある。', '役割、ログ、確認の仕組みが発売前に整っている。', 'インシデント訓練を少なくとも年 1 回行う。']);
        paint(a, PV_ALL, ['idc', 'clc', 'key', 'side', 'moral']); wires(a, PV_W, ['wk0', 'wk1']);
      }, wait: 4000 }
    ]
  });

  /* ======================= 9. AI in digital health ======================= */
  var aiCode = [
    '# 現在 AI が役立つところ',
    '- メッセージのトリアージ：患者のメッセージを緊急度で仕分ける',
    '- AI スクライブ：会話から診療記録の下書きを作る',
    '- 画像と信号：所見を示し、臨床医が確認する',
    '',
    '# ソラヘルスのトリアージ試験（架空）',
    '- 過去のメッセージ 2,000 件、本当に緊急だったのは 100 件',
    '- AI は 250 件を緊急と判定し、うち 95 件が本当に緊急',
    '- 感度 = 95 ÷ 100 = 95%、緊急 5 件を見逃し',
    '- 適合率 = 95 ÷ 250 = 38%',
    '',
    '# しきい値を選ぶ',
    '- しきい値を下げると見逃しは減り、誤警報は増える',
    '- トリアージでは、見逃しのほうが誤警報より代償が大きい',
    '',
    '# AI スクライブ',
    '- 入力の手間を省く。下書きは毎回医師が確認する',
    '- リスク：作り話の内容、誤った薬剤名',
    '',
    '# ガードレール',
    '- AI は提案し、人が判断する',
    '- 導入後も監視する：患者もデータも変わる',
    '',
    '# まとめ',
    '見逃しを数え、人を判断の輪に残し、測り続ける'
  ];
  var aiAt = finder('dh-ai', aiCode);
  var AI_N = 2000, AI_URG = 100, AI_FLAG = 250, AI_TP = 95;
  var AI_FN = AI_URG - AI_TP, AI_FP = AI_FLAG - AI_TP, AI_TN = AI_N - AI_URG - AI_FP;
  var AI_SENS = 100 * AI_TP / AI_URG, AI_PREC = 100 * AI_TP / AI_FLAG, AI_SPEC = Math.round(100 * AI_TN / (AI_N - AI_URG));
  if (AI_FN !== 5 || AI_FP !== 155 || AI_TN !== 1745 || AI_SENS !== 95 || AI_PREC !== 38 || AI_SPEC !== 92) throw new Error('dh-ai: data drifted');
  /* thresholds: [label, flagged, caught urgent, tone] */
  var AI_TH = [['厳しめ', 150, 85, 'red'], ['現行', AI_FLAG, AI_TP, 'blue'], ['緩め', 400, 99, 'green']];
  var AI_TPX = 0.6;
  AI_TH.forEach(function (t) { if (t[2] > AI_URG || t[2] > t[1]) throw new Error('dh-ai: threshold row impossible'); });
  var AI_CM = ['ch', 'rl0', 'rl1', 'cl0', 'cl1', 'tp', 'fn', 'fp', 'tn'];
  var AI_TB = ['tch'].concat(keys('tl', 3), keys('tb', 3), keys('tm', 3));
  var AI_GR = ['g0', 'g1', 'g2', 'g3'];
  var AI_ALL = ['u0', 'u1', 'u2', 'sens', 'prec', 'note', 'nt', 'side', 'moral'].concat(AI_CM, AI_TB, AI_GR);
  var AI_W = ['wg0', 'wg1', 'wg2'];
  var aiCm = function (a, show, hi) {
    mark(a, ['tp', 'fn', 'fp', 'tn'], hi);
    return ['ch', 'rl0', 'rl1', 'cl0', 'cl1'].concat(show);
  };
  S.push({
    level: 'adv', id: 'dh-ai', title: 'デジタルヘルスの AI：トリアージ、スクライブ、そして限界', pillar: 'AI', file: 'ai.md',
    tag: 'AI はメッセージの仕分けや記録の下書きができますが、<b>見逃しを数え</b>、人が判断し続ける必要があります。',
    code: aiCode.join('\n'),
    html: svg(wire($('wg0'), 'M 150 110 L 163 110', {}) + wire($('wg1'), 'M 295 110 L 308 110', {}) +
        wire($('wg2'), 'M 230 250 L 230 220 L 85 220 L 85 144', {})) +
      node('u0', 20, 60, 130, 110, 'メッセージのトリアージ', '緊急度で仕分け', 'blue') +
      node('u1', 165, 60, 130, 110, 'AI スクライブ', '診療記録の下書き', 'green') +
      node('u2', 310, 60, 130, 110, '画像と信号', '臨床医に知らせる', 'purple') +
      cap('ch', 20, 36, 420, f('ソラのトリアージ試験・過去メッセージ {0} 件', num(AI_N))) +
      I($('cl0'), 140, 66, 'AI：緊急', { w: 140, cls: C + 'axis hidden' }) +
      I($('cl1'), 290, 66, 'AI：緊急でない', { w: 140, cls: C + 'axis hidden' }) +
      lab('rl0', 20, 90, 110, 70, f('本当に緊急（{0}）', AI_URG)) +
      lab('rl1', 20, 170, 110, 70, f('緊急でない（{0}）', num(AI_N - AI_URG))) +
      node('tp', 140, 90, 140, 70, String(AI_TP), '捕捉', 'green') +
      node('fn', 290, 90, 140, 70, String(AI_FN), '見逃し', 'red') +
      node('fp', 140, 170, 140, 70, String(AI_FP), '誤警報', 'amber') +
      node('tn', 290, 170, 140, 70, num(AI_TN), '正しく除外', 'gray') +
      tag('sens', 20, 262, 420, f('感度 = {0} ÷ {1} = {2}%', AI_TP, AI_URG, AI_SENS), 'green') +
      tag('prec', 20, 306, 420, f('適合率 = {0} ÷ {1} = {2}%', AI_TP, AI_FLAG, AI_PREC), 'amber') +
      cap('tch', 20, 40, 420, '同じモデル、3 つのしきい値') +
      AI_TH.map(function (t, k) {
        return lab('tl' + k, 20, 76 + k * 92, 100, 44, t[0]) +
          bar('tb' + k, 130, 76 + k * 92, Math.round(t[1] * AI_TPX), 44, f('{0} 件を判定', t[1]), t[3], true) +
          tag('tm' + k, 130, 126 + k * 92, 200, f('緊急を {0} 件見逃し', AI_URG - t[2]), t[2] === AI_URG ? 'green' : 'red');
      }).join('') +
      card('note', 20, 40, 420, hd('診療記録の下書き（AI）') + li('5 日前から咳、発熱なし。') +
        li('<b>1 日 10 本喫煙。</b>（話していない）') + li('方針：安静、水分補給、1 週間後に再診。') + li('<b>処方：アモキシシリン</b>（医師は抗菌薬不要と説明）'), 'green') +
      tag('nt', 20, 270, 420, '4 行中 2 行が誤り：署名前に医師の確認が必須', 'red') +
      node('g0', 20, 80, 130, 64, 'AI が提案', '緊急？下書き？', 'blue') +
      node('g1', 165, 80, 130, 64, '人が判断', '看護師か医師', 'green') +
      node('g2', 310, 80, 130, 64, '患者', '医療を受ける', 'purple') +
      node('g3', 165, 250, 130, 64, '毎月監視', '見逃し、ドリフト', 'amber') +
      side() + moral('見逃しを数え、人を判断の輪に残し、測り続ける'),
    steps: [
      { line: aiAt('# 現在 AI が役立つところ', '- メッセージのトリアージ：患者のメッセージを緊急度で仕分ける', '- AI スクライブ：会話から診療記録の下書きを作る', '- 画像と信号：所見を示し、臨床医が確認する'), say: 'AI はすでに 3 か所で役立っています：<b>メッセージの仕分け</b>、<b>記録の下書き</b>、画像や信号の<b>所見の提示</b>です。', run: function (a) {
        say(a, '共通のパターン', ['AI が最初に目を通し、臨床医が確認する。', '価値は時間の節約と見落としの減少。', '診断をうたうと医療機器になることがある。']);
        paint(a, AI_ALL, ['u0', 'u1', 'u2', 'side']); wires(a, AI_W, []);
      }, wait: 3800 },
      { line: aiAt('# ソラヘルスのトリアージ試験（架空）', '- 過去のメッセージ 2,000 件、本当に緊急だったのは 100 件'), say: f('ソラは<b>過去のメッセージ {0} 件</b>でトリアージモデルを試験します。看護師は {1} 件を本当に緊急と判定していました。', num(AI_N), AI_URG), run: function (a) {
        say(a, '導入前に試験', ['正解のわかっている過去の実例を使う。', '正解は経験豊富な看護師がつける。', '実際に対応する患者に近いデータで試験する。']);
        paint(a, AI_ALL, aiCm(a, [], [])); wires(a, AI_W, []);
      }, wait: 3800 },
      { line: aiAt('- AI は 250 件を緊急と判定し、うち 95 件が本当に緊急'), say: f('AI は <b>{0}</b> 件を緊急と判定します。本当に緊急なのは {1} 件、{2} 件は誤警報です。', AI_FLAG, AI_TP, AI_FP), run: function (a) {
        say(a, '左の列', ['AI が緊急と判定したものすべて。', '誤警報は看護師の時間を使うが、誰も傷つかない。']);
        paint(a, AI_ALL, aiCm(a, ['tp', 'fp'], ['tp', 'fp'])); wires(a, AI_W, []);
      }, wait: 3800 },
      { line: aiAt('- 感度 = 95 ÷ 100 = 95%、緊急 5 件を見逃し'), say: f('<b>感度</b>は {0}%：緊急メッセージ {2} 件のうち {1} 件を捉えます。しかし<b>緊急の患者 {3} 人</b>が待たされます。', AI_SENS, AI_TP, AI_URG, AI_FN), run: function (a) {
        say(a, '最も重要な数字', ['緊急メッセージの見逃しこそ本当の危険。', '見逃した 5 件を 1 件ずつ読み、共通点を探す。', f('特異度：{0} ÷ {1} ≈ 緊急でないものの {2}% を正しく除外。', num(AI_TN), num(AI_N - AI_URG), AI_SPEC)]);
        paint(a, AI_ALL, aiCm(a, ['tp', 'fn', 'fp', 'tn', 'sens'], ['fn'])); wires(a, AI_W, []);
        a.flash($('fn'));
      }, wait: 4400 },
      { line: aiAt('- 適合率 = 95 ÷ 250 = 38%'), say: f('<b>適合率</b>は {0}%：判定のうち本当に緊急なのは約 10 件に 4 件です。看護師が判定を信頼して動ける必要があります。', AI_PREC), run: function (a) {
        say(a, '適合率が低い理由', ['緊急メッセージはまれ：全体の 5%。', 'まれな事象では、よいモデルでも誤警報が多くなる。', '正解率だけではこれが隠れる：必ず両方の数字を聞く。']);
        paint(a, AI_ALL, aiCm(a, ['tp', 'fn', 'fp', 'tn', 'sens', 'prec'], ['fp'])); wires(a, AI_W, []);
      }, wait: 4200 },
      { line: aiAt('# しきい値を選ぶ', '- しきい値を下げると見逃しは減り、誤警報は増える', '- トリアージでは、見逃しのほうが誤警報より代償が大きい'), say: '<b>しきい値</b>は選択です：多く判定すれば見逃しは減ります。トリアージでは、救急の見逃しは誤警報よりはるかに重大です。', run: function (a) {
        say(a, '臨床上の判断', [f('緩め：判定 {0} 件、見逃し {1} 件。', AI_TH[2][1], AI_URG - AI_TH[2][2]), '看護師は毎日それだけの判定に対応できるか？', 'しきい値はエンジニアだけでなく、医師と看護師が選ぶ。']);
        paint(a, AI_ALL, AI_TB.concat(['side'])); wires(a, AI_W, []);
      }, wait: 4400 },
      { line: aiAt('# AI スクライブ', '- 入力の手間を省く。下書きは毎回医師が確認する', '- リスク：作り話の内容、誤った薬剤名'), say: '<b>AI スクライブ</b>は会話から記録を下書きします。ここでは喫煙習慣を<b>作り上げ</b>、医師が否定した薬を加えました。', run: function (a) {
        say(a, 'スクライブのルール', ['まず患者が録音に同意する。', '署名の前に医師が読み、修正する。', '修正率を追う：下書きを直す頻度。']);
        paint(a, AI_ALL, ['note', 'nt', 'side']); wires(a, AI_W, []);
        a.flash($('nt'));
      }, wait: 4400 },
      { line: aiAt('# ガードレール', '- AI は提案し、人が判断する', '- 導入後も監視する：患者もデータも変わる'), say: 'ガードレール：<b>AI は提案し、人が判断する</b>。そしてチームは導入後も測り続けます。', run: function (a) {
        say(a, '導入後', ['患者、季節、言い回しが変わり、モデルはドリフトする。', '毎月サンプルで見逃しを再確認する。', '職員が誤った出力を報告できる明確な方法。']);
        paint(a, AI_ALL, AI_GR.concat(['side'])); wires(a, AI_W, AI_W);
        a.send($('g0'), $('g1'), '▪');
        a.later(700, function () { a.send($('g1'), $('g2'), '▪'); });
      }, wait: 4200 },
      { line: aiAt('# まとめ', '見逃しを数え、人を判断の輪に残し、測り続ける'), say: '医療 AI は<b>見逃し</b>で評価し、人を判断の輪に残し、稼働している間ずっと測り続けましょう。', run: function (a) {
        say(a, 'AI ベンダーへの質問', ['当院に近いデータでの感度と適合率は？', '出力を誰が、どのくらいの速さで確認する？', 'ドリフトをどう検知し、報告する？']);
        paint(a, AI_ALL, AI_GR.concat(['side', 'moral'])); wires(a, AI_W, AI_W);
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'dh-rules': {
      facts: [['SaMD', '医療機器としてのソフトウェア：ハードウェアの一部ではなく、医療目的で使われるソフト'],
        ['使用目的', '製造者が述べる製品の用途。適用されるルールを決める'],
        ['IMDRF', '国際医療機器規制当局フォーラム。そのリスク表は共通の参照枠'],
        ['個人情報保護法（APPI）', '日本の個人情報の保護に関する法律。健康データは要配慮個人情報'],
        ['GDPR の特別な種類', '健康などの機微なデータを指す EU の用語。利用の根拠が厳しい']],
      pitfalls: ['薬事チームに伝えずに、広告で医療上の効能を追加する。',
        'ビデオ基盤を「ただのソフト」と扱い、使う医師へのルールを忘れる。',
        '長い規約で一度だけ同意を取り、後から新しい目的にデータを使う。'],
      uses: ['リリースごとの機能レビュー：医療行為、機器、データ。',
        '各市場のルールをもとに、最初に参入する市場を計画する。'],
      interview: [{ q: 'ウェルネスアプリが、心拍リズムの異常の可能性を知らせるアラートを加えたいと考えています。何が変わりますか？', a: '使用目的がウェルネスから医療目的に変わるため、この機能は医療機器として規制される可能性があります。各市場で発売前に、リスク分類、臨床エビデンス、品質システム、場合によっては承認が必要です。広告文は承認された効能と一致させ、増える健康データにはプライバシーのレビューが必要です。' }]
    },
    'dh-privacy': {
      facts: [['データの最小化', '定めた目的に必要なデータだけを集め、保管する'],
        ['仮名化', '氏名を ID に置き換え、対応表は別に厳重管理する'],
        ['役割に基づくアクセス', '権限は個人ではなく職務上の役割に従う'],
        ['ブレイク・ザ・グラス', '通常の権限外で行う、記録付きの緊急アクセス'],
        ['漏えいの通知', '漏えい後、法律に従って当局と本人に知らせること']],
      pitfalls: ['実際の患者データをテスト環境にコピーする。',
        'アクセスを記録しても、ログを一度も確認しない。',
        '仮名化したデータを「匿名」と呼ぶ：まだ元に戻せる。',
        '誰も訓練していないインシデント計画を書く。'],
      uses: ['新しい健康アプリのデータモデルと権限を設計する。',
        '法務、IT、サポート、臨床責任者とインシデント訓練を行う。'],
      interview: [{ q: '公開状態のクラウドバケットに患者データを見つけました。最初の 1 時間で何をしますか？', a: 'すぐに公開アクセスを閉じ、何かを消すのではなく証拠（ログ、設定）を残します。インシデント対応を始め、責任者を決め、個人情報保護の担当者と法務に伝えます。評価を始めます：どのデータか、何人分か、どれだけの期間公開されていたか、誰かがダウンロードしたか。その評価をもとに、法定の期限内に当局と本人へ通知します。' }]
    },
    'dh-ai': {
      facts: [['感度', '本当の陽性のうちモデルが捉えた割合（真陽性 ÷ 陽性全体）'],
        ['適合率', '判定のうち正しかった割合（真陽性 ÷ 判定全体）'],
        ['特異度', '陰性のうち正しく除外された割合'],
        ['しきい値', 'モデルがケースを判定するスコアの境目'],
        ['ドリフト', '患者、データ、診療が変わるにつれてモデルの性能が変わること']],
      pitfalls: ['緊急例がまれなのに正解率だけを報告する：95% の正解率でも多くの見逃しが隠れうる。',
        '臨床医抜きでエンジニアにしきい値を決めさせる。',
        'AI が下書きした記録を読まずに署名する。',
        '導入前に一度試験して、それきりにする。'],
      uses: ['契約前にトリアージやスクライブのベンダーを評価する。',
        'クリニックで AI 機能の月次監視を立ち上げる。'],
      interview: [{ q: 'ベンダーが自社のトリアージモデルは正解率 95% だと言います。何を聞きますか？', a: '当院に近いデータでの感度と適合率を聞きます。緊急例はまれなので、見逃していても正解率は高く見えるからです。見逃した例の共通点、しきい値の決め方、誰がどのくらいの速さで判定を確認するか、導入後にベンダーがドリフトをどう監視し、問題をどう報告するかも聞きます。' }]
    }
  });
})();
