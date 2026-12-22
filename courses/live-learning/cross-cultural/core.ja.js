/* Cross-Cultural Collaboration track — Foundations (level 'core'): culture dimensions (Hofstede, Erin Meyer's
 * Culture Map), high- vs low-context communication (Edward T. Hall), direct vs indirect feedback.
 * Stage is 800 x 450 px. The right panel is a NOTES panel (lang: 'notes'); each step highlights the note
 * line(s) it illustrates, looked up by text with `at` (it throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest), so a
 * deep link or fast-forward lands on the same picture as live playback.
 * People are simple schematic SVG figures with fictional names; positions on scales are personal styles
 * chosen for the example, not labels for any country. CSS: core.css (every class and id prefixed cc1-). */
(function () {
  'use strict';
  var I = LL.item;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };

  /* at('text a', 'text b') -> index (or array of indexes) of the first note line containing each text */
  var finder = function (lines, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error(name + ': note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };

  /* show exactly the ids in `on` (space separated) among the toggleable ids `all` */
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };

  /* ---- a person: head, body, eyes, three mouths (ok / happy / sad), optional tie ---- */
  var FIG = '<svg class="cc1-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="cc1-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<path class="cc1-tie" d="M32 40 L28.5 46 L32 58 L35.5 46 Z"/>' +
    '<circle class="cc1-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="cc1-eye" cx="27" cy="18.5" r="1.8"/><circle class="cc1-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="cc1-mo cc1-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="cc1-mo cc1-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="cc1-mo cc1-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b><small>' + (role || '') + '</small>', { w: 64, cls: 'cc1-fig ' + (cls || 'gray') + ' hidden' });
  };
  var mood = function (a, id, m) { a.rm(id, 'cc1-hap cc1-sad'); if (m) a.add(id, 'cc1-' + m); };
  /* speech bubble; tail: bl / br (down-left / down-right); th = thought bubble */
  var bub = function (id, x, y, w, tail, cls) { return I(id, x, y, '', { w: w, cls: 'cc1-bub cc1-' + tail + ' ' + (cls || 'gray') + ' hidden' }); };

  var S = [];

  /* ======================= 1. Culture Dimensions ======================= */
  var cdCode = [
    '# 文化の次元',
    '文化：集団が身につける共通の習慣',
    'Hofstede：「心のソフトウェア」',
    '大半は隠れている（氷山のように）',
    '',
    '# Hofstede の 6 つの次元',
    '- 権力格差：上下関係をどこまで受け入れるか',
    '- 個人主義 vs 集団主義',
    '- 不確実性の回避：ルールを求める度合い',
    '- 動機づけ：達成 vs 生活の質',
    '- 長期志向 vs 短期志向',
    '- 快楽 vs 抑制',
    '',
    '# Erin Meyer のカルチャーマップ：8 つの指標',
    '- コミュニケーション · 評価 · 説得',
    '- Leading · Deciding · Trusting（リーダーシップ · 決断 · 信頼）',
    '- 反対意見 · スケジューリング',
    '',
    '# 位置は相対的',
    '- 同じ人でも：ある人には「直接的」、別の人には「間接的」',
    '- 自分のスタイルをラベルではなく相手と比べる',
    '',
    '# 個人ではなく平均',
    '- 次元が表すのは集団の平均',
    '- 個人差は集団の中でも大きい',
    '',
    '# 上手に使う',
    '- モデルは最初の仮説として扱い、その後で尋ねる',
    '- まず自分を位置づける：自分はどこにいる？'
  ];
  var cdAt = finder(cdCode, 'culture-dimensions');

  var CD_HOF = [
    ['権力格差', '不平等な力関係をどこまで受け入れるか', 'purple'],
    ['個人主義', '「私」優先か「私たち」優先か', 'blue'],
    ['不確実性の回避', '曖昧さへの耐性 vs ルールの必要性', 'amber'],
    ['動機づけ', '勝利と達成 vs 生活の質', 'green'],
    ['長期志向', '伝統と今 vs 未来と貯蓄', 'blue'],
    ['快楽', '人生を自由に楽しむ vs 抑制を保つ', 'amber']
  ];
  var CD_MEYER = [
    ['コミュニケーション', 'ローコンテクスト', 'ハイコンテクスト'],
    ['評価', '否定的なフィードバックが直接的', '否定的なフィードバックが間接的'],
    ['説得', '原則優先', '応用優先'],
    ['リーダーシップ', '平等主義', '階層主義'],
    ['意思決定', '合意型', 'トップダウン'],
    ['信頼', 'タスクベース', '関係ベース'],
    ['反対意見', '公開の議論', '公開の議論を避ける'],
    ['スケジューリング', '直線的な時間', '柔軟な時間']
  ];
  if (CD_HOF.length !== 6 || CD_MEYER.length !== 8) throw new Error('culture-dimensions: model data');

  /* one "evaluating" scale, 0 = very direct, 10 = very indirect; personal styles for the example */
  var CD_SX = 60, CD_SW = 680;
  var cdPx = function (v) { return CD_SX + v * CD_SW / 10; };
  var CD_PEOPLE = [
    ['Ravi', 'プロダクトリード', 1.5, 'blue'],
    ['Mia', 'デザイナー', 5, 'green'],
    ['Aiko', 'エンジニア', 8.5, 'purple']
  ];
  if (!(CD_PEOPLE[0][2] < CD_PEOPLE[1][2] && CD_PEOPLE[1][2] < CD_PEOPLE[2][2])) throw new Error('culture-dimensions: scale data');

  /* two groups as bell curves on the same scale; one person from group A sits past group B's average */
  var CD_GA = 3.5, CD_GB = 6.5, CD_SD = 1.5, CD_LENA = 7.2, CD_BASE = 330, CD_PEAK = 150;
  if (!(CD_LENA > CD_GB && CD_GB - CD_GA === 3)) throw new Error('culture-dimensions: curve data');
  var cdCurve = function (mu) {
    var pts = [];
    for (var v = 0; v <= 10.0001; v += 0.25) {
      var y = CD_BASE - CD_PEAK * Math.exp(-Math.pow(v - mu, 2) / (2 * CD_SD * CD_SD));
      pts.push((pts.length ? 'L' : 'M') + cdPx(v).toFixed(1) + ' ' + y.toFixed(1));
    }
    return pts.join(' ');
  };
  var cdLenaY = CD_BASE - CD_PEAK * Math.exp(-Math.pow(CD_LENA - CD_GA, 2) / (2 * CD_SD * CD_SD));

  var CD_ALL = ['cc1-d-team', 'cc1-d-ice', 'cc1-d-under', 'cc1-d-def', 'cc1-d-meyer', 'cc1-d-scale', 'cc1-d-vr', 'cc1-d-va',
    'cc1-d-same', 'cc1-d-curves', 'cc1-d-gal', 'cc1-d-gbl', 'cc1-d-lena', 'cc1-d-avg', 'cc1-d-tips', 'cc1-d-pd0', 'cc1-d-pd1', 'cc1-d-moral']
    .concat(ids('cc1-d-p', 3), ids('cc1-d-h', 6));
  var CD_TEAM = 'cc1-d-team cc1-d-p0 cc1-d-p1 cc1-d-p2 cc1-d-def cc1-d-ice';
  var CD_TILES = ids('cc1-d-h', 6).join(' ');
  var cdPeople = function (a, onScale) {
    CD_PEOPLE.forEach(function (p, k) {
      if (onScale) a.move('cc1-d-p' + k, cdPx(p[2]) - 32, 128); else a.move('cc1-d-p' + k, 40 + k * 130, 104);
      mood(a, 'cc1-d-p' + k, null);
    });
  };
  var cdTile = function (a, k) { a.rm(ids('cc1-d-h', 6), 'cc1-on cc1-dim'); if (k >= 0) { a.add(ids('cc1-d-h', 6), 'cc1-dim'); a.rm('cc1-d-h' + k, 'cc1-dim'); a.add('cc1-d-h' + k, 'cc1-on'); } };

  S.push({
    level: 'core', id: 'culture-dimensions', title: '文化の次元', pillar: 'モデル', file: 'culture-map.md',
    tag: 'Hofstede の次元と Erin Meyer の<b>カルチャーマップ</b>。集団の<b>傾向</b>を示す便利な地図であり、個人に貼るラベルではありません。',
    code: cdCode.join('\n'),
    html:
      I('cc1-d-team', 20, 44, 'NovaWorks · 1 つのプロジェクトチーム、3 つの国', { w: 400, cls: 'cc1-strip hidden' }) +
      CD_PEOPLE.map(function (p, k) { return fig('cc1-d-p' + k, 40 + k * 130, 104, p[0], p[1], p[3]); }).join('') +
      I('cc1-d-def', 20, 236, '<div class="hd">文化 =</div><div class="cc1-p">集団が<b>身につける</b>共通の習慣、価値観、期待' +
        ' — Geert Hofstede はこれを「心のソフトウェア」と呼びました。</div>', { w: 390, cls: 'card blue hidden' }) +
      I('cc1-d-ice', 440, 64, '<svg class="cc1-ice" viewBox="0 0 330 320" aria-hidden="true">' +
        '<rect class="cc1-sea" x="0" y="86" width="330" height="234" rx="12"/>' +
        '<path class="cc1-berg" d="M130 86 L150 26 L172 14 L196 44 L214 86 Z"/>' +
        '<path class="cc1-berg cc1-deep" d="M130 86 L214 86 L268 150 L292 236 L240 306 L104 310 L46 246 L66 150 Z"/>' +
        '<line class="cc1-wl" x1="0" y1="86" x2="330" y2="86"/></svg>' +
        '<div class="cc1-iset cc1-itop"><b>目に見える</b>言語 · 食べ物 · 服装 · あいさつ</div>' +
        '<div class="cc1-iset cc1-ibot" id="cc1-d-under"><b>水面下に隠れている</b>' +
        '<span>上下関係の捉え方</span><span>フィードバックの伝え方</span><span>時間と締め切り</span>' +
        '<span>信頼の築き方</span><span>反対意見の伝え方</span></div>', { w: 330, h: 320, cls: 'cc1-iceitem hidden' }) +
      CD_HOF.map(function (h, k) {
        return I('cc1-d-h' + k, 20 + (k % 3) * 260, 60 + Math.floor(k / 3) * 92, '<b>' + h[0] + '</b><small>' + h[1] + '</small>',
          { w: 240, h: 78, cls: 'cc1-tile ' + h[2] + ' hidden' });
      }).join('') +
      I('cc1-d-pd0', 20, 254, '<div class="hd">権力格差が小さい（多くの場合）</div>' +
        '<div class="cc1-org cc1-flat"><i></i><i></i><i></i><i></i></div>' +
        '<div class="cc1-li">CEO にもファーストネームで呼びかける</div><div class="cc1-li">若手も会議で上司に異を唱える</div>',
        { w: 370, cls: 'card green hidden' }) +
      I('cc1-d-pd1', 410, 254, '<div class="hd">権力格差が大きい（多くの場合）</div>' +
        '<div class="cc1-org cc1-tall"><i></i><i></i><i></i></div>' +
        '<div class="cc1-li">肩書きや地位に敬意を示す</div><div class="cc1-li">懸念は上司を通して伝える</div>',
        { w: 370, cls: 'card purple hidden' }) +
      I('cc1-d-meyer', 20, 56, '<div class="hd">Erin Meyer · The Culture Map（2014） · 8 つの指標</div>' + CD_MEYER.map(function (m) {
        return '<div class="cc1-mrow"><b>' + m[0] + '</b><span class="cc1-ml">' + m[1] + '</span><i class="cc1-mbar"></i><span class="cc1-mr">' + m[2] + '</span></div>';
      }).join(''), { w: 760, cls: 'card purple hidden' }) +
      I('cc1-d-scale', CD_SX, 230, '<i class="cc1-sbar"></i>' + CD_PEOPLE.map(function (p) {
        return '<i class="cc1-sdot ' + p[3] + '" style="left:' + (p[2] * CD_SW / 10) + 'px"></i>';
      }).join('') + '<span class="cc1-sl">◀ 否定的なフィードバックがより直接的</span><span class="cc1-sr">より間接的 ▶</span>',
        { w: CD_SW, h: 50, cls: 'cc1-scale hidden' }) +
      bub('cc1-d-vr', 20, 50, 320, 'th', 'blue') +
      bub('cc1-d-va', 500, 50, 250, 'th', 'purple') +
      I('cc1-d-same', 180, 302, 'Mia は変わっていない。変わったのは見る側の視点だけ', { w: 440, cls: 'cc1-tag amber hidden' }) +
      I('cc1-d-curves', 0, 0, '<svg class="cc1-crv" viewBox="0 0 800 400" width="800" height="400" aria-hidden="true">' +
        '<path class="cc1-ca" d="' + cdCurve(CD_GA) + '"/><path class="cc1-cb" d="' + cdCurve(CD_GB) + '"/>' +
        '<line class="cc1-axis" x1="' + CD_SX + '" y1="' + CD_BASE + '" x2="' + (CD_SX + CD_SW) + '" y2="' + CD_BASE + '"/>' +
        '<line class="cc1-mean cc1-ma" x1="' + cdPx(CD_GA) + '" y1="' + (CD_BASE - CD_PEAK) + '" x2="' + cdPx(CD_GA) + '" y2="' + CD_BASE + '"/>' +
        '<line class="cc1-mean cc1-mb" x1="' + cdPx(CD_GB) + '" y1="' + (CD_BASE - CD_PEAK) + '" x2="' + cdPx(CD_GB) + '" y2="' + CD_BASE + '"/>' +
        '</svg><span class="cc1-axl" style="left:' + CD_SX + 'px;top:' + (CD_BASE + 8) + 'px">◀ より直接的</span>' +
        '<span class="cc1-axl cc1-axr" style="left:' + (CD_SX + CD_SW - 200) + 'px;top:' + (CD_BASE + 8) + 'px">より間接的 ▶</span>',
        { w: 800, h: 400, cls: 'cc1-curves hidden' }) +
      I('cc1-d-gal', cdPx(CD_GA) - 80, CD_BASE - CD_PEAK - 30, 'グループ A の平均', { w: 160, cls: 'cc1-cl blue hidden' }) +
      I('cc1-d-gbl', cdPx(CD_GB) - 80, CD_BASE - CD_PEAK - 30, 'グループ B の平均', { w: 160, cls: 'cc1-cl purple hidden' }) +
      I('cc1-d-lena', cdPx(CD_LENA) - 8, cdLenaY - 8, '<i></i><span>Lena · グループ A</span>', { w: 16, h: 16, cls: 'cc1-pin hidden' }) +
      I('cc1-d-avg', 20, 50, '各曲線 = 1 つのグループに属する多くの人', { w: 340, cls: 'cc1-tag gray hidden' }) +
      I('cc1-d-tips', 130, 96, '<div class="hd">地図を上手に使う</div>' +
        '<div class="cc1-li"><b>①</b> モデルは最初の仮説。その後で本人に<b>尋ねる</b></div>' +
        '<div class="cc1-li"><b>②</b> まず<b>自分</b>を位置づける：各指標で自分はどこにいる？</div>' +
        '<div class="cc1-li"><b>③</b> ラベルではなく、お互いの<b>差</b>を見る</div>' +
        '<div class="cc1-li"><b>④</b> 「多くの場合」「多くの人」と言い、「全員」「いつも」とは言わない</div>', { w: 540, cls: 'card green hidden' }) +
      moral('cc1-d-moral', '文化モデルが表すのは集団。目の前の人には直接尋ねる'),
    steps: [
      { line: cdAt('# 文化の次元', '文化：集団', 'Hofstede：「心の'), say: 'Ravi、Mia、Aiko は、3 つの国にまたがる 1 つのチームで働いています。それぞれが、育つ中や職場で<b>身につけた</b>習慣を持ち込みます。', run: function (a) {
        cdPeople(a, false);
        paint(a, CD_ALL, CD_TEAM);
      }, wait: 3400 },
      { line: cdAt('大半は隠れている'), say: '文化は<b>氷山</b>のようなものです。食べ物やあいさつは見えやすい一方、上下関係、フィードバック、時間の捉え方は水面下に隠れています。', run: function (a) {
        cdPeople(a, false);
        paint(a, CD_ALL, CD_TEAM + ' cc1-d-under');
        a.flash('cc1-d-under');
      }, wait: 3800 },
      { line: cdAt('# Hofstede の 6 つ', '- 個人主義', '- 不確実性', '- 動機づけ', '- 長期', '- 快楽'), say: 'Geert Hofstede は多くの国の仕事に関する価値観を比較し、集団ごとに違いが出やすい<b>6 つの次元</b>を示しました。', run: function (a) {
        cdTile(a, -1);
        paint(a, CD_ALL, CD_TILES);
        range(6).forEach(function (k) { a.later(120 * k, function () { a.flash('cc1-d-h' + k); }); });
      }, wait: 3800 },
      { line: cdAt('- 権力格差'), say: '<b>権力格差</b>とは、権力の不平等をどこまで受け入れるかです。上司への話し方や、会議で誰が発言するかに影響します。', run: function (a) {
        cdTile(a, 0);
        paint(a, CD_ALL, CD_TILES + ' cc1-d-pd0 cc1-d-pd1');
      }, wait: 4000 },
      { line: cdAt('# Erin Meyer の', '- コミュニケーション', '- Leading', '- 反対意見'), say: 'Erin Meyer の<b>カルチャーマップ</b>は仕事向けに作られています。コミュニケーションの取り方からスケジュールの立て方まで、<b>8 つの指標</b>があります。', run: function (a) {
        paint(a, CD_ALL, 'cc1-d-meyer');
      }, wait: 4000 },
      { line: cdAt('# 位置は相対的', '- 同じ人でも'), say: '<b>評価</b>の指標で見ると、Ravi には Mia が間接的に見え、Aiko には同じ Mia がかなり直接的に見えます。', run: function (a) {
        cdPeople(a, true);
        a.text('cc1-d-vr', 'Ravi：「Mia は遠回しすぎる。はっきり言ってよ！」');
        a.text('cc1-d-va', 'Aiko：「Mia はずいぶんはっきり言うね。」');
        paint(a, CD_ALL, 'cc1-d-p0 cc1-d-p1 cc1-d-p2 cc1-d-scale cc1-d-vr cc1-d-va');
        mood(a, 'cc1-d-p1', 'sad');
      }, wait: 4000 },
      { line: cdAt('- 自分のスタイルを'), say: 'Mia は変わっていません。大切なのは 2 人のスタイルの<b>差</b>であり、ラベルが示す「あるべき」位置ではありません。', run: function (a) {
        cdPeople(a, true);
        a.text('cc1-d-vr', 'Ravi：「Mia は遠回しすぎる。はっきり言ってよ！」');
        a.text('cc1-d-va', 'Aiko：「Mia はずいぶんはっきり言うね。」');
        paint(a, CD_ALL, 'cc1-d-p0 cc1-d-p1 cc1-d-p2 cc1-d-scale cc1-d-vr cc1-d-va cc1-d-same');
      }, wait: 3800 },
      { line: cdAt('# 個人ではなく平均', '- 次元が表すのは', '- 個人差は'), say: 'スコアが表すのは<b>平均</b>です。曲線は大きく重なっています。より直接的なグループ A に属する Lena は、グループ B の平均よりも間接的です。', run: function (a) {
        paint(a, CD_ALL, 'cc1-d-curves cc1-d-gal cc1-d-gbl cc1-d-avg');
        a.later(900, function () { a.show('cc1-d-lena'); a.flash('cc1-d-lena'); });
      }, wait: 4400 },
      { line: cdAt('# 上手に使う', '- モデルは', '- まず自分を'), say: '地図は<b>最初の仮説</b>として使います。自分を位置づけ、差を確認し、相手がどう働きたいかを<b>尋ねます</b>。', run: function (a) {
        paint(a, CD_ALL, 'cc1-d-tips');
      }, wait: 3800 },
      { say: '文化モデルが表すのは<b>集団</b>です。目の前の人は違うかもしれません。', run: function (a) {
        paint(a, CD_ALL, 'cc1-d-tips cc1-d-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 2. High vs Low Context ======================= */
  var hlCode = [
    '# ハイコンテクストとローコンテクスト',
    'Edward T. Hall（1976）：',
    '意味はどこにあるのか？',
    '',
    '# ローコンテクストなスタイル',
    '- 意味は言葉の中にある',
    '- はっきり言い、要点を繰り返す',
    '- 文書に残す',
    '',
    '# ハイコンテクストなスタイル',
    '- 意味は口調、沈黙、これまでの経緯にもある',
    '- 行間を読む',
    '- 日本語：空気を読む（kuuki wo yomu）',
    '',
    '# スタイルが出会うとき',
    '- 「それは少し難しいかもしれません…」',
    '- ローコンテクストな聞き手：難しいが、可能',
    '- 本当の意味：いいえ、できません',
    '',
    '# 自分がローコンテクストなら',
    '- さりげないサインや間に耳を傾ける',
    '- オープンな質問をする（人前ではなく個別に）',
    '',
    '# 自分がハイコンテクストなら',
    '- 混成チームでは、よりはっきり言う',
    '',
    '# チームの習慣',
    '- 混成チーム？ ローコンテクストを基本にする',
    '- 決定事項を文書でまとめる'
  ];
  var hlAt = finder(hlCode, 'high-low-context');
  /* share of the meaning carried by the words vs by the context, per person (percent) */
  var HL_BARS = [['Leo', 80, 'blue'], ['Aiko', 30, 'purple']];
  HL_BARS.forEach(function (b) { if (!(b[1] > 0 && b[1] < 100)) throw new Error('high-low-context: bar data'); });
  if (!(HL_BARS[0][1] - HL_BARS[1][1] === 50)) throw new Error('high-low-context: bar data');
  /* the deadline story: asked for the 15th, possible on the 22nd */
  var HL_ASK = 15, HL_REAL = 22;
  if (HL_REAL - HL_ASK !== 7) throw new Error('high-low-context: date data');
  var HL_SIGNALS = [
    ['「それは少し難しいかもしれません。」', '多くの場合：無理、または深刻な問題'],
    ['「検討します。」', '多くの場合：おそらくやらない'],
    ['長い沈黙、返事なし', '多くの場合：まだ口にしていない懸念'],
    ['「わかりますが…」', '多くの場合：反対です']
  ];
  var HL_ALL = ['cc1-c-title', 'cc1-c-leo', 'cc1-c-aiko', 'cc1-c-bl', 'cc1-c-ba', 'cc1-c-bars', 'cc1-c-b0', 'cc1-c-b1',
    'cc1-c-tl', 'cc1-c-ta', 'cc1-c-miss', 'cc1-c-sig', 'cc1-c-recap', 'cc1-c-moral'];
  var HL_BASE = 'cc1-c-title cc1-c-leo cc1-c-aiko';
  var hlBars = function (a, n) {
    HL_BARS.forEach(function (b, k) {
      a.css('cc1-c-w' + k, 'width', (k < n ? b[1] : 0) + '%');
      a.css('cc1-c-x' + k, 'width', (k < n ? 100 - b[1] : 0) + '%');
    });
  };
  var hlMood = function (a, l, k) { mood(a, 'cc1-c-leo', l); mood(a, 'cc1-c-aiko', k); };

  S.push({
    level: 'core', id: 'high-low-context', title: 'ハイコンテクストとローコンテクスト', pillar: 'コミュニケーション', file: 'context.md',
    tag: '意味は<b>言葉</b>の中にあるのか、その周りにあるのか。Hall のハイコンテクスト・ローコンテクストのスタイルと、その橋渡しの方法を学びます。',
    code: hlCode.join('\n'),
    html:
      I('cc1-c-title', 20, 44, '意味はどこにあるのか？ · Edward T. Hall', { w: 420, cls: 'cc1-strip hidden' }) +
      fig('cc1-c-leo', 60, 266, 'Leo', 'プロジェクトマネージャー', 'blue cc1-mgr') +
      fig('cc1-c-aiko', 330, 266, 'Aiko', 'リードエンジニア', 'purple') +
      bub('cc1-c-bl', 20, 150, 270, 'bl', 'blue') +
      bub('cc1-c-ba', 300, 150, 270, 'bl', 'purple') +
      I('cc1-c-bars', 590, 60, '<div class="hd">意味を運ぶもの…</div>' + HL_BARS.map(function (b, k) {
        return '<div class="cc1-brow"><span>' + b[0] + '</span><div class="cc1-stack"><i class="cc1-w" id="cc1-c-w' + k + '">' + b[1] + '%</i>' +
          '<i class="cc1-x" id="cc1-c-x' + k + '">' + (100 - b[1]) + '%</i></div></div>';
      }).join('') + '<div class="cc1-key"><i class="cc1-kw"></i>言葉 <i class="cc1-kx"></i>コンテクスト</div>', { w: 190, cls: 'card gray hidden' }) +
      I('cc1-c-b0', 590, 200, '<span class="chip blue">明示的</span><span class="chip blue">正確</span><span class="chip blue">文書</span>', { w: 190, cls: 'cc1-chips hidden' }) +
      I('cc1-c-b1', 590, 266, '<span class="chip purple">口調</span><span class="chip purple">沈黙</span><span class="chip purple">経緯</span>', { w: 190, cls: 'cc1-chips hidden' }) +
      bub('cc1-c-tl', 20, 96, 270, 'th', 'blue') +
      I('cc1-c-ta', 300, 96, '', { w: 360, cls: 'cc1-tag purple hidden' }) +
      I('cc1-c-miss', 20, 96, 'The ' + HL_ASK + 'th：何も納品されず、双方ががっかり', { w: 550, cls: 'cc1-tag red hidden' }) +
      I('cc1-c-sig', 450, 56, '<div class="hd">さりげないサイン · よくある本当の意味</div>' + HL_SIGNALS.map(function (s) {
        return '<div class="cc1-sg"><b>' + s[0] + '</b><span>→ ' + s[1] + '</span></div>';
      }).join(''), { w: 330, cls: 'card amber hidden' }) +
      I('cc1-c-recap', 450, 64, '<div class="hd">✉ 文書でのまとめ · 通話後に送信</div>' +
        '<div class="cc1-li"><b>決定：</b>リリースは ' + HL_REAL + '日に変更（当初の予定は ' + HL_ASK + '日）</div>' +
        '<div class="cc1-li"><b>理由：</b>テストデータの到着が遅れる</div>' +
        '<div class="cc1-li"><b>担当：</b>Aiko · <b>途中確認：</b>18 日</div>' +
        '<div class="cc1-li">漏れはありませんか？ 返信をお願いします。</div>', { w: 330, cls: 'card green hidden' }) +
      moral('cc1-c-moral', '混成チームでは、はっきり言う。そして言われないことに耳を傾ける'),
    steps: [
      { line: hlAt('# ハイコンテクストとローコンテクスト', 'Edward T. Hall', '意味はどこに'), say: '人類学者の Edward T. Hall は、シンプルな問いを立てました。人が話すとき、<b>意味はどこにあるのか</b>？', run: function (a) {
        hlBars(a, 0); hlMood(a, null, null);
        paint(a, HL_ALL, HL_BASE + ' cc1-c-bars');
      }, wait: 3200 },
      { line: hlAt('# ローコンテクストなスタイル', '- 意味は言葉の中にある', '- はっきり言い', '- 文書に残す'), say: 'Leo は<b>ローコンテクスト</b>なスタイルです。意味の約 ' + HL_BARS[0][1] + '% が言葉の中にあります。はっきり言い、それから文書に残します。', run: function (a) {
        hlBars(a, 1); hlMood(a, null, null);
        a.text('cc1-c-bl', '「はっきり言います。リリースは ' + HL_ASK + '日です。メールで確認してもらえますか？」');
        paint(a, HL_ALL, HL_BASE + ' cc1-c-bars cc1-c-bl cc1-c-b0');
      }, wait: 3800 },
      { line: hlAt('# ハイコンテクストなスタイル', '- 意味は口調', '- 行間を', '- 日本語：空気'), say: 'Aiko のスタイルはより<b>ハイコンテクスト</b>です。口調、間、共有してきた経緯が意味の多くを運びます。日本ではこれを「空気を読む」と言います。', run: function (a) {
        hlBars(a, 2); hlMood(a, null, null);
        a.text('cc1-c-ba', '<span class="cc1-jp">空気を読む</span> kuuki wo yomu<small>言われないことに気づく</small>');
        paint(a, HL_ALL, HL_BASE + ' cc1-c-bars cc1-c-ba cc1-c-b0 cc1-c-b1');
      }, wait: 4000 },
      { line: hlAt('# スタイルが出会うとき', '- 「それは少し', '- ローコンテクストな聞き手', '- 本当の意味：いいえ'), say: 'Leo は ' + HL_ASK + '日を求めます。Aiko は「少し難しいかもしれません」と答えます。Leo には<b>可能</b>と聞こえましたが、Aiko の本意は<b>無理</b>でした。', run: function (a) {
        hlBars(a, 2); hlMood(a, 'hap', null);
        a.text('cc1-c-ba', '「期日の ' + HL_ASK + '日は…少し難しいかもしれません。」');
        a.text('cc1-c-tl', 'Leo の心の声：「難しいけど可能なんだ。よかった！」');
        a.text('cc1-c-ta', 'Aiko の本意：「期日の ' + HL_ASK + '日には間に合いません。」');
        paint(a, HL_ALL, HL_BASE + ' cc1-c-ba cc1-c-tl cc1-c-ta');
      }, wait: 4400 },
      { line: hlAt('- 本当の意味：いいえ'), say: '誰もうそをついておらず、誰も不注意ではありませんでした。2 つのスタイルが出会い、その間で<b>本当のメッセージが失われた</b>のです。', run: function (a) {
        hlBars(a, 2); hlMood(a, 'sad', 'sad');
        paint(a, HL_ALL, HL_BASE + ' cc1-c-miss');
      }, wait: 3600 },
      { line: hlAt('# 自分がローコンテクストなら', '- さりげないサイン', '- オープンな質問'), say: 'Leo に必要なスキル：<b>さりげないサイン</b>に気づき、「はい」を迫らずに、個別にオープンな質問をすること。', run: function (a) {
        hlMood(a, null, null);
        a.text('cc1-c-bl', '「期日が ' + HL_ASK + '日だと何が難しいですか？ 何日なら安心ですか？」');
        paint(a, HL_ALL, HL_BASE + ' cc1-c-sig cc1-c-bl');
      }, wait: 4200 },
      { line: hlAt('# 自分がハイコンテクストなら', '- 混成チームでは'), say: 'Aiko に必要なスキル：混成チームでは、要点を<b>よりはっきり</b>言うこと。何ができず、何ならできるのかを伝えます。', run: function (a) {
        hlMood(a, null, null);
        a.text('cc1-c-bl', '「期日が ' + HL_ASK + '日だと何が難しいですか？ 何日なら安心ですか？」');
        a.text('cc1-c-ba', '「期日の ' + HL_ASK + '日には間に合いません。テストデータが遅れて届くためです。期日を ' + HL_REAL + '日にすれば大丈夫です。」');
        paint(a, HL_ALL, HL_BASE + ' cc1-c-bl cc1-c-ba');
      }, wait: 4000 },
      { line: hlAt('# チームの習慣', '- 混成チーム？', '- 決定事項を'), say: 'チームの習慣：混成チームでは<b>ローコンテクストを基本</b>にし、決定のたびに短い<b>文書でのまとめ</b>を送ります。', run: function (a) {
        hlMood(a, 'hap', 'hap');
        paint(a, HL_ALL, HL_BASE + ' cc1-c-recap');
        a.send('cc1-c-leo', 'cc1-c-aiko', '✉ まとめ');
      }, wait: 4000 },
      { say: 'チームのために<b>はっきり</b>言いましょう。そして、<b>言われない</b>ことにも耳を傾け続けましょう。', run: function (a) {
        hlMood(a, 'hap', 'hap');
        paint(a, HL_ALL, HL_BASE + ' cc1-c-recap cc1-c-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 3. Direct vs Indirect Feedback ======================= */
  var fbCode = [
    '# 直接的 vs 間接的なフィードバック',
    'Erin Meyer の「評価」の指標：',
    'how plainly：問題点をどれだけはっきり言うか',
    '',
    '# 直接的なスタイル',
    '- 率直な言葉：「セクション 2 は間違っています。」',
    '- 誠実で効率的と見られることが多い',
    '',
    '# 間接的なスタイル',
    '- 和らげて、褒め言葉で包む',
    '- 親切で、調和を保つと見られることが多い',
    '',
    '# アップグレーダーとダウングレーダー',
    '- 強める語：まったく、絶対に、強く',
    '- 弱める語：もしかすると、少し、ちょっと',
    '',
    '# スタイルが出会うとき',
    '- 柔らかいメッセージ × 直接的な聞き手：「任意」',
    '- ぶっきらぼうなメッセージ × 間接的な聞き手：「怒っている！」',
    '',
    '# 相手に合わせる',
    '- どんなフィードバックが好みか尋ねる',
    '- 否定的なフィードバックは個別に、1:1 で',
    '- 事実、影響、依頼。その後で確認',
    '- 「まず何を変えますか？」'
  ];
  var fbAt = finder(fbCode, 'feedback-styles');
  /* a simple model: strength 0–10. The problem itself is a 6 ("must fix by Friday").
     Downgraders lower what is said; an indirect listener adds strength back when decoding. */
  var FB_MEANT = 6;
  var FB_DOWN = [['全体的にいいですね！', -1], ['もしかすると', -1], ['少し', -2]];
  var FB_SAID = { lena: FB_MEANT, hiro: FB_MEANT + FB_DOWN.reduce(function (s, d) { return s + d[1]; }, 0) };
  var FB_DECODE = { sam: 0, yuna: 4 };
  var fbHeard = function (giver, listener) { return Math.min(10, FB_SAID[giver] + FB_DECODE[listener]); };
  if (FB_SAID.hiro !== 2 || fbHeard('hiro', 'sam') !== 2 || fbHeard('lena', 'yuna') !== 10 ||
    fbHeard('lena', 'sam') !== FB_MEANT || fbHeard('hiro', 'yuna') !== FB_MEANT) throw new Error('feedback-styles: data');
  var FB_GIVERS = ['lena', 'hiro'], FB_LISTENERS = ['sam', 'yuna'];

  var FB_ALL = ['cc1-f-prob', 'cc1-f-lena', 'cc1-f-hiro', 'cc1-f-sam', 'cc1-f-yuna', 'cc1-f-bg', 'cc1-f-th',
    'cc1-f-meter', 'cc1-f-words', 'cc1-f-mx', 'cc1-f-tips', 'cc1-f-chip', 'cc1-f-moral'];
  var fbBar = function (a, k, v, t) {
    a.css('cc1-f-m' + k, 'width', (v === null ? 0 : v * 10) + '%');
    a.text('cc1-f-v' + k, v === null ? '–' : String(v));
    tone(a, 'cc1-f-m' + k, t);
  };
  /* meter: said / heard (null = not shown yet) */
  var fbMeter = function (a, said, heard) {
    fbBar(a, 0, FB_MEANT, 'amber');
    fbBar(a, 1, said, said === null ? null : said === FB_MEANT ? 'green' : 'blue');
    fbBar(a, 2, heard, heard === null ? null : heard === FB_MEANT ? 'green' : 'red');
    if (said === null) a.hide('cc1-f-r1'); else a.show('cc1-f-r1');
    if (heard === null) a.hide('cc1-f-r2'); else a.show('cc1-f-r2');
  };
  var FB_HIRO_MSG = '「<u>全体的にいいですね！</u> <u>もしかすると</u>セクション 2 を<u>少し</u>見直してもいいかも？」';
  var FB_LENA_MSG = '「セクション 2 は間違っています。金曜日までに数値を修正してください。」';

  S.push({
    level: 'core', id: 'feedback-styles', title: '直接的 vs 間接的なフィードバック', pillar: 'フィードバック', file: 'feedback.md',
    tag: '同じ問題でも<b>厳しく</b>も<b>任意</b>にも聞こえます。フィードバックのスタイルの違いと、相手への合わせ方を学びます。',
    code: fbCode.join('\n'),
    html:
      I('cc1-f-prob', 20, 44, 'Sam のレポート：セクション 2 の数値が誤り · 金曜日までに修正', { w: 440, cls: 'cc1-strip hidden' }) +
      bub('cc1-f-bg', 60, 96, 400, 'bl', 'gray') +
      fig('cc1-f-lena', 70, 172, 'Lena', 'マネージャー · 直接的', 'blue cc1-mgr') +
      fig('cc1-f-hiro', 70, 172, 'Hiro', 'マネージャー · 間接的', 'purple cc1-mgr') +
      fig('cc1-f-sam', 70, 290, 'Sam', '直接的な話し方に慣れている', 'green') +
      fig('cc1-f-yuna', 70, 290, 'Yuna', '間接的な話し方に慣れている', 'amber') +
      bub('cc1-f-th', 190, 300, 270, 'th', 'gray') +
      I('cc1-f-meter', 490, 60, '<div class="hd">メッセージの強さ · 0–10（例示）</div>' +
        ['意図', '発言', '受け止め'].map(function (n, k) {
          return '<div class="cc1-mt" id="' + (k ? 'cc1-f-r' + k : 'cc1-f-r0') + '"><span>' + n + '</span><div class="cc1-track"><i class="cc1-fill" id="cc1-f-m' + k + '"></i></div><b id="cc1-f-v' + k + '">–</b></div>';
        }).join(''), { w: 290, cls: 'card gray hidden' }) +
      I('cc1-f-words', 490, 212, '<div class="hd">Hiro の言葉に含まれる和らげ表現</div>' + FB_DOWN.map(function (d) {
        return '<div class="cc1-wd"><span>“' + d[0] + '”</span><b>' + d[1] + '</b></div>';
      }).join('') + '<div class="cc1-wd cc1-wsum"><span>' + FB_MEANT + ' の意図 → 発言</span><b>' + FB_SAID.hiro + '</b></div>' +
        '<div class="cc1-cap">強める語：まったく · 絶対に · 強く</div>', { w: 290, cls: 'card purple hidden' }) +
      I('cc1-f-mx', 490, 212, '<div class="hd">誰にどう届くか · 意図 ' + FB_MEANT + '</div>' +
        '<div class="cc1-mx"><span></span><span>Sam へ</span><span>Yuna へ</span>' + FB_GIVERS.map(function (g, i) {
          return '<span>' + ['Lena', 'Hiro'][i] + '</span>' + FB_LISTENERS.map(function (l) {
            var h = fbHeard(g, l);
            return '<b class="' + (h === FB_MEANT ? 'green' : 'red') + '">' + h + '</b>';
          }).join('');
        }).join('') + '</div>', { w: 290, cls: 'card gray hidden' }) +
      I('cc1-f-chip', 190, 196, '', { w: 300, cls: 'cc1-chips hidden' }) +
      I('cc1-f-tips', 20, 96, '<div class="hd">フィードバックを相手に合わせる</div>' +
        '<div class="cc1-li"><b>①</b> 早めに尋ねる：「どんなふうにフィードバックを受けたいですか？」</div>' +
        '<div class="cc1-li"><b>②</b> 否定的なフィードバックは<b>個別に</b>、1 対 1 で</div>' +
        '<div class="cc1-li"><b>③</b> <b>事実</b> → <b>影響</b> → <b>依頼</b>、期日つきで</div>' +
        '<div class="cc1-li"><b>④</b> 確認する：「まず何を変えますか？」</div>' +
        '<div class="cc1-li"><b>⑤</b> 聞く側のときは、話し手のスタイルを考慮して受け取る</div>', { w: 440, cls: 'card green hidden' }) +
      moral('cc1-f-moral', '自分の「音量」を知る。そして相手に何が届いたかを確かめる'),
    steps: [
      { line: fbAt('# 直接的 vs 間接的', 'Erin Meyer の「評価」', 'how plainly'), say: 'Sam のレポートはセクション 2 の数値が間違っています。金曜日までに修正が必要です。0–10 の尺度で、この問題の強さは <b>' + FB_MEANT + '</b>.', run: function (a) {
        fbMeter(a, null, null);
        paint(a, FB_ALL, 'cc1-f-prob cc1-f-meter cc1-f-sam');
        mood(a, 'cc1-f-sam', null);
      }, wait: 3600 },
      { line: fbAt('# 直接的なスタイル', '- 率直な言葉', '- 誠実で効率的'), say: 'Lena は<b>直接的</b>なスタイルです。率直な言葉で、和らげ表現を使いません。言葉の強さが、伝えたい強さと同じです。', run: function (a) {
        fbMeter(a, FB_SAID.lena, null);
        a.text('cc1-f-bg', FB_LENA_MSG); tone(a, 'cc1-f-bg', 'blue');
        a.text('cc1-f-chip', '<span class="chip blue">正直</span><span class="chip blue">効率的</span>');
        paint(a, FB_ALL, 'cc1-f-prob cc1-f-meter cc1-f-lena cc1-f-bg cc1-f-chip');
      }, wait: 3800 },
      { line: fbAt('# 間接的なスタイル', '- 和らげて', '- 親切で'), say: 'Hiro は<b>間接的</b>なスタイルです。同じ指摘を和らげ、褒め言葉で包みます。調和と面子を守るためです。', run: function (a) {
        fbMeter(a, FB_SAID.hiro, null);
        a.text('cc1-f-bg', FB_HIRO_MSG); tone(a, 'cc1-f-bg', 'purple');
        a.text('cc1-f-chip', '<span class="chip purple">思いやりがある</span><span class="chip purple">和を保つ</span>');
        paint(a, FB_ALL, 'cc1-f-prob cc1-f-meter cc1-f-hiro cc1-f-bg cc1-f-chip');
      }, wait: 3800 },
      { line: fbAt('# アップグレーダーと', '- 強める語：まったく', '- 弱める語：もしかすると'), say: 'Meyer はこうした言葉を<b>ダウングレーダー</b>（もしかすると、少し）と<b>アップグレーダー</b>（まったく、絶対に）と呼びます。Hiro の 3 つの和らげ表現により、強さは ' + FB_MEANT + ' → <b>' + FB_SAID.hiro + '</b>.', run: function (a) {
        fbMeter(a, FB_SAID.hiro, null);
        a.text('cc1-f-bg', FB_HIRO_MSG); tone(a, 'cc1-f-bg', 'purple');
        paint(a, FB_ALL, 'cc1-f-prob cc1-f-meter cc1-f-hiro cc1-f-bg cc1-f-words');
      }, wait: 4200 },
      { line: fbAt('# スタイルが出会うとき', '- 柔らかいメッセージ'), say: 'Sam は直接的な話し方に慣れているので、言葉を額面どおりに受け取ります：10 のうち <b>' + fbHeard('hiro', 'sam') + '</b>。「任意だな。来週でいいか。」', run: function (a) {
        fbMeter(a, FB_SAID.hiro, fbHeard('hiro', 'sam'));
        a.text('cc1-f-bg', FB_HIRO_MSG); tone(a, 'cc1-f-bg', 'purple');
        a.text('cc1-f-th', 'Sam の心の声：「大したことないな。来週見よう。」'); tone(a, 'cc1-f-th', 'green');
        paint(a, FB_ALL, 'cc1-f-prob cc1-f-meter cc1-f-hiro cc1-f-bg cc1-f-sam cc1-f-th');
        mood(a, 'cc1-f-sam', 'hap');
        a.send('cc1-f-hiro', 'cc1-f-sam', 'フィードバック');
      }, wait: 4200 },
      { line: fbAt('- ぶっきらぼうなメッセージ'), say: 'Yuna は和らげたメッセージに慣れているので、強さを足して受け取ります。Lena の率直な言葉は <b>' + fbHeard('lena', 'yuna') + '</b> で届きます：「私にものすごく怒っている。」', run: function (a) {
        fbMeter(a, FB_SAID.lena, fbHeard('lena', 'yuna'));
        a.text('cc1-f-bg', FB_LENA_MSG); tone(a, 'cc1-f-bg', 'blue');
        a.text('cc1-f-th', 'Yuna の心の声：「ものすごく怒っている。私はダメなのかな？」'); tone(a, 'cc1-f-th', 'amber');
        paint(a, FB_ALL, 'cc1-f-prob cc1-f-meter cc1-f-lena cc1-f-bg cc1-f-yuna cc1-f-th');
        mood(a, 'cc1-f-yuna', 'sad');
        a.send('cc1-f-lena', 'cc1-f-yuna', 'フィードバック');
      }, wait: 4200 },
      { line: fbAt('- 柔らかいメッセージ', '- ぶっきらぼうなメッセージ'), say: 'まとめると、メッセージが意図どおりに届くのはスタイルが<b>一致</b>したときだけです。ずれはどちらの方向にも起こります。', run: function (a) {
        fbMeter(a, null, null);
        paint(a, FB_ALL, 'cc1-f-prob cc1-f-meter cc1-f-mx cc1-f-lena cc1-f-yuna');
        mood(a, 'cc1-f-yuna', null);
        a.flash('cc1-f-mx');
      }, wait: 4000 },
      { line: fbAt('# 相手に合わせる', '- どんなフィードバックが好みか', '- 否定的なフィードバックは個別に', '- 事実、影響', '- 「まず何を変え'), say: '合わせ方：どんなフィードバックが好みかを尋ね、批判は<b>個別に</b>伝え、事実・影響・依頼を伝えます。そして相手に何が届いたかを<b>確認</b>します。', run: function (a) {
        fbMeter(a, null, null);
        paint(a, FB_ALL, 'cc1-f-meter cc1-f-mx cc1-f-tips');
      }, wait: 4400 },
      { say: '自分の<b>「音量」</b>を知りましょう。そして、相手に実際に何が<b>届いたか</b>を確かめましょう。', run: function (a) {
        fbMeter(a, null, null);
        paint(a, FB_ALL, 'cc1-f-meter cc1-f-mx cc1-f-tips cc1-f-moral');
      }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'culture-dimensions': {
      facts: [
        ['Hofstede', 'Geert Hofstede の研究（1970 年代から。最初は多くの国の IBM 社員が対象）から、国の文化に関する 6 つの次元が生まれた'],
        ['6 つの次元', '権力格差、個人主義、不確実性の回避、動機づけ（達成 vs 生活の質）、長期志向、快楽'],
        ['カルチャーマップ（The Culture Map）', 'Erin Meyer（2014）：仕事に焦点を当てた 8 つの指標。コミュニケーション、評価、説得、リーダーシップ、決断、信頼、見解の相違、スケジューリング'],
        ['文化の相対性', 'Meyer は、大切なのは絶対的な位置ではなく、文化どうしの相対的な位置だと強調している'],
        ['集団の平均', '国別スコアが表すのは平均。1 つの国の中のばらつきは、国どうしの差より大きいことが多い']
      ],
      pitfalls: [
        '集団の平均を、個人に貼るラベルにしてしまうこと（「彼女は X 出身だから、きっと…」）。',
        '会社、世代、職業、性格は国籍ほど重要ではないと思い込むこと。多くの場合、同じくらい重要です。',
        'モデルを使って、あるスタイルのほうが優れていると判断すること。どのスタイルも、それぞれの文脈の中ではうまく機能します。',
        '自分自身の位置を忘れること。あなたも他の人からは「直接的」や「間接的」に見えています。'
      ],
      uses: [
        '他国の新しいチーム、顧客、パートナーと働く準備。',
        '繰り返し起こる誤解を、人を責めずに説明する。',
        'チームワークショップ：各自が Meyer の 8 つの指標で自分の位置に印をつける。',
        '多文化チームに加わる人のオンボーディング。'
      ],
      interview: [
        { q: '新しい海外チームと働くとき、Hofstede や Meyer のようなモデルをどう活用しますか？', a: 'ルールではなく、最初の仮説として使います。自分のスタイルを位置づけ、差が出そうな点を書き出したうえで、コミュニケーション、フィードバック、意思決定のやり方の好みをチームに直接尋ね、実際に見たことをもとに調整します。' },
        { q: '「X 国の人は間接的だ」と言うことの何が問題ですか？', a: '平均をステレオタイプに変えてしまうからです。どの集団でも個人差は大きく、「間接的」というのも相対的なものです。同じ人が、ある同僚には直接的に、別の同僚には間接的に見えることがあります。' }
      ]
    },
    'high-low-context': {
      facts: [
        ['Edward T. Hall', '米国の人類学者。『Beyond Culture』（1976）でハイコンテクスト・ローコンテクストのコミュニケーションを提唱した'],
        ['ローコンテクスト', '良いコミュニケーションとは、正確でシンプルで明快なもの。メッセージは額面どおりに受け取られ、文書でも繰り返される'],
        ['ハイコンテクスト', '良いコミュニケーションとは、重層的でニュアンスに富むもの。口調、関係性、タイミング、言わずにおかれたことから多くが読み取られる'],
        ['空気を読む（kuuki wo yomu）', '空気を読む：言われなくても、相手の気持ちや意図を察することを表す日本語の表現'],
        ['混成チーム', '共有されたコンテクストが少ないため、多文化チームはローコンテクストの習慣を基本にすることを Erin Meyer は勧めている']
      ],
      pitfalls: [
        '「たぶん」「検討します」や沈黙を「はい」と受け取ること。',
        'はっきり繰り返される要点を、失礼だとか、理解が遅いと思われている印だと受け取ること。',
        '片方しか読まないまとめを書くこと。返信と訂正を相手にお願いしましょう。',
        '「無理」と言いにくい人前で、若手の同僚に「できますか？」と尋ねること。'
      ],
      uses: [
        '拠点をまたいだ締め切りや範囲の話し合い。',
        'リモートチーム向けの議事録やチャットのまとめ。',
        '丁寧な言い回しの裏に懸念が隠れているかもしれない顧客メールを読む。',
        'オンボーディング：チームの「はっきり言う」という規範を早めに説明する。'
      ],
      interview: [
        { q: 'チームメイトが締め切りについて「少し難しいかもしれません」と言いました。どうしますか？', a: '「無理」の可能性があるものとして扱います。1 対 1 でオープンな質問を使ってフォローし（何が難しいのか、何日なら安心か）、新しい計画を文書で確認します。' },
        { q: 'グローバルチームにとって「ローコンテクストを基本にする」とはどういう意味ですか？', a: '要点をはっきり言い、理由を説明し、担当者と日付を口に出して合意し、短い文書でのまとめを送ることです。チームは共有された背景に頼って隙間を埋めることができないからです。' }
      ]
    },
    'feedback-styles': {
      facts: [
        ['評価の指標', '否定的なフィードバックをどれだけ直接的に伝えるかを表す Erin Meyer の指標。直接的から間接的まで'],
        ['アップグレーダー', 'メッセージを強める言葉：絶対に、まったく、強く、完全に'],
        ['ダウングレーダー', 'メッセージを和らげる言葉：もしかすると、少し、ちょっと、わずかに、たぶん。批判を褒め言葉で包むことも含む'],
        ['2 つの指標', 'ローコンテクストなのに批判は間接的な文化も、ハイコンテクストなのに批判は率直な文化もある'],
        ['個別が基本', 'ほとんどの文化で、人前での否定的なフィードバックは面子を失わせる。1 対 1 で伝える']
      ],
      pitfalls: [
        '自分の「音量」が「普通」で、相手が厳しすぎる、または曖昧すぎると思い込むこと。',
        'やりすぎた修正：直接的な人が間接的なスタイルを下手にまねると、皮肉に聞こえることがあります。',
        '間接的な聞き手へのフィードバックサンドイッチ：褒め言葉が本当のメッセージを完全に隠してしまうことがあります。',
        '聞き手が何を理解し、何を変えるつもりかを確認しないこと。'
      ],
      uses: [
        '拠点をまたいだコードレビューや設計レビュー。',
        '多文化チームとの評価面談。',
        'スタイルの異なる顧客や上司からのフィードバックを読み解く。',
        '明確でありながら敬意のあるレビューコメントを書く。'
      ],
      interview: [
        { q: 'とても間接的なスタイルに慣れた同僚に、批判的なフィードバックを伝える必要があります。どうしますか？', a: '個別の場で、関係性と意図から話し始め、和らげ表現をいくつか使いますが、依頼ははっきりさせます。事実、影響、何がいつまでに必要か。そのうえで、まず何を変えるかを尋ね、メッセージが届いたことを確かめます。' },
        { q: 'チームメイトから、あなたのフィードバックが厳しく感じたと言われました。どうしますか？', a: 'お礼を言い、どの言葉が厳しく感じたかを尋ね、意図を説明します。どんなフィードバックが好みかを合意し、言葉づかいを調整しつつ、核となる依頼ははっきりさせておきます。' }
      ]
    }
  });
})();
