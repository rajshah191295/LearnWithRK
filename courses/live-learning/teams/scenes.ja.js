/* Managing Teams track — core lessons. Every idea is a looping, step-synced animation.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang 'notes'): `code` holds short
 * plain-language notes and each step's `line` (0-indexed) highlights the matching note.
 * People are simple figures (head + shoulders); every number on stage comes from fixed data below,
 * and every step sets its end state directly (a.later runs immediately while fast-forwarding), so a
 * deep link lands on exactly the same picture as live playback. CSS lives in track.css (tm-*). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var moral = function (y, text) { return I('moral', 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var r1 = function (v) { return Math.round(v * 10) / 10; };
  /* plain (always visible) SVG path */
  var path = function (id, d, cls) { return '<path id="' + id + '" class="' + cls + '" d="' + d + '"/>'; };
  var line = function (p, q) { return 'M ' + r1(p[0]) + ' ' + r1(p[1]) + ' L ' + r1(q[0]) + ' ' + r1(q[1]); };
  /* a person: round head + shoulders, coloured by tone */
  var fig = function (id, x, y, t, cls) { return I(id, x, y, '', { w: 34, h: 44, cls: 'tm-fig ' + (t || 'gray') + (cls ? ' ' + cls : '') }); };
  var name = function (id, cx, y, text, cls) { return I(id, cx - 34, y, text, { w: 68, cls: 'tm-name' + (cls ? ' ' + cls : '') }); };
  var zone = function (id, x, y, w, h, label, cls) {
    return I(id, x, y, '<span class="region-l">' + label + '</span>', { w: w, h: h, cls: 'region ' + (cls || '') });
  };
  /* speech / thought bubble (tail bottom-left; tm-r = bottom-right) */
  var bub = function (id, x, y, w, html, cls) { return I(id, x, y, html, { w: w, cls: 'tm-bub ' + (cls || '') + ' hidden' }); };

  var S = [];

  /* ======================= 1. Tuckman stages ======================= */
  var TK = [
    [[50, 185], [80, 180], [120, 205], [185, 248]],
    [[185, 248], [230, 278], [240, 190], [280, 168]],
    [[280, 168], [320, 146], [340, 98], [385, 94]],
    [[385, 94], [430, 90], [460, 110], [522, 215]]
  ];
  var bz = function (s, t) {
    var u = 1 - t, P = TK[s];
    return [0, 1].map(function (d) { return u * u * u * P[0][d] + 3 * u * u * t * P[1][d] + 3 * u * t * t * P[2][d] + t * t * t * P[3][d]; });
  };
  /* arc length along the curve, so the dot can ride it with offset-distance */
  var tkSamp = TK.map(function (_, s) {
    var acc = 0, prev = bz(s, 0), out = [0];
    for (var k = 1; k <= 80; k++) { var p = bz(s, k / 80); acc += Math.sqrt((p[0] - prev[0]) * (p[0] - prev[0]) + (p[1] - prev[1]) * (p[1] - prev[1])); out.push(acc); prev = p; }
    return out;
  });
  var tkTotal = tkSamp.reduce(function (t, s) { return t + s[80]; }, 0);
  var tkPct = function (s, t) {
    var before = 0;
    for (var k = 0; k < s; k++) before += tkSamp[k][80];
    return ((before + tkSamp[s][Math.round(t * 80)]) / tkTotal * 100).toFixed(2) + '%';
  };
  var tkD = 'M 50 185 ' + TK.map(function (P) { return 'C ' + P.slice(1).map(function (q) { return q.join(' '); }).join(', '); }).join(' ');
  var BANDS = [[50, 140, '形成期'], [140, 230, '混乱期'], [230, 330, '統一期'], [330, 430, '機能期'], [430, 522, '散会期']];
  var TS = [
    { at: tkPct(0, 0.45), t: 'blue', mood: '礼儀正しいが、目標や役割がはっきりしない', st: 0, lt: '目標、役割、基本ルールを決める' },
    { at: tkPct(1, 0.1), t: 'red', mood: '役割、アイデア、主導権をめぐる摩擦', st: 1, lt: '衝突を表に出し、仕事の中身に向ける' },
    { at: tkPct(1, 1), t: 'amber', mood: '働き方についての合意ができる', st: 2, lt: '規範はチームに任せる' },
    { at: tkPct(2, 1), t: 'green', mood: '信頼、フロー、高い成果', st: 3, lt: '障害を取り除き、一歩引く' },
    { at: tkPct(3, 0.72), t: 'purple', mood: '仕事が終わり、まとめて解散', st: -1, lt: '成果を認め、教訓を記録する' }
  ];
  var FP = {
    form: [[566, 104], [728, 104], [566, 190], [728, 190]],
    storm: [[588, 104], [632, 104], [680, 184], [724, 184]],
    ring: [[597, 93], [697, 93], [697, 173], [597, 173]],
    apart: [[572, 86], [722, 86], [722, 194], [572, 194]]
  };
  var tkC = FP.ring.map(function (p) { return [p[0] + 17, p[1] + 22]; });
  var tkFigs = ids('t-f', 4), tkLinks = ids('t-l', 4);
  var tkPlace = function (a, P) { range(4).forEach(function (k) { a.move('t-f' + k, P[k][0], P[k][1]); }); };
  var tkStage = function (a, k) {
    var T = TS[k];
    a.show('t-dot'); a.css('t-dot', 'offset-distance', T.at); tone(a, 't-dot', T.t);
    a.rm(ids('t-b', 5), 'tm-on'); tone(a, ids('t-b', 5), null); a.add('t-b' + k, 'tm-on ' + T.t);
    a.show('t-mood'); tone(a, 't-mood', T.t); a.text('t-mood-n', BANDS[k][2]); a.set('t-mood-t', T.mood);
    a.show('t-lead'); a.rm(ids('t-s', 4), 'tm-on'); if (T.st >= 0) a.add('t-s' + T.st, 'tm-on'); a.set('t-lt', T.lt);
  };

  S.push({
    id: 'tuckman-stages', title: 'チームの段階：タックマンモデル', pillar: 'チームダイナミクス', file: 'team-stages.md',
    tag: '新しいチームは最初からうまくいくわけではありません。<b>形成期、混乱期、統一期、機能期</b>を経ていき、リーダーはそれに合わせて対応を変えます。',
    code: [
      '# Tuckman’s team stages (1965)',
      'Forming: polite, unsure of goals',
      '- Leader: direct — goals, roles, rules',
      'Storming: friction over roles & ideas',
      '- Leader: coach — surface the conflict',
      'Norming: agreements on how we work',
      '- Leader: support — team owns its norms',
      'Performing: trust, flow, high output',
      '- Leader: delegate — remove blockers',
      'Adjourning: wrap up, celebrate, part',
      '(added by Tuckman & Jensen, 1977)',
      '- Leader: recognise work, keep lessons',
      '# Style arc: direct → coach →',
      '# support → delegate (tell → trust)',
      '(change can send a team back a stage)'
    ].join('\n'),
    html: svg(
      path('t-ax', 'M 46 62 L 46 290 L 524 290', 'tm-axis') +
      [140, 230, 330, 430].map(function (x, k) { return path('t-g' + k, 'M ' + x + ' 70 L ' + x + ' 290', 'tm-grid'); }).join('') +
      wire('t-curve', tkD, { cls: 'tm-curve', marker: 'none' }) +
      tkLinks.map(function (id, k) { return wire(id, line(tkC[k], tkC[(k + 1) % 4]), { cls: 'tm-link blue', marker: 'none' }); }).join('')) +
      I('t-yl', 54, 56, '↑ <b>パフォーマンス</b>', { cls: 'label' }) +
      I('t-xl', 480, 266, '時間 →', { w: 44, cls: 'label' }) +
      BANDS.map(function (b, k) { return I('t-b' + k, b[0], 296, b[2], { w: b[1] - b[0], cls: 'tm-band' }); }).join('') +
      I('t-dot', 0, 0, '', { w: 18, h: 18, cls: 'tm-dot blue hidden', style: "offset-path:path('" + tkD + "');offset-distance:" + TS[0].at + ';' }) +
      I('t-mood', 40, 330, '<b id="t-mood-n">形成期</b><span id="t-mood-t">–</span>', { w: 484, cls: 'tm-mood blue hidden' }) +
      zone('t-team', 548, 52, 232, 190, 'チーム') +
      I('t-norm', 602, 143, 'our norms', { w: 124, cls: 'tm-cchip blue hidden' }) +
      FP.form.map(function (p, k) { return fig('t-f' + k, p[0], p[1], 'gray'); }).join('') +
      FP.form.map(function (p, k) { return I('t-q' + k, p[0] + 8, p[1] - 21, '?', { w: 18, cls: 'tm-q hidden' }); }).join('') +
      I('t-z0', 615, 80, '⚡', { w: 20, cls: 'tm-zap hidden' }) +
      I('t-z1', 707, 160, '⚡', { w: 20, cls: 'tm-zap hidden' }) +
      I('t-lead', 548, 256, '<div class="hd">リーダーのスタイル</div><div class="tm-styles">' +
        ['指示', 'コーチング', '支援', '委任'].map(function (s, k) { return '<span class="tm-sty" id="t-s' + k + '">' + s + '</span>'; }).join('') +
        '</div><div class="tm-lt" id="t-lt">–</div>', { w: 232, cls: 'card purple hidden' }) +
      moral(398, 'どのチームも混乱期を経験します。段階ごとにリードの仕方を変えましょう'),
    steps: [
      { line: 0, say: 'Bruce <b>Tuckman（1965）</b>：新しいチームのパフォーマンスは一直線ではなく、<b>段階</b>をたどります。', run: function (a) {
        a.draw('t-curve'); a.flash(ids('t-b', 5));
      }, wait: 2400 },
      { line: [1, 2], say: '<b>形成期</b>：全員が礼儀正しいものの手探りです。リーダーは<b>指示</b>します：目標、役割、基本ルール。', run: function (a) {
        tkStage(a, 0); a.show(ids('t-q', 4));
      }, wait: 2800 },
      { line: [3, 4], say: '<b>混乱期</b>：本音が表に出て衝突し、パフォーマンスが落ちます。リーダーは<b>コーチング</b>します。', run: function (a) {
        a.hide(ids('t-q', 4)); tkStage(a, 1); tkPlace(a, FP.storm); tone(a, tkFigs, 'red');
        a.later(600, function () { a.show('t-z0 t-z1'); a.flash(tkFigs, 'shake'); });
      }, wait: 3000 },
      { line: [5, 6], say: '<b>統一期</b>：チームが協力の仕方に合意します。リーダーは<b>支援</b>し、規範をチームに任せます。', run: function (a) {
        a.hide('t-z0 t-z1'); tkStage(a, 2); tkPlace(a, FP.ring); tone(a, tkFigs, 'blue');
        a.later(600, function () { a.draw(tkLinks); a.show('t-norm'); });
      }, wait: 2900 },
      { line: [7, 8], say: '<b>機能期</b>：信頼とフローがあり、成果が高い状態です。リーダーは<b>委任</b>し、障害を取り除きます。', run: function (a) {
        tkStage(a, 3); tone(a, tkFigs.concat(tkLinks, ['t-norm']), 'green'); a.add(tkLinks, 'tm-strong'); a.set('t-norm', 'フロー状態 ✓');
        range(4).forEach(function (k) { a.later(200 + k * 260, function () { a.send('t-f' + k, 't-f' + ((k + 1) % 4), '', 'tm-pk ok'); }); });
      }, wait: 2900 },
      { line: [9, 10, 11], say: '<b>散会期</b>（1977 年に追加）：仕事が終わります。祝い、教訓を記録し、別れを告げます。', run: function (a) {
        tkStage(a, 4); a.rm(tkLinks, 'drawn'); tkPlace(a, FP.apart); tone(a, tkFigs.concat(['t-norm']), 'purple');
        a.add(tkFigs, 'tm-faded'); a.set('t-norm', '感謝 + 教訓');
      }, wait: 2800 },
      { line: [12, 13, 14], say: 'リーダーのスタイルは<b>指示する</b>から<b>任せる</b>へと移り、チームが変われば再び一歩戻ります。', run: function (a) {
        a.rm(ids('t-s', 4), 'tm-on'); a.set('t-lt', '指示する → 任せる');
        range(4).forEach(function (k) { a.later(300 + k * 350, function () { a.add('t-s' + k, 'tm-on'); }); });
      }, wait: 3000 },
      { say: '混乱期は普通のことです。チームの段階にリーダーシップを合わせましょう。', run: function (a) {
        a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 2. Psychological safety ======================= */
  var psA = ['p-za', 'p-ma', 'p-la', 'p-man', 'p-lan', 'p-wa', 'p-ba', 'p-ta', 'p-oa'];
  var psB = ['p-zb', 'p-mb', 'p-lb', 'p-mbn', 'p-lbn', 'p-wb', 'p-sb', 'p-rb', 'p-ob'];
  var DO = ['仕事を学びの場として位置づける', '自分も間違うことを認める', '質問し、意見を求める', '悪い知らせに感謝をもって応える'];
  S.push({
    id: 'psychological-safety', title: '心理的安全性', pillar: 'チームダイナミクス', file: 'psych-safety.md',
    tag: 'ミスや疑問、アイデアについて<b>安心して発言できる</b>と感じるとき、チームは最も速く学びます。',
    code: [
      '# Psychological safety',
      'Definition: a shared belief that the team',
      'is safe for interpersonal risk-taking',
      '(Amy Edmondson, 1999)',
      '',
      '# Team A: blame → fear',
      '- “If I admit it, I’ll look bad…”',
      '- Silence → the problem grows',
      '# Team B: safe → speak up',
      '- “I made a mistake in the report.”',
      '- “Thanks — what can we learn?”',
      '',
      '# Google’s Project Aristotle (2015)',
      '- 180+ teams studied',
      '- Reported top factor: psych. safety',
      '- Then: dependability, structure &',
      '  clarity, meaning, impact',
      '',
      '# What leaders do (Edmondson)',
      '1. Frame the work as learning',
      '2. Admit your own fallibility',
      '3. Ask questions, invite input',
      '4. Respond appreciatively'
    ].join('\n'),
    html:
      zone('p-za', 20, 52, 370, 168, 'チーム A · 非難') +
      zone('p-zb', 410, 52, 370, 168, 'チーム B · 安心して発言できる', 'tm-faded') +
      fig('p-ma', 60, 124, 'blue') + fig('p-la', 336, 124, 'purple') +
      name('p-man', 77, 169, 'teammate') + name('p-lan', 353, 169, 'lead') +
      fig('p-mb', 450, 124, 'blue', 'tm-faded') + fig('p-lb', 726, 124, 'purple', 'tm-faded') +
      name('p-mbn', 467, 169, 'teammate', 'tm-faded') + name('p-lbn', 743, 169, 'lead', 'tm-faded') +
      I('p-wa', 92, 110, '!', { w: 22, h: 22, cls: 'tm-warn red hidden' }) +
      I('p-wb', 482, 110, '!', { w: 22, h: 22, cls: 'tm-warn red hidden' }) +
      bub('p-ba', 196, 74, 170, '「誰がこんなミスをしたんだ！？」', 'tm-r red') +
      bub('p-ta', 100, 110, 214, '「認めたら、自分の評価が下がる…」', 'tm-think gray') +
      bub('p-sb', 490, 74, 214, '「レポートでミスをしました。」', 'blue') +
      bub('p-rb', 520, 110, 194, '「ありがとう。何が学べるかな？」', 'tm-r green') +
      I('p-oa', 40, 188, '<span class="chip red">沈黙 → 問題が拡大</span>', { w: 330, cls: 'tm-ctr hidden' }) +
      I('p-ob', 430, 188, '<span class="chip green">早く報告 → すぐに修正</span>', { w: 330, cls: 'tm-ctr hidden' }) +
      I('p-ar', 20, 232, '<div class="hd">Google · Project Aristotle（2015）</div>' +
        '<div class="tm-sub">180 以上のチームを調査 · 報告された最大の要因：</div>' +
        '<div class="tm-rank" id="p-rank">第 1 位 心理的安全性</div>' +
        '<div class="tm-sub">次いで：信頼性 · 構造と明確さ ·<br>仕事の意味 · インパクト</div>', { w: 370, cls: 'card blue hidden' }) +
      I('p-do', 410, 232, '<div class="hd">リーダーがすること（Edmondson）</div>' +
        DO.map(function (t, k) { return '<div class="tm-do hidden" id="p-d' + k + '"><i>' + (k + 1) + '</i>' + t + '</div>'; }).join(''),
        { w: 370, cls: 'card green hidden' }) +
      moral(398, '安心して発言できる → 問題が早く表に出る'),
    steps: [
      { line: 5, say: '<b>チーム A</b> では、リーダーが問題に<b>非難</b>で応じます。', run: function (a) {
        a.show('p-ba'); a.flash('p-la', 'shake');
      }, wait: 2300 },
      { line: [5, 6], say: 'メンバーが自分のミスに気づきますが、<b>ためらいます</b>：発言するのはリスクがあると感じるからです。', run: function (a) {
        a.show('p-wa'); a.later(400, function () { a.show('p-ta'); a.add('p-ma', 'tm-hes'); });
      }, wait: 2600 },
      { line: 7, say: 'そこで<b>黙ってしまい</b>、問題は気づかれないまま大きくなり、高くつくことになります。', run: function (a) {
        a.rm('p-ma', 'tm-hes'); a.add('p-wa', 'tm-grow'); a.show('p-oa');
      }, wait: 2500 },
      { line: [8, 9], say: '<b>チーム B</b> でも同じミスが起こりますが、メンバーはすぐに<b>報告します</b>。', run: function (a) {
        a.add(psA, 'tm-faded'); a.rm(psB, 'tm-faded');
        a.show('p-wb'); a.later(400, function () { a.show('p-sb'); });
      }, wait: 2600 },
      { line: 10, say: 'リーダーは<b>感謝</b>と好奇心で応え、その日のうちに修正が始まります。', run: function (a) {
        a.show('p-rb'); a.send('p-lb', 'p-mb', 'help', 'ok');
        a.later(700, function () { tone(a, 'p-wb', 'green'); a.set('p-wb', '✓'); a.show('p-ob'); });
      }, wait: 2700 },
      { line: [0, 1, 2, 3], say: '違いは<b>心理的安全性</b>です：対人関係のリスクを取っても安全だという共通の信念です。', run: function (a) {
        a.rm(psA, 'tm-faded'); a.add('p-zb', 'tm-safe');
      }, wait: 2900 },
      { line: [12, 13, 14, 15, 16], say: 'Google の <b>Project Aristotle</b> は 180 以上のチームを調査し、心理的安全性が最大の要因だと報告しました。', run: function (a) {
        a.show('p-ar'); a.later(500, function () { a.add('p-rank', 'glow'); a.flash('p-rank'); });
      }, wait: 3000 },
      { line: [18, 19, 20, 21, 22], say: 'リーダーがそれを築きます：仕事を学びの場として位置づけ、自分も間違うことを認め、質問し、悪い知らせに<b>感謝</b>します。', run: function (a) {
        a.rm('p-rank', 'glow'); a.show('p-do');
        range(4).forEach(function (k) { a.later(250 + k * 350, function () { a.show('p-d' + k); }); });
      }, wait: 3200 },
      { say: '安心して発言できれば、ミスは手遅れの大惨事ではなく<b>早めの教訓</b>になります。', run: function (a) {
        a.rm('p-zb', 'tm-safe'); a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 3. RACI ======================= */
  var COLS = ['スポンサー', 'PM', 'Dev', 'デザイン', 'マーケ', '支援'];
  var TASKS = ['リリース日を決める', 'ランディングページを作る', 'ヘルプの FAQ を書く', 'サポートチームを研修する'];
  var DRAFT = [
    ['', 'R', 'C', 'I', 'C', 'I'],
    ['I', 'A', 'R', 'R', 'R', 'I'],
    ['C', 'A', 'C', 'C', 'C', 'R'],
    ['', 'A', 'C', '', 'I', 'R']
  ];
  var LT = { R: 'blue', A: 'purple', C: 'amber', I: 'gray', '?': 'red' };
  var rcx = function (k) { return 200 + k * 52; };
  var rry = function (i) { return 116 + i * 46; };
  var cell = function (a, i, k, L) {
    var id = 'rc' + i + '-' + k;
    if (!L) { a.hide(id); return; }
    a.text(id, L); tone(a, id, LT[L]); a.show(id);
  };
  var chk = function (a, i, ok, text) { var id = 'rq' + i; tone(a, id, ok ? 'green' : 'red'); a.set(id, text); };
  var call = function (a, t, head, text) { a.show('rcall'); tone(a, 'rcall', t); a.text('rcall-h', head); a.set('rcall-t', text); };
  var rowSt = function (a, i, st) { a.rm('rr' + i, 'tm-bad tm-good'); if (st) a.add('rr' + i, st); };
  S.push({
    id: 'raci', title: '役割と責任：RACI', pillar: '構造', file: 'launch-raci.md',
    tag: 'RACI マトリクスは、すべてのタスクについて、誰が<b>実行し</b>、誰が<b>責任を持ち</b>、誰に<b>相談し</b>、誰に<b>報告する</b>かを示します。',
    code: [
      '# RACI for a product launch',
      'R: Responsible — does the work',
      'A: Accountable — owns the outcome',
      'C: Consulted — asked before (two-way)',
      'I: Informed — told after (one-way)',
      '',
      '# Rules of thumb',
      '1. Exactly one A per task',
      '2. At least one R per task',
      '3. Few Cs; Is are cheap',
      '# Problems found',
      '- No A → nobody decides, work stalls',
      '- Fix: Sponsor is A for the date',
      '- 3 Rs → duplicated or dropped work',
      '- Fix: Dev is R; Design, Mktg are C',
      '- 4 Cs → decision by committee',
      '- Fix: consult Dev; inform the rest',
      '',
      '# Result: clear owners, no dropped',
      '# balls, no duplicated work'
    ].join('\n'),
    html:
      COLS.map(function (c, k) {
        return I('rh' + k, rcx(k) + 14, 56, '', { w: 24, h: 32, cls: 'tm-fig tm-sm gray' }) +
          I('rn' + k, rcx(k), 92, c, { w: 52, cls: 'tm-name' });
      }).join('') +
      TASKS.map(function (t, i) { return I('rr' + i, 24, rry(i), '<span>' + t + '</span>', { w: 484, h: 40, cls: 'tm-rrow' }); }).join('') +
      TASKS.map(function (_, i) {
        return COLS.map(function (__, k) { return I('rc' + i + '-' + k, rcx(k) + 6, rry(i) + 5, '', { w: 40, h: 30, cls: 'tm-cell gray hidden' }); }).join('');
      }).join('') +
      I('rcall', 24, 310, '<b id="rcall-h">–</b><span id="rcall-t">–</span>', { w: 484, cls: 'tm-call red hidden' }) +
      I('rk', 528, 56, '<div class="hd">RACI の凡例</div>' +
        [['R', '実行責任', '作業を行う'], ['A', '説明責任', '責任を持つ · 1 人だけ'], ['C', '相談先', '事前に相談 · 双方向'], ['I', '報告先', '事後に報告 · 一方向']].map(function (r) {
          return '<div class="tm-key"><span class="tm-cell ' + LT[r[0]] + '">' + r[0] + '</span><span><b>' + r[1] + '</b> ' + r[2] + '</span></div>';
        }).join(''), { w: 252, cls: 'card gray hidden' }) +
      I('rq', 528, 226, '<div class="hd">row checks</div>' +
        TASKS.map(function (t, i) { return '<div class="tm-chk"><span>' + t + '</span><b id="rq' + i + '">…</b></div>'; }).join(''),
        { w: 252, cls: 'card gray hidden' }) +
      moral(398, 'タスクごとに A は 1 人 → 担当者が明確で、抜け漏れなし'),
    steps: [
      { line: 0, say: 'プロダクトのリリース：<b>4 つのタスク</b>、<b>6 人</b>。誰が何をする？', run: function (a) {
        a.flash(ids('rh', 6)); a.flash(ids('rr', 4));
      }, wait: 2200 },
      { line: [1, 2, 3, 4], say: '<b>R</b> は作業を行い、<b>A</b> は結果に責任を持ち、<b>C</b> には事前に相談し、<b>I</b> には事後に報告します。', run: function (a) {
        a.show('rk');
      }, wait: 2800 },
      { line: 0, say: '最初の案はすべての行が埋まっていて、完成しているように<b>見えます</b>。では各行を確認しましょう。', run: function (a) {
        DRAFT.forEach(function (row, i) { row.forEach(function (L, k) { a.later(60 * (i * 6 + k), function () { cell(a, i, k, L); }); }); });
        a.later(1700, function () {
          a.show('rq'); chk(a, 0, false, 'A なし ✗'); chk(a, 1, false, 'R が 3 人 ✗'); chk(a, 2, false, 'C が 4 人 ✗'); chk(a, 3, true, '✓');
        });
      }, wait: 3300 },
      { line: [7, 10, 11], say: 'リリース日に <b>A がいません</b>：誰も最終決定権を持たないので、日付がずるずると遅れます。', run: function (a) {
        rowSt(a, 0, 'tm-bad'); cell(a, 0, 0, '?'); a.flash('rq0');
        call(a, 'red', 'A なし', '誰も決めない → 仕事が止まる');
      }, wait: 2700 },
      { line: [7, 12], say: '修正：<b>スポンサー</b>が説明責任を持ちます。タスクごとに <b>A は 1 人</b>だけです。', run: function (a) {
        cell(a, 0, 0, 'A'); a.flash('rc0-0'); rowSt(a, 0, 'tm-good'); chk(a, 0, true, '✓');
        call(a, 'green', '修正済み', 'スポンサーが日付に責任を持ち、PM が実行');
      }, wait: 2500 },
      { line: [13, 14], say: '1 つのページに <b>R が 3 人</b>：作業が重複するか、互いに他の人がやると思い込みます。', run: function (a) {
        rowSt(a, 1, 'tm-bad'); a.flash(['rc1-2', 'rc1-3', 'rc1-4'], 'shake');
        call(a, 'red', 'R が 3 人', '作り手が 3 人 → 衝突や抜け漏れ');
        a.later(1500, function () {
          cell(a, 1, 3, 'C'); cell(a, 1, 4, 'C'); rowSt(a, 1, 'tm-good'); chk(a, 1, true, '✓');
          call(a, 'green', '修正済み', 'Dev が作り、デザインとマーケが助言');
        });
      }, wait: 3500 },
      { line: [15, 16], say: '<b>C が 4 人</b>いると FAQ が委員会になります。相談は 1 人にして、残りには<b>報告</b>だけします。', run: function (a) {
        rowSt(a, 2, 'tm-bad'); a.flash(['rc2-0', 'rc2-2', 'rc2-3', 'rc2-4'], 'shake');
        call(a, 'red', 'C が 4 人', '全員が意見を言う必要あり → 遅い');
        a.later(1500, function () {
          cell(a, 2, 0, ''); cell(a, 2, 3, 'I'); cell(a, 2, 4, 'I'); rowSt(a, 2, 'tm-good'); chk(a, 2, true, '✓');
          call(a, 'green', '修正済み', 'Dev に相談し、デザインとマーケに報告');
        });
      }, wait: 3500 },
      { line: [7, 8, 18, 19], say: 'すべてのタスクに <b>A が 1 人</b>、<b>R が少なくとも 1 人</b>：抜け漏れも作業の重複もありません。', run: function (a) {
        range(4).forEach(function (i) { rowSt(a, i, 'tm-good'); });
        call(a, 'green', '明確', 'タスクごとに担当者 1 人、決定ごとに意見は少数');
        a.add('rq', 'glow'); tone(a, 'rq', 'green');
      }, wait: 2900 },
      { say: 'オーナーシップを明確に：タスクごとに<b>説明責任者は 1 人</b>、事前に合意しておきます。', run: function (a) {
        a.rm('rq', 'glow'); a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 4. Communication channels ======================= */
  var CC = [230, 218], CR = 148, NS = [3, 5, 10, 15];
  var chN = function (n) { return n * (n - 1) / 2; };
  var cPos = function (n, k) { var t = (-90 + 360 * k / n) * Math.PI / 180; return [CC[0] + CR * Math.cos(t), CC[1] + CR * Math.sin(t)]; };
  var chIds = function (n) { var r = []; for (var i = 0; i < n; i++) for (var j = i + 1; j < n; j++) r.push('ch' + n + '-' + i + '-' + j); return r; };
  var CLU = [[140, 130], [320, 130], [230, 300]];
  var clPos = function (c, k) {
    var a0 = Math.atan2(187 - CLU[c][1], 230 - CLU[c][0]), t = a0 + k * 2 * Math.PI / 5;
    return [CLU[c][0] + 52 * Math.cos(t), CLU[c][1] + 52 * Math.sin(t)];
  };
  var cqIds = function () { var r = []; for (var c = 0; c < 3; c++) for (var i = 0; i < 5; i++) for (var j = i + 1; j < 5; j++) r.push('cq' + c + '-' + i + '-' + j); return r; };
  var LEADS = [[0, 1], [1, 2], [0, 2]];
  var leadIds = LEADS.map(function (p) { return 'cl' + p[0] + p[1]; });
  var allCh = NS.reduce(function (r, n) { return r.concat(chIds(n)); }, []).concat(cqIds(), leadIds);
  var nodes = ids('cn', 15);
  var setN = function (a, n, k) {
    range(15).forEach(function (i) {
      if (i < n) { var p = cPos(n, i); a.show('cn' + i); a.move('cn' + i, r1(p[0] - 14), r1(p[1] - 14)); }
      else { a.hide('cn' + i); a.move('cn' + i, CC[0] - 14, CC[1] - 14); }
    });
    a.rm(allCh, 'drawn'); a.later(350, function () { a.draw(chIds(n)); });
    a.text('c-n', n + ' people'); a.set('c-ch', String(chN(n))); a.set('c-calc', n + ' × ' + (n - 1) + ' ÷ 2 = ' + chN(n));
    a.show('c-b' + k); a.css('c-bi' + k, 'width', (chN(n) / 105 * 100).toFixed(1) + '%');
    a.rm(ids('c-b', 4), 'tm-hot'); a.add('c-b' + k, 'tm-hot');
  };
  S.push({
    id: 'communication-channels', title: 'コミュニケーションのオーバーヘッド', pillar: '構造', file: 'team-size.md',
    tag: 'メンバーを 1 人増やすたびに、その人は他の全員と足並みをそろえる必要があります。経路は <b>n(n−1)/2</b> で増えます。',
    code: [
      '# Communication channels',
      'Formula: n(n−1)/2 for n people',
      '- 3 people  → 3 channels',
      '- 5 people  → 10 channels',
      '- 10 people → 45 channels',
      '- 15 people → 105 channels',
      '(5× the people, 35× the channels)',
      '',
      '# Brooks’s law (Fred Brooks, 1975)',
      '“Adding manpower to a late software',
      'project makes it later.”',
      '- Newcomers need ramp-up time',
      '- Each one adds more channels',
      '',
      '# Fixes',
      '1. Small teams: 3 teams of 5 → 33',
      '2. Clear interfaces: leads link teams',
      '3. Async written updates'
    ].join('\n'),
    html: svg(
      NS.map(function (n) {
        return chIds(n).map(function (id) {
          var m = id.split('-'), p = cPos(n, +m[1]), q = cPos(n, +m[2]);
          return wire(id, line(p, q), { cls: 'tm-chan blue' + (n >= 10 ? ' tm-thin' : ''), marker: 'none' });
        }).join('');
      }).join('') +
      cqIds().map(function (id) {
        var m = id.slice(2).split('-'), c = +m[0];
        return wire(id, line(clPos(c, +m[1]), clPos(c, +m[2])), { cls: 'tm-chan ' + ['blue', 'green', 'purple'][c], marker: 'none' });
      }).join('') +
      LEADS.map(function (p, k) { return wire(leadIds[k], line(clPos(p[0], 0), clPos(p[1], 0)), { cls: 'tm-chan tm-lead amber', marker: 'none' }); }).join('')) +
      nodes.map(function (id, k) {
        var p = k < 3 ? cPos(3, k) : CC;
        return I(id, r1(p[0] - 14), r1(p[1] - 14), '', { w: 28, h: 28, cls: 'tm-node blue' + (k < 3 ? '' : ' hidden') });
      }).join('') +
      I('c-doc', 296, 236, '✎ 文章での報告', { w: 116, cls: 'tm-doc hidden' }) +
      I('c-f', 440, 56, '<div class="hd">経路 = n(n−1)/2</div>' +
        '<div class="tm-big"><span id="c-n">3 人</span><i>→</i><b id="c-ch">3</b><small>経路</small></div>' +
        '<div class="tm-calc" id="c-calc">3 × 2 ÷ 2 = 3</div>', { w: 340, cls: 'card blue' }) +
      I('c-bars', 440, 170, '<div class="hd">人数 → 経路</div>' + NS.map(function (n, k) {
        return '<div class="tm-hbar hidden" id="c-b' + k + '"><span>' + n + ' 人</span><span class="tm-track"><i id="c-bi' + k + '" style="width:0"></i></span><b>' + chN(n) + '</b></div>';
      }).join(''), { w: 340, cls: 'card gray' }) +
      I('c-k', 440, 314, '<div class="hd" id="c-kh">–</div><div class="tm-kb" id="c-kb">–</div>', { w: 340, cls: 'card amber hidden' }) +
      moral(398, '人が増えるたびに経路が増えます。チームは小さく保ち、明確につなぎましょう'),
    steps: [
      { line: [1, 2], say: '<b>3 人</b>なら、足並みをそろえるのに必要な経路は <b>3</b> 本。簡単です。', run: function (a) {
        setN(a, 3, 0);
      }, wait: 2300 },
      { line: 3, say: '<b>5 人</b>：<b>10</b> 本。まだ 1 つの会話で済みます。', run: function (a) {
        setN(a, 5, 1);
      }, wait: 2300 },
      { line: 4, say: '<b>10 人</b>：<b>45</b> 本。会議が長くなり、情報が伝わるのが遅くなります。', run: function (a) {
        setN(a, 10, 2);
      }, wait: 2500 },
      { line: [5, 6], say: '<b>15 人</b>：<b>105</b> 本。人数は 5 倍、調整は <b>35 倍</b>です。', run: function (a) {
        setN(a, 15, 3);
      }, wait: 2700 },
      { line: [8, 9, 10, 11, 12], say: '<b>ブルックスの法則</b>：遅れているプロジェクトに人を追加すると、さらに遅れます。立ち上がりの時間と経路の増加のためです。', run: function (a) {
        tone(a, nodes.slice(10), 'amber'); a.flash(nodes.slice(10));
        a.show('c-k'); tone(a, 'c-k', 'amber'); a.text('c-kh', 'ブルックスの法則（1975）');
        a.set('c-kb', '「遅れているソフトウェアプロジェクトに人員を追加すると、さらに遅れる。」');
      }, wait: 3100 },
      { line: [14, 15], say: '修正：<b>5 人ずつの 3 チーム</b>に分けます。チーム内 30 本 + リーダー間 3 本 = <b>33</b> 本。', run: function (a) {
        a.rm(allCh, 'drawn');
        range(15).forEach(function (i) { var c = Math.floor(i / 5), p = clPos(c, i % 5); a.move('cn' + i, r1(p[0] - 14), r1(p[1] - 14)); tone(a, 'cn' + i, ['blue', 'green', 'purple'][c]); });
        a.later(600, function () { a.draw(cqIds()); });
        a.text('c-n', '5 人ずつの 3 チーム'); a.set('c-ch', '33'); a.set('c-calc', 'チーム内 3 × 10 + リーダー間 3');
        a.rm(ids('c-b', 4), 'tm-hot');
        tone(a, 'c-k', 'green'); a.text('c-kh', '対策');
        a.set('c-kb', '<span class="tm-fx tm-on" id="c-x0">1 小さなチーム</span><span class="tm-fx" id="c-x1">2 明確なインターフェース</span><span class="tm-fx" id="c-x2">3 非同期の報告</span>');
      }, wait: 3000 },
      { line: [16, 17], say: 'リーダーがチーム間の明確な<b>インターフェース</b>となり、<b>文章での報告</b>が余分な会議に取って代わります。', run: function (a) {
        a.draw(leadIds); a.add(['cn0', 'cn5', 'cn10'], 'tm-leadn'); a.show('c-doc');
        a.add('c-x1 c-x2', 'tm-on');
        [0, 5, 10].forEach(function (n, k) { a.later(400 + k * 250, function () { a.send('cn' + n, 'c-doc', '', 'tm-pk'); }); });
      }, wait: 3000 },
      { say: '明確につながった小さなチームなら、成長しても調整コストは<b>横ばい</b>に保てます。', run: function (a) {
        a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 5. Scrum ======================= */
  var PILLS = ['プロダクトバックログ', 'スプリントプランニング', 'スプリントバックログ', 'デイリースクラム', 'インクリメント', 'スプリントレビュー', 'レトロスペクティブ'];
  var spx = function (k) { return 18 + k * 110; };
  var STORY = ['会員登録', '探索', 'カート', 'エクスポート', 'ダークモード', 'ギフトカード'];
  var blPos = function (r) { return [34, 160 + r * 34]; };
  var bdPos = function (c, r) { return [192 + c * 140, 160 + r * 38]; };
  var spOn = function (a, k) { a.rm(ids('sp', 7), 'tm-on'); a.add('sp' + k, 'tm-on'); };
  var mv = function (a, id, p) { a.move(id, p[0], p[1]); };
  var day = function (a, d) { a.set('ss-d', d + ' / 10'); a.css('ss-bar', 'width', (d * 10) + '%'); };
  S.push({
    id: 'scrum', title: 'スクラムによるアジャイル', pillar: 'プロセス', file: 'scrum.md',
    tag: 'スクラムは短い<b>スプリント</b>で届けます：ゴールを計画し、毎日同期し、インクリメントをリリースし、検査して改善します。',
    code: [
      '# The Scrum Team (Scrum Guide)',
      'Product Owner: maximises value',
      'Scrum Master: coaches, clears blockers',
      'Developers: build the increment',
      '',
      '# Product backlog: ordered by the PO',
      '',
      '# One sprint (≤ 1 month; here 2 weeks)',
      '1. Sprint planning: goal + items',
      '   → the sprint backlog',
      '2. Daily Scrum: 15 min, every day —',
      '   inspect progress, adapt the plan',
      '3. Increment: done, usable work',
      '   (meets the Definition of Done)',
      '4. Sprint review: show stakeholders,',
      '   update the product backlog',
      '5. Retrospective: improve how we work',
      '↺ The next sprint starts right away'
    ].join('\n'),
    html: svg(
      range(6).map(function (k) { return wire('sa' + k, 'M ' + (spx(k) + 101) + ' 73 L ' + (spx(k + 1) - 1) + ' 73', { cls: 'tm-flow' }); }).join('') +
      wire('sret', 'M 728 91 L 728 113 L 178 113 L 178 93', { cls: 'tm-flow tm-ret' })) +
      PILLS.map(function (p, k) { return I('sp' + k, spx(k), 56, p, { w: 100, h: 34, cls: 'tm-pill' }); }).join('') +
      I('sret-l', 400, 104, '↺ 次のスプリント', { w: 110, cls: 'tm-loopl hidden' }) +
      I('sbl', 18, 128, '<div class="hd">product backlog</div>', { w: 156, h: 212, cls: 'card gray' }) +
      ['未着手', '進行中', '完了'].map(function (c, k) { return zone('scol' + k, 186 + k * 140, 128, 132, 212, c); }).join('') +
      STORY.map(function (s, k) { var p = blPos(Math.min(k, 2)); return I('st' + k, p[0], p[1], s, { w: 120, h: 28, cls: 'tm-story gray hidden' }); }).join('') +
      I('sinc', 472, 300, 'インクリメント ✓', { w: 120, h: 28, cls: 'tm-story tm-inc green hidden' }) +
      I('sgoal', 186, 348, '<b>スプリントゴール：</b>買い物客が購入手続きを完了できる', { w: 412, cls: 'tm-goal hidden' }) +
      I('sretro', 196, 176, '<div class="hd">レトロスペクティブ</div><div class="tm-sub"><b>続けること：</b>難しい作業でのペアワーク</div>' +
        '<div class="tm-sub"><b>試すこと：</b>次のスプリントではストーリーを小さく</div>', { w: 252, cls: 'card purple hidden' }) +
      I('sr', 614, 128, '<div class="hd">スクラムチーム</div>' +
        [['プロダクトオーナー', 'バックログを並べ替える'], ['スクラムマスター', 'コーチングし、障害を取り除く'], ['開発者', 'インクリメントを作る']].map(function (r, k) {
          return '<div class="tm-role" id="sr' + k + '"><b>' + r[0] + '</b><small>' + r[1] + '</small></div>';
        }).join(''), { w: 166, cls: 'card purple hidden' }) +
      I('ss', 614, 284, '<div class="hd">スプリント · 2 週間</div>' +
        '<div class="tm-day"><span class="tm-spin" id="ss-spin">↻</span>デイリースクラム · 15 分</div>' +
        '<div class="tm-prog"><i id="ss-bar"></i></div><div class="tm-dayn"><b id="ss-d">0 / 10</b> 日目</div>', { w: 166, cls: 'card blue hidden' }) +
      moral(398, '短いスプリント + 毎日の同期 + レビューと振り返り = 着実な学び'),
    steps: [
      { line: [0, 1, 2, 3], say: 'スクラムチーム：<b>プロダクトオーナー</b>、<b>スクラムマスター</b>、そして<b>開発者</b>。', run: function (a) {
        a.show('sr'); a.flash(ids('sr', 3));
      }, wait: 2600 },
      { line: 5, say: '<b>プロダクトオーナー</b>は、価値の順に並べた 1 つの<b>プロダクトバックログ</b>を管理します。', run: function (a) {
        spOn(a, 0); a.add('sr0', 'tm-on');
        range(5).forEach(function (k) { a.later(k * 150, function () { mv(a, 'st' + k, blPos(k)); a.show('st' + k); }); });
      }, wait: 2500 },
      { line: [8, 9], say: '<b>スプリントプランニング</b>：チームは<b>スプリントゴール</b>を設定し、上位の項目をスプリントバックログに取り込みます。', run: function (a) {
        a.rm('sr0', 'tm-on'); spOn(a, 1); a.show('sgoal');
        a.later(600, function () {
          spOn(a, 2);
          range(3).forEach(function (k) { mv(a, 'st' + k, bdPos(0, k)); tone(a, 'st' + k, 'blue'); });
          mv(a, 'st3', blPos(0)); mv(a, 'st4', blPos(1));
          a.show('ss'); day(a, 0);
        });
      }, wait: 2900 },
      { line: [10, 11], say: '毎日 15 分の<b>デイリースクラム</b>：進捗を検査し、計画を調整します。会員登録の作業が始まります。', run: function (a) {
        spOn(a, 3); a.add('ss-spin', 'tm-run'); a.add('sr2', 'tm-on'); day(a, 1);
        mv(a, 'st0', bdPos(1, 0)); tone(a, 'st0', 'amber');
      }, wait: 2600 },
      { line: [10, 11], say: '5 日目：会員登録が完了。カートは<b>ブロック</b>されています。スクラムマスターが障害を取り除きます。', run: function (a) {
        day(a, 5); mv(a, 'st0', bdPos(2, 0)); tone(a, 'st0', 'green');
        mv(a, 'st1', bdPos(1, 1)); mv(a, 'st2', bdPos(1, 2)); tone(a, 'st1', 'amber'); tone(a, 'st2', 'red'); a.text('st2', 'カート · ブロック中');
        a.later(1100, function () {
          a.rm('sr2', 'tm-on'); a.add('sr1', 'tm-on'); a.send('sr1', 'st2', 'unblock', 'ok');
          a.later(700, function () { tone(a, 'st2', 'amber'); a.set('st2', 'カート'); });
        });
      }, wait: 3300 },
      { line: [12, 13], say: '10 日目：すべてが<b>完成の定義</b>を満たし、使える<b>インクリメント</b>になります。', run: function (a) {
        a.rm('sr1', 'tm-on'); spOn(a, 4); day(a, 10); a.rm('ss-spin', 'tm-run');
        mv(a, 'st1', bdPos(2, 1)); mv(a, 'st2', bdPos(2, 2)); tone(a, 'st1 st2', 'green');
        a.later(500, function () { a.show('sinc'); a.add('sinc', 'glow'); });
      }, wait: 2700 },
      { line: [14, 15], say: '<b>スプリントレビュー</b>：ステークホルダーがインクリメントを試し、フィードバックが新しいバックログ項目になります。', run: function (a) {
        spOn(a, 5); a.rm('sinc', 'glow'); a.add('sr0', 'tm-on');
        a.send('sinc', 'sbl', 'feedback');
        a.later(700, function () { mv(a, 'st5', blPos(2)); a.show('st5'); tone(a, 'st5', 'purple'); });
      }, wait: 2800 },
      { line: [16, 17], say: '<b>レトロスペクティブ</b>：チームは仕事の<b>進め方</b>を改善し、次のスプリントが始まります。', run: function (a) {
        a.rm('sr0', 'tm-on'); spOn(a, 6); a.show('sretro'); a.add(['st0', 'st1', 'st2'], 'tm-faded');
        a.later(900, function () { a.draw('sret'); a.show('sret-l'); a.add('sp1', 'tm-on'); });
      }, wait: 3000 },
      { say: 'スクラムは数週間ごとに<b>計画 → 構築 → 検査 → 適応</b>を繰り返すループです。', run: function (a) {
        a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 6. Decision making ======================= */
  var DX = function (b) { return 60 + b * 340; };
  var DY = function (s) { return 320 - s * 240; };
  var MODES = [
    { n: '独裁型', b: 0.10, s: 0.92, lab: [12, -9] },
    { n: '相談型', b: 0.38, s: 0.70, lab: [12, -9] },
    { n: '合意型', b: 0.92, s: 0.14, lab: [-86, -9], right: true },
    { n: '同意型', b: 0.72, s: 0.48, lab: [12, -9] },
    { n: '委任型', b: 0.58, s: 0.80, lab: [12, -9] }
  ];
  var PEOPLE = ['Kim', 'Sam', 'Alex', 'Lee', 'Jo'];
  var dfx = function (k) { return 462 + k * 64; };
  var dFigs = ids('d-f', 5), dMarks = ids('d-m', 5), dNames = ids('d-n', 5);
  var mark = function (a, k, txt, t) { var id = 'd-m' + k; if (!txt) { a.hide(id); return; } a.text(id, txt); tone(a, id, t); a.show(id); };
  var marks = function (a, list) { list.forEach(function (m, k) { if (m) mark(a, k, m[0], m[1]); else mark(a, k, ''); }); };
  var dMode = function (a, k, text) {
    var M = MODES[k];
    tone(a, ids('d-p', 5), 'gray'); a.rm(ids('d-l', 5), 'tm-on'); a.rm(ids('d-p', 5), 'glow');
    a.show(['d-p' + k, 'd-l' + k]); tone(a, 'd-p' + k, 'blue'); a.add('d-p' + k, 'glow'); a.add('d-l' + k, 'tm-on');
    a.set('d-mode', text);
    if (M) a.rm(dFigs, 'glow tm-faded');
  };
  S.push({
    id: 'decision-making', title: 'チームの意思決定', pillar: 'プロセス', file: 'decisions.md',
    tag: '<b>どのように</b>決めるかを決めます：スピードと納得のバランスを取り、承認者を明示し、コミットして書き残します。',
    code: [
      '# Who decides? (pick before deciding)',
      'Autocratic: leader decides alone',
      'Consultative: ask input, leader decides',
      'Consensus: everyone must agree',
      'Consent: go unless a strong objection',
      'Delegated: closest person/team decides',
      '(trade-off: speed vs buy-in)',
      '',
      '# DACI: name the roles up front',
      'Driver: runs the process — Sam',
      'Approver: makes the call (one) — Alex',
      'Contributors: give input — Kim, Lee',
      'Informed: told the result — Jo, team',
      '',
      '# After the decision',
      '- Disagree and commit:',
      '  “I’d pick B, but I’m all in on A.”',
      '- Write it down: what, why, who, when'
    ].join('\n'),
    html: svg(
      '<defs><marker id="tm-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="tm-ahp" d="M0,0 L10,5 L0,10 z"/></marker></defs>' +
      '<path class="tm-axis" d="M 60 70 L 60 320 L 412 320" marker-start="url(#tm-ah)" marker-end="url(#tm-ah)"/>' +
      wire('d-trade', 'M 80 86 C 170 130, 290 210, 392 302', { cls: 'tm-trade', marker: 'none' })) +
      I('d-yl', 70, 60, '<b>faster</b>', { cls: 'label' }) +
      I('d-xl', 306, 328, 'より高い<b>納得</b>', { w: 106, cls: 'label' }) +
      MODES.map(function (M, k) {
        var x = DX(M.b), y = DY(M.s);
        return I('d-p' + k, r1(x - 7), r1(y - 7), '', { w: 14, h: 14, cls: 'tm-pt gray hidden' }) +
          I('d-l' + k, r1(x + M.lab[0]), r1(y + M.lab[1]), M.n, { w: 78, cls: 'tm-plab hidden' + (M.right ? ' tm-rt' : '') });
      }).join('') +
      PEOPLE.map(function (p, k) {
        return fig('d-f' + k, dfx(k), 64, k === 2 ? 'purple' : 'blue') + name('d-n' + k, dfx(k) + 17, 110, p) +
          I('d-m' + k, dfx(k) + 22, 54, '', { cls: 'tm-mark gray hidden' });
      }).join('') +
      I('d-mode', 450, 136, '–', { w: 330, cls: 'tm-mode' }) +
      I('d-daci', 450, 166, '<div class="hd">DACI · 分析ツールを選ぶ</div>' +
        [['D', '推進者', 'Sam', 'blue'], ['A', '承認者', 'Alex', 'purple'], ['C', '貢献者', 'Kim, Lee', 'amber'], ['I', '報告先', 'Jo + チーム', 'gray']].map(function (r, k) {
          return '<div class="tm-drow hidden" id="d-r' + k + '"><span class="tm-cell ' + r[3] + '">' + r[0] + '</span><i>' + r[1] + '</i><b>' + r[2] + '</b></div>';
        }).join(''), { w: 330, cls: 'card blue hidden' }) +
      I('d-rec', 450, 306, '<div class="hd">決定記録 · 3 月 3 日</div>' +
        '<div class="tm-sub"><b>Tool A を採用</b> — 安価で、技術スタックに合う</div>' +
        '<div class="tm-sub">承認者：Alex · 次の四半期に見直し</div>', { w: 330, cls: 'card green hidden' }) +
      moral(398, '決め方に合意し、コミットして書き残しましょう'),
    steps: [
      { line: [0, 1], say: '<b>独裁型</b>：リーダーが 1 人で決めます。最も速いですが、納得はあまり得られません。', run: function (a) {
        dMode(a, 0, 'Alex が 1 人で決める'); a.add(['d-f0', 'd-f1', 'd-f3', 'd-f4'], 'tm-faded'); a.add('d-f2', 'glow');
        marks(a, [null, null, ['✓', 'purple'], null, null]);
      }, wait: 2500 },
      { line: 2, say: '<b>相談型</b>：リーダーがまず意見を集め、それから決めます。', run: function (a) {
        dMode(a, 1, 'Alex が全員に聞いてから決める'); a.add('d-f2', 'glow');
        marks(a, [null, null, null, null, null]);
        [0, 1, 3, 4].forEach(function (k, i) { a.later(i * 180, function () { a.send('d-f' + k, 'd-f2', '', 'tm-pk'); }); });
        a.later(1200, function () { mark(a, 2, '✓', 'purple'); });
      }, wait: 2700 },
      { line: 3, say: '<b>合意型</b>：全員が同意する必要があります。全員が納得しますが、1 人でも反対すると止まります。', run: function (a) {
        dMode(a, 2, '全員が賛成する必要あり');
        marks(a, [['✓', 'green'], ['✓', 'green'], ['✓', 'green'], ['✗', 'red'], ['✓', 'green']]);
        a.later(1300, function () { mark(a, 3, '✓', 'green'); a.flash('d-m3'); });
      }, wait: 2900 },
      { line: 4, say: '<b>同意型</b>：誰かが<b>強い反対</b>を唱えない限り進めます。「十分に良く、試しても安全」という考え方です。', run: function (a) {
        dMode(a, 3, '強い反対がなければ進める');
        marks(a, [['✓', 'green'], ['✓', 'green'], ['✓', 'green'], ['~', 'amber'], ['✓', 'green']]);
      }, wait: 2800 },
      { line: [5, 6], say: '<b>委任型</b>：仕事に最も近い人に任せます。どのスタイルも<b>スピード</b>と<b>納得</b>のトレードオフです。', run: function (a) {
        dMode(a, 4, 'Alex が Kim に判断を任せる'); marks(a, [null, null, null, null, null]);
        a.send('d-f2', 'd-f0', 'yours', 'ok'); a.later(700, function () { a.add('d-f0', 'glow'); mark(a, 0, '✓', 'blue'); });
        a.later(900, function () { a.draw('d-trade'); a.show(ids('d-p', 5).concat(ids('d-l', 5))); });
      }, wait: 3000 },
      { line: [8, 9, 10, 11, 12], say: '<b>DACI</b>（または RAPID）チャートは、誰が推進し、誰が<b>承認</b>し（1 人だけ）、誰が貢献し、誰に報告するかを明示します。', run: function (a) {
        a.rm(dFigs, 'glow'); a.set('d-mode', '議論の前に役割を合意'); a.show('d-daci');
        marks(a, [['C', 'amber'], ['D', 'blue'], ['A', 'purple'], ['C', 'amber'], ['I', 'gray']]);
        range(4).forEach(function (k) { a.later(200 + k * 300, function () { a.show('d-r' + k); }); });
      }, wait: 3200 },
      { line: [14, 15, 16], say: 'Lee は Tool B を推していましたが、Alex が決めたら、Lee は<b>反対してもコミットします</b>。陰で足を引っ張ることはしません。', run: function (a) {
        mark(a, 3, '✗', 'red'); a.set('d-mode', 'Lee：「私なら B を選びますが、A に全力で取り組みます。」');
        a.later(1200, function () { mark(a, 3, '✓', 'green'); a.flash('d-m3'); a.add('d-f3', 'glow'); });
      }, wait: 3000 },
      { line: 17, say: '<b>書き残します</b>：何を決めたか、なぜか、誰が承認したか、いつ見直すか。', run: function (a) {
        a.rm('d-f3', 'glow'); a.set('d-mode', '後から誰でも決定を見つけられる');
        a.send('d-daci', 'd-rec', 'record', 'ok'); a.later(600, function () { a.show('d-rec'); a.add('d-rec', 'glow'); });
      }, wait: 2800 },
      { say: '明確な<b>決定者</b> + コミットメント + 書面の記録 = 定着する決定。', run: function (a) {
        a.rm('d-rec', 'glow'); a.show('moral');
      }, wait: 3400 }
    ]
  });

  window.TEAM_SCENES = S;
})();
