/* Psychology Basics track: Intermediate (level 'mid'): motivation, learning and habits, emotion and stress.
 * Stage is 800 x 450 px. NOTES panel (lang: 'notes'); steps find their note lines by full text with a finder.
 * Steps build on each other; a jump replays every earlier step at once, so a deep link lands on the same
 * picture as playback. Numbers come from fixed data with checks that throw if they drift.
 * Every class and id starts with psy2- (CSS: intermediate.css).
 * People, companies and figures are fictional examples. General education, not medical advice. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var fm = function (s) { var v = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return v[+k + 1]; }); };
  var finder = function (lines, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = lines.indexOf(arguments[k]);
        if (hit < 0) throw new Error(name + ': note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }).join(' '); };
  var FIG = '<svg class="psy2-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="psy2-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/><circle class="psy2-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="psy2-eye" cx="27" cy="18.5" r="1.8"/><circle class="psy2-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="psy2-mo psy2-mo-ok" d="M27 26.5 L37 26.5"/><path class="psy2-mo psy2-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="psy2-mo psy2-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b><small>' + role + '</small>', { w: 64, cls: 'psy2-fig ' + (cls || 'gray') });
  };
  var mood = function (a, id, m) { a.rm(id, 'psy2-hap psy2-sad'); if (m) a.add(id, 'psy2-' + m); };
  var say = function (a, id, html) { a.text(id, html); a.show(id); a.flash(id); };

  var S = [];

  /* ======================= 1. What Drives Us ======================= */
  var mvCode = [
    '# やる気を生むもの',
    '動機づけ：行動を始めさせ、続けさせる力',
    '',
    '# 内発的と外発的',
    '- 外発的：報酬のため、または損を避けるため',
    '- 内発的：活動そのものが報酬になる',
    '',
    '# 自己決定理論',
    '- 自律性：やり方を自分で選べる余地',
    '- 有能感：できる、上達しているという感覚',
    '- 関係性：人とのつながり',
    '',
    '# 報酬が逆効果になることも',
    '- 好きな作業に報酬を約束すると、興味が下がることがある',
    '- 報酬は退屈な作業に。努力と進歩をほめる',
    '',
    '# プレッシャーと成果',
    '- 少なすぎても多すぎても成果は下がる',
    '- 中くらいが最適。難しい作業ほど低めに'
  ];
  var mvAt = finder(mvCode, 'motivation');
  /* team pulse survey, average score out of 5, before and after three changes */
  var NEEDS = [['自律性', 2.1, 3.9, 'やり方を自分で選ぶ'], ['有能感', 2.6, 3.8, 'スキル目標 + フィードバック'], ['関係性', 3.0, 4.1, '金曜はペア作業']];
  var avg = function (k) { return NEEDS.reduce(function (s, n) { return s + n[k]; }, 0) / NEEDS.length; };
  var AVG0 = avg(1).toFixed(1), AVG1 = avg(2).toFixed(1);
  if (AVG0 !== '2.6' || AVG1 !== '3.9') throw new Error('motivation: data');
  var BARW = 200, pw = function (v) { return Math.round(v / 5 * BARW) + 'px'; };
  /* inverted U: performance = 1 - ((p - 0.5) / 0.5)^2 for pressure p in 0..1 */
  var UX = function (p) { return 30 + p * 300; }, UY = function (p) { return 104 - (1 - Math.pow((p - 0.5) / 0.5, 2)) * 76; };
  var uPath = range(21).map(function (k) { var p = k / 20; return (k ? 'L ' : 'M ') + UX(p).toFixed(1) + ' ' + UY(p).toFixed(1); }).join(' ');
  var UPTS = [0.1, 0.92, 0.5];
  S.push({
    level: 'mid', id: 'motivation', title: 'やる気を生むもの', pillar: '動機づけ', file: 'motivation.md',
    tag: '仕事が 3 つの欲求、<b>自律性</b>・<b>有能感</b>・<b>関係性</b>を満たすと、人はより力を発揮します。',
    code: mvCode.join('\n'),
    html:
      fig('psy2-mv-riku', 40, 66, 'Riku', '開発者', 'blue hidden') +
      I('psy2-mv-bub', 124, 44, '', { w: 260, cls: 'psy2-bub blue hidden' }) +
      I('psy2-mv-con', 20, 176, '<div class="hd">なぜやるのか</div><div class="psy2-scale"><i id="psy2-mv-dot" class="psy2-pt"></i></div>' +
        '<div class="psy2-ends"><span>報酬のため</span><span>それ自体のため</span></div>', { w: 380, cls: 'card gray hidden' }) +
      I('psy2-mv-nd', 420, 40, '<div class="hd">チームのパルスサーベイ（5 点満点）</div>' + NEEDS.map(function (n, k) {
        return '<div class="psy2-need"><span>' + n[0] + '</span><div class="psy2-trk"><i id="psy2-mv-b' + k + '" class="red" style="width:' + pw(n[1]) + '"></i></div><b id="psy2-mv-v' + k + '">' + n[1].toFixed(1) + '</b></div>' +
          '<div class="psy2-act hidden" id="psy2-mv-a' + k + '">✓ ' + n[3] + '</div>';
      }).join('') + '<div class="psy2-avg" id="psy2-mv-avg">' + fm('平均：{0}', AVG0) + '</div>', { w: 360, cls: 'card gray hidden' }) +
      I('psy2-mv-bf', 20, 274, '<div class="hd">報酬が逆効果になることも</div><div class="psy2-sm">有名な研究：絵を描くとごほうびがもらえると約束された子どもは、約束のない子どもより、後の自由時間に絵を描かなくなりました。</div>', { w: 380, cls: 'card amber hidden' }) +
      I('psy2-mv-u', 420, 274, '<svg class="psy2-u" viewBox="0 0 360 120" aria-hidden="true"><path class="psy2-ax" d="M30 106 L340 106"/><path class="psy2-uc" d="' + uPath + '"/>' +
        '<text x="30" y="119">低いプレッシャー</text><text x="330" y="119" text-anchor="end">高いプレッシャー</text><text x="180" y="18" text-anchor="middle">成果</text>' +
        '<circle id="psy2-mv-up" class="psy2-upt" r="7" cx="' + UX(UPTS[0]) + '" cy="' + UY(UPTS[0]) + '"/></svg>', { w: 360, cls: 'card gray hidden' }) +
      I('psy2-mv-ul', 444, 290, '', { cls: 'chip gray hidden' }) +
      moral('psy2-mv-moral', '報酬だけでなく、選択・成長・つながりを'),
    steps: [
      { line: mvAt('# やる気を生むもの', '動機づけ：行動を始めさせ、続けさせる力'), say: '<b>動機づけ</b>とは、行動を始めさせ、続けさせるものです。Hoshi Apps の開発者 Riku は、やる気を失っています。', run: function (a) {
        a.show('psy2-mv-riku'); mood(a, 'psy2-mv-riku', 'sad'); say(a, 'psy2-mv-bub', '最近はチケットを閉じるだけ。');
      }, wait: 3400 },
      { line: mvAt('# 内発的と外発的', '- 外発的：報酬のため、または損を避けるため'), say: '<b>外発的</b>動機づけは外から来ます。ボーナス、締め切り、責められないこと。', run: function (a) {
        a.show('psy2-mv-con'); say(a, 'psy2-mv-bub', '金曜までにリリースできたらボーナス…'); a.css('psy2-mv-dot', 'left', '8%');
      }, wait: 3200 },
      { line: mvAt('- 内発的：活動そのものが報酬になる'), say: '<b>内発的</b>動機づけは仕事そのものから来ます。解くのが楽しいパズルのように。こちらのほうが長続きしがちです。', run: function (a) {
        say(a, 'psy2-mv-bub', 'このバグ、面白いパズルだ！'); a.css('psy2-mv-dot', 'left', '88%'); mood(a, 'psy2-mv-riku', 'hap');
      }, wait: 3400 },
      { line: mvAt('# 自己決定理論'), say: fm('<b>自己決定理論</b>は 3 つの欲求を挙げます。チームのサーベイでは低く、平均 <b>{0}</b> 点（5 点満点）です。', AVG0), run: function (a) {
        a.show('psy2-mv-nd'); mood(a, 'psy2-mv-riku', 'sad'); a.hide('psy2-mv-bub');
      }, wait: 3600 },
      { line: mvAt('- 自律性：やり方を自分で選べる余地'), say: fm('<b>自律性</b>：リーダーが目標を決め、やり方は Riku が選びます。スコアは {0} → <b>{1}</b>。', NEEDS[0][1].toFixed(1), NEEDS[0][2].toFixed(1)), run: function (a) {
        a.css('psy2-mv-b0', 'width', pw(NEEDS[0][2])); tone(a, 'psy2-mv-b0', 'green'); a.set('psy2-mv-v0', NEEDS[0][2].toFixed(1)); a.show('psy2-mv-a0');
      }, wait: 3400 },
      { line: mvAt('- 有能感：できる、上達しているという感覚'), say: fm('<b>有能感</b>：毎月のスキル目標と素早いフィードバックで、進歩が見えるようにします。{0} → <b>{1}</b>。', NEEDS[1][1].toFixed(1), NEEDS[1][2].toFixed(1)), run: function (a) {
        a.css('psy2-mv-b1', 'width', pw(NEEDS[1][2])); tone(a, 'psy2-mv-b1', 'green'); a.set('psy2-mv-v1', NEEDS[1][2].toFixed(1)); a.show('psy2-mv-a1');
      }, wait: 3400 },
      { line: mvAt('- 関係性：人とのつながり'), say: fm('<b>関係性</b>：金曜はペア作業。3 つの欲求がすべて満たされ、平均は {0} から <b>{1}</b> に上がります。', AVG0, AVG1), run: function (a) {
        a.css('psy2-mv-b2', 'width', pw(NEEDS[2][2])); tone(a, 'psy2-mv-b2', 'green'); a.set('psy2-mv-v2', NEEDS[2][2].toFixed(1)); a.show('psy2-mv-a2');
        a.set('psy2-mv-avg', fm('平均：{0} → {1}', AVG0, AVG1)); mood(a, 'psy2-mv-riku', 'hap');
      }, wait: 3800 },
      { line: mvAt('# 報酬が逆効果になることも', '- 好きな作業に報酬を約束すると、興味が下がることがある', '- 報酬は退屈な作業に。努力と進歩をほめる'), say: '注意：もともと好きな作業に<b>報酬を約束</b>すると、興味が下がることがあります。報酬は退屈な作業に取っておきましょう。', run: function (a) {
        a.show('psy2-mv-bf');
      }, wait: 3800 },
      { line: mvAt('# プレッシャーと成果', '- 少なすぎても多すぎても成果は下がる', '- 中くらいが最適。難しい作業ほど低めに'), say: 'プレッシャーは<b>逆 U 字</b>を描きます。少なすぎると退屈、多すぎるとパニック。中くらいが最適です。', run: function (a) {
        a.show('psy2-mv-u psy2-mv-ul');
        a.text('psy2-mv-ul', '退屈'); tone(a, 'psy2-mv-ul', 'gray');
        a.later(900, function () { a.css('psy2-mv-up', 'cx', UX(UPTS[1])); a.css('psy2-mv-up', 'cy', UY(UPTS[1])); a.text('psy2-mv-ul', 'パニック'); tone(a, 'psy2-mv-ul', 'red'); });
        a.later(2000, function () { a.css('psy2-mv-up', 'cx', UX(UPTS[2])); a.css('psy2-mv-up', 'cy', UY(UPTS[2])); a.text('psy2-mv-ul', '集中'); tone(a, 'psy2-mv-ul', 'green'); });
      }, wait: 4000 },
      { say: '報酬だけでなく、<b>選択</b>・<b>成長</b>・<b>つながり</b>を。', run: function (a) {
        a.show('psy2-mv-moral');
      }, wait: 3200 }
    ]
  });

  /* ======================= 2. How Habits Form ======================= */
  var hbCode = [
    '# 習慣はどうできるか',
    '結びつきと結果から学ぶ',
    '',
    '# 古典的条件づけ',
    '- 中立的な合図が、意味のあるものと対にされる',
    '- 何度も対にされると、合図だけで反応が起きる',
    '',
    '# オペラント条件づけ',
    '- 報酬が続く行動は起きやすくなる',
    '- 損が続く行動は起きにくくなる',
    '',
    '# 報酬のスケジュール',
    '- 毎回：すぐ覚え、すぐやめる',
    '- 予測できない：最もやめにくい習慣になる',
    '',
    '# 習慣のループ',
    '- 合図 → ルーティン → 報酬',
    '- 習慣を変えるには、合図はそのままにルーティンを替える'
  ];
  var hbAt = finder(hbCode, 'habits');
  /* illustrative learning curve: link strength after n pairings = 1 - 0.6^n */
  var PAIRS = 6, KEEP = 0.6;
  var STR = range(PAIRS).map(function (k) { return Math.round((1 - Math.pow(KEEP, k + 1)) * 100); });
  if (STR.join(',') !== '40,64,78,87,92,95') throw new Error('habits: data');
  var FIXED = [1, 1, 1, 1, 1, 1, 1, 1], VAR = [1, 0, 0, 1, 0, 1, 0, 0];
  if (FIXED.length !== VAR.length) throw new Error('habits: schedules');
  var sched = function (p, arr) { return arr.map(function (v, k) { return '<i class="psy2-sq ' + (v ? 'on' : '') + '" id="' + p + k + '">' + (v ? '★' : '·') + '</i>'; }).join(''); };
  S.push({
    level: 'mid', id: 'habits', title: '習慣はどうできるか', pillar: '学習', file: 'habits.md',
    tag: '習慣は、合図と気持ちの<b>結びつき</b>と、行動の後に来る<b>結果</b>から育ちます。',
    code: hbCode.join('\n'),
    html:
      I('psy2-hb-cl', 20, 40, '<div class="hd">古典的：結びつきを学ぶ</div>' +
        '<div class="psy2-flow"><span class="psy2-ic" id="psy2-hb-cue">🔔 通知音</span><span class="psy2-plus" id="psy2-hb-plus">+</span><span class="psy2-ic" id="psy2-hb-msg">💬 友人のメッセージ</span><span class="psy2-arr">→</span><span class="psy2-ic" id="psy2-hb-feel">🙂 気分が上がる</span></div>' +
        '<div class="psy2-bars">' + STR.map(function (v, k) { return '<div class="psy2-col hidden" id="psy2-hb-p' + k + '"><i style="height:' + Math.round(v * 0.7) + 'px"></i><span>' + (k + 1) + '</span></div>'; }).join('') + '</div>' +
        '<div class="psy2-sm" id="psy2-hb-cap">対にした回数ごとの結びつきの強さ</div>', { w: 380, h: 214, cls: 'card gray hidden' }) +
      I('psy2-hb-op', 420, 40, '<div class="hd">オペラント：結果から学ぶ</div>' +
        '<div class="psy2-op hidden" id="psy2-hb-o0"><span>Mei が報告書を早めに出す</span><em>→「ありがとう、とてもわかりやすい！」</em><b class="green">起きやすくなる ↑</b></div>' +
        '<div class="psy2-op hidden" id="psy2-hb-o1"><span>遅れて出す</span><em>→ 追加チェックと長い会議</em><b class="red">起きにくくなる ↓</b></div>', { w: 360, h: 214, cls: 'card gray hidden' }) +
      I('psy2-hb-sc', 20, 266, '<div class="hd">報酬のスケジュール</div>' +
        '<div class="psy2-srow hidden" id="psy2-hb-s0"><span>毎回</span>' + sched('psy2-hb-f', FIXED) + '</div>' +
        '<div class="psy2-srow hidden" id="psy2-hb-s1"><span>予測できない</span>' + sched('psy2-hb-v', VAR) + '</div>', { w: 380, h: 120, cls: 'card gray hidden' }) +
      I('psy2-hb-lp', 420, 266, '<div class="hd">習慣のループ</div><div class="psy2-loop">' +
        '<span class="psy2-ln blue" id="psy2-hb-l0">昼食の後</span><span class="psy2-arr">→</span>' +
        '<span class="psy2-ln red" id="psy2-hb-l1">スマホを見る</span><span class="psy2-arr">→</span>' +
        '<span class="psy2-ln green" id="psy2-hb-l2">ひと休み</span></div><div class="psy2-back">↺ 毎日くり返すと自動になる</div>', { w: 360, h: 120, cls: 'card gray hidden' }) +
      moral('psy2-hb-moral', '合図はそのまま、ルーティンを替え、報酬は残す'),
    steps: [
      { line: hbAt('# 習慣はどうできるか', '結びつきと結果から学ぶ'), say: '毎日の行動の多くは<b>学習</b>されたものです。物事の結びつきと、行動の後に起きたことから学んでいます。', run: function (a) {
        a.show('psy2-hb-cl psy2-hb-op'); a.add('psy2-hb-plus psy2-hb-msg psy2-hb-feel', 'dim');
      }, wait: 3200 },
      { line: hbAt('# 古典的条件づけ', '- 中立的な合図が、意味のあるものと対にされる'), say: 'スマホの<b>通知音</b>は、最初は何の意味もありません。でも、気分を上げてくれる友人のメッセージと毎回一緒に来ます。', run: function (a) {
        a.rm('psy2-hb-plus psy2-hb-msg psy2-hb-feel', 'dim'); a.flash('psy2-hb-cue psy2-hb-msg');
      }, wait: 3400 },
      { line: hbAt('- 何度も対にされると、合図だけで反応が起きる'), say: fm('対にするたびに結びつきは強まります。1 回で {0}%、{2} 回で <b>{1}%</b>（説明用の曲線）。', STR[0], STR[PAIRS - 1], PAIRS), run: function (a) {
        range(PAIRS).forEach(function (k) { a.later(220 * k, function () { a.show('psy2-hb-p' + k); }); });
      }, wait: 3600 },
      { line: hbAt('- 何度も対にされると、合図だけで反応が起きる'), say: '今では<b>通知音だけ</b>で、何も読む前から気分が上がります。Pavlov は犬と音でこれを示しました。', run: function (a) {
        a.add('psy2-hb-plus psy2-hb-msg', 'dim'); a.flash('psy2-hb-cue psy2-hb-feel');
        a.text('psy2-hb-cap', '今では合図だけで気持ちが起きる');
      }, wait: 3600 },
      { line: hbAt('# オペラント条件づけ', '- 報酬が続く行動は起きやすくなる'), say: '<b>オペラント</b>学習：Mei が報告書を早めに出すと感謝されます。その行動は<b>起きやすく</b>なります。', run: function (a) {
        a.show('psy2-hb-o0'); a.flash('psy2-hb-o0');
      }, wait: 3400 },
      { line: hbAt('- 損が続く行動は起きにくくなる'), say: '遅れて出すと、追加チェックと長い会議が待っています。その行動は<b>起きにくく</b>なります。', run: function (a) {
        a.show('psy2-hb-o1'); a.flash('psy2-hb-o1');
      }, wait: 3400 },
      { line: hbAt('# 報酬のスケジュール', '- 毎回：すぐ覚え、すぐやめる', '- 予測できない：最もやめにくい習慣になる'), say: '<b>毎回</b>の報酬はすぐ覚えさせますが、すぐ効かなくなります。SNS のフィードのような<b>予測できない</b>報酬は、最もやめにくい習慣を作ります。', run: function (a) {
        a.show('psy2-hb-sc psy2-hb-s0'); a.later(700, function () { a.show('psy2-hb-s1'); a.flash('psy2-hb-s1'); });
      }, wait: 4000 },
      { line: hbAt('# 習慣のループ', '- 合図 → ルーティン → 報酬'), say: '習慣はループです。<b>合図</b>（昼食の後）、<b>ルーティン</b>（スマホを見る）、<b>報酬</b>（ひと休み）。', run: function (a) {
        a.show('psy2-hb-lp'); a.flash('psy2-hb-l0 psy2-hb-l1 psy2-hb-l2');
      }, wait: 3600 },
      { line: hbAt('- 習慣を変えるには、合図はそのままにルーティンを替える'), say: '変えるには、合図と報酬はそのままに<b>ルーティンを替えます</b>。昼食の後は 10 分の散歩に。', run: function (a) {
        a.set('psy2-hb-l1', '10 分の散歩'); tone(a, 'psy2-hb-l1', 'green');
      }, wait: 3600 },
      { say: '<b>合図</b>はそのまま、<b>ルーティン</b>を替え、<b>報酬</b>は残しましょう。', run: function (a) {
        a.show('psy2-hb-moral');
      }, wait: 3200 }
    ]
  });

  /* ======================= 3. Emotion and Stress ======================= */
  var esCode = [
    '# 感情とストレス',
    '気持ちは出来事の読み取り方で決まる',
    '',
    '# 評価（アプレイザル）',
    '- 出来事 → 評価 → 気持ち → 行動',
    '- 同じ出来事が、脅威にも挑戦にも感じられる',
    '',
    '# ストレス反応',
    '- 体が備える：心拍と呼吸が速くなる',
    '- アドレナリンやコルチゾールなどのホルモンが増える',
    '- 短い反応は役立つが、続くストレスは健康を損なう',
    '',
    '# 感情の調整',
    '- 再評価：出来事の読み取り方を変える',
    '- 抑制：気持ちを隠す。長く続くと負担が大きい',
    '',
    '# 回復',
    '- 睡眠、運動、誰かと話すことが助けになる',
    '- つらさが続くなら：医師やカウンセラーに相談'
  ];
  var esAt = finder(esCode, 'emotion-stress');
  var THREAT = ['「まずいことになった」', '不安', '避ける、集中できない'];
  var CHALL = ['「ローンチへのフィードバックかも」', '冴えている、興味', 'メモを準備する'];
  /* illustrative heart rate (beats per minute) over 10 time points */
  var HR_SHORT = [70, 72, 95, 92, 84, 78, 74, 72, 71, 70], HR_LONG = [70, 72, 95, 92, 90, 89, 88, 89, 88, 88];
  var peak = Math.max.apply(null, HR_SHORT), endS = HR_SHORT[9], endL = HR_LONG[9];
  if (peak !== 95 || endS !== 70 || endL !== 88 || HR_SHORT.length !== HR_LONG.length) throw new Error('emotion-stress: data');
  var hx = function (k) { return (34 + k * 26).toFixed(0); }, hy = function (v) { return (112 - (v - 60) * 2.4).toFixed(1); };
  var hPath = function (arr) { return arr.map(function (v, k) { return (k ? 'L ' : 'M ') + hx(k) + ' ' + hy(v); }).join(' '); };
  var chain = function (p, arr, y, t) {
    return arr.map(function (txt, k) { return I(p + k, 236 + k * 184, y, txt, { w: 164, cls: 'card ' + t + ' psy2-step hidden' }); }).join('');
  };
  S.push({
    level: 'mid', id: 'emotion-stress', title: '感情とストレス', pillar: '感情', file: 'emotion-stress.md',
    tag: '出来事をどう<b>読む</b>かが気持ちを決めます。体のストレス反応は、短時間の発揮のためにできています。',
    code: esCode.join('\n'),
    html:
      svg(wire('psy2-es-w0', 'M 198 74 L 232 60') + wire('psy2-es-w1', 'M 198 104 L 232 130')) +
      I('psy2-es-ev', 20, 52, '<div class="hd">出来事</div><div class="psy2-sm">Nana の上司：「5 時に少し話せる？」</div>', { w: 176, cls: 'card gray hidden' }) +
      chain('psy2-es-t', THREAT, 36, 'red') + chain('psy2-es-c', CHALL, 110, 'green') +
      I('psy2-es-hr', 20, 192, '<div class="hd">心拍数（説明用）</div><svg class="psy2-hrs" viewBox="0 0 380 130" aria-hidden="true">' +
        '<path class="psy2-ax" d="M30 112 L360 112"/><text x="26" y="' + hy(95) + '" text-anchor="end">95</text><text x="26" y="' + hy(70) + '" text-anchor="end">70</text>' +
        '<path id="psy2-es-h0" class="wire psy2-hg" pathLength="1" d="' + hPath(HR_SHORT) + '"/>' +
        '<path id="psy2-es-h1" class="wire psy2-hr" pathLength="1" d="' + hPath(HR_LONG) + '"/>' +
        '<text id="psy2-es-ho" class="psy2-tho hidden" x="140" y="20">' + 'アドレナリン、コルチゾール ↑' + '</text>' +
        '<text id="psy2-es-k0" class="psy2-tg hidden" x="' + (+hx(9) + 8) + '" y="' + (+hy(endS) + 4) + '">' + fm('短期：{0}', endS) + '</text>' +
        '<text id="psy2-es-k1" class="psy2-tr hidden" x="' + (+hx(9) + 8) + '" y="' + (+hy(endL) + 4) + '">' + fm('慢性：{0}', endL) + '</text>' +
        '</svg>', { w: 380, h: 190, cls: 'card gray hidden' }) +
      I('psy2-es-rg', 420, 192, '<div class="hd">感情の調整</div>' +
        '<div class="psy2-rg hidden" id="psy2-es-r0"><b class="green">再評価</b><span>出来事を読み直す：「良い話かもしれない」</span></div>' +
        '<div class="psy2-rg hidden" id="psy2-es-r1"><b class="red">抑制</b><span>笑顔で隠す：体は緊張したまま</span></div>' +
        '<div class="psy2-rg hidden" id="psy2-es-r2"><b class="blue">回復</b><span>睡眠、散歩、友人と話す</span></div>' +
        '<div class="psy2-note hidden" id="psy2-es-r3">つらさが続く？医師やカウンセラーへ。</div>', { w: 360, h: 190, cls: 'card gray hidden' }) +
      moral('psy2-es-moral', '出来事を読み直し、体に回復の時間を'),
    steps: [
      { line: esAt('# 感情とストレス', '気持ちは出来事の読み取り方で決まる'), say: 'Nana に上司から短いメッセージが届きます。「5 時に少し話せる？」それだけです。', run: function (a) {
        a.show('psy2-es-ev'); a.flash('psy2-es-ev');
      }, wait: 3200 },
      { line: esAt('# 評価（アプレイザル）', '- 出来事 → 評価 → 気持ち → 行動'), say: '気持ちは出来事そのものではなく、彼女の<b>評価</b>から生まれます。「まずいことになった」。そして不安、回避へ。', run: function (a) {
        a.draw('psy2-es-w0'); range(3).forEach(function (k) { a.later(400 * k, function () { a.show('psy2-es-t' + k); }); });
      }, wait: 3800 },
      { line: esAt('- 同じ出来事が、脅威にも挑戦にも感じられる'), say: '<b>挑戦</b>として読むと（「ローンチへのフィードバックかも」）、同じメッセージが冴えた好奇心と準備につながります。', run: function (a) {
        a.draw('psy2-es-w1'); range(3).forEach(function (k) { a.later(400 * k, function () { a.show('psy2-es-c' + k); }); });
      }, wait: 3800 },
      { line: esAt('# ストレス反応', '- 体が備える：心拍と呼吸が速くなる'), say: fm('どちらの場合も体は備えます。心拍が上がり、ここでは毎分 70 から <b>{0}</b> になります。', peak), run: function (a) {
        a.show('psy2-es-hr'); a.draw('psy2-es-h0');
      }, wait: 3600 },
      { line: esAt('- アドレナリンやコルチゾールなどのホルモンが増える'), say: '<b>アドレナリン</b>や<b>コルチゾール</b>などのストレスホルモンが増え、エネルギーを筋肉と集中に回します。', run: function (a) {
        a.show('psy2-es-ho'); a.flash('psy2-es-ho');
      }, wait: 3400 },
      { line: esAt('- 短い反応は役立つが、続くストレスは健康を損なう'), say: fm('短い反応なら {0} に戻ります。これは役に立ちます。ストレスが止まないと体は {1} 付近にとどまり、何か月も続くと健康を損ないます。', endS, endL), run: function (a) {
        a.show('psy2-es-k0'); a.draw('psy2-es-h1'); a.later(800, function () { a.show('psy2-es-k1'); });
      }, wait: 4000 },
      { line: esAt('# 感情の調整', '- 再評価：出来事の読み取り方を変える'), say: '<b>再評価</b>とは出来事を読み直すことです。Nana が話の理由をほかにも考えると、脅威の流れが落ち着いていきます。', run: function (a) {
        a.show('psy2-es-rg psy2-es-r0'); tone(a, 'psy2-es-t0 psy2-es-t1 psy2-es-t2', 'amber');
        a.set('psy2-es-t1', '少し不安、でも大丈夫');
      }, wait: 3800 },
      { line: esAt('- 抑制：気持ちを隠す。長く続くと負担が大きい'), say: '<b>抑制</b>、つまり笑顔の裏に気持ちを隠すと、体は緊張したままで、長い目で見ると負担が大きくなりがちです。', run: function (a) {
        a.show('psy2-es-r1'); a.flash('psy2-es-r1');
      }, wait: 3600 },
      { line: esAt('# 回復', '- 睡眠、運動、誰かと話すことが助けになる', '- つらさが続くなら：医師やカウンセラーに相談'), say: '回復が大切です。睡眠、運動、誰かと話すこと。つらさが続くなら<b>医師やカウンセラー</b>に相談しましょう。', run: function (a) {
        a.show('psy2-es-r2 psy2-es-r3');
      }, wait: 3600 },
      { say: '出来事を<b>読み直し</b>、体に<b>回復</b>の時間をあげましょう。', run: function (a) {
        a.show('psy2-es-moral');
      }, wait: 3200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'motivation': {
      facts: [['内発的動機づけ', 'それ自体が面白い、満足できるという理由で何かをすること'], ['外発的動機づけ', '外の結果のために何かをすること：給料、成績、承認、損の回避'], ['自己決定理論', 'Deci と Ryan：自律性・有能感・関係性が長続きする動機づけを支える'], ['アンダーマイニング効果', '好きな作業に報酬を約束すると、後でその作業への興味が下がることがある'], ['ヤーキーズ・ドッドソンのパターン', '覚醒が高まると成果はある点まで上がり、その後下がる。複雑な作業ほど最適な水準は低い']],
      pitfalls: ['創造的な仕事をボーナスと目標だけで動かそうとする。', '作業のやり方まで細かく管理し、自律性を奪う。', '進歩への具体的なフィードバックではなく、あいまいなほめ言葉（「いいね」）だけを伝える。'],
      uses: ['マネージャーが目標を決め、方法はチームに選ばせる。', '小さく目に見えるマイルストーンのある学習計画。', 'ペア作業、メンタリング、つながりを生むチームの習慣。'],
      interview: [{ q: '優秀なエンジニアがやる気を失っているようです。まず何を見ますか？', a: '3 つの欲求を確認します。働き方に意見を言えるか（自律性）、学び、フィードバックを得ているか（有能感）、チームの一員だと感じているか（関係性）。そのうえでボーナスだけを出すのではなく、足りない点ごとに具体的な変更を 1 つずつ合意します。' }]
    },
    'habits': {
      facts: [['古典的条件づけ', '中立的な合図が意味のあることを予告すると学ぶこと（Pavlov）'], ['オペラント条件づけ', '結果から学ぶこと：報酬を受けた行動は増える（Skinner）'], ['強化', '行動が再び起きやすくなるもの全般'], ['変動比率スケジュール', '予測できない回数の行動の後に報酬が出る。非常にやめにくい'], ['消去', '報酬や結びつきがなくなると、学習した反応が弱まること']],
      pitfalls: ['合図やルーティンを変えず、意志の力だけで習慣をなくそうとする。', 'うっかり間違った行動に報酬を与える。たとえば問題が起きたときだけ人に注目する。', 'ミスを厳しく罰しすぎて、人が直さずに隠すようになる。'],
      uses: ['プロダクトデザイン：役立つ行動に明確な合図と素早い報酬を（倫理的に使う）。', '個人の習慣：新しいルーティンを既存の合図に結びつける（「コーヒーをいれたら 1 日の計画を立てる」）。', 'チーム：望ましい行動は、起きてすぐに認める。'],
      interview: [{ q: 'SNS のフィードを見るのをやめにくいのはなぜ？', a: '報酬が予測できないからです。見るたびに面白いものがあるときもあれば、ないことも多い。次に見たら当たるかもしれないので、変動スケジュールは非常に根強い習慣を作ります。' }]
    },
    'emotion-stress': {
      facts: [['評価（アプレイザル）', '出来事が自分にとって何を意味するかの判断。これが感情を形づくる'], ['ストレス反応', '交感神経系が体を行動に備えさせる：心拍、呼吸、覚醒'], ['コルチゾール', 'エネルギーを動員するストレスホルモン。長期的に高いと健康問題と関連する'], ['再評価', '状況の解釈を変えて、気持ちを変えること'], ['抑制', '気持ちの外的なサインを隠すこと。内側のストレスは変わらないことが多い']],
      pitfalls: ['「落ち着いて」とだけ言い、相手の評価を無視する。', '慢性的な過負荷を、健康を損なうまで普通のことと扱う。', 'このレッスンで自分や他人を診断する。これは一般的な教育にすぎません。'],
      uses: ['マネージャーが会議招待に文脈を添える（「ローンチについて少し。良い話です」）。', '発表前の緊張をエネルギーとして捉え直す。', '繁忙期の後の休息と回復を守るチームのルール。'],
      interview: [{ q: 'チームリーダーは、チームの不要なストレスをどう減らせますか？', a: '脅威と評価されやすいあいまいさをなくし（依頼には文脈を添える）、無理のない仕事量を保ち、繁忙期の後の回復を促し、助けを求めるのが普通になるようにします。つらさが続く人には、専門家の支援を案内します。' }]
    }
  });
})();
