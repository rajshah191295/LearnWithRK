/* Leadership & Strategy track — Real world lessons (level 'pro'): your first 90 days, leading through a crisis,
 * growing future leaders.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates (0-indexed, looked up by text with `at`; a missing text throws).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest), so a
 * deep link or fast-forward lands on the same picture as live playback.
 * People are simple schematic SVG figures; all names and companies are fictional.
 * The top-right corner of the stage is kept clear for the player badge.
 * CSS: realworld.css (every class and id prefixed ld4-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };

  /* step line lookup: at('text a', 'text b') -> index (or array of indexes) of the first note line containing each text */
  var finder = function (lines, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error('leadership realworld ' + name + ': note line not found: ' + arguments[k]);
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
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };

  /* ---- a person: head, body, eyes, three mouths (ok / happy / sad), optional tie for leads ---- */
  var FIG = '<svg class="ld4-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="ld4-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<path class="ld4-tie" d="M32 40 L28.5 46 L32 58 L35.5 46 Z"/>' +
    '<circle class="ld4-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="ld4-eye" cx="27" cy="18.5" r="1.8"/><circle class="ld4-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="ld4-mo ld4-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="ld4-mo ld4-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="ld4-mo ld4-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b>' + (role ? '<small>' + role + '</small>' : ''), { w: 64, cls: 'ld4-fig ' + (cls || 'gray') + ' hidden' });
  };
  var mood = function (a, idl, m) { a.rm(idl, 'ld4-hap ld4-sad'); if (m) a.add(idl, 'ld4-' + m); };
  /* speech bubble; tail: bl / br / bc (down-left / down-right / down-centre) */
  var bub = function (id, x, y, w, tail, cls) { return I(id, x, y, '', { w: w, cls: 'ld4-bub ld4-' + tail + ' ' + (cls || 'gray') + ' hidden' }); };
  var tag = function (id, x, y, w, html, cls) { return I(id, x, y, html, { w: w, cls: 'ld4-tag ' + (cls || 'gray') + ' hidden' }); };
  var li = function (html, cls) { return '<div class="ld4-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; };
  /* horizontal bars: rows [label, value, tone]; max = full width */
  var bars = function (rows, max, unit) {
    return rows.map(function (r) {
      return '<div class="ld4-bar ' + r[2] + '"><span class="ld4-bl">' + r[0] + '</span><span class="ld4-bt"><i style="width:' +
        (100 * r[1] / max).toFixed(1) + '%"></i></span><b>' + r[1] + (unit || '') + '</b></div>';
    }).join('');
  };

  var S = [];

  /* ======================= 1. Your first 90 days ======================= */
  var f9Code = [
    '# 最初の 90 日（Michael Watkins に基づく）',
    '自分を昇進させる：前の仕事を手放す',
    '- 今のあなたの価値 = チームの成果',
    '',
    '# 第 1〜3 週 · 速く学ぶ',
    '- リスニングツアー：チーム、上司、同僚、顧客との 1on1',
    '- 尋ねる：何がうまくいっている？ 何がうまくいっていない？ あなたなら何を変える？',
    '- 共通テーマを探す（一人の大きな声ではなく）',
    '',
    '# 診断：状況を見極める · STARS',
    '立ち上げ · 立て直し · 急成長',
    '再編 · 成功の維持',
    '',
    '# 期待のすり合わせ：上司と合意する',
    '- 状況、期待、スタイル、リソース、あなたの成長',
    '- 書き出す：90 日目に向けた目標を 3 つ',
    '',
    '# 早期の成果を確保する',
    '- 1〜2 件選ぶ：チームが気にしている、目に見える問題を',
    '- 正しい勝ち方：ヒーローとしてではなく、チームと一緒に',
    '',
    '# チームを築く',
    '- 実際の仕事を観察してから、60 日目までに役割を公平に判断する',
    '',
    '# 30-60-90 日プラン',
    '1〜30 日目 学ぶ · 31〜60 日目 最初の成果 · 61〜90 日目 築く'
  ];
  var f9At = finder(f9Code, 'first-90-days');
  var F9_PH = [['1〜30 日目', '学ぶ'], ['31〜60 日目', '最初の成果'], ['61〜90 日目', '築く']];
  /* Maya's week: hands-on coding hours before and target */
  var F9_WEEK = 40, F9_CODE = [32, 8];
  var f9Pct = F9_CODE.map(function (h) { return Math.round(100 * h / F9_WEEK); });
  if (f9Pct[0] !== 80 || f9Pct[1] !== 20) throw new Error('first-90-days: week data');
  /* listening tour: [group, who, conversations, x, y, tone] */
  var F9_TOUR = [
    ['チーム', '6 人のエンジニア', 6, 96, 96, 'green'],
    ['上司', 'Omar · ディレクター', 1, 640, 96, 'amber'],
    ['同業者', '他のチームリーダー', 3, 96, 252, 'purple'],
    ['顧客', '社内ユーザー', 2, 640, 252, 'blue']
  ];
  var F9_TOTAL = sum(F9_TOUR.map(function (t) { return t[2]; }));
  if (F9_TOTAL !== 12) throw new Error('first-90-days: tour data');
  /* themes heard in the tour: [theme, how many of the 12 people raised it, tone] */
  var F9_THEMES = [
    ['リリースが遅く、リスクが高い', 7, 'red'],
    ['優先順位が毎週変わる', 5, 'amber'],
    ['オンコールの負担が大きすぎる', 4, 'amber'],
    ['「全部を新しい言語で書き直そう」', 1, 'gray']
  ];
  F9_THEMES.forEach(function (t, k) {
    if (t[1] > F9_TOTAL || (k && t[1] > F9_THEMES[k - 1][1])) throw new Error('first-90-days: theme data');
  });
  var F9_STARS = [
    ['立ち上げ', '新しく立ち上げる', '人とリソースを集める'],
    ['立て直し', '明らかに問題を抱えている', '素早く動き、損失を止める'],
    ['急成長', '急成長中', '仕組みを整え、よい人を採用する'],
    ['再編', '問題へ向かいつつある', '変化の必要性を見える化する'],
    ['成功の維持', '好調', 'うまくいっていることを守り、それから築く']
  ];
  var F9_PICK = 3;   /* the checkout team's situation */
  var F9_FIVE = ['状況（Situation）', '期待（Expectations）', 'スタイル（Style）', 'リソース（Resources）', '自分の成長（Your growth）'];
  /* early-win candidates: [key, label, impact 1-5, effort 1-5] */
  var F9_WINS = [
    ['A', '明確な優先順位リストを 1 つ公開する', 4, 1],
    ['B', '不安定なリリーステストを直す', 5, 2],
    ['C', 'チェックアウトサービスを書き直す', 5, 5],
    ['D', '新しいチームロゴをデザインする', 1, 1]
  ];
  var f9Score = F9_WINS.map(function (w) { return w[2] / w[3]; });
  var f9Order = range(F9_WINS.length).sort(function (p, q) { return f9Score[q] - f9Score[p]; });
  var F9_CHOSEN = f9Order.filter(function (k) { return F9_WINS[k][2] >= 3; }).slice(0, 2);
  if (F9_CHOSEN.join() !== '0,1') throw new Error('first-90-days: early-win data');
  var f9X = function (effort) { return 120 + (effort - 1) * 72; };
  var f9Y = function (impact) { return 330 - (impact - 1) * 50; };
  /* release lead time in days, four releases before and after the early win */
  var F9_REL = [[3, 4, 2, 3], [1, 1, 1, 1]];
  var f9Rel = F9_REL.map(function (r) { return sum(r) / r.length; });
  if (f9Rel[0] !== 3 || f9Rel[1] !== 1) throw new Error('first-90-days: release data');
  var F9_TEAM = ['Ana', 'Leo', 'Kai', 'Mei', 'Jo', 'Noor'];
  if (F9_TEAM.length !== F9_TOUR[0][2]) throw new Error('first-90-days: team data');
  var F9_PLAN = [
    ['傾聴の 1on1 を 12 回', '診断：再編', 'Omar と 3 つの目標に合意'],
    ['優先順位リストを公開（成果 A）', '不安定なテストをチームが修正（成果 B）', 'リリース日数： ' + f9Rel[0] + ' 日 → ' + f9Rel[1]],
    ['6 人全員の役割と成長プラン', 'オンコール当番を再調整', 'Omar との 90 日目レビュー']
  ];

  var F9_ALL = ['f1-maya', 'f1-old', 'f1-new', 'f1-hrs', 'f1-cnt', 'f1-qs', 'f1-th', 'f1-sn', 'f1-omar', 'f1-five', 'f1-bm', 'f1-bo', 'f1-goal',
    'f1-grid', 'f1-ax', 'f1-ay', 'f1-wins', 'f1-hero', 'f1-good', 'f1-res', 'f1-obs', 'f1-moral']
    .concat(ids('f1-p', 3), ids('f1-g', F9_TOUR.length), ids('f1-gt', F9_TOUR.length), ids('f1-st', F9_STARS.length),
      ids('f1-c', F9_WINS.length), ids('f1-tm', F9_TEAM.length), ids('f1-q', 3));
  var F9_PHS = ids('f1-p', 3).join(' ');
  var f9Phase = function (a, k) {
    range(3).forEach(function (j) {
      tone(a, 'f1-p' + j, (k === 3 || j === k) ? (k === 3 ? 'green' : 'blue') : 'gray');
      if (j === k) a.add('f1-p' + j, 'ld4-on'); else a.rm('f1-p' + j, 'ld4-on');
    });
  };
  var F9_SN = ['一人の大きな声が書き直しを求めている。記録はするが、行動はパターンに基づいて',
    '再編：多くの人はまだ問題を感じていない → 変える前にデータを見せる'];
  var f9Sn = function (a, k) { a.text('f1-sn', F9_SN[k]); if (k) { a.move('f1-sn', 100, 250); a.css('f1-sn', 'width', '600px'); } else { a.move('f1-sn', 140, 300); a.css('f1-sn', 'width', '520px'); } };
  var f9Maya = function (a, boss) { if (boss) a.move('f1-maya', 150, 266); else a.move('f1-maya', 368, 150); };
  var f9Wires = function (a, on) { range(F9_TOUR.length).forEach(function (k) { if (on) a.draw('f1-w' + k); else a.rm('f1-w' + k, 'drawn'); }); };
  var F9_TOURV = 'f1-maya f1-cnt ' + ids('f1-g', F9_TOUR.length).join(' ') + ' ' + ids('f1-gt', F9_TOUR.length).join(' ');
  var F9_GRIDV = 'f1-grid f1-ax f1-ay f1-wins ' + ids('f1-c', F9_WINS.length).join(' ');

  S.push({
    level: 'pro', id: 'first-90-days', title: '最初の 90 日', pillar: '役割の移行', file: 'first-90-days.md',
    tag: '新しいリーダーの役割に踏み出す：<b>速く学び</b>、期待をすり合わせ、早く成果を出します。それも正しいやり方で。',
    code: f9Code.join('\n'),
    html: svg(F9_TOUR.map(function (t, k) {
      return wire('f1-w' + k, 'M 400 214 L ' + (t[3] + 32) + ' ' + (t[4] + 32), { cls: 'dashed', marker: 'none' });
    }).join('')) +
      F9_PH.map(function (p, k) {
        return I('f1-p' + k, 40 + k * 204, 14, '<b>' + p[0] + '</b><small>' + p[1] + '</small>', { w: 192, cls: 'ld4-ph gray hidden' });
      }).join('') +
      /* step 1: the old job and the new job */
      fig('f1-maya', 368, 150, 'Maya', '新任チームリーダー', 'blue ld4-mgr') +
      I('f1-old', 40, 96, '<div class="hd">前の仕事 · シニアエンジニア</div>' + li('一番難しいコードを自分で書く') + li('夜にバグを直す') + li('成功 = 自分自身の成果物'),
        { w: 290, cls: 'card red hidden' }) +
      I('f1-new', 470, 96, '<div class="hd">新しい仕事 · チームリード</div>' + li('方向性と優先順位を決める') + li('人を育て、障害を取り除く') + li('成功 = チームの成果'),
        { w: 290, cls: 'card green hidden' }) +
      I('f1-hrs', 150, 272, '<div class="hd">自分で手を動かすコーディング · 週あたりの時間 (全 ' + F9_WEEK + ')</div>' +
        bars([['以前 · ' + f9Pct[0] + '%', F9_CODE[0], 'red'], ['目標 · ' + f9Pct[1] + '%', F9_CODE[1], 'green']], F9_WEEK, ' h'),
        { w: 500, cls: 'card gray hidden' }) +
      /* step 2: listening tour */
      F9_TOUR.map(function (t, k) {
        return fig('f1-g' + k, t[3], t[4], t[0], t[1], t[5]) +
          tag('f1-gt' + k, t[3] - 33, t[4] + 104, 130, t[2] + ' one-to-one' + (t[2] > 1 ? 's' : ''), t[5]);
      }).join('') +
      tag('f1-cnt', 250, 330, 300, F9_TOTAL + ' 件の対話（3 週間で）', 'blue') +
      /* step 3: questions and themes */
      I('f1-qs', 40, 90, '<div class="hd">全員に同じ 3 つの質問</div>' + li('ここで何がうまくいっていますか？') + li('何がうまくいっていませんか？') + li('あなたが私なら、何を変えますか？'),
        { w: 300, cls: 'card blue hidden' }) +
      I('f1-th', 362, 90, '<div class="hd">テーマ · ' + F9_TOTAL + ' 人中、挙げた人数</div>' +
        bars(F9_THEMES.map(function (t) { return [t[0], t[1], t[2]]; }), F9_TOTAL), { w: 398, cls: 'card gray hidden' }) +
      tag('f1-sn', 140, 300, 520, '', 'amber') +
      /* step 4: STARS */
      F9_STARS.map(function (s, k) {
        return I('f1-st' + k, 40 + k * 146, 90, '<b>' + s[0] + '</b><span>' + s[1] + '</span><small>→ ' + s[2] + '</small>', { w: 136, h: 132, cls: 'ld4-tile gray hidden' });
      }).join('') +
      /* step 5: boss conversation */
      fig('f1-omar', 600, 266, 'Omar', '上司 · ディレクター', 'amber ld4-mgr') +
      I('f1-five', 40, 86, F9_FIVE.map(function (f, k) { return '<span class="chip amber">' + (k + 1) + ' · ' + f + '</span>'; }).join(''), { w: 720, cls: 'ld4-row hidden' }) +
      bub('f1-bm', 40, 150, 330, 'bl', 'blue') +
      bub('f1-bo', 430, 150, 330, 'br', 'amber') +
      tag('f1-goal', 180, 372, 440, '✍ 90 日目に向けた文書化された 3 つの目標。双方で合意済み', 'green') +
      /* step 6: early wins grid */
      I('f1-grid', 40, 70, '<span class="region-l">早期成果の候補</span>', { w: 400, h: 318, cls: 'region hidden' }) +
      I('f1-ay', 50, 100, '↑ インパクト', { cls: 'ld4-lab hidden' }) +
      I('f1-ax', 330, 362, '労力 →', { cls: 'ld4-lab hidden' }) +
      F9_WINS.map(function (w, k) {
        return I('f1-c' + k, f9X(w[3]) - 15, f9Y(w[2]) - 15, w[0], { w: 30, h: 30, cls: 'ld4-dot gray hidden' });
      }).join('') +
      I('f1-wins', 462, 70, '<div class="hd">スコア = インパクト ÷ 労力</div>' + f9Order.map(function (k) {
        var w = F9_WINS[k], ok = F9_CHOSEN.indexOf(k) !== -1;
        return li('<b>' + w[0] + '</b> ' + w[1] + '<br><small>' + w[2] + ' ÷ ' + w[3] + ' = ' + (+f9Score[k].toFixed(1)) + (ok ? ' · ✓ 採用' : '') + '</small>', ok ? 'ld4-yes' : '');
      }).join('') + li('C は重要だが時間がかかる：後で計画し、最初には着手しない。', 'ld4-dim'), { w: 298, cls: 'card gray hidden' }) +
      /* step 7: hero vs team win */
      I('f1-hero', 40, 90, '<div class="hd">✗ ヒーローの勝利</div>' + li('Maya が真夜中に自分でテストを直す') + li('チームが学ぶこと：「上司を待てばいい」') + li('次の問題もまた Maya のところに来る'),
        { w: 340, cls: 'card red hidden' }) +
      I('f1-good', 420, 90, '<div class="hd">✓ チームの勝利</div>' + li('Ana と Leo が修正を担当する') + li('Maya は 2 スプリント分の時間を確保し、障害を取り除く') + li('チームが学ぶこと：「自分たちの問題は自分たちで直す」'),
        { w: 340, cls: 'card green hidden' }) +
      tag('f1-res', 170, 310, 460, '平均リリース日数： ' + f9Rel[0] + ' 日 → ' + f9Rel[1] + ' 日（55 日目までに）', 'green') +
      /* step 8: build the team */
      F9_TEAM.map(function (n, k) { return fig('f1-tm' + k, 60 + k * 118, 96, n, 'エンジニア', 'green'); }).join('') +
      I('f1-obs', 110, 236, '<div class="hd">まず観察し、それから公平に決める</div>' +
        li('1 回の会議ではなく、何週間も実際の仕事を見る') + li('一人ひとりに聞く：強み、目標、何に消耗しているか') +
        li('「役割が合っていない」と「支援が必要」を区別し、必要なら人事と一緒に、思いやりをもって対応する'), { w: 580, cls: 'card purple hidden' }) +
      /* step 9: 30-60-90 plan */
      F9_PLAN.map(function (col, k) {
        return I('f1-q' + k, 40 + k * 244, 90, '<div class="hd">' + F9_PH[k][0] + ' · ' + F9_PH[k][1] + '</div>' + col.map(function (c) { return li('✓ ' + c); }).join(''),
          { w: 232, cls: 'card ' + ['blue', 'amber', 'green'][k] + ' hidden' });
      }).join('') +
      moral('f1-moral', 'まず学び、チームと小さく勝ち、それから築く'),
    steps: [
      { line: f9At('自分を昇進させる', '- 今のあなたの価値'), say: 'Maya は一番のエンジニアでしたが、今はチームを率いています。最初のステップは<b>自分を昇進させる</b>こと、つまり前の仕事を手放すことです。', run: function (a) {
        f9Phase(a, 0); f9Wires(a, false); mood(a, 'f1-maya', null); f9Maya(a, false);
        paint(a, F9_ALL, F9_PHS + ' f1-maya f1-old f1-new f1-hrs');
      }, wait: 4000 },
      { line: f9At('- リスニングツアー'), say: '第 1〜3 週は<b>リスニングツアー</b>です。Maya はチーム、上司、同僚、顧客と 1on1 を行います。', run: function (a) {
        f9Phase(a, 0); f9Wires(a, true); mood(a, 'f1-maya', null); f9Maya(a, false);
        paint(a, F9_ALL, F9_PHS + ' ' + F9_TOURV);
        F9_TOUR.forEach(function (t, k) { a.later(200 + k * 300, function () { a.send('f1-maya', 'f1-g' + k, '1:1'); }); });
      }, wait: 3800 },
      { line: f9At('- 尋ねる：', '- 共通テーマを探す'), say: '全員に<b>同じ 3 つの質問</b>をし、一番大きな声ではなく、<b>共通テーマ</b>を探します。', run: function (a) {
        f9Phase(a, 0); f9Wires(a, false); f9Sn(a, 0);
        paint(a, F9_ALL, F9_PHS + ' f1-qs f1-th f1-sn');
      }, wait: 4200 },
      { line: f9At('# 診断', '立ち上げ', '再編'), say: '<b>STARS</b> で診断します。今は出荷できていますが、毎月遅くなっています。これは<b>再編（Realignment）</b>です。', run: function (a) {
        f9Phase(a, 0);
        range(F9_STARS.length).forEach(function (k) { tone(a, 'f1-st' + k, k === F9_PICK ? 'amber' : 'gray'); if (k === F9_PICK) a.add('f1-st' + k, 'ld4-on'); else a.rm('f1-st' + k, 'ld4-on'); });
        f9Sn(a, 1);
        paint(a, F9_ALL, F9_PHS + ' f1-sn ' + ids('f1-st', F9_STARS.length).join(' '));
      }, wait: 4200 },
      { line: f9At('# 期待のすり合わせ', '- 状況', '- 書き出す'), say: '次は最も重要な関係です。上司と<b>期待</b>をすり合わせ、目標を書き出します。', run: function (a) {
        f9Phase(a, 0); mood(a, 'f1-maya f1-omar', 'hap');
        a.text('f1-bm', '「90 日目の成功はどんな姿ですか？ 報告はどのような形がよいですか？」');
        a.text('f1-bo', '「より速く、より安全なリリース。毎週金曜日に短い文書で報告してほしい」');
        f9Maya(a, true);
        paint(a, F9_ALL, F9_PHS + ' f1-maya f1-omar f1-five f1-bm f1-bo f1-goal');
      }, wait: 4400 },
      { line: f9At('# 早期の成果を確保する', '- 1〜2 件選ぶ'), say: '早期の成果：各問題を<b>インパクト ÷ 労力</b>で採点し、チームが気にしているものを 1〜2 件選びます。', run: function (a) {
        f9Phase(a, 1); mood(a, 'f1-maya f1-omar', null); f9Maya(a, false);
        F9_WINS.forEach(function (w, k) { tone(a, 'f1-c' + k, F9_CHOSEN.indexOf(k) !== -1 ? 'green' : 'gray'); });
        paint(a, F9_ALL, F9_PHS + ' ' + F9_GRIDV);
        F9_CHOSEN.forEach(function (k, j) { a.later(400 + j * 400, function () { a.flash('f1-c' + k); }); });
      }, wait: 4400 },
      { line: f9At('- 正しい勝ち方'), say: '<b>正しいやり方</b>で勝ちます。ヒーローが直すとチームは待つことを学び、チームで直すと自分たちにできることを学びます。', run: function (a) {
        f9Phase(a, 1);
        paint(a, F9_ALL, F9_PHS + ' f1-hero f1-good f1-res');
      }, wait: 4200 },
      { line: f9At('# チームを築く', '- 実際の仕事を観察'), say: 'チームを築きます。判断する前に<b>実際の仕事を観察</b>し、60 日目ごろまでに役割を公平に決めます。', run: function (a) {
        f9Phase(a, 2); mood(a, ids('f1-tm', F9_TEAM.length).join(' '), null);
        paint(a, F9_ALL, F9_PHS + ' f1-obs ' + ids('f1-tm', F9_TEAM.length).join(' '));
      }, wait: 4000 },
      { line: f9At('# 30-60-90', '1〜30 日目'), say: 'まとめて <b>30-60-90 日プラン</b>にします。学び、次に最初の成果、そして築きます。', run: function (a) {
        f9Phase(a, 3);
        paint(a, F9_ALL, F9_PHS + ' f1-q0 f1-q1 f1-q2 f1-moral');
      }, wait: 4600 }
    ]
  });

  /* ======================= 2. Leading through a crisis ======================= */
  var crCode = [
    '# 危機の中でのリーダーシップ',
    '優先順位：人 → 被害を止める → 復旧 → 説明',
    '',
    '# 最初の 30 分',
    '安定化：まず安全と人',
    '落ち着いて指揮を執る：インシデントリードを 1 人決める',
    '- 役割を分ける：リード、修正担当、連絡担当、記録係',
    '- チャネルは 1 つ、ログも 1 つ',
    '',
    '# 早く、頻繁に伝える',
    '- わかっていること、わかっていないこと、やっていることを伝える',
    '- 次の更新時刻を伝え、それを守る',
    '- 決まったリズムで更新する（新情報がなくても）',
    '',
    '# 不完全な情報で決める',
    '- 元に戻せる手は素早く打ち、一方通行のドアは慎重に守る',
    '- カオス：行動 → 感知 → 対応（Cynefin）',
    '',
    '# 人を気づかう',
    '- シフトを交代し、引き継ぎは文書で行う',
    '- 落ち着きを見せ、ストレスを言葉にする',
    '',
    '# 危機の後で',
    '- 非難しないレビュー：何が起きたか、なぜか、何を変えるか',
    '- 感謝を伝える。人ではなく仕組みを直す'
  ];
  var crAt = finder(crCode, 'crisis-leadership');
  /* minutes after 09:00 on sale day at ShopCo */
  var CR = { alert: 12, lead: 18, rollback: 30, restored: 100 };
  var CR_UPD = [25, 55, 85, 105];
  var CR_ERR = [[12, 38, 'アラート'], [50, 4, 'ロールバック後'], [100, 0, 'プロモキャッシュ停止']];
  (function () {
    if (CR_UPD[0] - CR.alert > 15) throw new Error('crisis-leadership: first update data');
    for (var k = 1; k < CR_UPD.length; k++) if (CR_UPD[k] - CR_UPD[k - 1] > 30) throw new Error('crisis-leadership: update rhythm data');
    for (var j = 1; j < CR_ERR.length; j++) if (CR_ERR[j][1] >= CR_ERR[j - 1][1]) throw new Error('crisis-leadership: error data');
    if (CR_ERR[CR_ERR.length - 1][0] !== CR.restored || CR_ERR[CR_ERR.length - 1][1] !== 0) throw new Error('crisis-leadership: restore data');
    if (CR_UPD[CR_UPD.length - 1] < CR.restored) throw new Error('crisis-leadership: all-clear data');
  })();
  var hm = function (m) { var t = 540 + m, h = Math.floor(t / 60), mm = t % 60; return (h < 10 ? '0' : '') + h + ':' + (mm < 10 ? '0' : '') + mm; };
  var CR_SPAN = 120;
  var CR_PEOPLE = [['Ana', 'エンジニア', 70, 'green'], ['Leo', 'エンジニア', 220, 'green'], ['Sam', '開発マネージャー', 370, 'blue ld4-mgr'], ['Kai', 'サポートリード', 520, 'purple'], ['Mei', 'エンジニア', 670, 'green']];
  var CR_ROLES = [
    ['インシデントリード', 'Sam', '決定し、優先順位を決め、落ち着きを保つ', 'blue'],
    ['修正担当', 'Ana · Leo', '調査して修復する', 'green'],
    ['連絡担当', 'Kai', '顧客とリーダーに状況を伝える', 'purple'],
    ['記録係', 'Mei', '時刻、事実、決定を記録する', 'amber']
  ];
  /* if it runs all day: [name, role, from hour, to hour] */
  var CR_ROTA = [['Sam', 'lead', 9, 13], ['Priya', 'lead', 13, 17], ['Ana', 'fixer', 9, 13], ['Leo', 'fixer', 9, 13], ['Mei', 'fixer', 13, 17], ['Jo', 'fixer', 13, 17]];
  (function () {
    CR_ROTA.forEach(function (r) { if (r[3] - r[2] > 4) throw new Error('crisis-leadership: rota length data'); });
    for (var h = 9; h < 17; h++) {
      var on = CR_ROTA.filter(function (r) { return r[2] <= h && h < r[3]; });
      if (on.filter(function (r) { return r[1] === 'lead'; }).length !== 1 || on.length < 2) throw new Error('crisis-leadership: rota cover data');
    }
  })();
  var crTl = function () {
    var ev = [[CR.alert, 'red', 'アラート', 0], [CR.lead, 'purple', 'リーダー指名', 1], [CR.restored, 'green', '復旧', 1]]
      .concat(CR_UPD.map(function (m, k) { return [m, 'blue', '更新 ' + (k + 1), k % 2 === 0 ? 0 : 0]; }));
    return '<div class="hd">セール当日 · 09:00 → 11:00</div><div class="ld4-tl"><span class="ld4-tla"></span>' +
      ev.map(function (e) {
        return '<span class="ld4-ev ' + e[1] + (e[3] ? ' ld4-dn' : '') + '" style="left:' + (100 * e[0] / CR_SPAN).toFixed(2) + '%"><i></i><b>' + hm(e[0]) + '</b><small>' + e[2] + '</small></span>';
      }).join('') +
      [0, 30, 60, 90, 120].map(function (m) { return '<em style="left:' + (100 * m / CR_SPAN) + '%">' + hm(m) + '</em>'; }).join('') + '</div>';
  };
  var crRota = function () {
    return '<div class="hd">一日中続く場合：シフトは 4 時間以内</div>' + CR_ROTA.map(function (r) {
      return '<div class="ld4-rr ' + (r[1] === 'lead' ? 'blue' : 'green') + '"><span>' + r[0] + ' · ' + r[1] + '</span><span class="ld4-rt"><i style="left:' +
        (100 * (r[2] - 9) / 8) + '%;width:' + (100 * (r[3] - r[2]) / 8) + '%">' + r[2] + ':00–' + r[3] + ':00</i></span></div>';
    }).join('');
  };
  var CR_ALL = ['f2-ban', 'f2-pri', 'f2-sale', 'f2-b0', 'f2-b1', 'f2-b2', 'f2-bs', 'f2-one', 'f2-upd', 'f2-tip', 'f2-tl', 'f2-rh', 'f2-oA', 'f2-oB', 'f2-door',
    'f2-loop', 'f2-err', 'f2-rota', 'f2-calm', 'f2-rev', 'f2-thx', 'f2-moral']
    .concat(ids('f2-p', CR_PEOPLE.length), ids('f2-r', CR_ROLES.length));
  var CR_PPL = ids('f2-p', CR_PEOPLE.length).join(' ');
  var crBan = function (a, ok) {
    var last = CR_ERR[CR_ERR.length - 1];
    a.text('f2-ban', ok ? '<b>' + hm(last[0]) + '</b> · 決済が復旧 · エラー ' + last[1] + '%' : '<b>' + hm(CR_ERR[0][0]) + '</b> · 決済が失敗中 · チェックアウトの ' + CR_ERR[0][1] + '%');
    tone(a, 'f2-ban', ok ? 'green' : 'red');
  };

  S.push({
    level: 'pro', id: 'crisis-leadership', title: '危機の中でのリーダーシップ', pillar: '危機対応', file: 'incident-lead.md',
    tag: '何かが壊れたとき：<b>落ち着いて指揮を執り</b>、役割を分け、一定のリズムで状況を伝え、非難せずに学びます。',
    code: crCode.join('\n'),
    html: I('f2-ban', 40, 14, '', { w: 600, cls: 'ld4-ban red hidden' }) +
      I('f2-pri', 40, 76, '<div class="hd">優先順位（順番どおりに）</div>' + li('<b>1</b> 人と安全') + li('<b>2</b> 被害の拡大を止める') + li('<b>3</b> サービスを復旧する') + li('<b>4</b> 説明し、学ぶ'),
        { w: 320, cls: 'card red hidden' }) +
      tag('f2-sale', 400, 130, 370, 'セール当日 · 顧客が支払えない · 電話が鳴りやまない', 'red') +
      CR_PEOPLE.map(function (p, k) { return fig('f2-p' + k, p[2], 276, p[0], p[1], p[3]); }).join('') +
      bub('f2-b0', 20, 170, 180, 'bl', 'green') +
      bub('f2-b1', 180, 100, 190, 'bl', 'green') +
      bub('f2-b2', 470, 170, 200, 'bl', 'purple') +
      bub('f2-bs', 220, 150, 360, 'bc', 'blue') +
      CR_ROLES.map(function (r, k) {
        return I('f2-r' + k, 40 + k * 182, 80, '<b>' + r[0] + '</b><span>' + r[1] + '</span><small>' + r[2] + '</small>', { w: 170, h: 120, cls: 'ld4-tile ' + r[3] + ' hidden' });
      }).join('') +
      tag('f2-one', 150, 226, 500, 'リードは 1 人 · チャットチャネルは 1 つ · 共有ログも 1 つ', 'blue') +
      I('f2-upd', 110, 76, '<div class="hd">状況報告 · ' + hm(CR_UPD[0]) + ' · Kai より</div>' +
        li('<b>判明していること：</b> ' + hm(CR.alert) + '以降、カード決済の約 ' + CR_ERR[0][1] + '% が失敗しています。') +
        li('<b>まだ不明なこと：</b>原因。今のところデータは失われていません。') +
        li('<b>対応中：</b>昨日のリリースをロールバックしています。') +
        li('<b>次回の更新：</b> ' + hm(CR_UPD[1]) + ' （新しい情報がなくても更新します）。'), { w: 580, cls: 'card purple hidden' }) +
      tag('f2-tip', 150, 320, 500, '平易な言葉 · 推測しない · 非難しない · 次の更新時刻を示す', 'purple') +
      I('f2-tl', 40, 80, '', { w: 720, cls: 'card gray hidden' }) +
      tag('f2-rh', 130, 290, 540, CR_UPD.length + ' 回の更新、間隔は最大 30 分。「まだ新しい情報はない」も情報です', 'blue') +
      I('f2-oA', 40, 76, '<div class="hd">✓ 昨日のリリースをロールバックする</div>' + li('双方向のドア：10 分でやり直せる') + li('リスクが低く、解決するかもしれない') + li('今すぐやる', 'ld4-yes'),
        { w: 340, cls: 'card green hidden' }) +
      I('f2-oB', 420, 76, '<div class="hd">✗ 決済記録を手作業で編集する</div>' + li('一方通行のドア：注文を失うおそれがある') + li('元に戻しにくく、間違えやすい') + li('プレッシャー下ではやらない。レビューが必要', 'ld4-no'),
        { w: 340, cls: 'card red hidden' }) +
      tag('f2-door', 140, 300, 520, '元に戻せることは素早く、戻せないことはゆっくりと', 'amber') +
      I('f2-loop', 40, 80, '<div class="hd">カオス：行動 → 感知 → 対応</div>' +
        '<div class="ld4-loop"><span class="blue">行動</span><i>→</i><span class="amber">感知</span><i>→</i><span class="green">対応</span><i>↺</i></div>' +
        li('カオスの中では、十分に分析する時間はありません。') + li('安全な一歩を踏み出し、結果を見て、調整します。'), { w: 320, cls: 'card gray hidden' }) +
      I('f2-err', 390, 80, '<div class="hd">決済の失敗率 · %</div>' + bars(CR_ERR.map(function (e, k) {
        return [hm(e[0]) + ' · ' + e[2], e[1], ['red', 'amber', 'green'][k]];
      }), CR_ERR[0][1], '%'), { w: 370, cls: 'card gray hidden' }) +
      I('f2-rota', 40, 76, '', { w: 430, cls: 'card gray hidden' }) +
      I('f2-calm', 494, 76, '<div class="hd">落ち着きを見せる</div>' + li('ゆっくりした声、明確な依頼') + li('言葉にする：「これは大変だが、計画はある」') + li('休憩と食事を取る。徹夜のヒーローは不要'),
        { w: 266, cls: 'card purple hidden' }) +
      I('f2-rev', 40, 76, '<div class="hd">非難しないレビュー · 3 日後</div>' +
        li('<b>何が起きたか：</b>セール当日の ' + hm(CR.alert) + '–' + hm(CR.restored) + ' に決済が失敗した') +
        li('<b>なぜか：</b>プロモーションのキャッシュ設定がテストなしで変更された。それをプロセスが許していた') +
        li('<b>何を変えるか：</b>キャッシュ設定のテスト（Leo、金曜まで） · 段階的ロールアウト（Ana） · ステータスページのテンプレート（Kai）'),
        { w: 720, cls: 'card green hidden' }) +
      tag('f2-thx', 170, 300, 460, '「皆さん、ありがとう」。人ではなく仕組みを直す', 'green') +
      moral('f2-moral', '落ち着いたリード、明確な役割、定期的な更新、非難しない学び'),
    steps: [
      { line: crAt('優先順位：', '安定化'), say: 'ShopCo のセール当日、決済が失敗し始めます。まずは<b>安定化</b>です。人と安全を最優先し、次に被害を止めます。', run: function (a) {
        crBan(a, false); mood(a, CR_PPL, 'sad');
        paint(a, CR_ALL, 'f2-ban f2-pri f2-sale ' + CR_PPL);
      }, wait: 4000 },
      { line: crAt('落ち着いて指揮を執る'), say: '全員が一斉に動き出します。Sam が<b>落ち着いて指揮を執ります</b>：「私がインシデントリードです」', run: function (a) {
        crBan(a, false); mood(a, CR_PPL, 'sad');
        a.text('f2-b0', '「データベースが原因？」'); a.text('f2-b1', '「全部再起動します！」'); a.text('f2-b2', '「顧客に知らせるべき？」');
        a.text('f2-bs', '「私がインシデントリードです。役割を分けましょう。2 分で」');
        paint(a, CR_ALL, 'f2-ban f2-b0 f2-b1 f2-b2 ' + CR_PPL);
        a.later(1500, function () { a.hide('f2-b0 f2-b1 f2-b2'); a.show('f2-bs'); mood(a, CR_PPL, null); });
      }, wait: 4200 },
      { line: crAt('- 役割を分ける', '- チャネルは 1 つ'), say: '明確な<b>役割</b>：リード 1 人、修正担当、連絡担当、記録係。チャネルは 1 つ、ログも 1 つです。', run: function (a) {
        crBan(a, false);
        paint(a, CR_ALL, 'f2-ban f2-one ' + ids('f2-r', CR_ROLES.length).join(' '));
      }, wait: 4000 },
      { line: crAt('- わかっていること', '- 次の更新時刻を伝え'), say: '最初の報告では、<b>わかっていること</b>、<b>わかっていないこと</b>、対応していること、そして次の報告が<b>いつ</b>かを伝えます。', run: function (a) {
        crBan(a, false);
        paint(a, CR_ALL, 'f2-ban f2-upd f2-tip');
      }, wait: 4400 },
      { line: crAt('- 決まったリズムで更新'), say: '報告は<b>一定のリズム</b>で行います。沈黙は憶測を生み、安定したリズムは信頼を築きます。', run: function (a) {
        crBan(a, false); a.text('f2-tl', crTl());
        paint(a, CR_ALL, 'f2-ban f2-tl f2-rh');
      }, wait: 4200 },
      { line: crAt('- 元に戻せる手'), say: 'すべての事実がそろう前に決めます。<b>元に戻せる</b>手は素早く打ち、一方通行のドアは慎重に守ります。', run: function (a) {
        crBan(a, false);
        paint(a, CR_ALL, 'f2-ban f2-oA f2-oB f2-door');
      }, wait: 4200 },
      { line: crAt('- カオス：'), say: 'カオスの中では<b>行動 → 感知 → 対応</b>です。ロールバックで改善し、プロモーションのキャッシュを無効にして解決します。', run: function (a) {
        crBan(a, true);
        paint(a, CR_ALL, 'f2-ban f2-loop f2-err');
      }, wait: 4400 },
      { line: crAt('# 人を気づかう', '- シフトを交代', '- 落ち着きを見せ'), say: '<b>人</b>を気づかいます。長引く場合は文書で引き継ぎながらシフトを交代し、落ち着きを見せます。', run: function (a) {
        crBan(a, true); a.text('f2-rota', crRota());
        paint(a, CR_ALL, 'f2-ban f2-rota f2-calm');
      }, wait: 4400 },
      { line: crAt('- 非難しないレビュー', '- 感謝を伝える'), say: '終わった後は、<b>非難しないレビュー</b>と心からの感謝です。人ではなく仕組みを直します。', run: function (a) {
        crBan(a, true);
        paint(a, CR_ALL, 'f2-ban f2-rev f2-thx f2-moral');
      }, wait: 4600 }
    ]
  });

  /* ======================= 3. Growing future leaders ======================= */
  var lpCode = [
    '# リーダーシップ・パイプライン（Charan, Drotter & Noel）',
    '一段上がるごとに転換点がある：新しいスキル、時間の使い方、価値観',
    '1 自分を管理 → 他者を管理',
    '2 他者を管理 → マネージャーを管理',
    '3 マネージャーを管理 → 機能部門を率いる',
    '- 最大の落とし穴：まだ前の仕事をしている',
    '',
    '# ポテンシャルを見抜く',
    '- 兆候：学ぶのが速い、判断力がある、周りを引き上げる',
    '- それだけではない：一番大きな声、一番のコーダー',
    '- 9-box：パフォーマンス × ポテンシャル。対話のきっかけとして使い、バイアスを確認する',
    '',
    '# 70-20-10 で育成する',
    '70% ストレッチな仕事 · 20% コーチングとフィードバック · 10% 研修',
    '',
    '# 本当のストレッチを与える',
    '- プロジェクトを率いる、会議を進行する、新メンバーのメンターになる',
    '- セーフティネット：救出ではなく、定期的なチェックイン',
    '',
    '# 後継者を計画する',
    '- 少なくとも 1 人：重要な役割ごとに「まもなく準備完了」の人を',
    '- 本人に目標を聞く。誰もがマネジメントをしたいわけではない'
  ];
  var lpAt = finder(lpCode, 'leadership-pipeline');
  var LP_STEPS = [['自分を管理', '自分の仕事'], ['他者を管理', '現場リーダー'], ['マネージャーを管理', 'リードを率いるリーダー'], ['機能部門を率いる', '部門の責任者']];
  var lpSX = function (k) { return 250 + k * 132; }, lpSY = function (k) { return 330 - k * 58; };
  var LP_TURNS = [
    ['転換 1 · 自分 → 他者', ['<b>スキル：</b>計画する、任せる、コーチする、フィードバックする', '<b>時間：</b>1on1 とチームのために時間を作る', '<b>価値観：</b>他者の成功は自分の成功']],
    ['転換 2〜3 · リーダーを率いる', ['<b>転換 2：</b>第一線のリードを選び、コーチする。どう率いているかで評価する', '<b>転換 3：</b>自分では一度もしたことのない仕事を率いる。チームと年単位で横断的に考える']]
  ];
  /* Ravi's first months as a lead: hours per week (of 40) spent doing vs leading */
  var LP_WEEK = 40, LP_DO = [24, 8];
  var lpDoPct = LP_DO.map(function (h) { return Math.round(100 * h / LP_WEEK); });
  if (lpDoPct[0] !== 60 || lpDoPct[1] !== 20) throw new Error('leadership-pipeline: week data');
  /* 9-box: [name, performance 1-3, potential 1-3] */
  var LP_9 = [['Lina', 3, 3], ['Ravi', 2, 3], ['Ben', 3, 1], ['Sara', 2, 2], ['Tom', 1, 2], ['Ira', 3, 2]];
  (function () {
    var seen = {};
    LP_9.forEach(function (p) {
      var key = p[1] + '-' + p[2];
      if (seen[key] || p[1] < 1 || p[1] > 3 || p[2] < 1 || p[2] > 3) throw new Error('leadership-pipeline: 9-box data');
      seen[key] = 1;
    });
  })();
  var LP_GROW = LP_9.filter(function (p) { return p[2] === 3; }).map(function (p) { return p[0]; });
  if (LP_GROW.join() !== 'Lina,Ravi') throw new Error('leadership-pipeline: grow-now data');
  var LP_BOX = { x: 70, y: 84, c: 100 };   /* grid origin and cell size */
  /* Lina's development plan for a quarter: [part, hours, what, tone] */
  var LP_PLAN = [['ストレッチな仕事', 56, 'チェックアウトの移行を率いる', 'blue'], ['コーチングとフィードバック', 16, '2 週間ごとのメンタリング · デモのたびにフィードバック', 'green'], ['研修', 8, '短いリーダーシップ研修', 'amber']];
  var LP_HRS = sum(LP_PLAN.map(function (p) { return p[1]; }));
  var lpPct = LP_PLAN.map(function (p) { return Math.round(100 * p[1] / LP_HRS); });
  if (lpPct.join() !== '70,20,10') throw new Error('leadership-pipeline: 70-20-10 data');
  /* stretch ladder: [week, task] */
  var LP_STRETCH = [[1, 'スタンドアップを進行する'], [3, '振り返りを進行する'], [6, '小さなプロジェクトを率いる'], [9, '新メンバーのメンターになる']];
  for (var ls = 1; ls < LP_STRETCH.length; ls++) if (LP_STRETCH[ls][0] <= LP_STRETCH[ls - 1][0]) throw new Error('leadership-pipeline: stretch data');
  /* succession: [key role, ready now, ready soon (6–12 months), later] */
  var LP_SUCC = [['チームリード · Checkout', 0, 2, 1], ['チームリード · Search', 1, 1, 0], ['Platform 責任者', 0, 0, 2], ['エンジニアリングマネージャー · Payments', 1, 0, 1]];
  var LP_GAP = LP_SUCC.map(function (r, k) { return r[1] + r[2] === 0 ? k : -1; }).filter(function (k) { return k >= 0; });
  if (LP_GAP.join() !== '2') throw new Error('leadership-pipeline: succession data');

  var LP_ALL = ['f3-ravi', 'f3-side', 'f3-hrs', 'f3-br', 'f3-yes', 'f3-no', 'f3-grid', 'f3-ax', 'f3-ay', 'f3-key', 'f3-plan', 'f3-mentor', 'f3-bm', 'f3-succ', 'f3-moral']
    .concat(ids('f3-s', LP_STEPS.length), ids('f3-n', LP_9.length), ids('f3-x', LP_STRETCH.length));
  var LP_STAIRS = ids('f3-s', LP_STEPS.length).join(' ');
  var lpStep = function (a, on) {
    range(LP_STEPS.length).forEach(function (k) {
      var hit = on.indexOf(k) !== -1;
      tone(a, 'f3-s' + k, hit ? 'blue' : 'gray');
      if (hit) a.add('f3-s' + k, 'ld4-on'); else a.rm('f3-s' + k, 'ld4-on');
    });
  };
  var lpRavi = function (a, k) { a.move('f3-ravi', lpSX(k) + 24, lpSY(k) - 104); };
  var lpSide = function (a, t) { a.text('f3-side', '<div class="hd">' + LP_TURNS[t][0] + '</div>' + LP_TURNS[t][1].map(function (l) { return li(l); }).join('')); };

  S.push({
    level: 'pro', id: 'leadership-pipeline', title: '未来のリーダーを育てる', pillar: '人材', file: 'growing-leaders.md',
    tag: '次のリーダーを意図的に育てます。ポテンシャルを見抜き、<b>本当のストレッチ</b>を与え、後継者を計画します。',
    code: lpCode.join('\n'),
    html: LP_STEPS.map(function (s, k) {
      return I('f3-s' + k, lpSX(k), lpSY(k), '<b>' + s[0] + '</b><small>' + s[1] + '</small>', { w: 136, h: 54, cls: 'ld4-step gray hidden' });
    }).join('') +
      fig('f3-ravi', lpSX(0) + 24, lpSY(0) - 104, 'Ravi', 'エンジニア → リード', 'blue') +
      I('f3-side', 30, 70, '', { w: 300, cls: 'card blue hidden' }) +
      /* the trap */
      I('f3-hrs', 40, 230, '<div class="hd">Ravi · 前の仕事に使う週あたりの時間 (全 ' + LP_WEEK + ')</div>' +
        bars([['1 か月目 · ' + lpDoPct[0] + '%', LP_DO[0], 'red'], ['目標 · ' + lpDoPct[1] + '%', LP_DO[1], 'green']], LP_WEEK, ' h'), { w: 480, cls: 'card gray hidden' }) +
      bub('f3-br', 40, 120, 330, 'bl', 'red') +
      /* spot potential */
      I('f3-yes', 40, 80, '<div class="hd">✓ ポテンシャルの兆候</div>' + li('新しい状況から速く学ぶ') + li('状況が不明確なときの的確な判断') + li('周りを引き上げる：助け、手柄を分かち合う') + li('その役割を望んでいる。決めつけずに聞く'),
        { w: 340, cls: 'card green hidden' }) +
      I('f3-no', 420, 80, '<div class="hd">✗ それだけでは不十分</div>' + li('会議で一番声が大きい') + li('個人として一番のコーダー') + li('今のリーダーと見た目や話し方が似ている') + li('チームでの在籍期間が一番長い'),
        { w: 340, cls: 'card red hidden' }) +
      /* 9-box */
      I('f3-grid', LP_BOX.x, LP_BOX.y, range(9).map(function (c) {
        var col = c % 3, row = 2 - Math.floor(c / 3);
        return '<span class="ld4-cell' + (row === 2 ? ' ld4-hot' : '') + '" style="left:' + (col * LP_BOX.c) + 'px;top:' + ((2 - row) * LP_BOX.c) + 'px"></span>';
      }).join(''), { w: LP_BOX.c * 3, h: LP_BOX.c * 3, cls: 'ld4-nine hidden' }) +
      I('f3-ay', 20, 64, '↑ ポテンシャル', { cls: 'ld4-lab hidden' }) +
      I('f3-ax', 250, 392, 'パフォーマンス →', { cls: 'ld4-lab hidden' }) +
      LP_9.map(function (p, k) {
        return I('f3-n' + k, LP_BOX.x + (p[1] - 1) * LP_BOX.c + 14, LP_BOX.y + (3 - p[2]) * LP_BOX.c + 30, p[0], { w: 72, cls: 'ld4-pill gray hidden' });
      }).join('') +
      I('f3-key', 404, 84, '<div class="hd">9-box は慎重に使う</div>' +
        li('<b>今すぐ育てる</b>（最上段）： ' + LP_GROW.join(', ') + ' — ストレッチを与える', 'ld4-yes') +
        li('<b>Ben</b>：トップパフォーマーで、今の役割に満足している。尊重されるエキスパートの道') +
        li('評価は意見にすぎない：根拠を示し、他のマネージャーと比較し、バイアスを確認する') +
        li('そのうえで、一人ひとりと目標について話す'), { w: 356, cls: 'card gray hidden' }) +
      /* 70-20-10 */
      I('f3-plan', 40, 80, '<div class="hd">Lina の四半期プラン · 成長のための ' + LP_HRS + ' 時間</div>' +
        '<div class="ld4-seg">' + LP_PLAN.map(function (p, k) { return '<span class="' + p[3] + '" style="width:' + lpPct[k] + '%">' + lpPct[k] + '%</span>'; }).join('') + '</div>' +
        LP_PLAN.map(function (p, k) { return li('<b>' + lpPct[k] + '% · ' + p[0] + '</b> (' + p[1] + ' h): ' + p[2]); }).join(''),
        { w: 720, cls: 'card gray hidden' }) +
      /* stretch ladder */
      LP_STRETCH.map(function (s, k) {
        return I('f3-x' + k, 40 + k * 130, 238 - k * 44, '<b>週 ' + s[0] + '</b><small>' + s[1] + '</small><i>✓ チェックイン</i>', { w: 120, h: 90 + k * 44, cls: 'ld4-rung green hidden' });
      }).join('') +
      fig('f3-mentor', 650, 260, 'Dana', 'メンター', 'amber ld4-mgr') +
      bub('f3-bm', 560, 110, 220, 'br', 'amber') +
      /* succession */
      I('f3-succ', 40, 76, '<div class="hd">後継者 · 重要な役割</div><table class="ld4-tbl"><tr><th>役割</th><th>今すぐ可能</th><th>まもなく可能<br><small>6〜12 か月</small></th><th>将来</th></tr>' +
        LP_SUCC.map(function (r, k) {
          var gap = LP_GAP.indexOf(k) !== -1;
          return '<tr class="' + (gap ? 'ld4-gap' : '') + '"><td>' + r[0] + (gap ? ' <b>⚠ 空白</b>' : '') + '</td><td>' + r[1] + '</td><td>' + r[2] + '</td><td>' + r[3] + '</td></tr>';
        }).join('') + '</table>', { w: 720, cls: 'card gray hidden' }) +
      moral('f3-moral', 'リーダーは意図して育てるもの：ストレッチ、支援、計画'),
    steps: [
      { line: lpAt('# リーダーシップ・パイプライン', '一段上がるごと'), say: '<b>リーダーシップ・パイプライン</b>：一段上がるごとに転換点があり、新しいスキル、新しい時間の使い方、新しい価値観が必要になります。', run: function (a) {
        lpStep(a, []); lpRavi(a, 0); mood(a, 'f3-ravi', null);
        a.text('f3-side', '<div class="hd">転換のたびに変わるもの</div>' + li('<b>スキル</b>：何が得意か') + li('<b>時間</b>：時間を何に使うか') + li('<b>価値観</b>：何を「本当の仕事」と見なすか'));
        paint(a, LP_ALL, LP_STAIRS + ' f3-ravi f3-side');
      }, wait: 4000 },
      { line: lpAt('1 自分を管理'), say: '転換 1：自分で仕事をすることから、<b>他者を通じて仕事を成し遂げること</b>へ。Ravi が一段上がります。', run: function (a) {
        lpStep(a, [1]); lpRavi(a, 1); mood(a, 'f3-ravi', 'hap'); lpSide(a, 0);
        paint(a, LP_ALL, LP_STAIRS + ' f3-ravi f3-side');
      }, wait: 4200 },
      { line: lpAt('2 他者を管理', '3 マネージャーを管理'), say: 'その後の転換では、<b>リーダー</b>を率い、さらに機能部門全体を率います。自分では一度もしたことのない仕事です。', run: function (a) {
        lpStep(a, [2, 3]); lpRavi(a, 1); mood(a, 'f3-ravi', null); lpSide(a, 1);
        paint(a, LP_ALL, LP_STAIRS + ' f3-ravi f3-side');
      }, wait: 4200 },
      { line: lpAt('- 最大の落とし穴'), say: '最大の落とし穴は<b>前の仕事を続けてしまうこと</b>です。Ravi は週の ' + lpDoPct[0] + '% をコーディングに使っています。', run: function (a) {
        lpStep(a, [1]); a.move('f3-ravi', 600, 130); mood(a, 'f3-ravi', 'sad');
        a.text('f3-br', '「自分で直したほうが早い」<small>今日は早くても、その後のチームは毎日遅くなる。</small>');
        paint(a, LP_ALL, 'f3-ravi f3-hrs f3-br');
      }, wait: 4200 },
      { line: lpAt('# ポテンシャルを見抜く', '- 兆候：', '- それだけではない：'), say: '<b>ポテンシャル</b>は行動で見抜きます。学ぶ速さ、判断力、周りを引き上げる力です。声の大きさや在籍期間ではありません。', run: function (a) {
        paint(a, LP_ALL, 'f3-yes f3-no');
      }, wait: 4200 },
      { line: lpAt('- 9-box'), say: '<b>9-box</b> はパフォーマンスとポテンシャルを対応させて配置します。対話のきっかけとして使い、バイアスがないか確認します。', run: function (a) {
        LP_9.forEach(function (p, k) { tone(a, 'f3-n' + k, p[2] === 3 ? 'green' : (p[1] === 3 ? 'blue' : 'gray')); });
        paint(a, LP_ALL, 'f3-grid f3-ax f3-ay f3-key ' + ids('f3-n', LP_9.length).join(' '));
      }, wait: 4600 },
      { line: lpAt('# 70-20-10 で育成する', '70% ストレッチ'), say: '<b>70-20-10</b> で育成します。成長の大部分はストレッチな仕事から、次にコーチング、そして研修から得られます。', run: function (a) {
        paint(a, LP_ALL, 'f3-plan');
      }, wait: 4200 },
      { line: lpAt('- プロジェクトを率いる', '- セーフティネット'), say: '<b>本当のストレッチ</b>を段階的に与えます。チェックインはセーフティネットであり、救出ではありません。', run: function (a) {
        mood(a, 'f3-mentor', 'hap');
        a.text('f3-bm', '「仕事を取り上げたりはしないよ。次の一手は？ 必要なら私がいるから」');
        paint(a, LP_ALL, 'f3-mentor f3-bm ' + ids('f3-x', LP_STRETCH.length).join(' '));
      }, wait: 4400 },
      { line: lpAt('# 後継者を計画する', '- 少なくとも', '- 本人に'), say: '<b>後継者</b>を計画します。重要な役割にはそれぞれ、まもなく引き継げる人が必要です。Platform 責任者には空白があるので、今すぐ始めます。', run: function (a) {
        paint(a, LP_ALL, 'f3-succ f3-moral');
      }, wait: 4600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'first-90-days': {
      facts: [
        ['The First 90 Days', 'リーダーの役割移行に関する Michael Watkins の著書：自分を昇進させる、学習を加速する、状況に戦略を合わせる、早期の成果を確保する、成功の条件を交渉する、チームを築く'],
        ['STARS', '立ち上げ、立て直し、急成長、再編、成功の維持。それぞれに異なる最初の一手が必要'],
        ['損益分岐点', '新しいリーダーが生み出す価値がそのコストを上回る時点。よい移行ほど早く到達する'],
        ['5 つの対話', '上司との対話：状況、期待、スタイル、リソース、自己成長'],
        ['早期の成果', '信頼を築く、小さく目に見える改善。望ましい習慣も築けるように選ぶ']
      ],
      pitfalls: [
        'なぜ今の形になっているのかを理解する前に、最初の週から物事を変えてしまう。',
        '居心地のよい領域にとどまる：生産的に感じるからといって前の仕事を続ける。',
        '声の大きい人だけ、あるいは上司だけの話を聞く。',
        '上司の望みを聞いて書き出す代わりに、わかっているつもりになる。',
        'ヒーロー的な早期の成果で、チームがあなたに頼ることを覚えてしまう。'
      ],
      uses: [
        'エンジニアからチームリードへ、あるいはリードからリードを束ねるマネージャーへの昇進。',
        '新しい会社に入る、または別のリーダーから既存のチームを引き継ぐとき。',
        'まだ誰もあなたを知らないプロジェクトや顧客担当の役割に移るとき。'
      ],
      interview: [
        { q: '来週から新しいチームリードになります。最初の 1 か月で何をしますか？', a: '変える前に聞きます。チーム、上司、同僚、顧客と同じ質問で 1on1 を行い、共通テーマを見つけ、状況を診断し、上司と文書で目標に合意し、チームが担える早期の成果を 1〜2 件選びます。' },
        { q: '早期の成果はどう選びますか？', a: 'チームが気にしている目に見える問題で、少ない労力で大きなインパクトがあるものを選びます。そしてチームと一緒に解決し、ヒーロー文化ではなく正しい習慣を築きます。' }
      ]
    },

    'crisis-leadership': {
      facts: [
        ['インシデントコマンド', '緊急サービスやサイト信頼性エンジニアリングで一般的なパターン：インシデントリードは 1 人、明確な役割、チャネルは 1 つ、ログも 1 つ'],
        ['更新のリズム', '次回の時刻を添えた定期的な状況報告。重大インシデントでは 15〜30 分ごとにするチームが多い'],
        ['Cynefin', 'Dave Snowden のフレームワーク：カオスな状況では、まず行動して安定させ、それから感知して対応する'],
        ['双方向のドア', '元に戻せる決定は素早く下せる。一方通行のドアは急いでいてもより慎重さが必要'],
        ['非難しないレビュー', '仕組みや条件に目を向けるインシデント後のレビュー。それによって人々が事実を率直に共有できる']
      ],
      pitfalls: [
        'リード不在で全員が一斉に修正する。作業が重複し、危険な変更が生まれる。',
        'すべての答えが出るまで沈黙する。',
        '原因を公の場で推測し、後で撤回することになる。',
        'プレッシャーの中で一方通行の変更（データの手作業での編集など）を行う。',
        'レビューで個人を責める。次のインシデントはより長く隠されることになる。'
      ],
      uses: [
        '本番環境の障害やセキュリティインシデント。',
        '重要顧客からのエスカレーションや、ローンチの失敗。',
        '突然の組織再編のようなチームへの衝撃。同じように、落ち着き、更新のリズム、人への気づかいが当てはまる。'
      ],
      interview: [
        { q: '大規模な障害が発生しました。最初の 15 分で何をしますか？', a: '人の安全を確認し、インシデントリードを 1 人決め、役割（修正担当、連絡担当、記録係）を分け、チャネルとログを 1 つずつ用意し、わかっていること、わかっていないこと、次の報告の時刻を含む最初の報告を送ります。' },
        { q: 'インシデント後のレビューを役立つものにするのは何ですか？', a: '非難しないことです。明確なタイムライン、障害を許した条件、担当者と期日のある少数の具体的なアクション、そして対応した人への感謝です。' }
      ]
    },

    'leadership-pipeline': {
      facts: [
        ['The Leadership Pipeline', 'Ram Charan、Stephen Drotter、James Noel：リーダーシップの各階層は、新しいスキル、時間の使い方、仕事上の価値観を伴う「転換点」である'],
        ['70-20-10', 'Center for Creative Leadership（Lombardo & Eichinger）による経験則：成長の大部分は経験から、次に他者から、そして研修から得られる'],
        ['9-box グリッド', 'パフォーマンス（現在）とポテンシャル（将来）の対比。人材レビューで広く使われるが、評価には偏りが生じうるため、根拠をもとに話し合うべき'],
        ['今すぐ可能 / まもなく可能', '後継者計画でよく使うラベル：今日にも引き継げる、または育成によって約 6〜12 か月以内に引き継げる'],
        ['エキスパートの道', '多くの企業が、マネジメントをせずに成長できるシニアな個人貢献者のキャリアパスを用意している']
      ],
      pitfalls: [
        '本人がリーダーを望んでいるか、学べるかを確認せずに、個人として最も優秀な人を昇進させる。',
        '今のリーダーと見た目や話し方が似ている人を未来のリーダーに選ぶ。',
        '研修だけで、本当のストレッチな仕事がない育成プラン。',
        'ストレッチな課題が難しくなった瞬間に助け出してしまう。',
        '対象となる本人と誰も話していない後継者計画。'
      ],
      uses: [
        '年次の人材レビューと昇進の決定。',
        'チームメンバーと四半期の育成プランを作るとき。',
        'リスクの確認：今の担当者が辞めたら、引き継げる人がいない重要な役割はどれか？'
      ],
      interview: [
        { q: 'リードになりたい優秀なエンジニアをどう育てますか？', a: '目標に合意し、70-20-10 で進めます。本当のストレッチ（スタンドアップの進行、次に振り返りの進行、そして小さなプロジェクトのリード）、定期的なコーチングとフィードバック、短い研修です。こまめにチェックインしますが、仕事を取り上げはしません。' },
        { q: '9-box のリスクは何ですか？', a: 'ポテンシャルの評価は意見であり、自分と似た人をひいきするなどのバイアスが反映されることがあります。根拠を使い、他のマネージャーとすり合わせ、レッテルではなく対話の出発点として扱います。' }
      ]
    }
  });
})();
