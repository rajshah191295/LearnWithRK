/* Emotional Intelligence track — Real world lessons (level 'pro'): leading with EQ, psychological safety,
 * building EQ habits (a 30-day plan).
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates (0-indexed, looked up by text with `at`; a missing text throws).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest), so a
 * deep link or fast-forward lands on the same picture as live playback.
 * People are simple schematic SVG figures; all names are fictional. General education, not clinical advice.
 * CSS: realworld.css (every class and id prefixed eq4-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };

  /* step line lookup: at('text a', 'text b') -> index (or array of indexes) of the first note line containing each text */
  var finder = function (name, lines) {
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
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var sum = function (xs) { return xs.reduce(function (s, v) { return s + v; }, 0); };
  var avg = function (xs) { return sum(xs) / xs.length; };

  /* ---- a person: head, body, eyes, three mouths (ok / happy / sad), optional tie for leads ---- */
  var FIG = '<svg class="eq4-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="eq4-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<path class="eq4-tie" d="M32 40 L28.5 46 L32 58 L35.5 46 Z"/>' +
    '<circle class="eq4-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="eq4-eye" cx="27" cy="18.5" r="1.8"/><circle class="eq4-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="eq4-mo eq4-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="eq4-mo eq4-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="eq4-mo eq4-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b>' + (role ? '<small>' + role + '</small>' : ''), { w: 64, cls: 'eq4-fig ' + (cls || 'gray') + ' hidden' });
  };
  var mood = function (a, id, m) { a.rm(id, 'eq4-hap eq4-sad'); if (m) a.add(id, 'eq4-' + m); };
  /* a 1–5 mood score -> face */
  var face = function (v) { return v <= 2 ? 'sad' : v >= 4 ? 'hap' : null; };
  /* speech bubble; tail: bl / br (down-left / down-right) */
  var bub = function (id, x, y, w, tail, cls) { return I(id, x, y, '', { w: w, cls: 'eq4-bub eq4-' + tail + ' ' + (cls || 'gray') + ' hidden' }); };
  var li = function (html, cls) { return '<div class="eq4-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; };

  var S = [];

  /* ======================= 1. Leading with EQ ======================= */
  var elCode = [
    '# リーダーになると EQ がより重要になる理由',
    '- 人はまずリーダーの気分を感じ取る',
    '- 感情はチームに広がる（情動伝染）',
    '- プレッシャー下の冷静さは広がる。パニックも同じ',
    '',
    '# Goleman の 6 つのリーダーシップスタイル',
    'ビジョン型 · 「一緒に来てほしい」— 共通の方向性を示す',
    'コーチ型 · 「これを試してみよう」— 人を育てる',
    '関係重視型 · 「人が第一」— 亀裂を修復する',
    '民主型 · 「どう思う？」— 納得を得る',
    'ペースセッター型 · 「私のようにやれ、今すぐ」— 控えめに使う',
    '強制型 · 「言われたとおりにやれ」— 危機のときだけ',
    '- 優れたリーダーは場面に合わせてスタイルを切り替える',
    '',
    '# 困難な場面を乗り越えるリーダーシップ',
    '1. まず自分を整える：間を置き、呼吸する',
    '2. 皆が抱いていそうな気持ちを言葉にする',
    '3. 事実を伝える。まだわからないことも',
    '4. 明確な次の一歩と担当者を示す',
    '5. 最も影響を受けた人と 1:1 でフォローする',
    '',
    '# 注意点',
    '✗ 共感とは何にでも同意することではない',
    '✗ 気分を隠しても、ほとんど効果はない。人は読み取る',
    '✓ 正直で落ち着いた態度で。無理に明るく振る舞わない'
  ];
  var elAt = finder('eq-leadership', elCode);
  var EL_TEAM = [['Leo', '開発者'], ['Ana', 'デザイナー'], ['Sam', 'テスター'], ['Rin', '開発者']];
  var EL_X = [420, 515, 610, 705], EL_Y = 250;
  /* team mood scores (1–5) in each moment of the story */
  var EL_MOODS = { tense: [2, 2, 1, 3], calm: [4, 4, 3, 5], news: [2, 1, 2, 2], steady: [3, 4, 3, 4] };
  (function () {
    if (avg(EL_MOODS.tense) !== 2 || avg(EL_MOODS.calm) !== 4 || avg(EL_MOODS.news) !== 1.75 || avg(EL_MOODS.steady) !== 3.5) throw new Error('eq-leadership: mood data');
    Object.keys(EL_MOODS).forEach(function (k) { if (EL_MOODS[k].length !== EL_TEAM.length) throw new Error('eq-leadership: mood data'); });
  })();
  /* [name, phrase, best for, climate: 1 = usually lifts the team climate, 0 = use sparingly] */
  var EL_STYLES = [
    ['ビジョン型', '「一緒に来てほしい」', '新しい方向性が必要なとき', 1],
    ['コーチング', '「これを試してみよう」', '誰かのスキルを伸ばすとき', 1],
    ['関係重視型', '「人が第一」', '亀裂を修復し、信頼を取り戻すとき', 1],
    ['民主型', '「どう思う？」', 'チームの納得を得たいとき', 1],
    ['ペースセッター型', '「私のようにやれ、今すぐ」', '熟練チームで、短期集中のとき', 0],
    ['強制型', '「言われたとおりにやれ」', '本当の危機で、数分間だけ', 0]
  ];
  /* situation -> index of the style that fits */
  var EL_SIT = [['新入社員が何から始めればよいか迷っている', 1], ['2 人のメンバーが衝突を繰り返している', 2], ['本番障害：一刻を争う', 5]];
  if (EL_STYLES.filter(function (s) { return s[3]; }).length !== 4) throw new Error('eq-leadership: style data');
  var EL_STEPS = ['自分を整える：間を置き、呼吸する', '皆が抱いていそうな気持ちを言葉にする', '事実を伝える（わからないことも）', '明確な次の一歩 + 担当者', '1:1 でフォローする'];
  var EL_ALL = ['e1-lead', 'e1-bl', 'e1-meter', 'e1-news', 'e1-ring', 'e1-chk', 'e1-warn', 'e1-moral']
    .concat(ids('e1-m', 4), ids('e1-s', 6), ids('e1-c', 3));
  var EL_TEAMV = 'e1-lead ' + ids('e1-m', 4).join(' ');
  var EL_TILES = ids('e1-s', 6).join(' ');
  var elMoods = function (a, key) {
    var v = EL_MOODS[key];
    v.forEach(function (s, k) { mood(a, 'e1-m' + k, face(s)); });
    var m = avg(v);
    a.text('e1-meter', '<span>チームの雰囲気</span><i class="eq4-mbar"><i style="width:' + (m / 5 * 100) + '%"></i></i><b>' + m.toFixed(1) + ' / 5</b>');
    tone(a, 'e1-meter', m < 2.5 ? 'red' : m < 3.5 ? 'amber' : 'green');
  };
  var elLead = function (a, t, m) { tone(a, 'e1-lead', t); mood(a, 'e1-lead', m); };
  var elTiles = function (a, fit, on) {
    EL_STYLES.forEach(function (s, k) {
      tone(a, 'e1-s' + k, fit ? (s[3] ? 'green' : 'amber') : 'purple');
      if (fit) a.add('e1-s' + k, 'eq4-fit'); else a.rm('e1-s' + k, 'eq4-fit');
      a.rm('e1-s' + k, 'eq4-on eq4-dim');
      if (on) a.add('e1-s' + k, on.indexOf(k) >= 0 ? 'eq4-on' : 'eq4-dim');
    });
  };
  /* checklist: steps before `n` are done, steps in `cur` are happening now, the rest are still to come */
  var elChk = function (a, n, cur) {
    a.text('e1-chk', '<div class="hd">困難な場面を一歩ずつ</div>' + EL_STEPS.map(function (t, k) {
      return li('<b>' + (k + 1) + '.</b> ' + t, cur.indexOf(k) >= 0 ? 'eq4-cur' : k < n ? 'eq4-done' : 'eq4-off');
    }).join(''));
  };
  var elSend = function (a, label, cls) {
    range(4).forEach(function (k) { a.later(150 + k * 180, function () { a.send('e1-lead', 'e1-m' + k, label, cls); }); });
  };
  S.push({
    level: 'pro', id: 'eq-leadership', title: 'EQ で導くリーダーシップ', pillar: 'リーダーシップ', file: 'leading-with-eq.md',
    tag: 'リーダーの気分はチーム全体に広がります。<b>まず自分の気分を整え</b>、それからその場面に合ったスタイルを選びましょう。',
    code: elCode.join('\n'),
    html: fig('e1-lead', 90, EL_Y, 'Maya', 'チームリーダー', 'purple eq4-mgr') +
      EL_TEAM.map(function (p, k) { return fig('e1-m' + k, EL_X[k], EL_Y, p[0], p[1], 'blue'); }).join('') +
      I('e1-ring', 72, EL_Y - 20, '<span>間を置く · 呼吸する</span>', { w: 100, h: 100, cls: 'eq4-ring hidden' }) +
      bub('e1-bl', 30, 116, 340, 'bl', 'purple') +
      I('e1-meter', 420, 358, '', { w: 350, cls: 'eq4-meter hidden' }) +
      I('e1-news', 30, 18, '<b>ニュース：</b>Project Atlas が本日中止に', { w: 380, cls: 'eq4-strip red hidden' }) +
      I('e1-chk', 420, 48, '', { w: 350, cls: 'card amber eq4-tight hidden' }) +
      I('e1-warn', 420, 48, '<div class="hd">要注意</div>' +
        li('✗ 共感 ≠ 何にでも同意すること', 'eq4-no') +
        li('✗ 気分を隠しても、人はどうせ読み取る', 'eq4-no') +
        li('✓ 正直で落ち着いた態度。無理に明るく振る舞わない', 'eq4-yes'), { w: 350, cls: 'card gray hidden' }) +
      EL_STYLES.map(function (s, k) {
        return I('e1-s' + k, 30 + (k % 3) * 250, 58 + Math.floor(k / 3) * 124,
          '<b>' + s[0] + '</b><span>' + s[1] + '</span><small>向いている場面： ' + s[2] + '</small><em>' + (s[3] ? '↑ 通常は雰囲気を高める' : '! 控えめに使う') + '</em>',
          { w: 236, h: 112, cls: 'eq4-tile purple hidden' });
      }).join('') +
      EL_SIT.map(function (s, k) {
        return I('e1-c' + k, 30 + k * 250, 316, s[0] + ' <b>→ ' + EL_STYLES[s[1]][0] + '</b>', { w: 236, cls: 'eq4-sit hidden' });
      }).join('') +
      moral('e1-moral', '気分は伝染する。意図して導こう'),
    steps: [
      { line: elAt('- 人はまず', '- 感情はチームに'), say: 'チームはまずリーダーの表情を見ています。Maya がプレッシャーで声を荒らげると、そのストレスが全員に<b>広がります</b>。', run: function (a) {
        elLead(a, 'red', 'sad'); elMoods(a, 'tense');
        a.text('e1-bl', '「なぜ<b>まだ</b>直っていないんだ？こんなことに使う時間はないんだぞ！」');
        tone(a, 'e1-bl', 'red');
        paint(a, EL_ALL, EL_TEAMV + ' e1-bl e1-meter');
        elSend(a, 'ストレス', 'bad');
      }, wait: 3800 },
      { line: elAt('- プレッシャー下の冷静さ'), say: '同じ問題でも、リーダーが冷静なら違います。Maya は問題を言葉にして、助けを求めます。チームの雰囲気は<b>上向き</b>、冷静さも広がります。', run: function (a) {
        elLead(a, 'green', null); elMoods(a, 'calm');
        a.text('e1-bl', '「問題が起きています。一緒に見ていきましょう。今わかっていることは何ですか？」');
        tone(a, 'e1-bl', 'green');
        paint(a, EL_ALL, EL_TEAMV + ' e1-bl e1-meter');
        elSend(a, 'calm', 'ok');
      }, wait: 3800 },
      { line: elAt('# Goleman の 6 つ', 'ビジョン型', 'コーチ型 ·', '関係重視型', '民主型', 'ペースセッター型', '強制型'), say: 'Goleman は<b>6 つのリーダーシップスタイル</b>を挙げています。それぞれに典型的な言葉と、合う場面があります。', run: function (a) {
        elTiles(a, false, null);
        paint(a, EL_ALL, EL_TILES);
      }, wait: 4200 },
      { line: elAt('ペースセッター型', '強制型'), say: '彼の研究では、最初の 4 つは通常チームの雰囲気を<b>高め</b>ます。ペースセッター型と強制型は、長く使うと雰囲気を<b>損なう</b>ことがよくあります。', run: function (a) {
        elTiles(a, true, null);
        paint(a, EL_ALL, EL_TILES);
      }, wait: 4200 },
      { line: elAt('- 優れたリーダーは'), say: '唯一の「正しい」スタイルはありません。場面を読み、<b>切り替え</b>ましょう。新入社員にはコーチし、衝突は修復し、強制は本当の危機のときだけにします。', run: function (a) {
        elTiles(a, true, EL_SIT.map(function (s) { return s[1]; }));
        paint(a, EL_ALL, EL_TILES + ' ' + ids('e1-c', 3).join(' '));
      }, wait: 4400 },
      { line: elAt('# 困難な場面', '1. まず自分を整える'), say: '悪い知らせが届きました。話す前に、Maya は<b>自分を整えます</b>。ひと呼吸置き、ゆっくり息をします。', run: function (a) {
        elLead(a, 'amber', null); elMoods(a, 'news'); elChk(a, 0, [0]);
        paint(a, EL_ALL, EL_TEAMV + ' e1-news e1-ring e1-chk e1-meter');
      }, wait: 3800 },
      { line: elAt('2. 皆が抱いていそうな', '3. 事実を伝える'), say: '次に、皆が抱いていそうな気持ちを<b>言葉にし</b>、わかっていること、まだわかっていないことを伝えます。', run: function (a) {
        elLead(a, 'purple', null); elMoods(a, 'news'); elChk(a, 1, [1, 2]);
        a.text('e1-bl', '「残念な知らせで、不安に思う人もいるでしょう。<b>わかっていること：</b>Atlas は今日で終了します。<b>まだわかっていないこと：</b>新しいプロジェクトについては、金曜日までに伝えます。」');
        tone(a, 'e1-bl', 'purple');
        paint(a, EL_ALL, EL_TEAMV + ' e1-news e1-bl e1-chk e1-meter');
      }, wait: 4800 },
      { line: elAt('4. 明確な次の一歩', '5. 最も影響を受けた人'), say: '<b>担当者付きの明確な次の一歩</b>を示し、最も影響を受けた人と短い 1:1 を行います。雰囲気が落ち着いてきます。', run: function (a) {
        elLead(a, 'green', 'hap'); elMoods(a, 'steady'); elChk(a, 3, [3, 4]);
        a.text('e1-bl', '「次の一歩：Ana が水曜日までに引き継ぎ計画をまとめます。今週中に皆さん一人ひとりと 1:1 で話します。」');
        tone(a, 'e1-bl', 'green');
        paint(a, EL_ALL, EL_TEAMV + ' e1-news e1-bl e1-chk e1-meter');
        a.later(300, function () { a.send('e1-lead', 'e1-m1', '担当者', 'ok'); });
        a.later(800, function () { a.send('e1-lead', 'e1-m3', '1:1', 'ok'); });
      }, wait: 4400 },
      { line: elAt('✗ 共感とは', '✗ 気分を隠しても', '✓ 正直で'), say: '落とし穴は 2 つあります。共感は何にでも同意することでは<b>ありません</b>。そして、隠した気分も漏れ出ます。正直で落ち着いた態度でいましょう。', run: function (a) {
        elLead(a, 'green', 'hap'); elMoods(a, 'steady');
        paint(a, EL_ALL, EL_TEAMV + ' e1-warn e1-moral');
      }, wait: 4400 }
    ]
  });

  /* ======================= 2. Psychological safety ======================= */
  var psCode = [
    '# 心理的安全性（Amy Edmondson）',
    '共通の信念：ここでは対人関係のリスクを取っても安全だ',
    '- 質問する · ミスを認める · 懸念を伝える',
    '- 沈黙は平和ではなく警告サイン',
    '',
    '# 安全性 × 基準：4 つのゾーン',
    '安全性が低く、基準も低い → 無関心',
    '安全性が高く、基準が低い → 快適',
    '安全性が低く、基準が高い → 不安',
    '安全性が高く、基準も高い → 学習',
    '- 安全性とは「優しくすること」ではない。基準は高く保つ',
    '',
    '# リーダーがすること',
    '1. フレーム：仕事を学びとして捉える「問題は必ず起きる」',
    '2. 自分の至らなさを認める：「何か見落としているかもしれない」',
    '3. 本当の質問をして、耳を傾ける',
    '4. 悪い知らせにはまず感謝し、一緒に直す',
    '',
    '# シグナルに注目する',
    '- 会議で誰が発言し、誰がまったく発言しないか？',
    '- ミスや悪い知らせはどれだけ早く表に出るか？',
    '',
    '# 万能薬ではない',
    '- 安全 ≠ 対立がない：意見には反対し、人は尊重する',
    '- 安全 ≠ 低い基準：人は引き続き責任を負う'
  ];
  var psAt = finder('psychological-safety', psCode);
  var PS_TEAM = ['Leo', 'Sam', 'Ana', 'Kai'];
  var PS_X = [360, 470, 580, 690], PS_Y = 260;
  /* what each person is thinking but not saying; [text, x, y, tail] — the tail sits above its owner */
  var PS_TH = [
    ['金曜日の期限は厳しすぎる気がする。', 356, 104, 'bl'],
    ['昨夜ビルドを壊してしまった…', 466, 176, 'bl'],
    ['API の制限は私たちにどう影響するんだろう？', 576, 98, 'bl'],
    ['古いテストスイートを再利用できるのに。', 618, 176, 'br']
  ];
  /* zones: [key cls, name, line, col (0 low / 1 high standards), row (0 high / 1 low safety), tone] */
  var PS_Z = [
    ['comfort', '安全性 高 · 基準 低', 0, 0, 'blue'],
    ['learning', '安全性 高 · 基準 高', 1, 0, 'green'],
    ['apathy', '安全性 低 · 基準 低', 0, 1, 'gray'],
    ['anxiety', '安全性 低 · 基準 高', 1, 1, 'red']
  ];
  var PS_ZN = ['快適', '学習', '無関心', '不安'];
  var PS_MX = 240, PS_MY = 58, PS_CW = 220, PS_CH = 118;
  var psCell = function (k) { return { x: PS_MX + PS_Z[k][2] * PS_CW, y: PS_MY + PS_Z[k][3] * PS_CH }; };
  var psDot = function (k) { var c = psCell(k); return { x: c.x + PS_CW / 2 - 60, y: c.y + PS_CH - 36 }; };
  if (PS_Z[1][2] !== 1 || PS_Z[1][3] !== 0 || PS_Z[3][3] !== 1) throw new Error('psychological-safety: zone data');
  /* signals: airtime share in the weekly meeting (Nora + 4 people) and days until a problem is raised */
  var PS_AIR = { before: [70, 10, 5, 10, 5], after: [35, 20, 15, 15, 15] };
  var PS_DAYS = { before: 12, after: 2 };
  if (sum(PS_AIR.before) !== 100 || sum(PS_AIR.after) !== 100 || PS_AIR.before.length !== PS_TEAM.length + 1) throw new Error('psychological-safety: airtime data');
  var PS_TONES = ['purple', 'blue', 'green', 'amber', 'red'];
  var PS_ALL = ['e2-lead', 'e2-bl', 'e2-cnt', 'e2-def', 'e2-chips', 'e2-ay', 'e2-ayh', 'e2-ayl', 'e2-ax', 'e2-axl', 'e2-axh', 'e2-dot', 'e2-note',
    'e2-move', 'e2-bad', 'e2-sig', 'e2-sum', 'e2-moral'].concat(ids('e2-m', 4), ids('e2-t', 4), ids('e2-z', 4));
  var PS_MEET = 'e2-lead e2-cnt ' + ids('e2-m', 4).join(' ');
  var PS_MAT = 'e2-ay e2-ayh e2-ayl e2-ax e2-axl e2-axh ' + ids('e2-z', 4).join(' ');
  /* which thoughts are spoken out loud (others stay as unspoken thoughts) */
  var psSaid = function (a, said, showThoughts) {
    range(4).forEach(function (k) {
      if (said.indexOf(k) >= 0) a.add('e2-t' + k, 'eq4-said'); else a.rm('e2-t' + k, 'eq4-said');
      mood(a, 'e2-m' + k, said.indexOf(k) >= 0 ? 'hap' : 'sad');
    });
    a.text('e2-cnt', '発言した人： ' + said.length + ' / ' + PS_TEAM.length);
    tone(a, 'e2-cnt', said.length === 0 ? 'red' : said.length < PS_TEAM.length ? 'amber' : 'green');
    return showThoughts ? ' ' + ids('e2-t', 4).join(' ') : '';
  };
  var psMove = function (a, n, text) { a.text('e2-move', '<b>' + n + '</b> ' + text); };
  var psZone = function (a, on) { range(4).forEach(function (k) { a.rm('e2-z' + k, 'eq4-on'); }); if (on >= 0) a.add('e2-z' + on, 'eq4-on'); };
  var psBars = function () {
    var bar = function (v) {
      return '<span class="eq4-bs">' + v.map(function (p, k) {
        return '<i class="' + PS_TONES[k] + '" style="width:' + p + '%">' + (p >= 10 ? p + '%' : '') + '</i>';
      }).join('') + '</span>';
    };
    return '<div class="hd">シグナル · Nora の週次ミーティング</div>' +
      '<div class="eq4-cap">発言時間の割合</div>' +
      '<div class="eq4-leg">' + ['Nora'].concat(PS_TEAM).map(function (n, k) { return '<span class="' + PS_TONES[k] + '"><i></i>' + n + '</span>'; }).join('') + '</div>' +
      '<div class="eq4-bar"><span class="eq4-bn">以前</span>' + bar(PS_AIR.before) + '<b>Nora ' + PS_AIR.before[0] + '%</b></div>' +
      '<div class="eq4-bar"><span class="eq4-bn">3 か月後</span>' + bar(PS_AIR.after) + '<b>Nora ' + PS_AIR.after[0] + '%</b></div>' +
      '<div class="eq4-cap eq4-gap">問題が報告されるまでの日数</div>' +
      '<div class="eq4-days"><span class="red"><b>' + PS_DAYS.before + '</b> 日 · 以前</span><span class="green"><b>' + PS_DAYS.after + '</b> 日 · 以後</span></div>';
  };
  S.push({
    level: 'pro', id: 'psychological-safety', title: 'チームの心理的安全性', pillar: 'チーム', file: 'psychological-safety.md',
    tag: 'チームが最も速く学ぶのは、<b>安心して発言できる</b>と感じ、しかも基準が高いままのときです。',
    code: psCode.join('\n'),
    html: fig('e2-lead', 90, PS_Y, 'Nora', 'チームリーダー', 'purple eq4-mgr') +
      PS_TEAM.map(function (n, k) { return fig('e2-m' + k, PS_X[k], PS_Y, n, '', 'blue'); }).join('') +
      PS_TH.map(function (t, k) { return I('e2-t' + k, t[1], t[2], t[0], { w: 140, cls: 'eq4-bub eq4-th eq4-' + t[3] + ' blue hidden' }); }).join('') +
      bub('e2-bl', 26, 116, 262, 'bl', 'purple') +
      I('e2-cnt', 400, 364, '', { w: 260, cls: 'eq4-tag red hidden' }) +
      I('e2-move', 26, 18, '', { w: 600, cls: 'eq4-strip purple hidden' }) +
      I('e2-def', 60, 18, '<b>心理的安全性</b><span>ここでは対人関係のリスクを取っても安全だという共通の信念</span>', { w: 560, cls: 'eq4-strip green hidden' }) +
      I('e2-chips', 60, 96, '<span class="chip blue">? 質問する</span><span class="chip amber">! ミスを認める</span><span class="chip red">⚠ 懸念を伝える</span>', { w: 560, cls: 'eq4-row hidden' }) +
      /* matrix */
      PS_Z.map(function (z, k) {
        var c = psCell(k);
        return I('e2-z' + k, c.x, c.y, '<b>' + PS_ZN[k] + '</b><small>' + z[1] + '</small>', { w: PS_CW - 6, h: PS_CH - 6, cls: 'eq4-zone ' + z[4] + ' hidden' });
      }).join('') +
      I('e2-ay', 40, PS_MY + PS_CH - 30, '心理的<br>安全性 ↑', { w: 150, cls: 'eq4-ax hidden' }) +
      I('e2-ayh', 196, PS_MY + 48, '高', { cls: 'eq4-axs hidden' }) +
      I('e2-ayl', 200, PS_MY + PS_CH + 48, '低', { cls: 'eq4-axs hidden' }) +
      I('e2-ax', PS_MX, PS_MY + 2 * PS_CH + 26, '基準と説明責任 →', { w: 2 * PS_CW, cls: 'eq4-ax eq4-c hidden' }) +
      I('e2-axl', PS_MX + PS_CW / 2 - 12, PS_MY + 2 * PS_CH + 4, '低', { cls: 'eq4-axs hidden' }) +
      I('e2-axh', PS_MX + PS_CW * 1.5 - 14, PS_MY + 2 * PS_CH + 4, '高', { cls: 'eq4-axs hidden' }) +
      I('e2-dot', psDot(3).x, psDot(3).y, '<i></i>Nora のチーム', { w: 120, cls: 'eq4-dot hidden' }) +
      I('e2-note', 110, 346, '目標：高い基準を保ったまま、安全性を<b>加える</b>。左ではなく上へ。', { w: 580, cls: 'eq4-tag green hidden' }) +
      I('e2-bad', 300, 56, '✗ 「誰がやった？」→ 次のミスは隠される', { w: 400, cls: 'eq4-tag red hidden' }) +
      I('e2-sig', 40, 58, '', { w: 720, cls: 'card gray hidden' }) +
      I('e2-sum', 120, 70, '<div class="hd">万能薬ではない</div>' +
        li('<b>安全 ≠ 対立がない：</b>アイデアには遠慮なく反対し、人には敬意を保つ') +
        li('<b>安全 ≠ 低い基準：</b>締め切りと品質は引き続き重要') +
        li('<b>安全 ≠ すぐにできる：</b>信頼は多くの小さな反応を通じてゆっくり築かれる') +
        li('<b>一度のひどい反応</b>で何か月分もの積み重ねが崩れることがある。修復は自分の非を認めることから', 'eq4-no'), { w: 560, cls: 'card green hidden' }) +
      moral('e2-moral', '安心して発言でき、基準は高い。そこでチームは学ぶ'),
    steps: [
      { line: psAt('- 沈黙は'), say: 'Nora は質問を求めますが、返ってくるのは<b>沈黙</b>です。しかし全員が、口に出していない何かを考えています。', run: function (a) {
        a.text('e2-bl', '「質問はありますか？ない？よし、金曜日にリリースします。」');
        var th = psSaid(a, [], true);
        paint(a, PS_ALL, PS_MEET + ' e2-bl' + th);
      }, wait: 4200 },
      { line: psAt('# 心理的安全性', '共通の信念', '- 質問する'), say: '<b>心理的安全性</b>（Amy Edmondson）：ここでは質問したり、ミスを認めたり、懸念を伝えたりしても安全だという共通の信念です。', run: function (a) {
        psSaid(a, [], false);
        paint(a, PS_ALL, PS_MEET + ' e2-def e2-chips');
      }, wait: 4200 },
      { line: psAt('# 安全性 ×', '安全性が低く、基準も低い', '安全性が高く、基準が低い', '安全性が低く、基準が高い', '安全性が高く、基準も高い'), say: '安全性は全体像の半分にすぎません。<b>基準</b>と組み合わせると、4 つのゾーンができます。', run: function (a) {
        psZone(a, -1);
        paint(a, PS_ALL, PS_MAT);
      }, wait: 4400 },
      { line: psAt('- 安全性とは'), say: 'Nora のチームは基準が高いものの安全性が低く、<b>不安</b>ゾーンにいます。目標は<b>学習ゾーン</b>です。基準はそのままに、安全性を高めます。', run: function (a) {
        psZone(a, 1);
        var s = psDot(3), e = psDot(1);
        a.move('e2-dot', s.x, s.y);
        paint(a, PS_ALL, PS_MAT + ' e2-dot e2-note');
        a.later(900, function () { a.move('e2-dot', e.x, e.y); });
      }, wait: 4200 },
      { line: psAt('1. フレーム'), say: '行動 1：<b>仕事を学びとして捉える</b>。問題が起きることを前もって口に出しておくと、問題を報告しやすくなります。', run: function (a) {
        psMove(a, '①', '仕事を学びとして捉える');
        a.text('e2-bl', '「このリリースは全員にとって初めてです。問題は<b>必ず</b>起きます。早めに知らせてください。」');
        var th = psSaid(a, [0], true);
        paint(a, PS_ALL, PS_MEET + ' e2-move e2-bl' + th);
      }, wait: 4200 },
      { line: psAt('2. 自分の至らなさ', '3. 本当の質問'), say: '行動 2 と 3：<b>自分の至らなさを認め</b>、それから名前を呼んで本当の質問をし、耳を傾けます。', run: function (a) {
        psMove(a, '②③', '至らなさを認める · 本当の質問をする');
        a.text('e2-bl', '「私は何か見落としているかもしれません。Ana、これについて一番心配なことは何ですか？」');
        var th = psSaid(a, [0, 2, 3], true);
        paint(a, PS_ALL, PS_MEET + ' e2-move e2-bl' + th);
      }, wait: 4400 },
      { line: psAt('4. 悪い知らせ'), say: '行動 4、本当の試練です。Sam がミスを認めます。Nora はまず彼に<b>感謝し</b>、それから一緒に直します。', run: function (a) {
        psMove(a, '④', '悪い知らせにはまず感謝');
        a.text('e2-bl', '「早く知らせてくれてありがとう。一緒に直しましょう。それから、どう防ぐかを考えましょう。」');
        var th = psSaid(a, [0, 1, 2, 3], true);
        paint(a, PS_ALL, PS_MEET + ' e2-bl e2-bad' + th);
      }, wait: 4600 },
      { line: psAt('# シグナル', '- 会議で誰が', '- ミスや悪い知らせ'), say: 'うまくいっているかはどうすればわかるでしょうか？2 つの<b>シグナル</b>に注目します。会議で誰が話しているか、そして問題がどれだけ早く表に出るかです。', run: function (a) {
        a.text('e2-sig', psBars());
        paint(a, PS_ALL, 'e2-sig');
      }, wait: 4600 },
      { line: psAt('# 万能薬ではない', '- 安全 ≠ 対立がない', '- 安全 ≠ 低い'), say: '安全性は快適さでは<b>ありません</b>。人は今もアイデアについて意見を戦わせ、結果に責任を負います。', run: function (a) {
        paint(a, PS_ALL, 'e2-sum e2-moral');
      }, wait: 4400 }
    ]
  });

  /* ======================= 3. Building EQ habits (30 days) ======================= */
  var hbCode = [
    '# 洞察だけでなく習慣が必要な理由',
    '- EQ を知っている ≠ ストレス下で実践できる',
    '- 毎日の小さな反復が、いつもの反応を変える',
    '',
    '# 30 日プラン',
    '第 1 週 · 気づく：1 日 3 回の感情チェックイン',
    '第 2 週 · 間を置く：返信する前にひと呼吸',
    '第 3 週 · 理解する：1 日 1 つ、好奇心からの質問',
    '22–30 日目 · 応答する：1 つのきっかけに新しい反応で応える',
    '',
    '# 毎日の感情ログ（2 分）',
    '- 時刻 · 状況 · 感情（名前を付ける） · 強さ 1–10',
    '- 自分がしたこと · 次回試すこと',
    '',
    '# If–then プラン（実行意図）',
    'もし [きっかけ] なら、[新しい反応] をする',
    '例：もしメッセージに怒りを感じたら、10 分待つ',
    '',
    '# 記録と振り返り',
    '- 毎日チェックを付ける：完璧な日ではなく、ほとんどの日',
    '- 週次の振り返り：パターン、うまくいったこと、変えること 1 つ',
    '- 信頼できる人に、気づいたことを聞く'
  ];
  var hbAt = finder('eq-habits', hbCode);
  /* the 30 days: [week label, focus, first day, last day] (1-based) */
  var HB_WEEKS = [
    ['第 1 週', '気づく', 1, 7, 'blue'],
    ['第 2 週', '間を置く', 8, 14, 'green'],
    ['第 3 週', '理解する', 15, 21, 'amber'],
    ['22–30 日目', '応える', 22, 30, 'purple']
  ];
  var HB_MISS = [5, 11, 12, 19, 26, 27];   /* days skipped — and that is fine */
  var HB_DAYS = 30, HB_DONE = HB_DAYS - HB_MISS.length, HB_PCT = Math.round(100 * HB_DONE / HB_DAYS);
  if (HB_WEEKS[3][3] !== HB_DAYS || HB_DONE !== 24 || HB_PCT !== 80) throw new Error('eq-habits: calendar data');
  /* how strong the reaction to the same trigger (a critical message) felt, 1–10, logged 4 times a week */
  var HB_INT = [[8, 7, 8, 7], [7, 6, 7, 6], [6, 5, 6, 5], [5, 4, 5, 4]];
  var HB_AVG = HB_INT.map(avg);
  if (HB_AVG.join(',') !== '7.5,6.5,5.5,4.5') throw new Error('eq-habits: intensity data');
  /* one day of the emotion log: [time, situation, emotion, intensity, what I did, next time] */
  var HB_LOG = [
    ['09:40', '朝会：自分の計画に疑問を呈された', '防衛的', 7, '言い返した', '「懸念は何ですか？」と聞く'],
    ['13:15', 'チームとのランチ', 'リラックス', 3, '耳を傾けた', 'このまま続ける'],
    ['18:05', 'クライアントのメールで範囲が変わった', 'いら立ち', 8, 'きつい返信を下書きしたが、送らなかった', '翌朝に返信する']
  ];
  if (avg(HB_LOG.map(function (r) { return r[3]; })) !== 6) throw new Error('eq-habits: log data');
  var HB_ALL = ['e3-know', 'e3-cal', 'e3-side', 'e3-log', 'e3-trig', 'e3-pause', 'e3-resp', 'e3-cnt', 'e3-trend', 'e3-moral',
    'e3-w0', 'e3-w1', 'e3-w2'];
  /* calendar: active week (-1 none); weeks before `ticked` show done/missed marks */
  var hbCal = function (a, active, ticked) {
    HB_WEEKS.forEach(function (w, k) {
      if (k === active) a.add('e3-r' + k, 'eq4-act'); else a.rm('e3-r' + k, 'eq4-act');
    });
    for (var d = 1; d <= HB_DAYS; d++) {
      var wk = 0; while (d > HB_WEEKS[wk][3]) wk++;
      a.rm('e3-d' + d, 'eq4-tick eq4-miss');
      if (wk < ticked) a.add('e3-d' + d, HB_MISS.indexOf(d) >= 0 ? 'eq4-miss' : 'eq4-tick');
    }
  };
  /* paint + make sure wires that are not shown lose their 'drawn' state (drawn wins over hidden) */
  var hbPaint = function (a, on) {
    paint(a, HB_ALL, on);
    ['e3-w0', 'e3-w1', 'e3-w2'].forEach(function (w) { if ((' ' + on + ' ').indexOf(' ' + w + ' ') < 0) a.rm(w, 'drawn'); });
  };
  /* chain: trigger -> (pause) -> response */
  var hbChain = function (a, pause, resp, good) {
    a.text('e3-resp', resp);
    tone(a, 'e3-resp', good ? 'green' : 'red');
    if (pause) { a.draw('e3-w1 e3-w2'); a.rm('e3-w0', 'drawn'); } else { a.draw('e3-w0'); a.rm('e3-w1 e3-w2', 'drawn'); }
    return 'e3-trig e3-resp' + (pause ? ' e3-pause e3-w1 e3-w2' : ' e3-w0');
  };
  var HB_TRIG = '<small>きっかけ</small>クライアントからのきついメッセージ';
  var hbTrend = function () {
    return '<div class="hd">同じきっかけ、週ごとの変化</div>' + HB_AVG.map(function (v, k) {
      return '<div class="eq4-tr"><span>W' + (k + 1) + '</span><i class="' + HB_WEEKS[k][4] + '" style="width:' + (v * 10) + '%"></i><b>' + v.toFixed(1) + '</b></div>';
    }).join('') + '<div class="eq4-cap eq4-gap">感じた強さ、1–10</div>';
  };
  S.push({
    level: 'pro', id: 'eq-habits', title: 'EQ の習慣を身につける（30 日プラン）', pillar: '習慣', file: 'eq-30-day-plan.md',
    tag: 'EQ は<b>毎日の小さな反復</b>で育ちます。気づく、間を置く、理解する、応答する。これを 30 日間続けます。',
    code: hbCode.join('\n'),
    html: svg(
      wire('e3-w0', 'M 300 336 L 488 336') +
      wire('e3-w1', 'M 300 336 L 334 336') +
      wire('e3-w2', 'M 456 336 L 488 336')
    ) +
      I('e3-know', 110, 60, '<div class="hd">知っている ≠ できる</div>' +
        li('あなたは「落ち着いて、反応する前に尋ねる」ことを<b>知っています</b>。') +
        li('ストレス下では、脳は<b>通い慣れた道</b>を選びます。', 'eq4-no') +
        li('反復によって新しい道ができます。小さな反復を 1 回ずつ。', 'eq4-yes'), { w: 500, cls: 'card gray hidden' }) +
      I('e3-cal', 30, 58, '<div class="hd">30 日間</div>' + HB_WEEKS.map(function (w, k) {
        var cells = '';
        for (var d = w[2]; d <= w[3]; d++) cells += '<i id="e3-d' + d + '">' + d + '</i>';
        return '<div id="e3-r' + k + '" class="eq4-wk ' + w[4] + '"><span class="eq4-wl"><b>' + w[0] + '</b><small>' + w[1] + '</small></span><span class="eq4-ds">' + cells + '</span></div>';
      }).join(''), { w: 490, cls: 'card gray eq4-cal hidden' }) +
      I('e3-side', 540, 58, '', { w: 232, cls: 'card gray hidden' }) +
      I('e3-log', 30, 58, '<div class="hd">感情ログ · 火曜日</div>' +
        '<div class="eq4-lg eq4-lgh"><span>時刻</span><span>状況</span><span>感情</span><span>1–10</span><span>したこと</span><span>次回</span></div>' +
        HB_LOG.map(function (r) {
          return '<div class="eq4-lg"><span>' + r[0] + '</span><span>' + r[1] + '</span><span><b>' + r[2] + '</b></span><span class="eq4-n">' + r[3] + '</span><span>' + r[4] + '</span><span>' + r[5] + '</span></div>';
        }).join('') +
        '<div class="eq4-cap eq4-gap">今日の平均の強さ： ' + avg(HB_LOG.map(function (r) { return r[3]; })).toFixed(1) + ' · 毎晩 2 分</div>', { w: 740, cls: 'card blue hidden' }) +
      I('e3-trig', 90, 312, HB_TRIG, { w: 210, cls: 'eq4-box amber hidden' }) +
      I('e3-pause', 334, 312, '<small>間を置く</small>ゆっくり 1 呼吸', { w: 122, cls: 'eq4-box green hidden' }) +
      I('e3-resp', 488, 312, '', { w: 232, cls: 'eq4-box red hidden' }) +
      I('e3-cnt', 30, 316, '', { w: 490, cls: 'eq4-tag green hidden' }) +
      I('e3-trend', 540, 58, '', { w: 232, cls: 'card purple hidden' }) +
      moral('e3-moral', '完璧な日ではなく、ほとんどの日。それが習慣を定着させるコツ'),
    steps: [
      { line: hbAt('- EQ を知っている'), say: 'ほとんどの人は、落ち着いた返信がどういうものかを<b>知っています</b>。それでもストレス下では、古い反応が勝ってしまいます。', run: function (a) {
        var ch = hbChain(a, false, '<small>古い習慣</small>怒りの返信をすぐ送り返す', false);
        hbPaint(a, 'e3-know ' + ch);
      }, wait: 4200 },
      { line: hbAt('- 毎日の小さな反復', '# 30 日プラン'), say: 'そこで、スキルとして鍛えます。<b>30 日間</b>、毎週 1 つの小さなテーマに集中します。', run: function (a) {
        hbCal(a, -1, 0);
        a.text('e3-side', '<div class="hd">プラン</div>' + HB_WEEKS.map(function (w) {
          return li('<b>' + w[1] + '</b> · ' + w[0]);
        }).join('') + '<div class="eq4-cap eq4-gap">1 日約 5 分</div>');
        hbPaint(a, 'e3-cal e3-side');
      }, wait: 4000 },
      { line: hbAt('第 1 週'), say: '第 1 週は<b>気づく</b>：1 日 3 回の短いチェックインです。「今何を感じていて、それはどのくらい強い？」', run: function (a) {
        hbCal(a, 0, 0);
        a.text('e3-side', '<div class="hd">第 1 週 · 気づく</div>' +
          '<div class="eq4-row eq4-l"><span class="chip blue">10:00</span><span class="chip blue">14:00</span><span class="chip blue">18:00</span></div>' +
          li('今何を感じている？<b>名前を付ける</b>。') + li('どのくらい強い？<b>1–10</b>。') + li('気づくだけ。まだ直そうとしない。'));
        hbPaint(a, 'e3-cal e3-side');
      }, wait: 4200 },
      { line: hbAt('- 時刻 · 状況', '- 自分がしたこと'), say: '夜の<b>感情ログ</b>は 2 分で書けます。パターンはすぐに見えてきます。同じきっかけが何度も繰り返されるのです。', run: function (a) {
        hbPaint(a, 'e3-log');
      }, wait: 4800 },
      { line: hbAt('第 2 週'), say: '第 2 週は<b>間を置く</b>：きっかけと返信の間に、ゆっくりひと呼吸します。その間にこそ選択の余地があります。', run: function (a) {
        hbCal(a, 1, 1);
        a.text('e3-side', '<div class="hd">第 2 週 · 間を置く</div>' + li('きっかけ → <b>ひと呼吸</b> → 返信。') + li('難しいメッセージ？今は下書き、送るのは後で。'));
        var ch = hbChain(a, true, '<small>返信</small>より落ち着いた、短い返信', true);
        hbPaint(a, 'e3-cal e3-side ' + ch);
      }, wait: 4400 },
      { line: hbAt('第 3 週'), say: '第 3 週は<b>理解する</b>：1 日 1 つ、好奇心からの質問をします。自分の気持ちについて、あるいは相手の気持ちについて。', run: function (a) {
        hbCal(a, 2, 2);
        a.text('e3-side', '<div class="hd">第 3 週 · 理解する</div>' +
          li('「満たされていない自分のニーズは何だろう？」') + li('「相手はどんなプレッシャーを受けているのだろう？」') + li('「この裏にある懸念は何だろう？」'));
        hbPaint(a, 'e3-cal e3-side');
      }, wait: 4400 },
      { line: hbAt('22–30 日目', 'もし [きっかけ]', '例：もしメッセージ'), say: '22–30 日目は<b>応答する</b>：きっかけを 1 つ選び、それに対する <b>if–then プラン</b>を書きます。そして頭の中でリハーサルします。', run: function (a) {
        hbCal(a, 3, 3);
        a.text('e3-side', '<div class="hd">If–then プラン</div>' +
          li('<b>もし</b>メッセージに怒りを感じたら、') + li('<b>そのときは</b> 10 分待ち、まず 1 つ質問する。', 'eq4-yes'));
        var ch = hbChain(a, true, '<small>新しい反応</small>10 分待ってから、1 つ質問する', true);
        hbPaint(a, 'e3-cal e3-side ' + ch);
      }, wait: 4600 },
      { line: hbAt('- 毎日チェック'), say: '毎日チェックを付けます。<b>' + HB_DONE + ' / ' + HB_DAYS + '</b> 日できれば成功です。しかも、同じきっかけへの反応はずっと弱く感じられるようになりました。', run: function (a) {
        hbCal(a, -1, 4);
        a.text('e3-cnt', '✓ ' + HB_DONE + ' / ' + HB_DAYS + ' 日 · ' + HB_PCT + '% — 完璧な日ではなく、ほとんどの日');
        a.text('e3-trend', hbTrend());
        hbPaint(a, 'e3-cal e3-cnt e3-trend');
      }, wait: 4600 },
      { line: hbAt('- 週次の振り返り', '- 信頼できる人に'), say: '毎週、短い<b>振り返り</b>をします。どんなパターンがあったか、何がうまくいったか、変えることを 1 つ。そして信頼できる人に、気づいたことを聞きます。', run: function (a) {
        hbCal(a, -1, 4);
        a.text('e3-side', '<div class="hd">週次の振り返り · 10 分</div>' +
          li('<b>パターン：</b>どのきっかけが繰り返された？') + li('<b>うまくいったこと：</b>どこで間を置けた？') + li('来週<b>変えること 1 つ</b>') +
          li('信頼できる同僚に聞く：「何か気づいたことはある？」', 'eq4-yes'));
        hbPaint(a, 'e3-cal e3-side e3-moral');
      }, wait: 4600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'eq-leadership': {
      facts: [
        ['情動伝染', '人は周りの人の気分を拾いやすく、リーダーの気分は最も注意深く見られている'],
        ['6 つのスタイル（Goleman）', 'ビジョン型、コーチ型、関係重視型、民主型、ペースセッター型、強制型。リーダーとチームの雰囲気に関する彼の研究から'],
        ['雰囲気（climate）', 'チームで働くときの感じ方：明確さ、基準、評価、コミットメント。スタイルの選び方がこれを形作る'],
        ['切り替え', '複数のスタイルを使い分け、状況に応じて選べるリーダーは、1 つのスタイルしか使わないリーダーより良い結果を出す傾向がある'],
        ['まず自己調整', '悪い知らせに応じる前に少し間を置くと、反射的に反応するのではなく、スタイルを選べる']
      ],
      pitfalls: [
        '「そのほうが速いから」と、強制型やペースセッター型をいつものやり方にしてしまう。',
        'すべて順調なふりをする。人はそのずれを感じ取り、信頼が下がる。',
        '共感を同意と混同し、必要な決定を避けてしまう。',
        '悪い知らせをグループで伝えたまま、一対一のフォローをしない。'
      ],
      uses: [
        '難しい発表の前に、皆が抱いていそうな気持ち、わかっていること、わかっていないこと、次の一歩を書き出す。',
        '週の終わりに、どのスタイルを最も使ったか、それは場面に合っていたかを自問する。',
        '危機では数分間だけ指示的に動き、その後は説明して人を巻き込むやり方に戻す。'
      ],
      interview: [
        { q: 'チームに悪い知らせを伝えなければならなかったときのことを教えてください。', a: 'まず間を置き、気持ちを言葉にし、わかっていることとわかっていないことを分け、担当者付きの明確な次の一歩を示し、1:1 でフォローしたことを説明します。' },
        { q: '最もよく使うリーダーシップスタイルは何ですか？また、どんなときに変えますか？', a: '自分の基本スタイルを正直に挙げ（例：民主型）、切り替えた例を 1 つ示し（新入社員へのコーチング、障害時の強制型など）、そこから学んだことを話します。' }
      ]
    },

    'psychological-safety': {
      facts: [
        ['定義', 'Amy Edmondson：チームは対人関係のリスクを取っても安全だという、メンバーが共有する信念'],
        ['4 つのゾーン', '安全性 × 基準：無関心、快適、不安、学習。両方を高くすることを目指す'],
        ['チームの研究', 'チームに関する大規模な研究（たとえば Google の「Project Aristotle」）で、心理的安全性は効果的なチームを示す最も強い兆候の 1 つとされた'],
        ['リーダーの行動', '仕事を学びとして捉える、自分の弱さを見せる、本当の質問をする、建設的に応じる'],
        ['ゆっくり築かれる', '安全性は多くの小さな反応から育つ。きつい反応 1 つで後戻りすることもある']
      ],
      pitfalls: [
        '安全性とは「優しくすること」や意見の対立を避けることだと考える。',
        '静まり返った部屋に「質問はありますか？」と聞き、沈黙を同意と受け取る。',
        '問題を報告してくれた人に感謝しておきながら、後でこっそり罰する。',
        '皆を快適にするために基準を下げる。'
      ],
      uses: [
        'プロジェクトのキックオフを「問題は必ず起きます。報告の仕方はこうです」で始める。',
        '会議では名前を挙げて具体的に質問する：「Ana、これについて心配な点は何ですか？」',
        '非難しないインシデント後レビューを行う：何が起きたか、なぜか、何を変えるか。'
      ],
      interview: [
        { q: 'チームに心理的安全性が欠けていることは、どうすればわかりますか？', a: '会議で発言する人が少ない、悪い知らせが遅れて届く、ミスが隠される、質問がほとんど出ない、リーダーのアイデアだけが進む、といった兆候です。' },
        { q: '誰かが、大きな損失を招くミスをしたと打ち明けてきました。どうしますか？', a: 'すぐに報告してくれたことに感謝し、一緒に直すことに集中し、その後どう防ぐかを非難なしで振り返ります。人前で責めることはしません。' }
      ]
    },

    'eq-habits': {
      facts: [
        ['習慣', '安定した状況で繰り返す行動は、だんだん自動的になる'],
        ['感情のラベリング', '気持ちを言葉にする（「イライラしている」）ことは、感情の強さが下がることと関連している'],
        ['実行意図', 'if–then プラン（Gollwitzer らが研究）は、きっかけが起きたときに計画どおり行動する可能性を高める'],
        ['定着までの期間', '研究によると、習慣が定着するには数週間から数か月かかり、人や習慣によって大きく異なる。30 日はゴールではなくスタート'],
        ['できなかった日', 'たまに 1 日抜けても習慣は崩れないようだ。崩れるのは、抜けた後にあきらめること']
      ],
      pitfalls: [
        '毎週 1 つの小さなテーマに絞らず、一度にすべてを変えようとする。',
        '感情ログを長い日記にしてしまい、3 日でやめる。',
        '感情に名前を付けて気づくのではなく、「悪い」と決めつける。',
        '1 日抜けたらやめてしまう。ほとんどの日を目指そう。'
      ],
      uses: [
        '第 1 週は、感情チェックイン用にスマートフォンのリマインダーを 3 つ設定する。',
        '仕事でいちばんよくあるきっかけに対して if–then プランを 1 つ書き、目に付く場所に置く。',
        '10 分間の週次振り返りをカレンダーに入れる。'
      ],
      interview: [
        { q: '自分の感情知能をどのように高めてきましたか？', a: '具体的な実践を挙げます。感情ログ、間を置く習慣、きっかけに対する if–then プランなど。そして気づいた成果を 1 つ話します。' },
        { q: '仕事で何かに腹が立ったとき、どうしますか？', a: '感情に気づいて名前を付け、返信する前に間を置き（下書きはしても送らない）、相手側の事情に関心を向け、それから事実と明確な依頼で応じます。' }
      ]
    }
  });
})();
