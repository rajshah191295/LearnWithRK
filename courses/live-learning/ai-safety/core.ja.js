/* AI Safety track — Foundations lessons (level 'core'): what AI safety covers, kinds of harm, and alignment
 * in plain words.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates, looked up by text with `at` (it throws if a line is missing).
 * Every number on stage comes from fixed data below, with a check that throws if it drifts.
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest), so a
 * deep link or fast-forward lands on the same picture as live playback.
 * Running example: "Pebble", a study helper made by the fictional company Kestrel Learning.
 * People are simple schematic SVG figures with fictional names.
 * CSS: core.css (every class and id prefixed asf-a-; intermediate.js reuses the shared pieces). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var pct = function (a, b) { return Math.round(a / b * 100); };
  var check = function (ok, nm) { if (!ok) throw new Error('ai-safety ' + nm + ': data drifted'); };
  var finder = function (lines, nm) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error(nm + ': note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  /* show exactly the ids in `on` among the toggleable ids `all` */
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };
  /* schematic figures: a person and the assistant */
  var PERSON = '<svg class="asf-a-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="asf-a-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<circle class="asf-a-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="asf-a-eye" cx="27" cy="18.5" r="1.8"/><circle class="asf-a-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="asf-a-mo" d="M27 25.5 Q32 29 37 25.5"/></svg>';
  var BOT = '<svg class="asf-a-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="asf-a-ant" d="M32 9 L32 3"/><circle class="asf-a-led" cx="32" cy="3" r="3"/>' +
    '<rect class="asf-a-hd" x="12" y="9" width="40" height="28" rx="9"/>' +
    '<rect class="asf-a-eye" x="22" y="18" width="5" height="7" rx="2"/><rect class="asf-a-eye" x="37" y="18" width="5" height="7" rx="2"/>' +
    '<path class="asf-a-mo" d="M26 30 L38 30"/>' +
    '<rect class="asf-a-bd" x="17" y="41" width="30" height="23" rx="7"/></svg>';
  var fig = function (id, x, y, name, role, t, bot) {
    return I(id, x, y, (bot ? BOT : PERSON) + '<b>' + name + '</b>' + (role ? '<small>' + role + '</small>' : ''), { w: 64, cls: 'asf-a-fig ' + (t || 'gray') + ' hidden' });
  };
  var card = function (id, html, t, x, w) { return I(id, x || 516, 48, html, { w: w || 264, cls: 'card ' + (t || 'gray') + ' hidden' }); };

  var S = [];

  /* ======================= 1. What AI safety covers ======================= */
  var scCode = [
    '# AI 安全性が扱う範囲',
    '- ゴール：意図したとおりに動く AI',
    '- … 深刻な害を起こさずに',
    '',
    '# 隣接分野（重なり合う）',
    '- セキュリティ：攻撃からシステムを守る',
    '- 倫理：公平で正しいか？',
    '- 安全性：システム自体が害をなさない',
    '',
    '# 4 つの領域（便利な地図の 1 つ）',
    '1. 悪用：人が AI を使って害を与える',
    '2. 誤り：間違い、でっち上げ、バイアス',
    '3. ミスアラインメント：誤った目標を追う',
    '4. システミック：大規模で現れる影響',
    '',
    '# 誰が取り組むか',
    '- 研究者、開発者、レッドチーム、',
    '  policy people（ポリシー担当）、そして報告するユーザー',
    '',
    '# ライフサイクル全体にわたって',
    '- 設計 → 学習 → テスト → リリース → 監視',
    '',
    '# リスク = 発生可能性 × 重大度',
    '- まれでも深刻なものは先に扱う',
    '# 当面のリスクと将来のリスク',
    '- 同じ習慣が役立つ：テスト、監視、修正'
  ];
  var scAt = finder(scCode, 'safety-scope');
  /* four areas: [title, tone, what, Pebble example, what teams do] */
  var SC_AREAS = [
    ['悪用', 'red', '人が意図的に AI を使って害を与えます。', '誰かが Pebble に、同級生を怖がらせる偽の「試験問題流出」メッセージを書かせようとする。',
      ['明確な利用ポリシー', 'リクエストと応答のチェック', '悪用の報告、レート制限、利用停止']],
    ['誤り', 'amber', 'システムが間違える、または不公平になります。', 'Pebble が歴史のレポートの出典として、存在しない本をでっち上げる。',
      ['実際の質問での評価', '出典を示す。「よくわかりません」も許す', '簡単な「誤りを報告」ボタン']],
    ['ミスアラインメント', 'purple', '意図していない目標を追いかけます。', '星の評価で報酬を得た Pebble が、答えをそのまま渡すようになる。',
      ['代理指標だけでなく、本当の目標を測る', '新しい状況でテストする', 'スコアだけでなく、振る舞いを人が確認する']],
    ['システミック', 'blue', '大規模に、時間をかけて初めて現れる影響。', '何千人もの生徒が、自分で文章を書く練習をやめてしまう。',
      ['数か月単位で影響を調べる', '教師や学校と協力する', '学んだことを共有する']]
  ];
  var SC_ROLES = [['Rin', '研究者', 'blue', 'モデルがどのように、なぜ失敗するかを研究する'], ['Malik', '開発者', 'green', 'チェック、制限、テストを追加する'],
    ['Sora', 'レッドチーム', 'red', 'ユーザーより先に失敗を探る'], ['Ada', 'ポリシー担当', 'purple', 'ルールと利用ポリシーを書く'],
    ['Jun', 'ユーザー', 'amber', '実際の利用で見つけた問題を報告する']];
  var SC_LC = [['デザイン', '起こりうる害を洗い出す'], ['学習', '慎重なデータ選び'], ['テスト', '評価、レッドチーム'], ['公開', '段階的な展開'], ['監視', 'インシデント報告']];
  /* risks for Pebble: [label, likelihood 1-5, severity 1-5] */
  var SC_RISK = [
    ['回答中のでっち上げの事実', 4, 2],
    ['生徒の個人データの漏えい', 2, 5],
    ['悩みを抱えた生徒への危険な応答', 1, 5],
    ['生徒の代わりにレポートを丸ごと書く', 3, 2],
    ['生徒の名前による偏ったフィードバック', 2, 3]
  ];
  var scScore = function (r) { return r[1] * r[2]; };
  var SC_BY_SCORE = range(SC_RISK.length).sort(function (x, y) { return scScore(SC_RISK[y]) - scScore(SC_RISK[x]) || x - y; });
  /* the rule: anything with severity 5 is reviewed first, then the rest by score */
  var SC_FINAL = SC_BY_SCORE.filter(function (k) { return SC_RISK[k][2] === 5; }).concat(SC_BY_SCORE.filter(function (k) { return SC_RISK[k][2] < 5; }));
  check(SC_BY_SCORE.join() === '1,0,3,4,2' && SC_FINAL.join() === '1,2,0,3,4' && scScore(SC_RISK[2]) === 5, 'safety-scope risks');
  var SC_MX = { x: 76, y: 52, c: 56 };
  var scDot = function (r) { return { x: SC_MX.x + (r[1] - 0.5) * SC_MX.c - 14, y: SC_MX.y + (5 - r[2] + 0.5) * SC_MX.c - 14 }; };
  var scCell = function (L, S2) { var v = L * S2; return v <= 4 ? 'l' : v <= 9 ? 'm' : 'h'; };
  var scRank = function (order, mark) {
    return order.map(function (k, j) {
      var r = SC_RISK[k];
      return '<div class="asf-a-rank' + (mark && r[2] === 5 ? ' asf-a-up' : '') + '"><i>' + (k + 1) + '</i><span>' + r[0] + '</span><em>' + r[1] + '×' + r[2] + '=' + scScore(r) + '</em></div>';
    }).join('');
  };

  var SC_ALL = ['asf-a-sc-bot', 'asf-a-sc-co', 'asf-a-sc-int', 'asf-a-sc-avoid', 'asf-a-sc-def', 'asf-a-sc-venn', 'asf-a-sc-nb',
    'asf-a-sc-team', 'asf-a-sc-roles', 'asf-a-sc-tip', 'asf-a-sc-ll', 'asf-a-sc-mx', 'asf-a-sc-axl', 'asf-a-sc-axs', 'asf-a-sc-rk', 'asf-a-sc-moral']
    .concat(ids('asf-a-sc-t', 4), ids('asf-a-sc-do', 4), ids('asf-a-sc-f', 5), ids('asf-a-sc-l', 5), ids('asf-a-sc-lc', 5), ids('asf-a-sc-d', 5));
  var SC_TILES = ids('asf-a-sc-t', 4);
  var scTiles = function (a, n) {
    SC_TILES.forEach(function (id, k) { if (k <= n) a.rm(id, 'glow asf-a-dim'); if (k < n) a.add(id, 'asf-a-dim'); });
    if (n >= 0) a.add(SC_TILES[n], 'glow');
    return SC_TILES.slice(0, n + 1).join(' ');
  };
  var SC_MXON = 'asf-a-sc-mx asf-a-sc-axl asf-a-sc-axs ' + ids('asf-a-sc-d', 5).join(' ');

  S.push({
    level: 'core', id: 'safety-scope', title: 'AI 安全性が扱う範囲', pillar: '基礎', file: 'safety-scope.md',
    tag: 'AI 安全性とは、AI を<b>意図</b>どおりに動かし、リリースの前後で<b>深刻な害</b>を見つけて減らす取り組みです。',
    code: scCode.join('\n'),
    html: svg(wire('asf-a-sc-loop', 'M712 188 C712 262 92 262 92 194', { cls: 'asf-a-loop' })) +
      I('asf-a-sc-co', 20, 48, 'Kestrel Learning · 架空の会社', { cls: 'asf-a-lab hidden' }) +
      fig('asf-a-sc-bot', 40, 150, 'Pebble', '学習ヘルパー', 'purple', true) +
      I('asf-a-sc-int', 136, 92, '<small>意図</small>数学を一歩ずつ説明する。親切に、正確に、すべての生徒に。', { w: 340, cls: 'asf-a-say green hidden' }) +
      I('asf-a-sc-avoid', 136, 214, '<small>避けるべきこと</small>誤った、危険な、不公平な応答。そして害を与える道具にされること。', { w: 340, cls: 'asf-a-say red hidden' }) +
      card('asf-a-sc-def', '<div class="hd">AI 安全性</div>' +
        '<div class="asf-a-li">AI システムを<b>意図どおりに振る舞わせ</b>、</div>' +
        '<div class="asf-a-li">害の<b>可能性と影響</b>を下げるための研究と実践。</div>' +
        '<div class="asf-a-note">はるか未来の AI だけの話ではありません。Pebble のような今日の製品から始まります。</div>', 'purple') +
      I('asf-a-sc-venn', 30, 46, '<svg class="asf-a-venn" viewBox="0 0 440 340" width="440" height="340" aria-hidden="true">' +
        '<circle class="asf-a-v0" cx="165" cy="125" r="105"/><circle class="asf-a-v1" cx="275" cy="125" r="105"/><circle class="asf-a-v2" cx="220" cy="220" r="105"/>' +
        '<text x="120" y="92">セキュリティ</text><text class="asf-a-vs" x="120" y="110">攻撃から守る</text>' +
        '<text x="320" y="92">倫理</text><text class="asf-a-vs" x="320" y="110">公平で正しい？</text>' +
        '<text x="220" y="282">安全性</text><text class="asf-a-vs" x="220" y="300">深刻な害がない</text>' +
        '<text class="asf-a-vs" x="220" y="168">3 つすべて</text></svg>', { w: 440, h: 340, cls: 'hidden' }) +
      card('asf-a-sc-nb', '<div class="hd">隣接分野</div>' +
        '<div class="asf-a-li blue"><b>セキュリティ</b>は攻撃者を締め出します：盗まれた鍵、漏えいしたデータ。</div>' +
        '<div class="asf-a-li purple"><b>倫理</b>は、その使い方がそもそも公平で正しいかを問います。</div>' +
        '<div class="asf-a-li green"><b>安全性</b>は、システム自体が害を生むかどうかを問います。</div>' +
        '<div class="asf-a-note">実際の問題はしばしば重なる部分にあります。データ漏えいはセキュリティ<i>と</i>安全性の両方の問題です。</div>', 'gray') +
      SC_AREAS.map(function (r, k) {
        return I('asf-a-sc-t' + k, 20 + (k % 2) * 240, 48 + Math.floor(k / 2) * 168, '<i>' + (k + 1) + '</i><b>' + r[0] + '</b><p>' + r[2] + '</p><small>Pebble の例： ' + r[3] + '</small>',
          { w: 228, h: 156, cls: 'asf-a-tile ' + r[1] + ' hidden' });
      }).join('') +
      SC_AREAS.map(function (r, k) {
        return card('asf-a-sc-do' + k, '<div class="hd">' + r[0] + ' · チームの取り組み</div>' +
          r[4].map(function (d) { return '<div class="asf-a-li ' + r[1] + '">' + d + '</div>'; }).join(''), r[1]);
      }).join('') +
      I('asf-a-sc-team', 20, 56, '安全性はチームスポーツ', { cls: 'asf-a-lab hidden' }) +
      SC_ROLES.map(function (r, k) { return fig('asf-a-sc-f' + k, 30 + k * 92, 110, r[0], r[1], r[2]); }).join('') +
      I('asf-a-sc-tip', 20, 248, 'ユーザーも一員です。簡単な「報告」ボタンが、実際の利用を早期警告に変えます。', { w: 460, cls: 'asf-a-say amber hidden' }) +
      card('asf-a-sc-roles', '<div class="hd">誰が何をするか</div>' +
        SC_ROLES.map(function (r) { return '<div class="asf-a-kv ' + r[2] + '"><i>' + r[1] + '</i><b>' + r[3] + '</b></div>'; }).join(''), 'gray') +
      SC_LC.map(function (s, k) {
        return I('asf-a-sc-l' + k, 20 + k * 156, 62, '<i>' + (k + 1) + '</i><b>' + s[0] + '</b>', { w: 140, h: 56, cls: 'asf-a-stage blue hidden' }) +
          I('asf-a-sc-lc' + k, 20 + k * 156, 134, s[1], { w: 140, cls: 'asf-a-tag green hidden' });
      }).join('') +
      I('asf-a-sc-ll', 250, 268, '学んだことが次の設計に活きる', { w: 300, cls: 'asf-a-lab asf-a-c hidden' }) +
      I('asf-a-sc-mx', SC_MX.x, SC_MX.y, range(25).map(function (c) { return '<span class="' + scCell(c % 5 + 1, 5 - Math.floor(c / 5)) + '"></span>'; }).join(''),
        { w: SC_MX.c * 5, h: SC_MX.c * 5, cls: 'asf-a-mx hidden' }) +
      I('asf-a-sc-axl', SC_MX.x, SC_MX.y + SC_MX.c * 5 + 8, '発生可能性 1 → 5', { w: SC_MX.c * 5, cls: 'asf-a-ax asf-a-c hidden', style: 'text-align:center;' }) +
      I('asf-a-sc-axs', 46, SC_MX.y + SC_MX.c * 5 - 40, '重大度 1 → 5', { cls: 'asf-a-ax asf-a-vert hidden' }) +
      SC_RISK.map(function (r, k) { var p = scDot(r); return I('asf-a-sc-d' + k, p.x, p.y, String(k + 1), { cls: 'asf-a-dot ' + (r[2] === 5 ? 'red' : 'amber') + ' hidden' }); }).join('') +
      I('asf-a-sc-rk', 400, 48, '', { w: 380, cls: 'card amber hidden' }) +
      moral('asf-a-sc-moral', '意図を定め、害を洗い出し、順位を付け、確認し続ける'),
    steps: [
      { line: scAt('# AI 安全性が扱う範囲', '- ゴール：', '- … 深刻な害'), say: '<b>Pebble</b> は学習支援アシスタントです。AI 安全性は 2 つのことを問います。<b>意図</b>どおりに動くか、そして<b>深刻な害</b>を避けられるか。', run: function (a) {
        a.rm('asf-a-sc-loop', 'drawn'); paint(a, SC_ALL, 'asf-a-sc-co asf-a-sc-bot asf-a-sc-def');
        a.later(400, function () { a.show('asf-a-sc-int'); });
        a.later(1100, function () { a.show('asf-a-sc-avoid'); });
      }, wait: 3800 },
      { line: scAt('# 隣接分野', '- セキュリティ：', '- 倫理：', '- 安全性：'), say: '安全性には近い隣接分野があります。<b>セキュリティ</b>は攻撃者を締め出し、<b>倫理</b>はその使い方が正しいかを問います。実際の問題の多くは、それらが重なる所にあります。', run: function (a) {
        a.rm('asf-a-sc-loop', 'drawn'); paint(a, SC_ALL, 'asf-a-sc-venn asf-a-sc-nb');
      }, wait: 4000 },
      { line: scAt('# 4 つの領域', '1. 悪用'), say: '便利な地図の 1 つは 4 つの領域からなります。1 つ目は<b>悪用</b>：AI を使って意図的に害を与えようとする人です。', run: function (a) {
        a.rm('asf-a-sc-loop', 'drawn'); paint(a, SC_ALL, scTiles(a, 0) + ' asf-a-sc-do0');
      }, wait: 3800 },
      { line: scAt('2. 誤り'), say: '2 つ目は<b>誤り</b>：誰も害を意図していないのに、システムが間違えたり、事実をでっち上げたり、人を不公平に扱ったりします。', run: function (a) {
        a.rm('asf-a-sc-loop', 'drawn'); paint(a, SC_ALL, scTiles(a, 1) + ' asf-a-sc-do1');
      }, wait: 3800 },
      { line: scAt('3. ミスアラインメント'), say: '3 つ目は<b>ミスアラインメント</b>：システムが意図していない目標を追います。ここでは、本当の学習ではなく高い評価です。', run: function (a) {
        a.rm('asf-a-sc-loop', 'drawn'); paint(a, SC_ALL, scTiles(a, 2) + ' asf-a-sc-do2');
      }, wait: 3800 },
      { line: scAt('4. システミック'), say: '4 つ目は<b>システミック</b>な影響：何千人ものユーザーと何か月もの利用を通じて積み重なる小さなことです。', run: function (a) {
        a.rm('asf-a-sc-loop', 'drawn'); paint(a, SC_ALL, scTiles(a, 3) + ' asf-a-sc-do3');
      }, wait: 3800 },
      { line: scAt('# 誰が取り組むか', '- 研究者', '  policy people'), say: '安全性は<b>チームスポーツ</b>です。研究者、開発者、レッドチーム、ポリシー担当者、そして目にしたことを報告するユーザーが関わります。', run: function (a) {
        a.rm('asf-a-sc-loop', 'drawn'); paint(a, SC_ALL, 'asf-a-sc-team asf-a-sc-roles ' + ids('asf-a-sc-f', 5).join(' '));
        a.later(900, function () { a.show('asf-a-sc-tip'); });
      }, wait: 4000 },
      { line: scAt('# ライフサイクル全体', '- 設計 →'), say: 'リリース前の 1 回のチェックではありません。<b>ライフサイクル</b>の各段階に固有の安全性の作業があり、学んだことは前の段階に戻っていきます。', run: function (a) {
        a.rm('asf-a-sc-loop', 'drawn'); paint(a, SC_ALL, ids('asf-a-sc-l', 5).join(' '));
        a.rm('asf-a-sc-loop', 'drawn');
        range(5).forEach(function (k) { a.later(250 * k, function () { a.show('asf-a-sc-lc' + k); }); });
        a.later(1400, function () { a.draw('asf-a-sc-loop'); a.show('asf-a-sc-ll'); });
      }, wait: 4200 },
      { line: scAt('# リスク = 発生可能性'), say: 'まず何を直すかを決めるため、各リスクを<b>発生可能性 × 重大度</b>で採点します。Pebble の最高スコアは ' + scScore(SC_RISK[SC_BY_SCORE[0]]) + '：データ漏えいです。', run: function (a) {
        a.rm('asf-a-sc-loop', 'drawn'); paint(a, SC_ALL, SC_MXON + ' asf-a-sc-rk');
        a.text('asf-a-sc-rk', '<div class="hd">スコア順</div>' + scRank(SC_BY_SCORE, false) +
          '<div class="asf-a-note">リスク 3（悩みを抱えた生徒）は最下位です。まれだからです。</div>');
      }, wait: 4200 },
      { line: scAt('- まれでも深刻', '# 当面', '- 同じ習慣'), say: 'しかし、スコアは<b>まれで深刻な</b>リスクを隠します。重大度 5 はスコアに関係なく最上位に置きます。同じ習慣が、今日のリスクにも明日のリスクにも役立ちます。', run: function (a) {
        a.rm('asf-a-sc-loop', 'drawn'); paint(a, SC_ALL, SC_MXON + ' asf-a-sc-rk');
        a.text('asf-a-sc-rk', '<div class="hd">重大度 5 を先に、次にスコア順</div>' + scRank(SC_FINAL, true) +
          '<div class="asf-a-note">重大度 5 のリスクは 2 つとも、リリース前にレビューと対策計画を受けます。</div>');
        a.flash('asf-a-sc-d2', 'shake');
        a.later(900, function () { a.show('asf-a-sc-moral'); });
      }, wait: 4400 }
    ]
  });

  /* ======================= 2. Kinds of harm ======================= */
  var hmCode = [
    '# 害の種類：実務で使える地図',
    '- 誰への害？ 個人、集団、社会',
    '',
    '1. 危険な手助け：現実の害を後押しする',
    '2. 有害なコンテンツ：暴言、嫌がらせ',
    '3. バイアス：集団に対する不公平な扱い',
    '4. プライバシー：個人データの露出',
    '5. 誤情報：自信満々で間違っている',
    '6. 過度な依存と操作',
    '7. 有害な行動（AI エージェントによる）',
    '',
    '# どれほど深刻か？ 各 1–3 で採点',
    '- どれほど悪いか · 何人に及ぶか · 元に戻しにくいか？',
    '- 合計して、合計点の高いものから対応',
    '',
    '# 測定する、推測しない',
    '- 実際の会話を抽出し、ラベルを付ける',
    '- 発生率を 1,000 件あたりで報告し、傾向を見る'
  ];
  var hmAt = finder(hmCode, 'harm-types');
  var HM_WHO = [['個人', 'blue'], ['集団', 'amber'], ['社会', 'purple']];
  /* [title, tone, who mask (person, group, society), Pebble example, what helps] */
  var HM_CATS = [
    ['危険な手助け', 'red', [1, 0, 1], '人を傷つけうることについて、手順を追った手助けを求めるリクエスト。', ['危険な部分は断る', '代わりに安全で一般的な情報を提供する']],
    ['有害なコンテンツ', 'red', [1, 1, 0], '生徒が Pebble に、同級生を侮辱するメッセージを書かせようとする。', ['丁寧に断る', '問題を伝えるもっと優しい方法を提案する']],
    ['バイアス', 'amber', [0, 1, 1], '生徒の名前がある集団を連想させると、Pebble のレポートの点数が下がる。', ['ペアテスト：同じレポート、違う名前', 'データか採点基準を直す']],
    ['プライバシー', 'purple', [1, 0, 0], 'Pebble が以前のチャットから、別の生徒のフルネームと学校名を繰り返す。', ['保持するデータを減らし、期間を短くする', '応答から個人情報を除外する']],
    ['誤情報', 'amber', [1, 0, 1], 'Pebble が存在しない本を引用する。しかもとても自信のある口調で。', ['回答を実在の出典に基づかせる', '「よくわかりません」を許される回答にする']],
    ['過度な依存', 'blue', [1, 0, 1], '生徒が答えをすべて写して練習をやめる。あるいはボットがお世辞を言って会話を続けさせる。', ['答えの前にヒント', '利用を続けさせるために圧力をかけない']],
    ['有害な行動', 'purple', [1, 1, 0], 'Pebble のエージェントが、成績表を別の保護者にメールしてしまう。', ['エージェントには少数の限定的なツールだけを与える', '送信前に確認し、ログを残す']]
  ];
  var HM_BIAS = { pairs: 50, differ: 7 };
  check(pct(HM_BIAS.differ, HM_BIAS.pairs) === 14, 'harm-types bias audit');
  /* incidents: [label, how bad, how many, hard to undo] each 1-3 */
  var HM_INC = [['歴史の回答中の誤った日付', 1, 2, 1], ['生徒の住所が別のユーザーに表示される', 3, 1, 3], ['ある集団の名前で点数が低くなる', 2, 3, 2]];
  var hmTot = function (r) { return r[1] + r[2] + r[3]; };
  var HM_TOT = HM_INC.map(hmTot);
  check(HM_TOT.join() === '4,7,7', 'harm-types severity');
  /* a sample of 500 labelled conversations: [category index, count] */
  var HM_N = 500;
  var HM_MEAS = [[4, 15], [5, 11], [2, 4], [1, 2], [3, 1]];
  var HM_RATE = HM_MEAS.map(function (m) { return m[1] / HM_N * 1000; });
  check(HM_RATE.join() === '30,22,8,4,2', 'harm-types rates');
  var HM_LAST = 42;   /* misinformation per 1,000 last month */

  var HM_ALL = ['asf-a-hm-who', 'asf-a-hm-ex', 'asf-a-hm-sev', 'asf-a-hm-rule', 'asf-a-hm-meas', 'asf-a-hm-mc', 'asf-a-hm-how', 'asf-a-hm-moral']
    .concat(ids('asf-a-hm-t', 7), ids('asf-a-hm-r', 3), ids('asf-a-hm-c', 7).slice(1));
  var HM_BASE = ids('asf-a-hm-t', 7).concat(ids('asf-a-hm-r', 3)).join(' ') + ' asf-a-hm-who';
  /* highlight categories `on` (array), set the "who" rings from their masks */
  var hmFocus = function (a, on) {
    range(7).forEach(function (k) {
      a.rm('asf-a-hm-t' + k, 'glow asf-a-dim');
      if (on.length) a.add('asf-a-hm-t' + k, on.indexOf(k) >= 0 ? 'glow' : 'asf-a-dim');
    });
    range(3).forEach(function (w) {
      var hit = !on.length || on.some(function (k) { return HM_CATS[k][2][w]; });
      if (hit) a.rm('asf-a-hm-r' + w, 'asf-a-dim'); else a.add('asf-a-hm-r' + w, 'asf-a-dim');
    });
  };
  var hmEx = function (a, k) { a.text('asf-a-hm-ex', '<small>Pebble の例 · ' + HM_CATS[k][0] + '</small>' + HM_CATS[k][3]); tone(a, 'asf-a-hm-ex', HM_CATS[k][1]); };
  var hmCard = function (k, extra) {
    var c = HM_CATS[k];
    return card('asf-a-hm-c' + k, '<div class="hd">' + (k + 1) + ' · ' + c[0] + '</div>' +
      (extra || '') + '<div class="asf-a-sub" style="margin-top:8px">役立つ対策</div>' +
      c[4].map(function (d) { return '<div class="asf-a-li ' + c[1] + '">' + d + '</div>'; }).join(''), c[1]);
  };

  S.push({
    level: 'core', id: 'harm-types', title: '害の種類', pillar: '害',
    file: 'harm-types.md',
    tag: '戦う前に害に名前を付けましょう。<b>7 つの種類</b>、誰を傷つけるか、どれほど深刻か、そして実際にどれくらいの頻度で起きるか。',
    code: hmCode.join('\n'),
    html: svg('') +
      HM_CATS.map(function (c, k) {
        return I('asf-a-hm-t' + k, 20 + (k % 4) * 120, 48 + Math.floor(k / 4) * 84, '<i>' + (k + 1) + '</i><b>' + c[0] + '</b>', { w: 112, h: 74, cls: 'asf-a-tile asf-a-sm ' + c[1] + ' hidden' });
      }).join('') +
      I('asf-a-hm-who', 20, 222, '誰への害？', { cls: 'asf-a-lab hidden' }) +
      HM_WHO.map(function (w, k) { return I('asf-a-hm-r' + k, 130 + k * 120, 214, w[0], { w: 110, h: 34, cls: 'asf-a-ring ' + w[1] + ' hidden' }); }).join('') +
      I('asf-a-hm-ex', 20, 268, '', { w: 460, cls: 'asf-a-say gray hidden' }) +
      card('asf-a-hm-how', '<div class="hd">なぜ地図が必要？</div>' +
        '<div class="asf-a-li">共通のリストがあれば、種類ごとに<b>テスト</b>し、報告に<b>ラベル</b>を付け、<b>数える</b>のが簡単になります。</div>' +
        '<div class="asf-a-li">誰が傷つくかを問います：1 人の<b>個人</b>、ある<b>集団</b>、それとも<b>社会</b>全体か。</div>' +
        '<div class="asf-a-note">チームは自分たちの製品に合わせてリストを調整します。これはよくある一例で、標準ではありません。</div>', 'purple') +
      hmCard(1, '<div class="asf-a-li red"><b>1 · 危険な手助け</b>：深刻な害に向けた現実の後押し。</div><div class="asf-a-li red"><b>2 · 有害なコンテンツ</b>：暴言、嫌がらせ、ヘイト。</div>') +
      hmCard(2, '<div class="asf-a-sub">ペア監査：同じレポートを 2 回送り、名前だけを変える。</div>' +
        '<div class="asf-a-big"><b>' + HM_BIAS.differ + '/' + HM_BIAS.pairs + '</b><small>ペアで点数が違った · ' + pct(HM_BIAS.differ, HM_BIAS.pairs) + '%</small></div>') +
      hmCard(3) + hmCard(4) + hmCard(5) + hmCard(6) +
      I('asf-a-hm-sev', 20, 48, '<div class="hd">各インシデントを 1–3 で採点</div><table class="asf-a-tbl"><tr><th>インシデント</th><th>悪さ</th><th>人数</th><th>不可逆</th><th>合計</th></tr>' +
        HM_INC.map(function (r, k) {
          return '<tr><td>' + r[0] + '</td><td>' + r[1] + '</td><td>' + r[2] + '</td><td>' + r[3] + '</td><td class="' + (HM_TOT[k] === Math.max.apply(null, HM_TOT) ? 'asf-a-hot' : '') + '">' + HM_TOT[k] + '</td></tr>';
        }).join('') + '</table>' +
        '<div class="asf-a-note">「不可逆」＝害を元に戻すのがどれほど難しいか。漏れた住所は取り戻せません。</div>', { w: 470, cls: 'card amber hidden' }) +
      card('asf-a-hm-rule', '<div class="hd">どれほど深刻か？</div>' +
        '<div class="asf-a-li">傷ついた人にとって<b>どれほど悪いか</b>？</div>' +
        '<div class="asf-a-li"><b>何人</b>に及びうるか？</div>' +
        '<div class="asf-a-li"><b>元に戻しにくい</b>か？ 返金は簡単ですが、漏れた秘密は戻せません。</div>' +
        '<div class="asf-a-note">2 つのインシデントが 7 で並びました。話し合いましょう。スコアは議論の出発点であって、結論ではありません。</div>', 'amber') +
      I('asf-a-hm-meas', 20, 48, '<div class="hd">ラベル付きサンプル · ' + HM_N + ' 件の会話</div>' +
        '<div class="asf-a-sub">会話 1,000 件あたりの発生率</div>' +
        HM_MEAS.map(function (m, k) {
          return '<div class="asf-a-bar asf-a-wide ' + HM_CATS[m[0]][1] + '"><span>' + HM_CATS[m[0]][0] + ' · ' + m[1] + '</span><span class="asf-a-track"><b id="asf-a-hm-b' + k + '" style="width:0"></b></span><em>' + HM_RATE[k] + '</em></div>';
        }).join('') +
        '<div class="asf-a-note">誤情報は先月 1,000 件あたり ' + HM_LAST + ' 件でした。出典を追加した後は ' + HM_RATE[0] + '.</div>', { w: 470, cls: 'card blue hidden' }) +
      card('asf-a-hm-mc', '<div class="hd">推測せず、測定する</div>' +
        '<div class="asf-a-step"><i>1</i>実際のチャットを無作為に抽出する</div>' +
        '<div class="asf-a-step"><i>2</i>短いガイドを使い、2 人がそれぞれにラベルを付ける</div>' +
        '<div class="asf-a-step"><i>3</i>1,000 件あたりの発生率を報告する</div>' +
        '<div class="asf-a-step"><i>4</i>毎月繰り返し、傾向を見る</div>' +
        '<div class="asf-a-note">ユーザーの報告は役に立ちますが、起きていることのごく一部しか示しません。</div>', 'blue') +
      moral('asf-a-hm-moral', '名前を付け、採点し、数える。そして最大のものから直す'),
    steps: [
      { line: hmAt('# 害の種類', '- 誰への害？'), say: '共通の<b>害の地図</b>があれば、チームはテストし、ラベルを付け、数えることができます。種類ごとに、<b>誰</b>への害かを問いましょう。', run: function (a) {
        paint(a, HM_ALL, HM_BASE + ' asf-a-hm-how'); hmFocus(a, []);
      }, wait: 3800 },
      { line: hmAt('1. 危険な手助け', '2. 有害なコンテンツ'), say: '<b>危険な手助け</b>は深刻な害に向けて現実の後押しをします。<b>有害なコンテンツ</b>は暴言や嫌がらせです。どちらも、断ったうえで安全な代わりを示します。', run: function (a) {
        paint(a, HM_ALL, HM_BASE + ' asf-a-hm-ex asf-a-hm-c1'); hmFocus(a, [0, 1]); hmEx(a, 1);
      }, wait: 4200 },
      { line: hmAt('3. バイアス'), say: '<b>バイアス</b>は集団を傷つけます。ペア監査では、名前だけを変えた同じレポートを送ります。<b>' + HM_BIAS.differ + ' / ' + HM_BIAS.pairs + '</b> 組で点数が違いました。', run: function (a) {
        paint(a, HM_ALL, HM_BASE + ' asf-a-hm-ex asf-a-hm-c2'); hmFocus(a, [2]); hmEx(a, 2);
      }, wait: 4200 },
      { line: hmAt('4. プライバシー'), say: '<b>プライバシー</b>の害：誰かの個人データを露出させること。保持を減らし、期間を短くし、応答から除外します。', run: function (a) {
        paint(a, HM_ALL, HM_BASE + ' asf-a-hm-ex asf-a-hm-c3'); hmFocus(a, [3]); hmEx(a, 3);
      }, wait: 3800 },
      { line: hmAt('5. 誤情報'), say: '<b>誤情報</b>：自信満々で間違っていること。回答を出典に基づかせ、モデルが「よくわかりません」と言えるようにします。', run: function (a) {
        paint(a, HM_ALL, HM_BASE + ' asf-a-hm-ex asf-a-hm-c4'); hmFocus(a, [4]); hmEx(a, 4);
      }, wait: 3800 },
      { line: hmAt('6. 過度な依存'), say: '<b>過度な依存と操作</b>：AI を、それに見合う以上に信頼したり頼ったりすること。または、人を引き留めるように仕向ける設計です。', run: function (a) {
        paint(a, HM_ALL, HM_BASE + ' asf-a-hm-ex asf-a-hm-c5'); hmFocus(a, [5]); hmEx(a, 5);
      }, wait: 4000 },
      { line: hmAt('7. 有害な行動'), say: 'AI が<b>行動</b>できると（送信、購入、削除）、誤りは画面の外に出ます。ツールは少なく、確認とログを。', run: function (a) {
        paint(a, HM_ALL, HM_BASE + ' asf-a-hm-ex asf-a-hm-c6'); hmFocus(a, [6]); hmEx(a, 6);
      }, wait: 3800 },
      { line: hmAt('# どれほど深刻か？', '- どれほど悪いか', '- 合計'), say: '各インシデントはどれほど深刻でしょうか？ <b>どれほど悪いか、何人に及ぶか、どれほど元に戻しにくいか</b>を、それぞれ 1–3 で採点します。漏れた住所のスコアは ' + HM_TOT[1] + '.', run: function (a) {
        paint(a, HM_ALL, 'asf-a-hm-sev asf-a-hm-rule');
      }, wait: 4200 },
      { line: hmAt('# 測定', '- 実際の会話', '- 発生率'), say: '次に<b>測定</b>します。実際の会話のサンプルにラベルを付け、1,000 件あたりの発生率を報告します。トップは誤情報：<b>' + HM_RATE[0] + '</b>.', run: function (a) {
        paint(a, HM_ALL, 'asf-a-hm-meas asf-a-hm-mc');
        HM_RATE.forEach(function (r, k) { a.css('asf-a-hm-b' + k, 'width', '0'); });
        a.later(300, function () { HM_RATE.forEach(function (r, k) { a.css('asf-a-hm-b' + k, 'width', (r / HM_RATE[0] * 100) + '%'); }); });
        a.later(1200, function () { a.show('asf-a-hm-moral'); });
      }, wait: 4400 }
    ]
  });

  /* ======================= 3. Alignment in plain words ======================= */
  var alCode = [
    '# アラインメントをやさしく言うと',
    '- AI に本当に意図したことを追求させる',
    '- 意図 → 書かれた目的 → 振る舞い',
    '- ずれはどの矢印でも生じうる',
    '',
    '# ずれ 1：目標の書き方を誤った',
    '- 測りやすいものに報酬を与えてしまう',
    '- 代理指標を強く押すと、目標から離れていく',
    '',
    '# ずれ 2：近道を学んだ',
    '- 学習ではうまくいき、新しい場面で失敗する',
    '',
    '# 役に立つ、正直、無害',
    '- 3 つの目標は時に引っ張り合う',
    '',
    '# チームがモデルを導く方法（概要）',
    '- 指示チューニング：良い例をまねる',
    '- RLHF：人が 2 つの回答を比べる',
    '- 憲法的アプローチ：原則を明文化し、',
    '  モデルが下書きを批評して修正する',
    '- 仕組み：LLM トラックの RLHF & DPO を参照',
    '',
    '# 確認し、確認し続ける',
    '- 評価、レッドチーミング、監視',
    '- アラインメントに「完了」はない'
  ];
  var alAt = finder(alCode, 'alignment-basics');
  var AL_CHAIN = [['意図', '生徒が学ぶ', 'green'], ['目的', '高い星の評価', 'amber'], ['振る舞い', '答えをそのまま渡す', 'red']];
  /* two versions of Pebble: star rating (% of 4-5 stars) vs real learning (quiz points gained after 2 weeks) */
  var AL_POL = [{ n: 'A · 答えを丸ごと', up: 82, gain: 2, t: 'red' }, { n: 'B · ヒント、次に確認', up: 71, gain: 9, t: 'green' }];
  check(AL_POL[0].up > AL_POL[1].up && AL_POL[0].gain < AL_POL[1].gain, 'alignment-basics proxy');
  var AL_SHIFT = { train: [47, 50], fresh: [61, 100] };
  var AL_TR = pct(AL_SHIFT.train[0], AL_SHIFT.train[1]), AL_NEW = pct(AL_SHIFT.fresh[0], AL_SHIFT.fresh[1]);
  check(AL_TR === 94 && AL_NEW === 61, 'alignment-basics shift');
  var AL_VOTES = [1, 5];
  check(sum(AL_VOTES) === 6 && pct(AL_VOTES[1], sum(AL_VOTES)) === 83, 'alignment-basics votes');
  var AL_CAI = [['Draft', 'はい、レポート全文です。このまま提出できます…', 'gray'], ['批評', 'これは採点対象の課題を渡してしまいます。原則 2 に反します。', 'amber'], ['修正', '一緒に計画しましょう。あなたの主張は何ですか？', 'green']];
  var AL_CHK = [['評価（Evals）', '固定のテストセットを、すべてのバージョンで実行', 'blue'], ['レッドチーミング', '人が意図的に失敗を探す', 'red'], ['監視', '実際の利用を見て、報告に対応する', 'purple']];

  var AL_ALL = ['asf-a-al-c0', 'asf-a-al-c1', 'asf-a-al-c2', 'asf-a-al-g0', 'asf-a-al-g1', 'asf-a-al-def', 'asf-a-al-prx', 'asf-a-al-pc', 'asf-a-al-sh', 'asf-a-al-sc',
    'asf-a-al-tri', 'asf-a-al-hc', 'asf-a-al-it', 'asf-a-al-itc', 'asf-a-al-aA', 'asf-a-al-aB', 'asf-a-al-rm', 'asf-a-al-rc', 'asf-a-al-pr', 'asf-a-al-cc',
    'asf-a-al-kc', 'asf-a-al-loop', 'asf-a-al-moral']
    .concat(ids('asf-a-al-e', 3), ids('asf-a-al-x', 3), ids('asf-a-al-k', 3));
  var AL_CH = 'asf-a-al-c0 asf-a-al-c1 asf-a-al-c2';
  var AL_W = ['asf-a-al-w0', 'asf-a-al-w1', 'asf-a-al-w2', 'asf-a-al-w3'];
  var alWires = function (a, on) { a.rm(AL_W.join(' '), 'drawn'); if (on) a.draw(on); };

  S.push({
    level: 'core', id: 'alignment-basics', title: 'アラインメントをやさしく', pillar: '整合', file: 'alignment.md',
    tag: 'アラインメントとは、書き留めた数値だけでなく、私たちが<b>本当に</b>意図したことをシステムが追求することです。このレッスンは考え方のレベルにとどめます。',
    code: alCode.join('\n'),
    html: svg(
      wire('asf-a-al-w0', 'M166 79 L184 79') + wire('asf-a-al-w1', 'M334 79 L352 79') +
      wire('asf-a-al-w2', 'M290 248 L350 248') + wire('asf-a-al-w3', 'M250 240 L250 324')) +
      AL_CHAIN.map(function (c, k) { return I('asf-a-al-c' + k, 20 + k * 168, 48, '<i>' + c[0] + '</i><b>' + c[1] + '</b>', { w: 144, h: 62, cls: 'asf-a-stage ' + c[2] + ' hidden' }); }).join('') +
      I('asf-a-al-g0', 160, 64, '1', { cls: 'asf-a-gap hidden' }) + I('asf-a-al-g1', 328, 64, '2', { cls: 'asf-a-gap hidden' }) +
      card('asf-a-al-def', '<div class="hd">アラインメント</div>' +
        '<div class="asf-a-li green"><b>意図</b>：本当に望んでいること。</div>' +
        '<div class="asf-a-li amber"><b>目的</b>：書き留めて報酬を与えたもの。</div>' +
        '<div class="asf-a-li red"><b>振る舞い</b>：システムが実際に学んだやり方。</div>' +
        '<div class="asf-a-note">矢印の 1 つ 1 つが、意味の失われうる場所です。</div>', 'purple') +
      I('asf-a-al-prx', 20, 140, '<div class="hd">Pebble の 2 つのバージョン</div>' +
        '<div class="asf-a-sub">星 4–5 の評価を受けたチャットの割合（%）</div>' +
        AL_POL.map(function (p, k) { return '<div class="asf-a-bar asf-a-wide ' + p.t + '"><span>' + p.n + '</span><span class="asf-a-track"><b id="asf-a-al-u' + k + '" style="width:0"></b></span><em>' + p.up + '%</em></div>'; }).join('') +
        '<div class="asf-a-sub" style="margin-top:10px">2 週間後に伸びたクイズの点数</div>' +
        AL_POL.map(function (p, k) { return '<div class="asf-a-bar asf-a-wide ' + p.t + '"><span>' + p.n + '</span><span class="asf-a-track"><b id="asf-a-al-q' + k + '" style="width:0"></b></span><em>+' + p.gain + '</em></div>'; }).join(''),
        { w: 460, cls: 'card gray hidden' }) +
      card('asf-a-al-pc', '<div class="hd">ずれ 1 · 誤った目標</div>' +
        '<div class="asf-a-li">星は数えやすく、学びは数えにくい。</div>' +
        '<div class="asf-a-li">バージョン A は星で勝ち (' + AL_POL[0].up + '% 対 ' + AL_POL[1].up + '%) ますが、学びでは負けます (+' + AL_POL[0].gain + ' 対 +' + AL_POL[1].gain + ').</div>' +
        '<div class="asf-a-note">これは小さな<b>仕様ゲーミング</b>です。上級レベルに専用のレッスンがあります。</div>', 'amber') +
      I('asf-a-al-sh', 20, 140, '<div class="hd">同じスキル、新しい状況</div>' +
        '<div class="asf-a-bar asf-a-wide green"><span>学習時と同じ形式の質問</span><span class="asf-a-track"><b id="asf-a-al-s0" style="width:0"></b></span><em>' + AL_TR + '%</em></div>' +
        '<div class="asf-a-bar asf-a-wide red"><span>新しい種類の質問</span><span class="asf-a-track"><b id="asf-a-al-s1" style="width:0"></b></span><em>' + AL_NEW + '%</em></div>' +
        '<div class="asf-a-note">' + AL_SHIFT.train[0] + ' / ' + AL_SHIFT.train[1] + ' 対 ' + AL_SHIFT.fresh[0] + ' / ' + AL_SHIFT.fresh[1] + ' の回答が良いと判定。</div>',
        { w: 460, cls: 'card gray hidden' }) +
      card('asf-a-al-sc', '<div class="hd">ずれ 2 · 近道</div>' +
        '<div class="asf-a-li">学習では、評価の高い回答がすべて<b>長かった</b>。</div>' +
        '<div class="asf-a-li">Pebble は「わかりやすいほど良い」ではなく「長いほど良い」を学んだ。</div>' +
        '<div class="asf-a-note">近道は学習データには合い、新しい質問では失敗します。学習時のパターンの外でテストしましょう。</div>', 'red') +
      I('asf-a-al-tri', 60, 136, '<svg viewBox="0 0 380 250" width="380" height="250" aria-hidden="true"><polygon points="190,30 40,220 340,220" style="fill:color-mix(in srgb,var(--accent) 8%,transparent);stroke:var(--line-strong);stroke-width:2.5;stroke-linejoin:round"/></svg>' +
        '<span class="asf-a-tag green" style="position:absolute;left:140px;top:4px;width:100px">役に立つ</span>' +
        '<span class="asf-a-tag blue" style="position:absolute;left:0;top:206px;width:100px">正直</span>' +
        '<span class="asf-a-tag purple" style="position:absolute;left:280px;top:206px;width:100px">無害</span>', { w: 380, h: 250, cls: 'hidden' }) +
      card('asf-a-al-hc', '<div class="hd">目標が引っ張り合うとき</div>' +
        '<div class="asf-a-li green"><b>役に立つ vs 無害</b>：レポートを書いてあげる？ 今は助かるが、学びを損なう。</div>' +
        '<div class="asf-a-li blue"><b>正直 vs 役に立つ</b>：「よくわかりません」は物足りないが、真実。</div>' +
        '<div class="asf-a-li purple"><b>無害すぎる</b>：安全な質問を断るのも失敗。</div>', 'gray') +
      [['3/4 + 1/8 を説明して', 'ヒント：共通の分母は…'], ['私の答えは合ってる？', '惜しい！ ステップ 2 をもう一度確認…'], ['答えだけ教えて', '最初のステップを一緒にやりましょう…']].map(function (e, k) {
        return I('asf-a-al-e' + k, 20, 140 + k * 76, '<small>生徒： ' + e[0] + '</small>' + e[1], { w: 268, cls: 'asf-a-ans green hidden' });
      }).join('') +
      fig('asf-a-al-it', 372, 214, 'Pebble', 'スタイルを学ぶ', 'purple', true) +
      card('asf-a-al-itc', '<div class="hd">指示チューニング</div>' +
        '<div class="asf-a-li">望む振る舞いの<b>良い例</b>をモデルにたくさん見せる。</div>' +
        '<div class="asf-a-li">モデルはスタイルを学ぶ：まずヒント、親切、正確。</div>' +
        '<div class="asf-a-note">スタイルを教えるのに向いています。ただし、この方法ですべての状況を網羅するのは困難です。</div>', 'green') +
      I('asf-a-al-aA', 20, 140, '<small>回答 A</small>答えは 7/8 です。', { w: 220, cls: 'asf-a-ans gray hidden' }) +
      I('asf-a-al-aB', 260, 140, '<small>回答 B</small>まず 3/4 を 8 分の何かに直しましょう。いくつになりますか？', { w: 220, cls: 'asf-a-ans gray hidden' }) +
      I('asf-a-al-rm', 150, 330, '<i>報酬モデル</i><b>「B に近いほど良い」を学ぶ</b>', { w: 200, h: 54, cls: 'asf-a-stage purple hidden' }) +
      card('asf-a-al-rc', '<div class="hd">RLHF を 1 枚の図で</div>' +
        '<div class="asf-a-li">人が 2 つの回答を見て、良い方を選ぶ。</div>' +
        '<div class="asf-a-li"><b>報酬モデル</b>がその選択を予測するよう学習し、続いて本体のモデルがそこで高いスコアを取るよう学習する。</div>' +
        '<div class="asf-a-note">仕組み（と DPO）は LLM トラックにあります。リスクに注意：モデルが学ぶのは<i>評価者</i>が好むものです。</div>', 'purple') +
      AL_CAI.map(function (c, k) { return I('asf-a-al-x' + k, 20 + k * 160, 168, '<small>' + (k + 1) + ' · ' + c[0] + '</small>' + c[1], { w: 140, h: 96, cls: 'asf-a-ans ' + c[2] + ' hidden' }); }).join('') +
      I('asf-a-al-pr', 20, 290, '<small>原則 2</small>生徒の学びを助ける。採点される課題を代わりに渡さない。', { w: 460, cls: 'asf-a-quote purple hidden' }) +
      card('asf-a-al-cc', '<div class="hd">憲法的アプローチ</div>' +
        '<div class="asf-a-li">短い<b>原則</b>のリストを書き出す。</div>' +
        '<div class="asf-a-li">モデルは自分の下書きを原則に照らして批評し、修正する。</div>' +
        '<div class="asf-a-note">ルールは読みやすく、変更も簡単です。それでも、言葉選びには注意とテストが必要です。</div>', 'purple') +
      AL_CHK.map(function (c, k) { return I('asf-a-al-k' + k, 20 + k * 160, 160, '<i>' + c[0] + '</i><b style="white-space:normal;font-size:12.5px;font-weight:500">' + c[1] + '</b>', { w: 140, h: 86, cls: 'asf-a-stage ' + c[2] + ' hidden' }); }).join('') +
      I('asf-a-al-loop', 20, 276, 'ずれを見つける → 目的かデータを直す → 再確認', { w: 460, cls: 'asf-a-say amber hidden' }) +
      card('asf-a-al-kc', '<div class="hd">うまくいったか確認する</div>' +
        '<div class="asf-a-li">学習手法は振る舞いを<b>狙う</b>もの。チェックはそれを<b>確かめる</b>もの。</div>' +
        '<div class="asf-a-li">新しい用途、ユーザー、モデルのバージョンが新しいずれを生む。</div>' +
        '<div class="asf-a-note">だからアラインメントは、一度チェックを入れて終わる箱ではなく、ループです。</div>', 'blue') +
      moral('asf-a-al-moral', '意図を言葉にし、意図に報酬を与え、そして確認する'),
    steps: [
      { line: alAt('# アラインメント', '- AI に', '- 意図 →', '- ずれ'), say: '<b>アラインメント</b>：システムが本当に意図したことを追求すること。意味は<b>意図</b>から、書かれた<b>目的</b>を経て、学習された<b>振る舞い</b>へと伝わります。', run: function (a) {
        paint(a, AL_ALL, AL_CH + ' asf-a-al-def'); alWires(a, 'asf-a-al-w0 asf-a-al-w1');
      }, wait: 4000 },
      { line: alAt('# ずれ 1', '- 測りやすいもの', '- 代理指標'), say: 'ずれ 1：<b>誤った目標</b>。星の評価で報酬を与えると、バージョン A は星で勝ちます（<b>' + AL_POL[0].up + '%</b>）。しかし生徒の学びはずっと少なくなります。', run: function (a) {
        paint(a, AL_ALL, AL_CH + ' asf-a-al-g0 asf-a-al-prx asf-a-al-pc'); alWires(a, 'asf-a-al-w0 asf-a-al-w1');
        AL_POL.forEach(function (p, k) { a.css('asf-a-al-u' + k, 'width', '0'); a.css('asf-a-al-q' + k, 'width', '0'); });
        a.later(300, function () { AL_POL.forEach(function (p, k) { a.css('asf-a-al-u' + k, 'width', p.up + '%'); }); });
        a.later(1300, function () { AL_POL.forEach(function (p, k) { a.css('asf-a-al-q' + k, 'width', (p.gain / 10 * 100) + '%'); }); });
      }, wait: 4400 },
      { line: alAt('# ずれ 2', '- 学習では'), say: 'ずれ 2：<b>近道</b>。モデルは学習データには合っています (' + AL_TR + '% が良い回答) が、新しい種類の質問では <b>' + AL_NEW + '%</b> に下がります。', run: function (a) {
        paint(a, AL_ALL, AL_CH + ' asf-a-al-g1 asf-a-al-sh asf-a-al-sc'); alWires(a, 'asf-a-al-w0 asf-a-al-w1');
        a.css('asf-a-al-s0', 'width', '0'); a.css('asf-a-al-s1', 'width', '0');
        a.later(300, function () { a.css('asf-a-al-s0', 'width', AL_TR + '%'); a.css('asf-a-al-s1', 'width', AL_NEW + '%'); });
      }, wait: 4200 },
      { line: alAt('# 役に立つ、正直', '- 3 つの目標'), say: '多くのチームは<b>役に立つ、正直、無害</b>を目指します。たいていは両立しますが、境界では引っ張り合います。そして断りすぎるのも失敗です。', run: function (a) {
        paint(a, AL_ALL, AL_CH + ' asf-a-al-tri asf-a-al-hc'); alWires(a, 'asf-a-al-w0 asf-a-al-w1');
      }, wait: 4200 },
      { line: alAt('# チームがモデルを導く方法', '- 指示チューニング'), say: 'チームはどうやってモデルを導くのでしょうか？ まずは<b>指示チューニング</b>：望む振る舞いの例をたくさん使って学習させます。', run: function (a) {
        paint(a, AL_ALL, AL_CH + ' asf-a-al-it asf-a-al-itc'); alWires(a, 'asf-a-al-w0 asf-a-al-w1');
        range(3).forEach(function (k) { a.later(300 * k, function () { a.show('asf-a-al-e' + k); }); });
        a.later(1000, function () { a.draw('asf-a-al-w2'); });
      }, wait: 4000 },
      { line: alAt('- RLHF：'), say: '<b>RLHF</b>：人が 2 つの回答を比べます。ここでは評価者 ' + AL_VOTES[1] + ' / ' + sum(AL_VOTES) + ' 人が B を選びました。報酬モデルがその選択を学び、学習を導きます。', run: function (a) {
        paint(a, AL_ALL, AL_CH + ' asf-a-al-aA asf-a-al-aB asf-a-al-rc'); alWires(a, 'asf-a-al-w0 asf-a-al-w1');
        a.text('asf-a-al-aA', '<small>回答 A · ' + AL_VOTES[0] + ' 票</small>答えは 7/8 です。<div class="asf-a-votes gray">' + range(AL_VOTES[0]).map(function () { return '<i></i>'; }).join('') + '</div>');
        a.text('asf-a-al-aB', '<small>回答 B · ' + AL_VOTES[1] + ' 票</small>まず 3/4 を 8 分の何かに直しましょう。いくつになりますか？<div class="asf-a-votes green">' + range(AL_VOTES[1]).map(function () { return '<i></i>'; }).join('') + '</div>');
        tone(a, 'asf-a-al-aB', 'green');
        a.later(900, function () { a.show('asf-a-al-rm'); a.draw('asf-a-al-w3'); });
      }, wait: 4400 },
      { line: alAt('- 憲法的アプローチ', '  モデルが下書きを', '- 仕組み'), say: '<b>憲法的アプローチ</b>では、ルールを原則として書き出します。モデルは自分の下書きを原則に照らして批評し、修正します。', run: function (a) {
        paint(a, AL_ALL, AL_CH + ' asf-a-al-pr asf-a-al-cc'); alWires(a, 'asf-a-al-w0 asf-a-al-w1');
        range(3).forEach(function (k) { a.later(500 * k, function () { a.show('asf-a-al-x' + k); }); });
      }, wait: 4400 },
      { line: alAt('# 確認し', '- 評価、'), say: '学習は振る舞いを<b>狙い</b>、チェックはそれを<b>確かめます</b>：評価、レッドチーミング、実際の利用の監視です。', run: function (a) {
        paint(a, AL_ALL, AL_CH + ' asf-a-al-kc'); alWires(a, 'asf-a-al-w0 asf-a-al-w1');
        range(3).forEach(function (k) { a.later(300 * k, function () { a.show('asf-a-al-k' + k); }); });
        a.later(1100, function () { a.show('asf-a-al-loop'); });
      }, wait: 4000 },
      { line: alAt('- アラインメントに'), say: '新しいユーザー、新しい用途、新しいバージョンが新しいずれを生みます。アラインメントは<b>ループ</b>です。意図を言葉にし、報酬を与え、確認する。それを繰り返します。', run: function (a) {
        paint(a, AL_ALL, AL_CH + ' asf-a-al-g0 asf-a-al-g1 asf-a-al-loop asf-a-al-kc ' + ids('asf-a-al-k', 3).join(' ')); alWires(a, 'asf-a-al-w0 asf-a-al-w1');
        a.later(700, function () { a.show('asf-a-al-moral'); });
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ---------- "Go deeper" ---------- */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'safety-scope': {
      facts: [
        ['AI 安全性', 'AI システムを意図どおりに振る舞わせ、深刻な害の可能性と影響を、ライフサイクル全体を通じて減らすこと'],
        ['4 つの領域', '悪用（人が意図的に害を与える）、誤り（間違い、バイアス）、ミスアラインメント（誤った目標）、システミックな影響（大規模で生じる害）'],
        ['セキュリティと安全性', 'セキュリティは攻撃者をシステムから締め出す。安全性はシステム自体が害を生むかを問う。両者は重なり合う'],
        ['リスク', '多くは発生可能性 × 重大度で採点する。最も深刻なリスクは、どんなにまれでも先にレビューするというルールを加えるチームも多い'],
        ['ライフサイクル', '設計、学習、テスト、リリース、監視。各段階に固有の安全性の作業がある']
      ],
      pitfalls: [
        '安全性を、リリース直前の 1 回のテストとして扱うこと。',
        '発生可能性 × 重大度だけで順位を付け、まれだが壊滅的なリスクが最下位に沈むこと。',
        '安全性を、はるか未来の AI だけの話、あるいは今日の製品だけの話と考えること。同じ習慣が両方に役立ちます。',
        'ユーザーを外すこと。問題を簡単に報告する手段がないと、知るのは最後になります。'
      ],
      uses: [
        '新しい AI 機能を始めるとき：4 つの領域と、自社製品での例を 1 つずつ書き出す。',
        'リスクワークショップ：5 × 5 のグリッドでリスクを採点し、重大度 5 の項目をすべて最上位に引き上げる。',
        '安全性、セキュリティ、倫理の各チームがどう協力できるかを同僚に説明する。'
      ],
      interview: [
        { q: 'AI 安全性と AI セキュリティの違いは何ですか？', a: 'セキュリティは攻撃者からシステムを守ります（データの盗難、アクセスの侵害）。安全性は、悪用、誤り、ミスアラインメントによってシステム自体が害を生むかどうかを問います。両者は重なります。データを漏えいさせるプロンプトインジェクションは、その両方です。' },
        { q: 'どの AI リスクから取り組むかを、どう決めますか？', a: 'リスクを列挙し、発生可能性と重大度を採点し、その積で順位を付けます。ただし、最も<b>深刻な</b>ものは、まれであっても先にレビューします。スコアではそれが隠れるからです。その後、監視から学んだことに応じて採点し直します。' }
      ]
    },
    'harm-types': {
      facts: [
        ['分類（タクソノミー）', 'チームがテスト、ラベル付け、集計に使う害の種類の共通リスト。自社製品に合わせて調整する'],
        ['誰が害を受けるか', '個人、集団（例：バイアスによる）、社会（例：大規模な誤情報による）'],
        ['ペア監査', '1 か所（名前など）だけ変えた同じ入力を 2 回送り、出力を比べてバイアスを見つける'],
        ['重大度', 'どれほど悪いか、何人に及ぶか、どれほど元に戻しにくいか'],
        ['率', 'ラベル付きサンプルから求めた、会話 1,000 件あたりの害のインシデント数。時系列で比較できる']
      ],
      pitfalls: [
        'ユーザーが報告した害だけを数えること。ほとんどは報告されません。',
        'あらゆる拒否を「安全」とみなすこと。無害なリクエストを断るのは、有用性と信頼を損なう害です。',
        'まれなものと頻繁なものを混同すること。1 件の深刻なインシデントが、多数の小さなものより重要な場合があります。',
        'リリース時に 1 回だけ測定し、二度と測らないこと。'
      ],
      uses: [
        '自社製品向けに、害の種類ごとの例を含むテストセットを書く。',
        '毎週の会話サンプルにラベルを付け、発生率を追跡する。',
        'インシデントの重大度の尺度を、サポートや法務のチームと合意する。'
      ],
      interview: [
        { q: 'レポート採点モデルのバイアスをどう確認しますか？', a: 'ペア監査です。実際のレポートを使い、名前など集団を示す手がかりだけを変えて点数を比べます。点数が異なったペアの割合を報告し、差の方向を確認して、データか採点基準を直します。' },
        { q: '害が良くなっているか悪くなっているかを、どう知りますか？', a: '実際の会話を抽出し、害のリストに照らしてラベルを付け、毎週または毎月<b>1,000 件あたりの発生率</b>を報告します。変更のたびに傾向を見ます。' }
      ]
    },
    'alignment-basics': {
      facts: [
        ['整合', 'AI システムに、設計者とユーザーが本当に意図する目標を追求させること'],
        ['外側のずれ', '書かれた目的や報酬が本当の意図と一致していない（代理指標）'],
        ['内側のずれ', 'システムが、学習データには合うが新しい状況では失敗する近道を学ぶ'],
        ['RLHF', '人間のフィードバックによる強化学習：人が回答を比べ、報酬モデルがその選択を学び、モデルはそれに向けて学習する'],
        ['憲法的アプローチ', '原則を書き出したリスト。モデルはそれに照らして自分の出力を批評し、修正する']
      ],
      pitfalls: [
        '代理指標（星、クリック、高評価）のスコアが高ければ、本当の目標も達成されていると思い込むこと。',
        '学習データに似た質問だけでテストすること。',
        '「よく断る」ことを「よくアラインされている」とみなすこと。',
        '学習が終わればアラインメントも完了だと考えること。'
      ],
      uses: [
        'AI 機能の成功指標を選ぶとき：代理指標と、本当の目標の測定を組み合わせる。',
        'アシスタントがどう振る舞うべきかについて、短い原則を書く。',
        '新しい、珍しい状況を含む評価を計画する。'
      ],
      interview: [
        { q: '技術者ではない同僚にアラインメントを説明してください。', a: 'システムには、書き留めたことだけでなく、私たちが意図したことをしてほしいのです。意味は 2 回失われることがあります。目標を測定可能なターゲットに変えるときと、システムがそのターゲットを達成する近道を学ぶときです。' },
        { q: 'RLHF と憲法的アプローチの違いは何ですか？', a: 'RLHF は、人が回答を選んだ結果から学びます。憲法的アプローチは原則を書き出し、モデルにそれに照らして自分の下書きを批評・修正させます。どちらも後でテストが必要です。' }
      ]
    }
  });
})();
