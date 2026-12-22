/* Mindfulness & Wellbeing track — Real world lessons (level 'pro'): wellbeing at work, designing a healthy
 * routine, supporting a colleague.
 * General education, not medical advice. The supporting-others lesson always signposts to professional help.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates (0-indexed, looked up by text with `at`, which throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest), so a
 * deep link or fast-forward lands on the same picture as live playback.
 * People are simple schematic SVG figures; all names are fictional.
 * CSS: realworld.css (every class and id prefixed wb4-). */
(function () {
  'use strict';
  var I = LL.item;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var sum = function (xs) { return xs.reduce(function (s, v) { return s + v; }, 0); };

  /* step line lookup: at('text a', 'text b') -> index (or array of indexes) of the first note line containing each text */
  var finder = function (lines) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error('wellbeing realworld: note line not found: ' + arguments[k]);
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

  /* ---- a person: head, body, eyes, three mouths (ok / happy / sad), optional tie for team leads ---- */
  var FIG = '<svg class="wb4-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="wb4-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<path class="wb4-tie" d="M32 40 L28.5 46 L32 58 L35.5 46 Z"/>' +
    '<circle class="wb4-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="wb4-eye" cx="27" cy="18.5" r="1.8"/><circle class="wb4-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="wb4-mo wb4-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="wb4-mo wb4-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="wb4-mo wb4-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b>' + (role ? '<small>' + role + '</small>' : ''), { w: 64, cls: 'wb4-fig ' + (cls || 'gray') + ' hidden' });
  };
  var mood = function (a, id, m) { a.rm(id, 'wb4-hap wb4-sad'); if (m) a.add(id, 'wb4-' + m); };
  /* speech bubble; tail: bl / br (down-left / down-right) */
  var bub = function (id, x, y, w, tail, cls) { return I(id, x, y, '', { w: w, cls: 'wb4-bub wb4-' + tail + ' ' + (cls || 'gray') + ' hidden' }); };
  var strip = function (id, x, y, w, cls) { return I(id, x, y, '', { w: w, cls: 'wb4-strip ' + (cls || 'purple') + ' hidden' }); };
  var li = function (html, cls) { return '<div class="wb4-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; };
  var card = function (a, id, head, rows) { a.text(id, '<div class="hd">' + head + '</div>' + rows.join('')); };

  var S = [];

  /* ======================= 1. Wellbeing at work ======================= */
  var waCode = [
    '# 職場のウェルビーイング',
    '福利厚生だけではない：仕事の設計こそが大切',
    '（一般的な教育情報であり、医学的助言ではありません）',
    '',
    '# 仕事の要求と資源',
    '要求：業務量、時間的プレッシャー、中断',
    'リソース：裁量、支援、明確さ、承認',
    '- 負担が増えるのは、要求が資源を上回るとき',
    '',
    '# 要求–裁量–支援 (Karasek)',
    '高い要求 + 低い裁量 → 高負担',
    '周囲からの支援が負担を和らげる',
    '',
    '# 回復 (Sonnentag & Fritz)',
    '心理的距離 · リラックス · 熟達 · コントロール',
    '- マイクロブレイク：数分間、画面から離れる',
    '- 終業の区切りをしっかり守る',
    '',
    '# チームにできること',
    '- 明確な優先順位と現実的な締め切り',
    '- 集中時間（会議なし）',
    '- 定期的で率直なチェックイン',
    '',
    '# 早めに声を上げる',
    '- 事実 + 具体的な要望を 1 つ伝える',
    '- EAP、人事、産業保健を利用する',
    '- 症状が続くなら → 医師に相談'
  ];
  var waAt = finder(waCode);
  /* demands and resources: [label, weight 1–3, tone] */
  var WA_D = [['業務量', 3], ['時間的プレッシャー', 2], ['中断', 2], ['感情的負荷', 1]];
  var WA_R = [['裁量', 2], ['支援', 2], ['明確さ', 2], ['承認', 1], ['成長', 1]];
  var WA_DT = sum(WA_D.map(function (d) { return d[1]; })), WA_RT = sum(WA_R.map(function (d) { return d[1]; }));
  if (WA_DT !== 8 || WA_RT !== 8) throw new Error('wellbeing-at-work: balance data');
  /* the scale: pivot, half-length of the beam, degrees per point of difference */
  var WA_P = { x: 400, y: 296 }, WA_L = 200, WA_K = 1.5, WA_MAX = 12, WA_PH = 200;
  var waAngle = function (d, r) { return Math.max(-WA_MAX, Math.min(WA_MAX, (r - d) * WA_K)); };
  if (waAngle(WA_DT, 0) !== -WA_MAX || waAngle(WA_DT, WA_RT) !== 0) throw new Error('wellbeing-at-work: angle');
  /* Karasek quadrants on a 0–10 scale: high = 5 or more */
  var waQuad = function (c, d) { return d >= 5 ? (c >= 5 ? 'active' : 'strain') : (c >= 5 ? 'low' : 'passive'); };
  var WA_QL = { strain: '高ストレイン', active: 'active', passive: 'passive', low: '低ストレイン' };
  var WA_Q = [['strain', 'red'], ['active', 'amber'], ['passive', 'gray'], ['low', 'green']];
  var WA_BEFORE = { c: 2, d: 8 }, WA_AFTER = { c: 7, d: 8 };
  if (waQuad(WA_BEFORE.c, WA_BEFORE.d) !== 'strain' || waQuad(WA_AFTER.c, WA_AFTER.d) !== 'active') throw new Error('wellbeing-at-work: quadrant data');
  var WA_G = { x: 70, y: 52, w: 340, h: 300 };
  var waDot = function (p) { return { x: WA_G.x + p.c / 10 * WA_G.w - 13, y: WA_G.y + (1 - p.d / 10) * WA_G.h - 13 }; };
  /* illustrative energy across a workday (09:00–17:00), 0–10 */
  var WA_HRS = [9, 10, 11, 12, 13, 14, 15, 16, 17];
  var WA_E = [
    { k: 'none', e: [9, 8, 7, 6, 5, 5, 4, 3, 2], b: [] },
    { k: 'breaks', e: [9, 9, 8, 8, 7, 8, 7, 7, 6], b: [10, 12, 14, 15] }
  ];
  if (WA_E.some(function (r) { return r.e.length !== WA_HRS.length; }) || WA_E[0].e[8] !== 2 || WA_E[1].e[8] !== 6) throw new Error('wellbeing-at-work: energy data');
  var WA_EL = { none: '休憩なし', breaks: 'micro-breaks' };
  var WA_REC = [
    ['心理的距離', '頭の中で仕事から離れる', 'purple'],
    ['リラックス', '穏やかで負担の少ないこと：散歩、音楽、入浴', 'green'],
    ['熟達', '仕事以外の小さな挑戦：講座、趣味', 'blue'],
    ['コントロール', '自由時間の過ごし方を自分で決める', 'amber']
  ];
  var WA_TEAM = [
    ['明確な優先順位', '上位 3 つを合意し、後回しにできることをはっきり言う'],
    ['現実的な締め切り', '最良のケースの見込みではなく、余裕を持って計画する'],
    ['集中時間', '例：週 2 日、09:00–11:00 は会議なし'],
    ['率直なチェックイン', '毎回の 1:1 で「本当のところ、業務量はどう？」と聞く']
  ];
  var WA_ALL = ['wb4-w-strip', 'wb4-w-beam', 'wb4-w-piv', 'wb4-w-pl', 'wb4-w-pr', 'wb4-w-dt', 'wb4-w-rt', 'wb4-w-maya', 'wb4-w-gauge',
    'wb4-w-grid', 'wb4-w-dot', 'wb4-w-side', 'wb4-w-ax1', 'wb4-w-ax2', 'wb4-w-en', 'wb4-w-end', 'wb4-w-team', 'wb4-w-mia', 'wb4-w-raj',
    'wb4-w-me2', 'wb4-w-sam', 'wb4-w-bm', 'wb4-w-bs', 'wb4-w-routes', 'wb4-w-moral']
    .concat(ids('wb4-w-rc', WA_REC.length));
  var WA_SCALE = 'wb4-w-beam wb4-w-piv wb4-w-pl wb4-w-pr wb4-w-dt wb4-w-rt wb4-w-maya';
  var WA_GRID = 'wb4-w-grid wb4-w-dot wb4-w-side wb4-w-ax1 wb4-w-ax2';
  /* the balance: first nd demands, first nr resources */
  var waScale = function (a, nd, nr) {
    var d = sum(WA_D.slice(0, nd).map(function (x) { return x[1]; })), r = sum(WA_R.slice(0, nr).map(function (x) { return x[1]; }));
    var ang = waAngle(d, r), dy = WA_L * Math.sin(ang * Math.PI / 180);
    a.css('wb4-w-beam', 'transform', 'rotate(' + ang + 'deg)');
    var lift = Math.abs(90 * Math.sin(ang * Math.PI / 180));   /* the pan's high edge sits on the sloped beam */
    a.move('wb4-w-pl', WA_P.x - WA_L - 90, Math.round(WA_P.y - dy - WA_PH - 4 - lift));
    a.move('wb4-w-pr', WA_P.x + WA_L - 90, Math.round(WA_P.y + dy - WA_PH - 4 - lift));
    WA_D.forEach(function (x, k) { if (k < nd) a.show('wb4-w-d' + k); else a.hide('wb4-w-d' + k); });
    WA_R.forEach(function (x, k) { if (k < nr) a.show('wb4-w-r' + k); else a.hide('wb4-w-r' + k); });
    a.text('wb4-w-dt', '要求 <b>' + d + '</b>');
    a.text('wb4-w-rt', '資源 <b>' + r + '</b>');
    var st = d === 0 && r === 0 ? null : d > r + 2 ? 'red' : d > r ? 'amber' : 'green';
    a.text('wb4-w-gauge', st === null ? '負担：—' : st === 'red' ? '負担：高い' : st === 'amber' ? '負担：上昇中' : '負担：対処できる範囲');
    tone(a, 'wb4-w-gauge', st || 'gray');
    mood(a, 'wb4-w-maya', st === 'red' ? 'sad' : st === 'green' ? 'hap' : null);
  };
  var waGrid = function (a, p, halo) {
    var q = waQuad(p.c, p.d), xy = waDot(p);
    a.move('wb4-w-dot', xy.x, xy.y);
    WA_Q.forEach(function (x, k) { a.rm('wb4-w-q' + k, 'wb4-on'); if (x[0] === q) a.add('wb4-w-q' + k, 'wb4-on'); });
    if (halo) a.add('wb4-w-dot', 'wb4-halo'); else a.rm('wb4-w-dot', 'wb4-halo');
  };
  var waEnergy = function () {
    return '<div class="wb4-cap">イメージ図 · 1 日の仕事中のエネルギー (0–10)</div>' + WA_E.map(function (r) {
      return '<div class="wb4-erow"><span class="wb4-en">' + WA_EL[r.k] + '</span><span class="wb4-bars">' + r.e.map(function (v, k) {
        return '<span class="wb4-bc"><i class="' + (v >= 7 ? 'green' : v >= 5 ? 'amber' : 'red') + '" style="height:' + v * 6 + 'px"></i>' +
          '<em>' + WA_HRS[k] + '</em>' + '<small>' + (r.b.indexOf(WA_HRS[k]) >= 0 ? '休憩' : '&nbsp;') + '</small>' + '</span>';
      }).join('') + '</span><b class="wb4-ev">' + r.e[r.e.length - 1] + '/10（17:00 時点）</b></div>';
    }).join('');
  };
  S.push({
    level: 'pro', id: 'wellbeing-at-work', title: '職場のウェルビーイング', pillar: '仕事', file: 'wellbeing-at-work.md',
    tag: '職場のウェルビーイングは、主に<b>仕事がどう設計されているか</b>で決まります。要求と資源のバランスをとり、回復を組み込みましょう。',
    code: waCode.join('\n'),
    html: strip('wb4-w-strip', 170, 14, 460, 'blue') +
      I('wb4-w-gauge', 310, 120, '', { w: 180, cls: 'wb4-tag gray hidden' }) +
      fig('wb4-w-maya', 368, 166, 'Maya', 'プロダクトデザイナー', 'blue') +
      I('wb4-w-pl', WA_P.x - WA_L - 90, WA_P.y - WA_PH - 4, WA_D.map(function (d, k) {
        return '<span id="wb4-w-d' + k + '" class="wb4-wt red hidden" style="height:' + (14 * d[1] + 12) + 'px">' + d[0] + ' <i>' + '●'.repeat(d[1]) + '</i></span>';
      }).join(''), { w: 180, h: WA_PH, cls: 'wb4-pan hidden' }) +
      I('wb4-w-pr', WA_P.x + WA_L - 90, WA_P.y - WA_PH - 4, WA_R.map(function (d, k) {
        return '<span id="wb4-w-r' + k + '" class="wb4-wt green hidden" style="height:' + (14 * d[1] + 12) + 'px">' + d[0] + ' <i>' + '●'.repeat(d[1]) + '</i></span>';
      }).join(''), { w: 180, h: WA_PH, cls: 'wb4-pan hidden' }) +
      I('wb4-w-beam', WA_P.x - WA_L - 30, WA_P.y - 4, '', { w: 2 * WA_L + 60, h: 8, cls: 'wb4-beam hidden' }) +
      I('wb4-w-piv', WA_P.x - 22, WA_P.y + 4, '', { w: 44, h: 38, cls: 'wb4-piv hidden' }) +
      I('wb4-w-dt', 110, 352, '', { w: 180, cls: 'wb4-tag red hidden' }) +
      I('wb4-w-rt', 510, 352, '', { w: 180, cls: 'wb4-tag green hidden' }) +
      /* Karasek view */
      I('wb4-w-grid', WA_G.x, WA_G.y, WA_Q.map(function (q, k) {
        return '<span id="wb4-w-q' + k + '" class="wb4-q ' + q[1] + '">' + WA_QL[q[0]] + '</span>';
      }).join(''), { w: WA_G.w, h: WA_G.h, cls: 'wb4-grid hidden' }) +
      I('wb4-w-ax1', WA_G.x, WA_G.y + WA_G.h + 8, '裁量 →', { w: WA_G.w, cls: 'wb4-axl hidden' }) +
      I('wb4-w-ax2', 8, WA_G.y + WA_G.h / 2 - 8, '要求 ↑', { w: 120, cls: 'wb4-axl wb4-axv hidden' }) +
      I('wb4-w-dot', waDot(WA_BEFORE).x, waDot(WA_BEFORE).y, 'M', { w: 26, h: 26, cls: 'wb4-dot hidden' }) +
      I('wb4-w-side', 450, 64, '', { w: 320, cls: 'card gray hidden' }) +
      /* recovery view */
      WA_REC.map(function (r, k) {
        return I('wb4-w-rc' + k, 30 + k * 188, 70, '<b>' + r[0] + '</b><span>' + r[1] + '</span>', { w: 174, h: 150, cls: 'wb4-tile ' + r[2] + ' hidden' });
      }).join('') +
      I('wb4-w-en', 60, 64, '', { w: 680, cls: 'card gray hidden' }) +
      I('wb4-w-end', 110, 334, '終業時：明日の上位 3 つを書く → ノートパソコンを閉じる → 通知をオフ', { w: 580, cls: 'wb4-tag purple hidden' }) +
      /* team view */
      fig('wb4-w-mia', 70, 260, 'Mia', '開発者', 'green') +
      fig('wb4-w-raj', 170, 260, 'Kai', 'アナリスト', 'green') +
      fig('wb4-w-sam', 120, 140, 'Sam', 'チームリーダー', 'amber wb4-mgr') +
      I('wb4-w-team', 300, 64, '', { w: 470, cls: 'card green hidden' }) +
      /* speak up view */
      fig('wb4-w-me2', 70, 262, 'Maya', '', 'blue') +
      bub('wb4-w-bm', 30, 64, 400, 'bl', 'blue') +
      bub('wb4-w-bs', 220, 172, 220, 'br', 'amber') +
      I('wb4-w-routes', 470, 64, '', { w: 300, cls: 'card purple hidden' }) +
      moral('wb4-w-moral', '要求と資源のバランスをとり、毎日回復し、早めに声を上げる'),
    steps: [
      { line: waAt('福利厚生だけではない', '（一般'), say: 'フルーツの盛り合わせを置いても、無理な業務量は解決しません。職場のウェルビーイングは、主に<b>仕事がどう設計されているか</b>で決まります。', run: function (a) {
        a.text('wb4-w-strip', '<b>Maya の仕事</b> · 何が負担になり、何が支えになっている？');
        waScale(a, 0, 0);
        paint(a, WA_ALL, 'wb4-w-strip wb4-w-gauge ' + WA_SCALE);
      }, wait: 3600 },
      { line: waAt('要求：'), say: '<b>要求</b>が積み重なります：業務量、時間的プレッシャー、中断、感情的な負担。それだけだと天秤は傾いてしまいます。', run: function (a) {
        a.text('wb4-w-strip', '<b>仕事の要求</b> · エネルギーを消耗させるもの');
        waScale(a, WA_D.length, 0);
        paint(a, WA_ALL, 'wb4-w-strip wb4-w-gauge ' + WA_SCALE);
      }, wait: 3800 },
      { line: waAt('リソース：', '- 負担が増える'), say: '<b>資源</b>が押し返します：裁量、支援、明確さ、承認、成長。負担が増えるのは、要求が資源を<b>上回る</b>ときだけです。', run: function (a) {
        a.text('wb4-w-strip', '<b>仕事の資源</b> · エネルギーや助けになるもの');
        waScale(a, WA_D.length, WA_R.length);
        paint(a, WA_ALL, 'wb4-w-strip wb4-w-gauge ' + WA_SCALE);
      }, wait: 4000 },
      { line: waAt('# 要求–裁量', '高い要求 + 低い'), say: 'Karasek のモデル：高い要求に<b>低い裁量</b>が重なると高負担の領域になります。Maya はそこから始まります。', run: function (a) {
        waGrid(a, WA_BEFORE, false);
        card(a, 'wb4-w-side', 'Maya（以前）', [
          li('要求 <b>' + WA_BEFORE.d + '/10</b>：5 つのプロジェクト、夜の電話会議'),
          li('裁量 <b>' + WA_BEFORE.c + '/10</b>：優先順位が毎日変わり、発言権がない'),
          li('→ <b>' + WA_QL[waQuad(WA_BEFORE.c, WA_BEFORE.d)] + '</b>', 'wb4-no')]);
        tone(a, 'wb4-w-side', 'red');
        paint(a, WA_ALL, WA_GRID);
      }, wait: 4200 },
      { line: waAt('周囲からの支援'), say: '要求は同じでも、<b>裁量</b>（Maya が仕事の順番を自分で決める）と<b>支援</b>が加われば、負担の大きい仕事が、能動的で対処できる仕事に変わります。', run: function (a) {
        waGrid(a, WA_AFTER, true);
        card(a, 'wb4-w-side', 'Maya（リーダーと話した後）', [
          li('要求は変わらず <b>' + WA_AFTER.d + '/10</b>'),
          li('裁量 <b>' + WA_AFTER.c + '/10</b>：自分の 1 週間を自分で計画する'),
          li('支援：毎週の 1:1 とレビューの相棒'),
          li('→ <b>' + WA_QL[waQuad(WA_AFTER.c, WA_AFTER.d)] + '</b>：忙しいが、行き詰まってはいない', 'wb4-yes')]);
        tone(a, 'wb4-w-side', 'green');
        paint(a, WA_ALL, WA_GRID);
      }, wait: 4400 },
      { line: waAt('# 回復', '心理的距離 ·'), say: 'エネルギーは<b>補充</b>する必要があります。Sonnentag と Fritz の研究は、4 つの回復体験を挙げています。', run: function (a) {
        paint(a, WA_ALL, ids('wb4-w-rc', WA_REC.length).join(' '));
      }, wait: 4000 },
      { line: waAt('- マイクロブレイク', '- 終業の区切り'), say: '1 日を通して短い休憩をとるとエネルギーを高く保てます。そして、はっきりした<b>1 日の終わり</b>があると、仕事から心理的に離れられます。', run: function (a) {
        a.text('wb4-w-en', waEnergy());
        paint(a, WA_ALL, 'wb4-w-en wb4-w-end');
      }, wait: 4400 },
      { line: waAt('- 明確な優先順位', '- 集中時間', '- 定期的で率直な'), say: 'チームもウェルビーイングを左右します：明確な優先順位、現実的な締め切り、集中時間、率直なチェックイン。', run: function (a) {
        card(a, 'wb4-w-team', 'チームにできること', WA_TEAM.map(function (t, k) { return li('<b>' + (k + 1) + ' · ' + t[0] + '</b> — ' + t[1]); }));
        a.move('wb4-w-sam', 120, 140);   /* Sam stands elsewhere in the speak-up step */
        mood(a, 'wb4-w-mia wb4-w-raj wb4-w-sam', 'hap');
        paint(a, WA_ALL, 'wb4-w-mia wb4-w-raj wb4-w-sam wb4-w-team');
      }, wait: 4200 },
      { line: waAt('- 事実 +', '- EAP、', '- 症状が続く'), say: '<b>早めに</b>声を上げましょう：事実と要望を 1 つ。EAP、人事、産業保健を利用し、症状が続くなら医師に相談しましょう。', run: function (a) {
        a.text('wb4-w-bm', '「この 3 週間、5 つのプロジェクトを同時に抱え、夜も電話会議があります。どの 2 つを後回しにできるか、一緒に決められませんか？」');
        a.text('wb4-w-bs', '「早めに教えてくれてありがとう。今、上位 3 つを決めよう。」');
        card(a, 'wb4-w-routes', '支援を受けられる場所', [
          li('<b>上司</b> — 業務量と優先順位'),
          li('<b>EAP</b> — 無料で秘密が守られるカウンセリング（多くの雇用主が提供）'),
          li('<b>人事 / 産業保健</b> — 職場での配慮・調整'),
          li('<b>医師</b> — 数週間続く睡眠、気分、健康の問題')]);
        mood(a, 'wb4-w-me2', null); mood(a, 'wb4-w-sam', 'hap');
        a.move('wb4-w-sam', 360, 262);
        paint(a, WA_ALL, 'wb4-w-me2 wb4-w-sam wb4-w-bm wb4-w-bs wb4-w-routes wb4-w-moral');
      }, wait: 5000 }
    ]
  });

  /* ======================= 2. Designing a healthy routine ======================= */
  var drCode = [
    '# 健康的なルーティン = 固い時間割ではなくアンカー',
    '（一般的な教育情報であり、医学的助言ではありません）',
    '',
    '# アンカー 1 · 睡眠時間帯',
    '毎日同じ起床時刻（週末は ±1 時間）',
    '多くの成人に必要な睡眠は 7–9 時間',
    '',
    '# アンカー 2 · 朝',
    '起きたらすぐに日光を浴びる',
    '水、朝食、数分間の運動',
    '',
    '# アンカー 3 · 仕事の時間',
    '短い休憩をはさんだ集中ブロック',
    'カフェイン：就寝の約 8 時間前にやめる',
    '',
    '# アンカー 4 · 運動',
    '中強度の活動を週 150 分 (WHO)',
    'e.g. 5 × 30 分の早歩き',
    '',
    '# アンカー 5 · 就寝前のリラックス',
    '就寝 30–60 分前には画面を離す',
    '照明を落とし、毎晩同じ短い習慣を',
    '',
    '# 定着させる',
    '習慣の積み重ね：[習慣] の後に [新しい習慣] をする',
    'If–then プラン：雨なら屋内で歩く',
    '小さく始める。2 週間記録する',
    '調子の悪い日は？ 最小バージョンだけやる'
  ];
  var drAt = finder(drCode);
  /* the day: [key, start hour, end hour, tone, label] on a 00:00–24:00 axis */
  var DR_X = 40, DR_PX = 30, DR_Y = 96, DR_H = 46;
  var DR_KEY = [['sleep', 'purple'], ['朝と食事', 'amber'], ['focus', 'blue'], ['休憩と運動', 'green'], ['wind-down', 'gray']];
  var DR_BED = 23, DR_WAKE = 6.5;
  var DR_B = [
    ['s1', 0, DR_WAKE, 'purple', 'sleep'],
    ['mo', DR_WAKE, 7.5, 'amber', ''],
    ['f1', 9, 10.5, 'blue', 'focus'],
    ['b1', 10.5, 10.75, 'green', ''],
    ['f2', 10.75, 12.25, 'blue', 'focus'],
    ['lu', 12.5, 13.25, 'amber', ''],
    ['f3', 13.5, 15, 'blue', 'focus'],
    ['b2', 15, 15.25, 'green', ''],
    ['wk', 18, 18.5, 'green', ''],
    ['wd', 22, DR_BED, 'gray', ''],
    ['s2', DR_BED, 24, 'purple', '']
  ];
  var DR_SLEEP = (DR_WAKE - 0) + (24 - DR_BED);
  var DR_CAF = DR_BED - 8;
  var DR_WEEK = [30, 30, 0, 30, 30, 0, 30];   /* walking minutes Mon–Sun */
  var DR_WSUM = sum(DR_WEEK);
  /* 14-day tracker for one tiny habit (1 = done) */
  var DR_TRACK = [1, 1, 1, 0, 1, 1, 1, 1, 0, 1, 1, 1, 0, 1];
  var DR_DONE = sum(DR_TRACK), DR_PCT = Math.round(100 * DR_DONE / DR_TRACK.length);
  if (DR_SLEEP !== 7.5 || DR_CAF !== 15 || DR_WSUM !== 150 || DR_DONE !== 11 || DR_PCT !== 79) throw new Error('daily-routine: data');
  (function () { for (var k = 1; k < DR_B.length; k++) if (DR_B[k][1] < DR_B[k - 1][2]) throw new Error('daily-routine: blocks overlap'); })();
  var drHM = function (h) { return ('0' + Math.floor(h)).slice(-2) + ':' + ('0' + Math.round((h % 1) * 60)).slice(-2); };
  if (drHM(DR_WAKE) !== '06:30' || drHM(DR_CAF) !== '15:00') throw new Error('daily-routine: time format');
  var DR_DAYS = ['月', '火', '水', '木', '金', '土', '日'];
  /* which blocks each anchor adds */
  var DR_GROUP = { sleep: ['s1', 's2'], morning: ['mo'], work: ['f1', 'b1', 'f2', 'lu', 'f3', 'b2'], move: ['wk'], wind: ['wd'] };
  var DR_ORDER = ['sleep', 'morning', 'work', 'move', 'wind'];
  var drBlocks = function (upto) {
    var on = [];
    DR_ORDER.slice(0, upto).forEach(function (g) { DR_GROUP[g].forEach(function (k) { on.push('wb4-r-b' + k); }); });
    return on.join(' ');
  };
  var drHi = function (a, g) {
    DR_B.forEach(function (b) { a.rm('wb4-r-b' + b[0], 'wb4-on'); });
    if (g) DR_GROUP[g].forEach(function (k) { a.add('wb4-r-b' + k, 'wb4-on'); });
  };
  var DR_ALL = ['wb4-r-key', 'wb4-r-strip', 'wb4-r-ax', 'wb4-r-ticks', 'wb4-r-caf', 'wb4-r-card', 'wb4-r-side', 'wb4-r-week', 'wb4-r-trk', 'wb4-r-moral']
    .concat(DR_B.map(function (b) { return 'wb4-r-b' + b[0]; }));
  var DR_BASE = 'wb4-r-strip wb4-r-ax wb4-r-ticks';
  var drView = function (a, upto, hi, extra, head, rows, cardTone) {
    a.text('wb4-r-strip', '<b>Jun の平日</b> · 5 つのアンカーで組み立てる');
    drHi(a, hi);
    card(a, 'wb4-r-card', head, rows);
    tone(a, 'wb4-r-card', cardTone);
    paint(a, DR_ALL, DR_BASE + ' ' + drBlocks(upto) + ' wb4-r-card ' + (upto ? 'wb4-r-key ' : '') + (extra || ''));
  };
  S.push({
    level: 'pro', id: 'daily-routine', title: '健康的なルーティンを設計する', pillar: '習慣', file: 'my-routine.md',
    tag: 'いくつかの<b>アンカー</b>（睡眠、朝、集中、運動、就寝前のリラックス）を軸に 1 日を組み立て、小さな習慣で定着させましょう。',
    code: drCode.join('\n'),
    html: strip('wb4-r-strip', 150, 14, 460, 'purple') +
      I('wb4-r-ax', DR_X, DR_Y, '', { w: 24 * DR_PX, h: DR_H, cls: 'wb4-axis hidden' }) +
      DR_B.map(function (b) {
        return I('wb4-r-b' + b[0], DR_X + b[1] * DR_PX, DR_Y, b[4], { w: (b[2] - b[1]) * DR_PX, h: DR_H, cls: 'wb4-blk ' + b[3] + ' hidden' });
      }).join('') +
      I('wb4-r-ticks', DR_X, DR_Y + DR_H + 4, range(9).map(function (k) {
        return '<span style="left:' + (k * 3 * DR_PX) + 'px">' + drHM(k * 3) + '</span>';
      }).join(''), { w: 24 * DR_PX, h: 16, cls: 'wb4-ticks hidden' }) +
      I('wb4-r-caf', DR_X + DR_CAF * DR_PX - 1, DR_Y - 30, '<span>☕ 最後のコーヒー ' + drHM(DR_CAF) + '</span>', { w: 2, h: DR_H + 36, cls: 'wb4-mark hidden' }) +
      I('wb4-r-card', 40, 180, '', { w: 400, cls: 'card gray hidden' }) +
      I('wb4-r-side', 470, 180, '', { w: 290, cls: 'card gray hidden' }) +
      I('wb4-r-week', 470, 180, '<div class="hd">ウォーキング時間（分） · 1 週間</div><div class="wb4-week">' + DR_WEEK.map(function (m, k) {
        return '<span class="wb4-wd"><i style="height:' + m * 2 + 'px"></i><b>' + (m || '–') + '</b><em>' + DR_DAYS[k] + '</em></span>';
      }).join('') + '</div><div class="wb4-tot">合計 <b>' + DR_WSUM + ' 分</b> ✓ WHO の目安</div>', { w: 290, cls: 'card green hidden' }) +
      I('wb4-r-trk', 470, 180, '<div class="hd">小さな習慣 · 14 日間の記録</div><div class="wb4-trk">' + DR_TRACK.map(function (v, k) {
        return '<span class="' + (v ? 'wb4-ok' : 'wb4-miss') + '"><em>' + (k + 1) + '</em>' + (v ? '✓' : '·') + '</span>';
      }).join('') + '</div><div class="wb4-tot"><b>' + DR_DONE + ' / ' + DR_TRACK.length + '</b> 日 · ' + DR_PCT + '% — できない日があっても普通です</div>', { w: 290, cls: 'card blue hidden' }) +
      I('wb4-r-key', 40, 364, DR_KEY.map(function (k) { return '<span class="' + k[1] + '"><i></i>' + k[0] + '</span>'; }).join(''), { w: 720, cls: 'wb4-key hidden' }) +
      moral('wb4-r-moral', '1 日にアンカーを置き、小さく始め、調子の悪い日のための最小バージョンを用意する'),
    steps: [
      { line: drAt('# 健康的なルーティン', '（一般'), say: '健康的なルーティンは厳密な時間割ではありません。1 日をまとめる、いくつかの<b>アンカー</b>のことです。', run: function (a) {
        drView(a, 0, null, 'wb4-r-side', '5 つのアンカー', [li('1 · 睡眠時間帯'), li('2 · 朝'), li('3 · 仕事の時間'), li('4 · 運動'), li('5 · 就寝前のリラックス')], 'purple');
        card(a, 'wb4-r-side', 'なぜアンカーなのか？', [li('固定点は守りやすい'), li('ほかのことはその周りで柔軟に調整できる'), li('体内時計は規則正しいタイミングを好む')]);
        tone(a, 'wb4-r-side', 'gray');
      }, wait: 3800 },
      { line: drAt('毎日同じ起床時刻', '多くの成人'), say: 'アンカー 1：安定した<b>睡眠時間帯</b>。毎日同じ時刻に起き、7–9 時間を目指します。ここでは ' + DR_SLEEP + ' h.', run: function (a) {
        drView(a, 1, 'sleep', 'wb4-r-side', 'アンカー 1 · 睡眠時間帯', [
          li('就寝 <b>' + drHM(DR_BED) + '</b> → 起床 <b>' + drHM(DR_WAKE) + '</b>'),
          li('= <b>' + DR_SLEEP + ' 時間</b>の睡眠。多くの成人に必要な 7–9 時間の範囲内', 'wb4-yes')], 'purple');
        card(a, 'wb4-r-side', '週末', [li('遅くとも <b>' + drHM(DR_WAKE + 1) + '</b> までに起きる（±1 時間）'), li('大幅な寝坊は体内時計をずらす — 小さな時差ぼけのようなもの')]);
        tone(a, 'wb4-r-side', 'gray');
      }, wait: 4200 },
      { line: drAt('起きたらすぐに日光', '水、朝食'), say: 'アンカー 2：短い<b>朝</b>の習慣。日光、水、食事、少しの運動で体内時計を目覚めさせます。', run: function (a) {
        drView(a, 2, 'morning', 'wb4-r-side', 'アンカー 2 · 朝 (' + drHM(DR_WAKE) + '–07:30)', [
          li('カーテンを開けるか外に出る：日光'), li('コップ 1 杯の水と朝食'), li('5–10 分のストレッチか短い散歩')], 'amber');
        card(a, 'wb4-r-side', '短く保つ', [li('サボる 1 時間より、実際にやる 10 分')]);
        tone(a, 'wb4-r-side', 'gray');
      }, wait: 4000 },
      { line: drAt('集中ブロック', 'カフェイン：'), say: 'アンカー 3：短い休憩をはさんだ<b>集中ブロック</b>、きちんとした昼食、そして就寝の約 8 時間前にカフェインをやめること。', run: function (a) {
        drView(a, 3, 'work', 'wb4-r-caf wb4-r-side', 'アンカー 3 · 仕事の時間', [
          li('約 90 分の集中ブロックを 3 つ'), li('合間に短い休憩。昼食はデスクを離れて')], 'blue');
        card(a, 'wb4-r-side', 'カフェイン', [li('就寝 ' + drHM(DR_BED) + ' − 8 h = 最後のコーヒーは <b>' + drHM(DR_CAF) + '</b>'), li('カフェインは何時間も後まで睡眠を妨げることがある')]);
        tone(a, 'wb4-r-side', 'amber');
      }, wait: 4400 },
      { line: drAt('150 分', 'e.g. 5 ×'), say: 'アンカー 4：<b>運動</b>。WHO は、成人に週 150 分以上の中強度の活動を推奨しています。', run: function (a) {
        drView(a, 4, 'move', 'wb4-r-caf wb4-r-week', 'アンカー 4 · 運動', [
          li('仕事の後に 30 分の早歩き (' + drHM(18) + ')'), li('さらに：1 時間ごとに立ち上がって少し動く'), li('息が上がる活動なら何でもカウントされる')], 'green');
      }, wait: 4200 },
      { line: drAt('画面を離す', '照明を落とし'), say: 'アンカー 5：<b>就寝前のリラックス</b>の 1 時間。画面を離し、照明を落とし、毎晩同じ短い習慣を行います。', run: function (a) {
        drView(a, 5, 'wind', 'wb4-r-caf wb4-r-side', 'アンカー 5 · 就寝前のリラックス (' + drHM(22) + '–' + drHM(DR_BED) + ')', [
          li('スマートフォンは寝室の外で充電'), li('照明を落とし、読書、ストレッチ、シャワー'), li('毎晩同じ順番が「もうすぐ眠る時間」の合図になる')], 'purple');
        card(a, 'wb4-r-side', '眠れないときは', [li('約 20 分たったら起きて、薄暗い明かりで穏やかなことをし、眠くなったら戻る')]);
        tone(a, 'wb4-r-side', 'gray');
      }, wait: 4200 },
      { line: drAt('習慣の積み重ね', 'If–then プラン'), say: '定着させるには：新しい習慣を既存の習慣に<b>積み重ね</b>、障害に備えて <b>if–then</b> プランを書きます。', run: function (a) {
        drView(a, 5, null, 'wb4-r-caf wb4-r-side', '習慣の積み重ね', [
          li('<b>朝のコーヒーを淹れたら</b>、<b>2 分間外に出る</b>。'),
          li('<b>ノートパソコンを閉じたら</b>、<b>ウォーキングシューズを履く</b>。')], 'blue');
        card(a, 'wb4-r-side', 'if–then プラン', [li('雨なら、屋内で階段を歩く。'), li('仕事が長引いたら、10 分だけ歩く。')]);
        tone(a, 'wb4-r-side', 'amber');
      }, wait: 4400 },
      { line: drAt('小さく始める'), say: '<b>小さく始め</b>、2 週間記録します。 ' + DR_DONE + ' / ' + DR_TRACK.length + ' 日できれば成功です。完璧さより継続が大切です。', run: function (a) {
        drView(a, 5, null, 'wb4-r-caf wb4-r-trk', '小さく始める', [
          li('一度に変えるのは<b>1 つ</b>だけ'), li('簡単すぎると感じるほど小さく：2 分'), li('自動的にできるようになったら大きくする')], 'blue');
      }, wait: 4200 },
      { line: drAt('調子の悪い日は？'), say: '調子の悪い日のために<b>最小バージョン</b>を決めておきましょう。完璧な 1 日より、続けることのほうが大切です。', run: function (a) {
        drView(a, 5, null, 'wb4-r-caf wb4-r-side wb4-r-moral', '最小バージョン（調子の悪い日）', [
          li('いつもの時刻に起きる'), li('外を 5 分歩く'), li('画面オフ： ' + drHM(22))], 'green');
        card(a, 'wb4-r-side', 'それでもつらいときは？', [li('よい習慣を続けても睡眠やエネルギーの不調が数週間続くなら、医師に相談しましょう。')]);
        tone(a, 'wb4-r-side', 'gray');
      }, wait: 4600 }
    ]
  });

  /* ======================= 3. Supporting a colleague ======================= */
  var soCode = [
    '# 同僚を支える',
    'あなたは支援者であり、セラピストではない',
    '（一般的な教育情報であり、医学的助言ではありません）',
    '',
    '# 1 · 気づく',
    '変化：引きこもりがち、いらいら、疲れ、締め切りの遅れ',
    '- 変化に気づく。診断はしない',
    '',
    '# 2 · 個別に尋ねる',
    '静かな時間と場所を選ぶ',
    '「最近 … に気づいたんだけど、調子はどう？」',
    '2 回尋ねる：「本当のところ、どう？」',
    '',
    '# 3 · 聴く',
    '- 自分が話すより多く聴く',
    '- 相手の言葉を返す。急いで解決しようとしない',
    '✗ 「前向きに考えなよ」 · 「気持ちはよくわかるよ」',
    '',
    '# 4 · 専門家の支援につなぐ',
    '医師 · EAP カウンセリング · 人事または産業保健',
    '- 最初の一歩を手伝うと申し出る',
    '',
    '# 5 · 緊急のリスクは？',
    '自分を傷つけるおそれがある人がいたら：そばにいる',
    '地域の緊急サービスか危機相談窓口に連絡する',
    '自殺について直接尋ねても、その考えを植え付けることはない',
    '',
    '# 6 · フォローアップと自分のケア',
    '- 数日後にもう一度声をかける',
    '- 内密にする。共有するのは安全を守るときだけ',
    '- 自分自身も支援を受ける'
  ];
  var soAt = finder(soCode);
  var SO_SIGNS = [['人を避ける', 'チームのランチに来ない'], ['イライラしている', '会議できつい口調になる'], ['疲れている', '疲れ切って見える'], ['締め切りに遅れる', '今月 2 回']];
  /* talk time in a 10-minute conversation (minutes) */
  var SO_TALK = { ana: 2, leo: 8 };
  var SO_PCT = Math.round(100 * SO_TALK.leo / (SO_TALK.ana + SO_TALK.leo));
  if (SO_PCT !== 80) throw new Error('supporting-others: talk data');
  /* support ladder, everyday → urgent */
  var SO_LADDER = [
    ['友人、家族、同僚', '話を聞いてくれる人', 'green'],
    ['上司 / 人事', '業務量の変更、休暇、配慮', 'blue'],
    ['EAP カウンセリング', '多くの職場で無料・秘密厳守', 'purple'],
    ['医師', '気分の落ち込み、不安、睡眠不良が数週間続くとき', 'amber'],
    ['緊急サービス / 危機相談窓口', '今まさに危険がある人がいるとき', 'red']
  ];
  if (SO_LADDER.length !== 5 || SO_LADDER[SO_LADDER.length - 1][2] !== 'red') throw new Error('supporting-others: ladder data');
  var SO_DONT = ['「前向きに考えなよ。」', '「気持ちはよくわかるよ。」', '「休みを取ればいいんだよ。」', '「もっと大変な人もいるよ。」'];
  var SO_ALL = ['wb4-s-strip', 'wb4-s-ana', 'wb4-s-leo', 'wb4-s-ba', 'wb4-s-bl', 'wb4-s-mid', 'wb4-s-talk', 'wb4-s-dont', 'wb4-s-lad', 'wb4-s-off',
    'wb4-s-urg', 'wb4-s-urs', 'wb4-s-note', 'wb4-s-fol', 'wb4-s-self', 'wb4-s-room', 'wb4-s-moral']
    .concat(ids('wb4-s-sg', SO_SIGNS.length));
  var SO_PEOPLE = 'wb4-s-strip wb4-s-ana wb4-s-leo';
  var soPeople = function (a, head, ana, leo) {
    a.text('wb4-s-strip', head);
    mood(a, 'wb4-s-ana', ana); mood(a, 'wb4-s-leo', leo);
  };
  var soLadder = function (a, hi) {
    SO_LADDER.forEach(function (r, k) { a.rm('wb4-s-l' + k, 'wb4-on'); if (hi.indexOf(k) >= 0) a.add('wb4-s-l' + k, 'wb4-on'); });
  };
  S.push({
    level: 'pro', id: 'supporting-others', title: '同僚を支える', pillar: 'ケア', file: 'supporting-a-colleague.md',
    tag: '気づき、尋ね、<b>耳を傾け</b>、そして<b>専門家の支援につなぐ</b>。あなたは支える人であり、診断や治療はしません。',
    code: soCode.join('\n'),
    html: strip('wb4-s-strip', 150, 14, 460, 'green') +
      I('wb4-s-room', 270, 300, '静かな部屋 · または外を散歩しながら', { w: 260, cls: 'wb4-tag gray hidden' }) +
      fig('wb4-s-ana', 120, 258, 'Ana', 'あなた', 'blue') +
      fig('wb4-s-leo', 616, 258, 'Leo', '同僚', 'purple') +
      bub('wb4-s-ba', 96, 140, 300, 'bl', 'blue') +
      bub('wb4-s-bl', 404, 140, 300, 'br', 'purple') +
      SO_SIGNS.map(function (s, k) {
        return I('wb4-s-sg' + k, 430 + (k % 2) * 172, 72 + Math.floor(k / 2) * 58, '<b>' + s[0] + '</b><small>' + s[1] + '</small>', { w: 160, cls: 'wb4-sign amber hidden' });
      }).join('') +
      I('wb4-s-mid', 270, 160, '', { w: 260, cls: 'card gray wb4-big hidden' }) +
      I('wb4-s-talk', 200, 62, '<div class="wb4-cap">誰が話しているか · 10 分間の会話</div><div class="wb4-split"><i class="blue" style="width:' + (100 - SO_PCT) + '%">Ana ' + SO_TALK.ana + ' 分</i>' +
        '<i class="purple" style="width:' + SO_PCT + '%">Leo ' + SO_TALK.leo + ' 分 · ' + SO_PCT + '%</i></div>', { w: 400, cls: 'wb4-talk hidden' }) +
      I('wb4-s-dont', 260, 64, '<div class="hd">避けること</div>' + SO_DONT.map(function (d) { return li('✗ ' + d, 'wb4-no'); }).join(''), { w: 280, cls: 'card red hidden' }) +
      I('wb4-s-lad', 40, 56, '<div class="hd">支援のはしご · 日常 → 緊急</div>' + SO_LADDER.map(function (r, k) {
        return '<div id="wb4-s-l' + k + '" class="wb4-rung ' + r[2] + '"><b>' + r[0] + '</b><small>' + r[1] + '</small></div>';
      }).join(''), { w: 420, cls: 'card gray hidden' }) +
      I('wb4-s-off', 490, 56, '', { w: 280, cls: 'card blue wb4-big hidden' }) +
      I('wb4-s-urg', 30, 56, '', { w: 450, cls: 'card red wb4-big hidden' }) +
      I('wb4-s-urs', 500, 56, '', { w: 270, cls: 'card gray wb4-big hidden' }) +
      I('wb4-s-note', 60, 340, 'あなた自身がつらいときも、信頼できる人や専門家に相談しましょう。', { w: 680, cls: 'wb4-tag purple hidden' }) +
      I('wb4-s-fol', 40, 64, '', { w: 340, cls: 'card green wb4-big hidden' }) +
      I('wb4-s-self', 420, 64, '', { w: 340, cls: 'card purple wb4-big hidden' }) +
      moral('wb4-s-moral', '気づき、尋ね、耳を傾け、専門家の支援につなぐ。ひとりで解決しなくていい'),
    steps: [
      { line: soAt('あなたは支援者', '（一般'), say: 'つらい思いをしている同僚に、<b>支援者</b>として大きな力になれます。セラピストになる必要はありません。', run: function (a) {
        soPeople(a, '<b>あなたの役割</b> · 気づく、尋ねる、聴く、つなぐ', null, null);
        card(a, 'wb4-s-mid', 'あなたがしなくていいこと', [li('何かを診断する'), li('すべての答えを持つ'), li('相手の問題を解決する')]);
        tone(a, 'wb4-s-mid', 'gray');
        paint(a, SO_ALL, SO_PEOPLE + ' wb4-s-mid');
      }, wait: 3800 },
      { line: soAt('変化：', '- 変化に気づく'), say: '時間とともに起きる<b>変化に気づきましょう</b>：口数が減る、いらいらする、疲れている、締め切りに遅れる。気づくだけで、診断はしません。', run: function (a) {
        soPeople(a, '<b>1 · 気づく</b> · ここ数週間で何が変わった？', null, 'sad');
        a.text('wb4-s-ba', '<i>（考え中）</i> Leo は最近いつもと違う。理由を推測するのはやめて、聞いてみよう。');
        paint(a, SO_ALL, SO_PEOPLE + ' wb4-s-ba ' + ids('wb4-s-sg', SO_SIGNS.length).join(' '));
      }, wait: 4200 },
      { line: soAt('静かな時間', '「最近'), say: '<b>人目のない</b>タイミングを選びましょう。気づいたことから話し始め、開かれた質問をします。', run: function (a) {
        soPeople(a, '<b>2 · 個別に尋ねる</b> · 気づいたことから始める', null, 'sad');
        a.text('wb4-s-ba', '「最近、口数が少ないように見えるけど、調子はどう？」');
        a.text('wb4-s-bl', '「大丈夫、ちょっと忙しいだけ。」');
        paint(a, SO_ALL, SO_PEOPLE + ' wb4-s-ba wb4-s-bl wb4-s-room');
      }, wait: 4000 },
      { line: soAt('2 回尋ねる'), say: '人は最初に「大丈夫」と答えがちです。やさしく<b>もう一度尋ねましょう</b>。本当に知りたいという気持ちが伝わります。', run: function (a) {
        soPeople(a, '<b>2 · 2 回尋ねる</b> · 答え直す機会をもう一度', null, 'sad');
        a.text('wb4-s-ba', '「本当に？ <b>本当のところ</b>はどう？ 無理しなくていいよ。」');
        a.text('wb4-s-bl', '「正直…きつかった。眠れないし、仕事が多すぎる気がする。」');
        paint(a, SO_ALL, SO_PEOPLE + ' wb4-s-ba wb4-s-bl wb4-s-room');
      }, wait: 4200 },
      { line: soAt('- 自分が話すより多く', '- 相手の言葉を返す'), say: '話すよりも<b>聴く</b>ことを多くしましょう。ここでは Leo が話している時間が ' + SO_PCT + '% です。聞いたことを相手に返しましょう。', run: function (a) {
        soPeople(a, '<b>3 · 聴く</b> · 言葉を返し、急いで解決しない', null, null);
        a.text('wb4-s-ba', '「ひとりでたくさん抱えてきたみたいだね。話してくれてありがとう。」');
        a.text('wb4-s-bl', '「うん…口に出すと少し楽になる。」');
        paint(a, SO_ALL, SO_PEOPLE + ' wb4-s-ba wb4-s-bl wb4-s-talk');
      }, wait: 4400 },
      { line: soAt('✗ 「前向きに'), say: '手っ取り早い解決策、他人との比較、「気持ちはよくわかるよ」は避けましょう。相手が話すのをやめてしまうことがあります。', run: function (a) {
        soPeople(a, '<b>3 · 聴く</b> · 言ってはいけないこと', null, 'sad');
        paint(a, SO_ALL, SO_PEOPLE + ' wb4-s-dont');
      }, wait: 4000 },
      { line: soAt('医師 · EAP', '- 最初の一歩を手伝う'), say: '<b>専門家の支援につなぎましょう</b>：医師、EAP カウンセリング、人事。最初の一歩を手伝うと申し出ます。', run: function (a) {
        soLadder(a, [1, 2, 3]);
        card(a, 'wb4-s-off', 'Ana の申し出', [
          li('「専門の訓練を受けた人に話してみるのはどうかな？ うちの EAP は無料で秘密も守られるよ。」'),
          li('「何週間も眠れていないなら、医師も力になってくれるよ。」'),
          li('「今、一緒に連絡先を探そうか？」')]);
        paint(a, SO_ALL, 'wb4-s-lad wb4-s-off');
      }, wait: 4600 },
      { line: soAt('自分を傷つけるおそれ', '地域の緊急サービス', '自殺について直接尋ねても'), say: '誰かが<b>自分を傷つけるおそれ</b>があるなら：直接尋ね、そばにいて、今すぐ緊急の支援を求めましょう。', run: function (a) {
        soLadder(a, [4]);
        card(a, 'wb4-s-urg', '今まさに危険があると思ったら', [
          li('<b>直接尋ねる</b>：「自殺を考えている？」 尋ねても、その考えを植え付けることはありません。'),
          li('<b>そばにいる</b>か、ほかの誰かが必ず一緒にいるようにする。'),
          li('<b>地域の緊急サービスに連絡する</b>か、危機相談窓口に電話するか、一緒に救急外来へ行く。')]);
        card(a, 'wb4-s-urs', '必要になる前に知っておく', [
          li('地域の緊急通報番号'), li('自国の危機相談窓口'), li('会社の EAP と応急処置の連絡先')]);
        paint(a, SO_ALL, 'wb4-s-urg wb4-s-urs wb4-s-note');
      }, wait: 5000 },
      { line: soAt('- 数日後にもう一度', '- 内密にする', '- 自分自身も支援'), say: '数日後に<b>フォローアップ</b>し、内密に扱い、<b>自分自身</b>のケアも忘れずに。', run: function (a) {
        card(a, 'wb4-s-fol', 'フォローアップ', [
          li('数日後に短いメッセージ：「気にかけているよ。最近どう？」'),
          li('内密にする。共有するのは安全を守るときだけ'),
          li('いつもどおりに接する')]);
        card(a, 'wb4-s-self', '自分をいたわる', [
          li('誰かを支えるのは重荷になることもある'), li('自分の支えになる人や EAP に相談する'), li('ひとりで解決する責任はない')]);
        paint(a, SO_ALL, 'wb4-s-fol wb4-s-self wb4-s-moral');
      }, wait: 4600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'wellbeing-at-work': {
      facts: [
        ['仕事の要求–資源モデル', '要求がエネルギーを消耗させ、資源（裁量、支援、フィードバック、成長）がエネルギーを生み出して負担を和らげるとするモデル（Bakker & Demerouti）'],
        ['要求–裁量–支援モデル', 'Karasek のモデルで、のちに Johnson & Hall が拡張：高い要求と低い裁量の組み合わせが最もリスクが高く、社会的支援がそれを和らげる'],
        ['リカバリー経験', 'Sonnentag & Fritz：心理的距離、リラックス、熟達、コントロール。いずれも翌日のエネルギーの高さと関連している'],
        ['マイクロブレイク', '数分の短い休憩は、特に画面から離れると、エネルギーや疲労の面で役立つことがある'],
        ['EAP', '従業員支援プログラム（Employee Assistance Programme）：多くの雇用主が費用を負担する、秘密が守られたカウンセリングと助言']
      ],
      pitfalls: [
        '業務量や不明確な優先順位はそのままに、ウェルビーイングを特典（アプリ、お菓子）として扱う。',
        '夜にすべてのメッセージに返信する — 仕事から離れる時間がなくなる。',
        '疲れ果てるまで業務量の問題を持ち出さない。',
        '誰もが同じ方法で回復すると思い込む。何が助けになるかを本人に聞く。'
      ],
      uses: [
        '自分の主な要求と資源を書き出し、今月増やす資源を 1 つ選ぶ（例：スケジュールに対する裁量を増やす）。',
        'チームの集中時間と「18:00 以降は返信不要」というルールを合意する。',
        '1:1 で、事実と要望 1 つを持って業務量について話す。'
      ],
      interview: [
        { q: '人員を増やさずに、余裕のないチームのウェルビーイングをどう改善しますか？', a: '優先順位を明確にして価値の低い仕事をやめ、仕事のやり方とタイミングについての裁量を増やし、集中時間を守り、回復を組み込み、1:1 で率直に状況を確認し、EAP を案内します。' },
        { q: '高い要求が有害になるのはどんなときですか？', a: '主に、低い裁量や乏しい支援と重なり、回復の時間がないときです。同じ要求でも、裁量、支援、回復があれば、多くの場合は対処できます。' }
      ]
    },

    'daily-routine': {
      facts: [
        ['アンカー', 'いくつかの固定点（起床時刻、食事、運動、就寝前のリラックス）があると、1 日の残りを組み立てやすくなる'],
        ['睡眠', '多くの成人には約 7–9 時間が必要。起床時刻を一定にすると体内時計が安定しやすい'],
        ['活動', 'WHO のガイドライン：成人は週 150–300 分以上の中強度の活動に加え、週 2 日の筋力トレーニングを目指す'],
        ['カフェイン', '効果は何時間も続くことがある。一般的な目安は、就寝前の約 8 時間はカフェインをとらないこと'],
        ['実行意図', 'Gollwitzer の「if–then」プランは、目標を実行し続ける可能性を高める']
      ],
      pitfalls: [
        '月曜日にすべてを一度に変え、金曜日までに全部やめてしまう。',
        '遅い会議が 1 つ入っただけで崩れるほど固いルーティン。',
        '体内時計をずらしてしまう、週末の長い寝坊。',
        '翌日から再開せずに、できなかった日のことで自分を責める。'
      ],
      uses: [
        '起床時刻と就寝前のリラックスを始める時刻を決め、両方をカレンダーに入れる。',
        '習慣の積み重ねの文を 1 つと、最大の障害に対する if–then プランを 1 つ書く。',
        '小さな習慣を 1 つ、2 週間 ✓ で記録し、振り返る。'
      ],
      interview: [
        { q: '定着する新しい習慣をどう作りますか？', a: '小さく始め、既存の習慣に結びつけ（習慣の積み重ね）、if–then プランで障害に備え、記録し、調子の悪い日のための最小バージョンを用意します。' },
        { q: 'なぜ週末も同じ時刻に起きるのですか？', a: '体内時計を安定させるためです。大きくずれると小さな時差ぼけのようになり、月曜日がつらくなります。' }
      ]
    },

    'supporting-others': {
      facts: [
        ['ALGEE', 'メンタルヘルス・ファーストエイドの行動計画：近づいて評価する、判断せずに聴く、支援と情報を提供する、専門家の支援を勧める、その他の支援を勧める'],
        ['自殺について尋ねる', '研究によれば、直接尋ねてもリスクは高まらず、支援につながるきっかけになりうる'],
        ['道しるべ（サインポスト）', '訓練を受けた支援者につなぐこと：医師、EAP カウンセリング、人事または産業保健、相談窓口'],
        ['守秘', '聞いたことは内密にする。ただし、誰かの安全を守るために共有が必要な場合は除く'],
        ['学習', '多くの職場がメンタルヘルス・ファーストエイドの研修を提供している — 同僚からよく相談されるなら、次の一歩としておすすめ']
      ],
      pitfalls: [
        '診断しようとしたり、セラピストのように振る舞ったりする。',
        '誰かに危険があっても、すべてを秘密にすると約束する。',
        '話を聴く前にアドバイスする。',
        'フォローアップを忘れる — あるいは自分のケアを忘れる。'
      ],
      uses: [
        '同僚が何週間も元気がない様子：個別に、開かれた形で声をかける。',
        '誰かがつらいと打ち明けた：話を聴き、EAP や医師を勧め、最初の一歩を手伝う。',
        '必要になる前に、地域の緊急通報番号、危機相談窓口、EAP を確認しておく。'
      ],
      interview: [
        { q: 'チームメイトが「もう手に負えない」と打ち明けてきました。どうしますか？', a: '打ち明けてくれたことに感謝し、話を聴いて言葉を返し、何が助けになるかを尋ね、できるなら業務量を調整し、EAP や医師などの専門家の支援を勧めます。そして数日後にフォローアップします。' },
        { q: '緊急の支援を求めるべきなのはどんなときですか？', a: '誰かが自分を傷つけるおそれがある、または差し迫った危険がある場合です。そばにいて、すぐに地域の緊急サービスか危機相談窓口に連絡します。' }
      ]
    }
  });
})();
