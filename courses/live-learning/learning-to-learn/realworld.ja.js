/* Learning How to Learn track — Real world lessons (level 'pro'): building a study plan,
 * learning on the job, learning with AI tools.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates (0-indexed, looked up by text with `at`, which throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest), so a
 * deep link or fast-forward lands on the same picture as live playback.
 * Numbers on stage come from fixed data below, with checks that throw if they drift.
 * People are simple schematic SVG figures; all names and companies are fictional.
 * CSS: realworld.css (every class and id prefixed ll24-). */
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
        if (hit < 0) throw new Error('learning-to-learn realworld ' + name + ': note line not found: ' + arguments[k]);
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
  /* set the inner HTML of a child element (sel) of stage item id */
  var sub = function (a, id, sel, html) { var e = a.el(id); var c = e && e.querySelector(sel); if (c) c.innerHTML = html; };
  var li = function (html, cls) { return '<div class="ll24-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; };

  /* ---- a person: head, body, eyes, three mouths (ok / happy / sad) ---- */
  var FIG = '<svg class="ll24-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="ll24-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<circle class="ll24-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="ll24-eye" cx="27" cy="18.5" r="1.8"/><circle class="ll24-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="ll24-mo ll24-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="ll24-mo ll24-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="ll24-mo ll24-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  /* ---- an AI assistant: a simple robot ---- */
  var BOT = '<svg class="ll24-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="ll24-ant" d="M32 4 L32 10"/><circle class="ll24-bd" cx="32" cy="4" r="2.6"/>' +
    '<rect class="ll24-hd" x="16" y="10" width="32" height="24" rx="7"/>' +
    '<circle class="ll24-eye" cx="25" cy="21" r="2.4"/><circle class="ll24-eye" cx="39" cy="21" r="2.4"/>' +
    '<path class="ll24-mo ll24-mo-ok" d="M26 28 L38 28"/>' +
    '<path class="ll24-mo ll24-mo-hap" d="M26 27 Q32 31.5 38 27"/>' +
    '<path class="ll24-mo ll24-mo-sad" d="M26 30 Q32 25.5 38 30"/>' +
    '<rect class="ll24-bd" x="14" y="38" width="36" height="26" rx="8"/></svg>';
  var fig = function (id, x, y, name, role, cls, body) {
    return I(id, x, y, (body || FIG) + '<b>' + name + '</b>' + (role ? '<small>' + role + '</small>' : ''), { w: 64, cls: 'll24-fig ' + (cls || 'gray') + ' hidden' });
  };
  var mood = function (a, id, m) { a.rm(id, 'll24-hap ll24-sad'); if (m) a.add(id, 'll24-' + m); };
  /* speech bubble; tail: bl / br (down-left / down-right) */
  var bub = function (id, x, y, w, tail, cls) { return I(id, x, y, '', { w: w, cls: 'll24-bub ll24-' + tail + ' ' + (cls || 'gray') + ' hidden' }); };

  var S = [];

  /* ======================= 1. Building a study plan ======================= */
  var spCode = [
    '# 1. 明確な目標',
    '具体的で、期限があり、測定できる',
    '✗ 「クラウドに強くなりたい」',
    '✓ 「3 月 28 日までに模擬試験で 70% を取る」',
    '',
    '# 2. 現在地を知る',
    'Day 0 にベースラインテストを受ける',
    '',
    '# 3. 期日から逆算する',
    '試験 → 週ごとのマイルストーン → 毎日のタスク',
    '',
    '# 4. 現実的な時間予算',
    '毎日の短いセッションは、1 回の長い詰め込みに勝る',
    '時間枠をカレンダーに入れる',
    '',
    '# 5. 週のテンプレート',
    '新しい内容 · 復習 · 模擬テスト',
    '間隔をあけた復習：+1 日、+3、+7、+14',
    '',
    '# 6. 記録して調整する',
    '時間ではなくテストで測る',
    '遅れたら？範囲を削り、復習は削らない',
    '日曜：20 分の週次振り返り'
  ];
  var spAt = finder('study-plan', spCode);
  /* one week: [type key, minutes]; n = new material, r = review, t = mock test, w = weekly review */
  var SP_WEEK = [['n', 40], ['n', 40], ['r', 40], ['n', 40], ['r', 40], ['t', 60], ['w', 20]];
  var SP_DAYS = ['月', '火', '水', '木', '金', '土', '日'];
  var SP_MIN = sum(SP_WEEK.map(function (d) { return d[1]; }));
  if (SP_MIN !== 280 || SP_WEEK.length !== 7) throw new Error('study-plan: week data');
  var SP_TYPE = { n: ['blue', '新規'], r: ['green', '復習'], t: ['amber', '模試'], w: ['purple', '計画'], x: ['red', '試験'] };
  var SP_WEEKS = 4, SP_N = SP_WEEKS * 7;
  /* the exam replaces the last Sunday */
  var spType = function (k) { return k === SP_N - 1 ? 'x' : SP_WEEK[k % 7][0]; };
  var spMin = function (k) { return k === SP_N - 1 ? 0 : SP_WEEK[k % 7][1]; };
  var SP_MILE = [['W1', '基礎'], ['W2', '主要トピック'], ['W3', '難所 + 混合演習'], ['W4', '模試 + 弱点補強']];
  /* spaced reviews of the topic learned on day 1 (cell 0) */
  var SP_GAPS = [1, 3, 7, 14];
  var SP_REV = SP_GAPS.map(function (g) { return 0 + g; });
  if (SP_REV[SP_REV.length - 1] >= SP_N - 1) throw new Error('study-plan: reviews must fit before the exam');
  /* baseline, target and weekly mock scores (Saturdays) */
  var SP_BASE = 52, SP_GOAL = 70;
  var SP_PLAN = range(SP_WEEKS).map(function (k) { return Math.round(SP_BASE + (SP_GOAL - SP_BASE) * (k + 1) / SP_WEEKS); });
  var SP_ACT = [58, 63, 64, 72];
  if (SP_PLAN.join() !== '57,61,66,70') throw new Error('study-plan: plan data');
  if (!(SP_ACT[0] >= SP_PLAN[0] && SP_ACT[1] >= SP_PLAN[1] && SP_ACT[2] < SP_PLAN[2] && SP_ACT[3] >= SP_GOAL)) throw new Error('study-plan: score data');
  var SP_GAP = SP_GOAL - SP_BASE;

  /* calendar geometry */
  var CX = 118, CY = 102, CW = 48, CH = 58, CG = 4, RH = CH + 8;
  var spCells = range(SP_N).map(function (k) {
    var r = Math.floor(k / 7), c = k % 7;
    return I('ll24-p1-c' + k, CX + c * (CW + CG), CY + r * RH, '<em>' + (k + 1) + '</em><b></b><i class="ll24-rvb"></i>', { w: CW, h: CH, cls: 'll24-cell hidden' });
  }).join('');
  var spCellAll = ids('ll24-p1-c', SP_N);
  /* mode: 'blank' | 'min' | 'type' */
  var spFill = function (a, mode, rev) {
    range(SP_N).forEach(function (k) {
      var id = 'll24-p1-c' + k, t = spType(k);
      a.rm(id, 'll24-on ll24-rv ll24-src');
      tone(a, id, mode === 'type' || t === 'x' ? SP_TYPE[t][0] : null);
      if (mode !== 'blank' || t === 'x') a.add(id, 'll24-on');
      sub(a, id, 'b', mode === 'min' ? (t === 'x' ? '試験' : spMin(k) + 'm') : (mode === 'type' || t === 'x') ? SP_TYPE[t][1] : '');
      sub(a, id, '.ll24-rvb', '');
    });
    if (rev) {
      a.add('ll24-p1-c0', 'll24-src'); sub(a, 'll24-p1-c0', '.ll24-rvb', '学習');
      SP_REV.forEach(function (d, i) { a.add('ll24-p1-c' + d, 'll24-rv'); sub(a, 'll24-p1-c' + d, '.ll24-rvb', '+' + SP_GAPS[i] + 'd'); });
    }
  };
  var spWeekLabel = function (k) { return '<b>' + SP_MILE[k][0] + '</b><small>' + SP_MILE[k][1] + '</small>'; };
  var spScores = function (n, note) {
    return '<div class="hd">土曜の模擬試験スコア</div>' + range(SP_WEEKS).map(function (k) {
      var on = k < n, ok = on && SP_ACT[k] >= SP_PLAN[k];
      return '<div class="ll24-sc' + (on ? '' : ' ll24-dim') + '"><span>' + SP_MILE[k][0] + '</span>' +
        '<span class="ll24-sbar"><i class="' + (on ? (ok ? 'green' : 'red') : 'gray') + '" style="width:' + (on ? SP_ACT[k] : 0) + '%"></i><u style="left:' + SP_PLAN[k] + '%"></u></span>' +
        '<b>' + (on ? SP_ACT[k] + '%' : '—') + '</b><small>計画 ' + SP_PLAN[k] + '</small></div>';
    }).join('') + (note || '');
  };
  var SP_ALL = ['ll24-p1-vague', 'll24-p1-arrow', 'll24-p1-sharp', 'll24-p1-chips', 'll24-p1-goal', 'll24-p1-base', 'll24-p1-cal', 'll24-p1-dh', 'll24-p1-side', 'll24-p1-moral', 'll24-p1-mina']
    .concat(spCellAll, ids('ll24-p1-w', SP_WEEKS));
  var SP_CAL = 'll24-p1-goal ll24-p1-cal ll24-p1-dh ll24-p1-side ' + spCellAll.join(' ') + ' ' + ids('ll24-p1-w', SP_WEEKS).join(' ');
  S.push({
    level: 'pro', id: 'study-plan', title: '学習計画の立て方', pillar: 'プランニング', file: 'study-plan.md',
    tag: '漠然とした願望を<b>期限付きの目標</b>に変え、逆算して計画し、毎週に間隔をあけた復習を組み込みます。',
    code: spCode.join('\n'),
    html: I('ll24-p1-goal', 30, 6, '<b>目標</b> 3 月 28 日までに CloudCert 模擬試験で ' + SP_GOAL + '% を取る · ' + SP_WEEKS + ' 週間', { w: 560, cls: 'll24-strip green hidden' }) +
      fig('ll24-p1-mina', 70, 170, 'Mina', '学習者', 'blue') +
      I('ll24-p1-vague', 180, 140, '<small>漠然とした願望</small><b>「クラウドに強くなりたい」</b><span>期限なし · 測定なし · ゴールなし</span>', { w: 250, cls: 'll24-goal red hidden' }) +
      I('ll24-p1-arrow', 446, 176, '→', { w: 40, cls: 'll24-arrow hidden' }) +
      I('ll24-p1-sharp', 500, 140, '<small>明確な目標</small><b>「3 月 28 日までに模擬試験で ' + SP_GOAL + '% を取る」</b><span>具体的 · 期限あり · 測定可能</span>', { w: 270, cls: 'll24-goal green hidden' }) +
      I('ll24-p1-chips', 180, 290, '<span class="chip blue">具体的：どの試験？</span><span class="chip purple">期限：いつまでに？</span><span class="chip green">測定可能：何点？</span>', { w: 590, cls: 'll24-row hidden' }) +
      I('ll24-p1-base', 180, 120, '<div class="hd">Day 0 · ベースライン模擬試験</div>' +
        '<div class="ll24-bline"><span>現在</span><span class="ll24-sbar"><i class="amber" style="width:' + SP_BASE + '%"></i></span><b>' + SP_BASE + '%</b></div>' +
        '<div class="ll24-bline"><span>目標</span><span class="ll24-sbar"><i class="green" style="width:' + SP_GOAL + '%"></i></span><b>' + SP_GOAL + '%</b></div>' +
        '<div class="ll24-p">差：<b>' + SP_GAP + ' ポイント</b>、期間は ' + SP_WEEKS + ' 週間。テストでは<b>どのトピック</b>が弱いかもわかります。そこに時間を使います。</div>', { w: 560, cls: 'card amber hidden' }) +
      I('ll24-p1-cal', 30, 52, '<span class="region-l">' + SP_WEEKS + '週間の計画</span>', { w: 450, h: 336, cls: 'region hidden' }) +
      I('ll24-p1-dh', CX, 80, SP_DAYS.map(function (d) { return '<span>' + d + '</span>'; }).join(''), { w: 7 * (CW + CG), cls: 'll24-dh hidden' }) +
      range(SP_WEEKS).map(function (k) { return I('ll24-p1-w' + k, 40, CY + k * RH + 10, spWeekLabel(k), { w: 74, cls: 'll24-wl hidden' }); }).join('') +
      spCells +
      I('ll24-p1-side', 498, 62, '', { w: 282, cls: 'card gray ll24-side hidden' }) +
      moral('ll24-p1-moral', '計画とは、目標・カレンダー・フィードバックループのこと。毎週調整しよう'),
    steps: [
      { line: spAt('# 1. 明確な目標', '具体的で、期限があり', '✗ 「クラウド'), say: 'Mina は「クラウドに強くなりたい」と考えています。これは願望です。<b>期限</b>も<b>ゴール</b>もありません。', run: function (a) {
        paint(a, SP_ALL, 'll24-p1-mina ll24-p1-vague');
        mood(a, 'll24-p1-mina', 'sad');
      }, wait: 3200 },
      { line: spAt('具体的で、期限があり', '✓ 「'), say: '計画には、<b>具体的</b>で<b>期限があり</b>、<b>測定できる</b>目標が必要です。どのテストで、いつまでに、何点を取るかです。', run: function (a) {
        paint(a, SP_ALL, 'll24-p1-mina ll24-p1-vague ll24-p1-arrow ll24-p1-sharp ll24-p1-chips');
        mood(a, 'll24-p1-mina', 'hap');
      }, wait: 3600 },
      { line: spAt('# 2. 現在地', 'ベースラインテスト'), say: 'Day 0 に<b>ベースライン</b>の模擬試験を受けます。現在は ' + SP_BASE + '%、目標は ' + SP_GOAL + '% で、差は ' + SP_GAP + ' ポイントです。', run: function (a) {
        paint(a, SP_ALL, 'll24-p1-goal ll24-p1-mina ll24-p1-base');
        mood(a, 'll24-p1-mina', null);
      }, wait: 3800 },
      { line: spAt('# 3. 期日から逆算', '試験 →'), say: '試験日から始めて<b>逆算</b>します。各週にマイルストーンを 1 つ置きます。', run: function (a) {
        spFill(a, 'blank', false);
        a.text('ll24-p1-side', '<div class="hd">逆算する</div>' +
          li('<b>3 月 28 日</b> 試験日') +
          li('<b>W4</b> 本番形式の模試 2 回、弱点を補強') +
          li('<b>W3</b> 難しいトピック、混合演習') +
          li('<b>W2</b> 中核トピック') +
          li('<b>W1</b> 基礎、習慣づくり'));
        tone(a, 'll24-p1-side', 'purple');
        paint(a, SP_ALL, SP_CAL);
      }, wait: 3800 },
      { line: spAt('# 4. 現実的', '毎日の短い', '時間枠を'), say: '<b>実際に使える</b>時間を見つけます。平日は ' + SP_WEEK[0][1] + ' 分、土曜は ' + SP_WEEK[5][1] + ' 分、合計で週 ' + SP_MIN + ' 分。カレンダーに予約します。', run: function (a) {
        spFill(a, 'min', false);
        a.text('ll24-p1-side', '<div class="hd">時間予算 · 1 週間あたり</div>' +
          li('月〜金：<b>' + SP_WEEK[0][1] + ' 分</b>（始業前）') +
          li('土：<b>' + SP_WEEK[5][1] + ' 分</b> 模擬試験') +
          li('日：<b>' + SP_WEEK[6][1] + ' 分</b> 週の振り返り') +
          li('合計：<b>' + SP_MIN + ' 分</b> ≈ ' + (SP_MIN / 60).toFixed(1) + ' h', 'll24-yes') +
          '<div class="ll24-p">短く定期的なセッションなら、睡眠や間隔をとる余地が残ります。</div>');
        tone(a, 'll24-p1-side', 'blue');
        paint(a, SP_ALL, SP_CAL);
      }, wait: 4000 },
      { line: spAt('# 5. 週の', '新しい内容 ·'), say: '1 つの<b>週のテンプレート</b>を繰り返します。新しい内容、復習日、土曜の模試、そして日曜の短い計画です。', run: function (a) {
        spFill(a, 'type', false);
        a.text('ll24-p1-side', '<div class="hd">週のテンプレート</div>' +
          ['n', 'r', 't', 'w'].map(function (t) {
            var days = SP_WEEK.map(function (d, i) { return d[0] === t ? SP_DAYS[i] : ''; }).filter(Boolean).join(', ');
            return '<div class="ll24-li ' + SP_TYPE[t][0] + '"><b>' + SP_TYPE[t][1] + '</b> · ' + days + '</div>';
          }).join('') +
          '<div class="ll24-p">毎週同じパターン：決めることが減り、続けやすくなります。</div>');
        tone(a, 'll24-p1-side', 'gray');
        paint(a, SP_ALL, SP_CAL);
      }, wait: 4000 },
      { line: spAt('間隔をあけた復習'), say: '1 日目に学んだトピックは、<b>' + SP_REV.map(function (d) { return d + 1; }).join(', ') + '</b> 日目に再び出てきます。復習の間隔は毎回広がります。', run: function (a) {
        spFill(a, 'type', true);
        a.text('ll24-p1-side', '<div class="hd">間隔をあけた復習 · 「ネットワーク」</div>' +
          li('学習：<b>Day 1</b>') +
          SP_GAPS.map(function (g, i) { return li('復習 +' + g + ' 日' + (g > 1 ? '' : '') + ' → <b>Day ' + (SP_REV[i] + 1) + '</b>', 'green'); }).join('') +
          '<div class="ll24-p">復習は読み直しではなく、記憶から答える短いクイズです。</div>');
        tone(a, 'll24-p1-side', 'green');
        paint(a, SP_ALL, SP_CAL);
        SP_REV.forEach(function (d, i) { a.later(250 + i * 300, function () { a.flash('ll24-p1-c' + d); }); });
      }, wait: 4200 },
      { line: spAt('# 6. 記録', 'テストで測る'), say: '時間ではなく<b>結果</b>を記録します。毎週土曜の模試を計画ラインと比べます。', run: function (a) {
        spFill(a, 'type', false);
        a.text('ll24-p1-side', spScores(2, '<div class="ll24-p">第 1〜2 週：計画どおり、または計画以上。</div>'));
        tone(a, 'll24-p1-side', 'blue');
        paint(a, SP_ALL, SP_CAL);
      }, wait: 3800 },
      { line: spAt('遅れたら？範囲を削り', '日曜：20 分'), say: '第 3 週は<b>計画より遅れ</b>ています（' + SP_ACT[2] + '% 対 ' + SP_PLAN[2] + '）。日曜の振り返りで Mina は脇道のトピックを削りますが、<b>復習はすべて残します</b>。第 4 週の結果は ' + SP_ACT[3] + '%.', run: function (a) {
        spFill(a, 'type', false);
        a.text('ll24-p1-side', spScores(4, li('W3 が遅れ → 任意の深掘りをやめ、復習は残し、混合クイズを 1 回追加', 'amber')));
        tone(a, 'll24-p1-side', 'green');
        paint(a, SP_ALL, SP_CAL + ' ll24-p1-moral');
        a.later(300, function () { a.flash('ll24-p1-c' + (SP_N - 1)); });
      }, wait: 4400 }
    ]
  });

  /* ======================= 2. Learning on the job ======================= */
  var ljCode = [
    '# 70-20-10（経験則）',
    '70 · 挑戦的な仕事とプロジェクト',
    '20 · 他者：フィードバック、メンター',
    '10 · 研修と読書',
    '',
    '# 経験から学ぶ（Kolb）',
    '実行 → 振り返り → 意味づけ → 再挑戦',
    '',
    '# アフター・アクション・レビュー · 15 分',
    '何を期待した？ 何が起きた？',
    'なぜ差が出た？ 次はどうする？',
    '',
    '# 人から学ぶ',
    '- 同行とペア作業。「どう判断したのですか？」と聞く',
    '- 良い質問：X を試し、Y を期待したが、Z が起きた',
    '',
    '# 背伸びはしても、折れない',
    '- 今のスキルより少し上のタスクを選ぶ',
    '',
    '# 定着させる',
    '- 学習ログ：1 日 3 行',
    '- 人に教える：短いデモや文書'
  ];
  var ljAt = finder('learning-at-work', ljCode);
  var LJ_MIX = [[70, '仕事', '背伸びするタスク、プロジェクト、失敗', 'blue'], [20, '人', 'フィードバック、メンター、ペア作業', 'green'], [10, '研修', '研修、本、動画', 'purple']];
  if (sum(LJ_MIX.map(function (m) { return m[0]; })) !== 100) throw new Error('learning-at-work: 70-20-10 data');
  /* Kolb cycle nodes: [label, sub, x, y] around the centre (230, 214) */
  var LJ_C = { x: 230, y: 214 };
  var LJ_K = [
    ['Do（実行）', '具体的な経験', LJ_C.x - 75, 76],
    ['内省する', '何が起きた？', LJ_C.x + 70, LJ_C.y - 23],
    ['意味づけ', 'なぜ？ 経験則にする', LJ_C.x - 75, 306],
    ['再挑戦', '新しい考えを試す', LJ_C.x - 220, LJ_C.y - 23]
  ];
  var LJ_KW = 150, LJ_KH = 46;
  /* stretch zones: skill level and task difficulty on a 1–10 scale */
  var LJ_SKILL = 3;
  var LJ_TASKS = [['ドキュメントの誤字を直す', 2], ['API にフィールドを追加する', 4], ['次のリリースを担当する', 5], ['決済を再設計する', 9]];
  var ljZone = function (d) { var g = d - LJ_SKILL; return g <= 0 ? 0 : g <= 2 ? 1 : 2; };
  var LJ_ZN = [['コンフォート', '学びが少ない', 'gray'], ['ストレッチ', '最もよく学べる', 'green'], ['パニック', '早すぎ、遠すぎ', 'red']];
  var ljCount = [0, 0, 0]; LJ_TASKS.forEach(function (t) { ljCount[ljZone(t[1])]++; });
  if (ljCount.join() !== '1,2,1') throw new Error('learning-at-work: stretch data');
  /* zone ring radii (centre LJ_C) and dot positions */
  var LJ_R = [56, 108, 160];
  var LJ_DOT = [[LJ_C.x - 22, LJ_C.y + 8], [LJ_C.x + 62, LJ_C.y - 58], [LJ_C.x - 92, LJ_C.y + 42], [LJ_C.x + 92, LJ_C.y + 96]];
  LJ_TASKS.forEach(function (t, k) {
    var d = Math.hypot(LJ_DOT[k][0] - LJ_C.x, LJ_DOT[k][1] - LJ_C.y), z = ljZone(t[1]);
    if (!(d < LJ_R[z] && (z === 0 || d > LJ_R[z - 1]))) throw new Error('learning-at-work: dot ' + k + ' not in its zone');
  });
  var LJ_LOG = [
    ['月', 'デプロイ失敗：環境変数の設定漏れ', 'まず設定リストを確認する'],
    ['火', 'Rina とペアでバグ対応', 'ログは先頭から読む'],
    ['水', '見積もりが実際の半分だった', 'タスクを 1 日未満に分割する'],
    ['木', 'ロールバックの仕組みを質問した', '図に描いてから質問する'],
    ['金', '新しいフィールドをチームにデモした', '教えたことで理解の穴が 1 つ見つかった']
  ];
  var ljBar = function (n) {
    return '<div class="ll24-mix">' + LJ_MIX.map(function (m, k) {
      return '<span class="' + m[3] + (k < n ? '' : ' ll24-off') + '" style="width:' + m[0] + '%"><b>' + m[0] + '</b>' + (m[0] >= 20 ? ' ' + m[1] : '') + '</span>';
    }).join('') + '</div>';
  };
  var LJ_ALL = ['ll24-p2-mix', 'll24-p2-mc0', 'll24-p2-mc1', 'll24-p2-mc2', 'll24-p2-note', 'll24-p2-dot', 'll24-p2-side', 'll24-p2-sam', 'll24-p2-rina', 'll24-p2-bs', 'll24-p2-br', 'll24-p2-bad', 'll24-p2-good',
    'll24-p2-log', 'll24-p2-moral', 'll24-p2-zl'].concat(ids('ll24-p2-k', 4), ids('ll24-p2-z', 3), ids('ll24-p2-t', LJ_TASKS.length));
  var LJ_CYC = ids('ll24-p2-k', 4).join(' ') + ' ll24-p2-dot ll24-p2-side';
  var ljWires = function (a, n) { range(4).forEach(function (k) { if (k < n) a.draw('ll24-p2-a' + k); else a.rm('ll24-p2-a' + k, 'drawn'); }); };
  var ljNode = function (a, k) { a.rm(ids('ll24-p2-k', 4), 'll24-on'); if (k >= 0) { a.add('ll24-p2-k' + k, 'll24-on'); a.move('ll24-p2-dot', LJ_K[k][2] - 7, LJ_K[k][3] - 7); } };
  /* curved arrows between the node edges, clockwise */
  var LJ_ARC = [
    'M ' + (LJ_K[0][2] + LJ_KW) + ' ' + (LJ_K[0][3] + 30) + ' Q ' + (LJ_K[1][2] + 80) + ' 110 ' + (LJ_K[1][2] + 75) + ' ' + (LJ_K[1][3] - 4),
    'M ' + (LJ_K[1][2] + 75) + ' ' + (LJ_K[1][3] + LJ_KH + 4) + ' Q ' + (LJ_K[1][2] + 80) + ' 318 ' + (LJ_K[2][2] + LJ_KW + 4) + ' ' + (LJ_K[2][3] + 16),
    'M ' + LJ_K[2][2] + ' ' + (LJ_K[2][3] + 16) + ' Q ' + (LJ_K[3][2] + 70) + ' 318 ' + (LJ_K[3][2] + 75) + ' ' + (LJ_K[3][3] + LJ_KH + 4),
    'M ' + (LJ_K[3][2] + 75) + ' ' + (LJ_K[3][3] - 4) + ' Q ' + (LJ_K[3][2] + 70) + ' 110 ' + (LJ_K[0][2] - 4) + ' ' + (LJ_K[0][3] + 30)
  ];
  S.push({
    level: 'pro', id: 'learning-at-work', title: '仕事の中で学ぶ', pillar: '実践', file: 'learning-at-work.md',
    tag: '仕事での成長の多くは<b>やってみる、振り返る、質問する</b>ことから生まれます。そのループを意図的に回しましょう。',
    code: ljCode.join('\n'),
    html: svg(LJ_ARC.map(function (d, k) { return wire('ll24-p2-a' + k, d); }).join('')) +
      I('ll24-p2-mix', 40, 40, ljBar(3), { w: 718, cls: 'hidden' }) +
      LJ_MIX.map(function (m, k) {
        return I('ll24-p2-mc' + k, 40 + k * 245, 120, '<div class="hd">' + m[0] + '% · ' + m[1] + '</div><div class="ll24-p">' + m[2] + '</div>', { w: 228, cls: 'card ' + m[3] + ' hidden' });
      }).join('') +
      I('ll24-p2-note', 40, 246, 'リーダーシップ研究（McCall, Lombardo &amp; Eichinger）に由来する経験則で、正確な数値ではありません。ポイントは、研修は<b>実際の仕事と結び付けた</b>ときに最も効果を発揮することです。', { w: 720, cls: 'll24-tag gray ll24-wrap hidden' }) +
      /* Kolb cycle */
      LJ_K.map(function (n, k) {
        return I('ll24-p2-k' + k, n[2], n[3], '<b>' + n[0] + '</b><small>' + n[1] + '</small>', { w: LJ_KW, h: LJ_KH, cls: 'll24-node ' + ['blue', 'amber', 'purple', 'green'][k] + ' hidden' });
      }).join('') +
      I('ll24-p2-dot', 0, 0, '', { w: 18, h: 18, cls: 'll24-dot hidden' }) +
      I('ll24-p2-side', 470, 40, '', { w: 310, cls: 'card gray ll24-side hidden' }) +
      /* people */
      fig('ll24-p2-sam', 90, 290, 'Sam', 'チームの新人', 'blue') +
      fig('ll24-p2-rina', 330, 290, 'Rina', 'シニアエンジニア', 'green') +
      bub('ll24-p2-bs', 70, 160, 260, 'bl', 'blue') +
      bub('ll24-p2-br', 170, 50, 240, 'br', 'green') +
      bub('ll24-p2-bad', 30, 40, 400, 'bl', 'red') +
      bub('ll24-p2-good', 30, 150, 400, 'bl', 'green') +
      /* stretch zones */
      LJ_R.slice().reverse().map(function (r, j) {
        var k = 2 - j;
        return I('ll24-p2-z' + k, LJ_C.x - r, LJ_C.y - r, '', { w: 2 * r, h: 2 * r, cls: 'll24-zone ' + LJ_ZN[k][2] + ' hidden' });
      }).join('') +
      I('ll24-p2-zl', LJ_C.x - 160, 18, LJ_ZN.map(function (z) { return '<span class="chip ' + z[2] + '">' + z[0] + '</span>'; }).join(''), { w: 320, cls: 'll24-row hidden' }) +
      LJ_TASKS.map(function (t, k) {
        return I('ll24-p2-t' + k, LJ_DOT[k][0] - 13, LJ_DOT[k][1] - 13, String(k + 1), { w: 26, h: 26, cls: 'll24-pin ' + LJ_ZN[ljZone(t[1])][2] + ' hidden' });
      }).join('') +
      /* learning log */
      I('ll24-p2-log', 30, 40, '<div class="hd">Sam の学習ログ · 第 3 週</div>' +
        '<div class="ll24-lg ll24-lgh"><span>曜日</span><span>起きたこと</span><span>次回やること</span></div>' +
        LJ_LOG.map(function (r) { return '<div class="ll24-lg"><b>' + r[0] + '</b><span>' + r[1] + '</span><span>' + r[2] + '</span></div>'; }).join(''), { w: 420, cls: 'card blue hidden' }) +
      moral('ll24-p2-moral', 'やってみる、振り返る、質問する、人に教える。意図的に、毎週'),
    steps: [
      { line: ljAt('# 70-20-10', '70 ·', '20 ·', '10 ·'), say: 'よく知られた経験則では、成長の約 <b>70%</b> は挑戦的な仕事から、<b>20%</b> は人から、<b>10%</b> は研修から得られます。', run: function (a) {
        ljWires(a, 0); ljNode(a, -1);
        paint(a, LJ_ALL, 'll24-p2-mix ll24-p2-mc0 ll24-p2-mc1 ll24-p2-mc2 ll24-p2-note');
      }, wait: 4200 },
      { line: ljAt('# 経験から学ぶ', '実行 →'), say: '経験は、ループを閉じて初めて学びになります。Kolb のサイクルは<b>実行</b>から始まります。Sam の初めてのオンコール当番です。', run: function (a) {
        ljWires(a, 1); ljNode(a, 0);
        a.text('ll24-p2-side', '<div class="hd">Sam の初めてのオンコール当番</div>' +
          li('<b>実行：</b>夜 9 時にデプロイが失敗') +
          li('Sam は Rina の助けを借りてロールバック') +
          '<div class="ll24-p">次のステップがなければ、ただのストレスの多い夜で終わります。</div>');
        tone(a, 'll24-p2-side', 'blue');
        paint(a, LJ_ALL, LJ_CYC);
      }, wait: 3600 },
      { line: ljAt('実行 →'), say: '次に<b>振り返り</b>、<b>意味づけ</b>をして、新しい考えで<b>再挑戦</b>します。これでサイクルが 1 周です。', run: function (a) {
        ljWires(a, 4); ljNode(a, 3);
        a.text('ll24-p2-side', '<div class="hd">サイクルの 1 周</div>' +
          li('<b>振り返り：</b>新しい設定値が一度も設定されていなかった', 'amber') +
          li('<b>意味づけ：</b>「デプロイ前に設定を確認する」', 'purple') +
          li('<b>再挑戦：</b>デプロイ手順リストに確認項目を追加', 'green'));
        tone(a, 'll24-p2-side', 'gray');
        paint(a, LJ_ALL, LJ_CYC);
        range(3).forEach(function (k) { a.later(300 + k * 550, function () { ljNode(a, k + 1); }); });
      }, wait: 4200 },
      { line: ljAt('# アフター・アクション', '何を期待した', 'なぜ差が出た'), say: '15 分の<b>アフター・アクション・レビュー</b>で振り返りを習慣にします。4 つの質問で、責めることはしません。', run: function (a) {
        ljWires(a, 4); ljNode(a, 1);
        a.text('ll24-p2-side', '<div class="hd">アフター・アクション・レビュー · 15 分</div>' +
          li('<b>期待は？</b> 10 分でデプロイ') +
          li('<b>結果は？</b> 失敗し、40 分後にロールバック') +
          li('<b>なぜ？</b> 新しい設定が抜けていた') +
          li('<b>次回は？</b> リストに設定確認を追加', 'll24-yes'));
        tone(a, 'll24-p2-side', 'amber');
        paint(a, LJ_ALL, LJ_CYC);
      }, wait: 4200 },
      { line: ljAt('- 同行とペア作業'), say: '20% の部分：人から学びます。<b>同行</b>し、<b>ペア</b>で作業し、専門家に<b>どう判断したか</b>を聞きます。何をしたかだけではありません。', run: function (a) {
        ljWires(a, 0); ljNode(a, -1);
        a.text('ll24-p2-bs', '「本番で直さずにロールバックすべきだと、どうしてわかったのですか？」');
        a.text('ll24-p2-br', '「経験則として、修正に 5 分以上かかるなら、まずロールバックします」');
        a.text('ll24-p2-side', '<div class="hd">人から学ぶ方法</div>' +
          li('専門家に 1 時間同行する') +
          li('実際のタスクでペアを組み、役割を交代する') +
          li('手順だけでなく<b>理由</b>を聞く') +
          li('週に 1 つフィードバックをもらう'));
        tone(a, 'll24-p2-side', 'green');
        paint(a, LJ_ALL, 'll24-p2-sam ll24-p2-rina ll24-p2-bs ll24-p2-br ll24-p2-side');
        mood(a, 'll24-p2-sam', null); mood(a, 'll24-p2-rina', 'hap');
        a.show('ll24-p2-bs'); a.hide('ll24-p2-br');
        a.later(900, function () { a.show('ll24-p2-br'); a.flash('ll24-p2-br'); });
      }, wait: 4200 },
      { line: ljAt('- 良い質問'), say: '良い質問は専門家の時間を節約し、<b>あなた</b>自身の学びも増やします。試したこと、期待したこと、実際に起きたことを伝えましょう。', run: function (a) {
        a.text('ll24-p2-bad', '✗ 「動きません。助けてもらえますか？」');
        a.text('ll24-p2-good', '✓ 「サービスの再起動を<b>試しました</b>。200 が返ると<b>期待しました</b>が、30 秒後にタイムアウトが<b>起きました</b>。データベースが原因だと思うのですが、何を見落としているでしょうか？」');
        a.text('ll24-p2-side', '<div class="hd">質問する前に</div>' +
          li('まず 15〜30 分は自分で試す') +
          li('X を<b>試した</b> · Y を<b>期待した</b> · Z が<b>起きた</b>') +
          li('自分なりの推測を伝える') +
          li('答えを書き留める（ログに）', 'll24-yes'));
        tone(a, 'll24-p2-side', 'blue');
        paint(a, LJ_ALL, 'll24-p2-sam ll24-p2-rina ll24-p2-bad ll24-p2-good ll24-p2-side');
        mood(a, 'll24-p2-sam', 'hap'); mood(a, 'll24-p2-rina', 'hap');
      }, wait: 4400 },
      { line: ljAt('# 背伸び', '- 今のスキルより少し上'), say: '<b>ストレッチゾーン</b>のタスクを選びます。今のスキルより少し上のものです。簡単すぎると学びが少なく、難しすぎるとパニックになります。', run: function (a) {
        a.text('ll24-p2-side', '<div class="hd">Sam のスキル： ' + LJ_SKILL + ' / 10</div>' +
          LJ_TASKS.map(function (t, k) {
            var z = ljZone(t[1]);
            return li('<b>' + (k + 1) + '</b> ' + t[0] + ' · レベル ' + t[1] + ' → ' + LJ_ZN[z][0], LJ_ZN[z][2]);
          }).join('') +
          '<div class="ll24-p">マネージャーに、月に 1 つ背伸びするタスクを頼みましょう。サポート付きで。</div>');
        tone(a, 'll24-p2-side', 'green');
        paint(a, LJ_ALL, 'll24-p2-z0 ll24-p2-z1 ll24-p2-z2 ll24-p2-zl ll24-p2-side ' + ids('ll24-p2-t', LJ_TASKS.length).join(' '));
        range(LJ_TASKS.length).forEach(function (k) { a.later(200 + k * 300, function () { a.flash('ll24-p2-t' + k); }); });
      }, wait: 4400 },
      { line: ljAt('# 定着させる', '- 学習ログ'), say: '<b>学習ログ</b>をつけます。起きたことと、次回やることを書きます。3 行、5 分です。', run: function (a) {
        a.text('ll24-p2-side', '<div class="hd">ログが効く理由</div>' +
          li('書くことで振り返らざるを得なくなる') +
          li('金曜に読み返すことが間隔をあけた復習になる') +
          li(LJ_LOG.length + ' 件の記録（今週） = ' + LJ_LOG.length + ' 件の教訓を蓄積', 'll24-yes'));
        tone(a, 'll24-p2-side', 'purple');
        paint(a, LJ_ALL, 'll24-p2-log ll24-p2-side');
      }, wait: 4000 },
      { line: ljAt('- 人に教える'), say: '最後に<b>人に教えます</b>。10 分のデモや短い文書です。説明すると理解の穴が見つかり、チームの役にも立ちます。', run: function (a) {
        a.text('ll24-p2-side', '<div class="hd">人に教える · 金曜</div>' +
          li('10 分のデモ：「ロールバックの仕組み」') +
          li('チーム wiki に 1 ページの文書') +
          li('チームからの質問で理解の穴が 1 つ見つかる', 'amber') +
          li('その穴は来週のログへ', 'll24-yes'));
        tone(a, 'll24-p2-side', 'green');
        paint(a, LJ_ALL, 'll24-p2-log ll24-p2-side ll24-p2-moral');
      }, wait: 4400 }
    ]
  });

  /* ======================= 3. Learning with AI tools ======================= */
  var aiCode = [
    '# AI はチューターに。ゴーストライターにしない',
    '説明、クイズ、フィードバックに使う',
    '学ぶために必要な思考までは任せない',
    '',
    '# 学習に役立つプロンプト',
    '「私のレベルに合わせて、例を 1 つ使って説明して」',
    '「1 問ずつクイズを出して」',
    '「これが私の説明です。何が足りない？」',
    '',
    '# 裏目に出る近道',
    '答えをコピー → 速く感じるが、ほとんど残らない',
    '',
    '# 信頼しつつ、検証する',
    'AI は自信満々に間違えることがある',
    '情報源を確認し、コードを実行する',
    '',
    '# シンプルなループ',
    'まず試す → 聞く → 閉じる → 思い出す → 練習する',
    '',
    '# ルールとプライバシー',
    '✗ 機密情報や個人情報は入れない',
    '✓ 講座と会社のルールに従う'
  ];
  var aiAt = finder('learning-with-ai', aiCode);
  /* illustrative scores (%): practice with the tool, and a test a week later without it */
  var AI_RES = [['答えをコピー', 'red', 90, 45], ['チューターとして使う', 'green', 70, 75]];
  if (!(AI_RES[0][2] > AI_RES[1][2] && AI_RES[0][3] < AI_RES[1][3])) throw new Error('learning-with-ai: result data');
  var AI_LOOP = [['まず試す', 'blue'], ['AI に聞く', 'purple'], ['閉じる', 'gray'], ['再現率（Recall）', 'amber'], ['練習する', 'green']];
  var aiMsg = function (who, html) {
    return '<div class="ll24-msg ll24-' + who + '"><i>' + (who === 'me' ? 'Mina' : 'AI チューター') + '</i>' + html + '</div>';
  };
  var aiRes = function () {
    return '<div class="hd">同じトピック、2 つのやり方 · 説明用の例</div>' +
      '<div class="ll24-rh"><span></span><span>練習のスコア（AI あり）</span><span>1 週間後のテスト（AI なし）</span></div>' +
      AI_RES.map(function (r) {
        return '<div class="ll24-rr"><b class="' + r[1] + '">' + r[0] + '</b>' +
          [2, 3].map(function (j) { return '<span class="ll24-sbar"><i class="' + r[1] + '" style="width:' + r[j] + '%"></i><em>' + r[j] + '%</em></span>'; }).join('') + '</div>';
      }).join('') +
      '<div class="ll24-p">コピーは速く感じ、<b>今日</b>のスコアも高くなりますが、定着は少なくなります。記憶を作るのは、努力して思い出すことです。</div>';
  };
  var AI_ALL = ['ll24-p3-mina', 'll24-p3-bot', 'll24-p3-tut', 'll24-p3-gw', 'll24-p3-chat', 'll24-p3-res', 'll24-p3-term', 'll24-p3-rules', 'll24-p3-moral', 'll24-p3-cap'].concat(ids('ll24-p3-l', AI_LOOP.length));
  var AI_CHAT = 'll24-p3-mina ll24-p3-bot ll24-p3-chat';
  S.push({
    level: 'pro', id: 'learning-with-ai', title: 'AI ツールで学ぶ', pillar: 'AI', file: 'learning-with-ai.md',
    tag: 'AI は、あなたに考えさせる<b>チューター</b>として使いましょう。代わりに考えてくれる近道にしてはいけません。',
    code: aiCode.join('\n'),
    html: svg(AI_LOOP.slice(0, -1).map(function (s, k) {
      var x = 70 + k * 136 + 118;
      return wire('ll24-p3-w' + k, 'M ' + x + ' 230 L ' + (x + 16) + ' 230');
    }).join('')) +
      fig('ll24-p3-mina', 40, 300, 'Mina', '学習者', 'blue') +
      fig('ll24-p3-bot', 690, 300, 'AI チューター', 'チャットアシスタント', 'purple', BOT) +
      I('ll24-p3-tut', 40, 60, '<div class="hd">✓ チューター</div>' +
        li('あなたのレベルに合わせて説明する') + li('<b>あなたに</b>質問する') + li('あなたの答えをチェックする') + li('考えるのはあなた', 'll24-yes'), { w: 340, cls: 'card green hidden' }) +
      I('ll24-p3-gw', 420, 60, '<div class="hd">✗ ゴーストライター</div>' +
        li('代わりに答えを書く') + li('あなたはコピー＆ペーストするだけ') + li('はかどった気になる') + li('ほとんど身につかない', 'll24-no'), { w: 340, cls: 'card red hidden' }) +
      I('ll24-p3-chat', 130, 20, '', { w: 540, cls: 'll24-chat hidden' }) +
      I('ll24-p3-res', 110, 70, aiRes(), { w: 580, cls: 'card gray hidden' }) +
      I('ll24-p3-term', 130, 210, '', { w: 540, cls: 'll24-term hidden' }) +
      I('ll24-p3-cap', 70, 150, '努力を自分の側に残す学習ループ', { w: 660, cls: 'll24-cap hidden' }) +
      AI_LOOP.map(function (s, k) {
        return I('ll24-p3-l' + k, 70 + k * 136, 206, '<b>' + (k + 1) + '</b> ' + s[0], { w: 118, h: 48, cls: 'll24-step ' + s[1] + ' hidden' });
      }).join('') +
      I('ll24-p3-rules', 130, 90, '<div class="ll24-two"><div><div class="hd">✓ すること</div>' +
        li('架空の例や公開されている例を使う') + li('聞かれたら AI を使ったと伝える') + li('講座 / 会社のポリシーに従う') +
        '</div><div><div class="hd">✗ しないこと</div>' +
        li('顧客データやパスワードを貼り付ける', 'll24-no') + li('同僚の個人情報を貼り付ける', 'll24-no') + li('テストで AI の成果を自分のものとして提出する', 'll24-no') +
        '</div></div>', { w: 540, cls: 'card amber hidden' }) +
      moral('ll24-p3-moral', 'AI が考えるなら、学ぶのも AI だけ'),
    steps: [
      { line: aiAt('# AI はチューター', '説明、クイズ', '思考までは任せない'), say: 'AI チャットツールは、辛抱強い<b>チューター</b>にも、宿題を代わりにやる<b>ゴーストライター</b>にもなります。学びにつながるのは前者だけです。', run: function (a) {
        paint(a, AI_ALL, 'll24-p3-mina ll24-p3-bot ll24-p3-tut ll24-p3-gw');
        mood(a, 'll24-p3-mina', null); mood(a, 'll24-p3-bot', null);
      }, wait: 3800 },
      { line: aiAt('「私のレベルに合わせて'), say: '<b>自分のレベルに合わせて説明</b>するよう頼み、具体例を 1 つ出してもらいます。そのあと自分の言葉で言い直します。', run: function (a) {
        a.text('ll24-p3-chat', aiMsg('me', 'クラウドは初心者です。<b>ロードバランサー</b>を初心者向けに、身近な例を 1 つ使って説明してください。') +
          aiMsg('ai', 'レジが 5 台あるスーパーを想像してください。店員が新しく来たお客さんを一番短い列に案内します。ロードバランサーは、Web リクエストに対して複数のサーバー間で同じことを行います。'));
        paint(a, AI_ALL, AI_CHAT);
        mood(a, 'll24-p3-mina', null); mood(a, 'll24-p3-bot', 'hap');
      }, wait: 4200 },
      { line: aiAt('「1 問ずつクイズ'), say: 'さらに良いのは、1 問ずつ<b>クイズを出してもらう</b>ことです。記憶から答えることがアクティブリコール（能動的想起）です。', run: function (a) {
        a.text('ll24-p3-chat', aiMsg('me', 'ロードバランサーについてクイズを出してください。<b>1 問ずつ</b>、私が答えるまで正解は言わないでください。') +
          aiMsg('ai', 'Q1：3 台のサーバーのうち 1 台がクラッシュしました。ロードバランサーはどうすべきですか？') +
          aiMsg('me', 'そのサーバーへのトラフィックを止める…ヘルスチェックを使って？'));
        paint(a, AI_ALL, AI_CHAT);
        mood(a, 'll24-p3-mina', 'hap'); mood(a, 'll24-p3-bot', 'hap');
      }, wait: 4200 },
      { line: aiAt('「これが私の説明'), say: 'まず<b>自分の説明</b>を書き、何が間違っているか、何が足りないかを聞きます。自分の考えへのフィードバックです。', run: function (a) {
        a.text('ll24-p3-chat', aiMsg('me', '私の説明：「ロードバランサーは 1 台のサーバーを速くする」。<b>何が間違っていて、何が足りませんか？</b>') +
          aiMsg('ai', '少し違います。1 台のサーバーを速くするわけではありません。リクエストを複数のサーバーに<b>分散</b>し、正常でないサーバーを避けます。1 文でもう一度説明してみますか？'));
        paint(a, AI_ALL, AI_CHAT);
        mood(a, 'll24-p3-mina', null); mood(a, 'll24-p3-bot', null);
      }, wait: 4400 },
      { line: aiAt('# 裏目に出る近道', '答えをコピー'), say: '落とし穴：答えのコピーは速く<b>感じ</b>、練習ではスコアも高くなります。しかし 1 週間後には、ずっと少ししか残っていません。', run: function (a) {
        paint(a, AI_ALL, 'll24-p3-res');
      }, wait: 4600 },
      { line: aiAt('# 信頼しつつ、検証する', 'AI は自信満々に'), say: 'AI は<b>自信満々に間違える</b>ことがあります。ここでは Python のリストにないメソッドを提案しています。', run: function (a) {
        a.text('ll24-p3-chat', aiMsg('me', 'Python のリストの要素数はどう数えますか？') +
          aiMsg('ai', '<code>my_list.length()</code> を使います。'));
        a.text('ll24-p3-term', '<div class="ll24-th">簡単なチェック · 実行してみる</div><code>&gt;&gt;&gt; [3, 1, 2].length()</code><code class="ll24-err">AttributeError: \'list\' object has no attribute \'length\'</code>');
        paint(a, AI_ALL, 'll24-p3-chat ll24-p3-mina ll24-p3-bot');
        mood(a, 'll24-p3-mina', 'sad'); mood(a, 'll24-p3-bot', null);
        a.later(800, function () { a.show('ll24-p3-term'); a.flash('ll24-p3-term'); });
      }, wait: 4200 },
      { line: aiAt('情報源を確認'), say: '<b>検証</b>します。コードを実行し、公式ドキュメントや教科書を確認します。ここでの正解は <code>len(my_list)</code> です。', run: function (a) {
        a.text('ll24-p3-chat', aiMsg('me', 'Python のリストの要素数はどう数えますか？') +
          aiMsg('ai', '<code>my_list.length()</code> を使います。'));
        a.text('ll24-p3-term', '<div class="ll24-th">Python ドキュメントで確認済み · 実行してみる</div><code>&gt;&gt;&gt; len([3, 1, 2])</code><code class="ll24-ok">3</code>');
        paint(a, AI_ALL, 'll24-p3-chat ll24-p3-term ll24-p3-mina ll24-p3-bot');
        mood(a, 'll24-p3-mina', 'hap'); mood(a, 'll24-p3-bot', null);
      }, wait: 4000 },
      { line: aiAt('# シンプルなループ', 'まず試す →'), say: '努力を自分の側に残すループです。<b>まず自分で試し</b>、質問し、それから<b>チャットを閉じて</b>自分で思い出します。', run: function (a) {
        range(AI_LOOP.length - 1).forEach(function (k) { a.rm('ll24-p3-w' + k, 'drawn'); });
        paint(a, AI_ALL, 'll24-p3-cap ll24-p3-mina ll24-p3-bot ' + ids('ll24-p3-l', AI_LOOP.length).join(' '));
        mood(a, 'll24-p3-mina', 'hap'); mood(a, 'll24-p3-bot', 'hap');
        range(AI_LOOP.length - 1).forEach(function (k) { a.later(200 + k * 350, function () { a.draw('ll24-p3-w' + k); a.flash('ll24-p3-l' + (k + 1)); }); });
      }, wait: 4200 },
      { line: aiAt('# ルールとプライバシー', '✗ 機密情報', '✓ 講座と会社のルール'), say: '最後にルールです。チャットツールに機密情報や個人情報を入れないこと、そして<b>講座と会社のポリシー</b>に従うことです。', run: function (a) {
        range(AI_LOOP.length - 1).forEach(function (k) { a.rm('ll24-p3-w' + k, 'drawn'); });
        paint(a, AI_ALL, 'll24-p3-rules ll24-p3-moral');
      }, wait: 4400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ---------------- Go deeper ---------------- */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'study-plan': {
      facts: [
        ['目標', '具体的で、期限があり、測定できるもの。「上達する」ではなく「3 月 28 日までに模試で 70% を取る」'],
        ['ベースライン', 'Day 0 のテストで差の大きさと弱いトピックがわかり、必要なところに時間を使える'],
        ['逆算型の計画', '期日から始め、週ごとにマイルストーンを 1 つ置き、次に毎日のタスクを決める'],
        ['間隔をあける', '同じ時間でも、1 回にまとめるより数日・数週間に分けた復習のほうが効果が高い（分散効果）'],
        ['実行意図', '「平日の 7:00 になったら、机で 40 分勉強する」— いつ・どこでを決めておくと、計画を実行できる可能性がずっと高まる（Gollwitzer）'],
        ['フィードバックループ', '毎週の模試スコアを計画ラインと比べると、遅れに早く気づける']
      ],
      pitfalls: [
        '結果ではなく時間（「10 時間勉強する」）で計画すること。',
        '新しい内容ばかりで計画を埋め、復習日を入れないこと。',
        '現実の生活を無視した理想のスケジュール。空き時間の 100% ではなく 80% で計画しましょう。',
        '遅れたときに、新しいトピックで「追いつく」ために復習を飛ばすこと。以前学んだことが薄れます。',
        '計画を見直さないこと。調整されない計画は罪悪感のリストになります。'
      ],
      uses: [
        '決まった週数で資格試験や語学試験（例：JLPT）に備える。',
        '開始日が決まっているプロジェクトのために新しいツールを学ぶ。',
        'チームのオンボーディングを計画する：週ごとのマイルストーンと確認クイズ。'
      ],
      interview: [
        { q: '新しい技術を 1 か月で学ぶ計画をどう立てますか？', a: '期限付きの測定可能な目標を立て、ベースラインを測り、週ごとのマイルストーンに逆算し、毎日の短いセッションを予定に入れ、間隔をあけた復習と週 1 回の模擬テストを組み込み、結果をもとに毎週調整します。' },
        { q: '学習計画より遅れています。何を削りますか？', a: '任意のトピックや価値の低いトピックです。復習は残します。復習を飛ばすと、すでに学んだことを忘れてしまうからです。' }
      ]
    },

    'learning-at-work': {
      facts: [
        ['70-20-10', 'Center for Creative Leadership（McCall, Lombardo & Eichinger）に由来する経験則：成長の大部分は経験から、次に人から、次に正式な学習から得られる。数値は正確なものではない'],
        ['Kolb のサイクル', '具体的経験 → 内省的観察 → 抽象的概念化 → 能動的実験'],
        ['アフター・アクション・レビュー', '責めない短い振り返り：何を期待したか、何が起きたか、なぜか、次回どうするか。最初に使ったのは米陸軍'],
        ['ストレッチゾーン', '今のスキルより少し上のタスクを、サポート付きで行うと最も多く学べる（Vygotsky の発達の最近接領域も参照）'],
        ['プロテジェ効果', '教える準備をし、他の人に説明することで、自分自身もよりよく学べる']
      ],
      pitfalls: [
        '研修を待ってから学び始めること。学びの大半は仕事そのものの中にあります。',
        '何年も同じタスクを続けること。背伸びや振り返りのない経験からは、ほとんど学べません。',
        '振り返りが責任追及になること。人は実際に起きたことを話さなくなります。',
        '何を試したかを言わずに「動きません、助けて」と聞くこと。',
        'サポートなしで背伸びするタスクを引き受けること。それはパニックゾーンです。'
      ],
      uses: [
        '新しいチームやコードベースへのオンボーディング。',
        'アフター・アクション・レビューで、インシデントや納期遅れをチームの学びに変える。',
        '四半期ごとに 1 つの背伸び目標をマネージャーと合意し、相談できるメンターもつける。'
      ],
      interview: [
        { q: '新しい職場で、新しい分野をどうやって素早く学びますか？', a: '早い段階で実際のタスクを担当し、専門家とペアを組んでどう判断しているかを聞き、短い学習ログをつけ、マイルストーンごとに振り返り、学んだことをデモや文書で人に教えます。' },
        { q: 'リリースに失敗した後の振り返りをどう進めますか？', a: '責めないアフター・アクション・レビューです。何を期待したか、何が起きたか、なぜかを確認し、担当者付きの具体的な変更を 1〜2 つ決めます。そして後日、それが実行されたかを確認します。' }
      ]
    },

    'learning-with-ai': {
      facts: [
        ['チューター vs ゴーストライター', '学びにはあなた自身の努力が必要：思い出す、説明する、解く。それをすべて代わりにやるツールは、学びそのものを取り除いてしまう'],
        ['エビデンス', '高校生の数学を対象にした 2024 年のフィールド研究（Bastani ら）では、チャットに自由にアクセスできると練習のスコアは上がったが、その後の試験のスコアは下がった。答えではなくヒントを出すチューター版では、その害はほぼ避けられた'],
        ['流暢性の錯覚', 'わかりやすい答えを読むと理解した気になるが、本当にできるかは自分をテストしないとわからない'],
        ['ハルシネーション', '言語モデルは、存在しない関数や出典を含め、流暢で自信に満ちた誤った文章を生成することがある'],
        ['検証', 'コードを実行し、公式ドキュメント、教科書、信頼できる情報源を確認する']
      ],
      pitfalls: [
        '自分で問題に取り組む前に完全な解答を求めること。',
        '自分の言葉に直さずに説明をコピーすること。',
        '存在を確認せずに引用や API を信じること。',
        '業務上の機密データ、顧客データ、パスワードをチャットツールに貼り付けること。',
        'AI の利用に関する試験や講座のルールを破ること。'
      ],
      uses: [
        '試験前に「1 問ずつクイズを出して」と頼み、間違えたところを復習する。',
        '教科書がわかりにくいときに、より簡単な説明や別の例を求める。',
        '自分の要約やコードにフィードバックをもらい、自分で直す。',
        '練習問題を作ってもらい、答えを見る前に自分で解く。'
      ],
      interview: [
        { q: '新しいことを学ぶとき、AI ツールをどう使いますか？', a: 'まず自分で試し、次に自分のレベルに合った説明やクイズを頼み、チャットを閉じて自分で思い出し、事実やコードは公式の情報源で検証します。' },
        { q: '学習に AI を使うリスクは何ですか？', a: '記憶を作る努力を省いてしまうこと、間違った答えを信じること、機密データを漏らすことです。考えることは自分で行い、検証し、ルールに従います。' }
      ]
    }
  });
})();
