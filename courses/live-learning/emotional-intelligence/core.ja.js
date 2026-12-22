/* Emotional Intelligence track — Foundations (level 'core'): what EQ is (Goleman's five parts),
 * self-awareness (body signals, naming emotions, triggers, an emotion log) and
 * self-regulation (pause, reappraise, respond).
 * Stage is 800 x 450 px. The right panel is a NOTES panel (lang: 'notes'); each step highlights
 * the note line(s) it illustrates (0-indexed, looked up by text with `at`, which throws if a text is missing).
 * People are simple schematic SVG figures with fictional names, never real people.
 * Every step sets its end state directly (a.later runs immediately while fast-forwarding),
 * so a deep link lands on the same picture as live playback. CSS: core.css (eq1-*). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }).join(' '); };
  var finder = function (lines) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error('emotional-intelligence core: note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };

  /* ---- a person (front view): moods '' (neutral) / hap / sad (worried) / ang (upset) ---- */
  var FIG = '<svg class="eq1-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="eq1-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<circle class="eq1-hd" cx="32" cy="20" r="14"/>' +
    '<path class="eq1-br eq1-br-ang" d="M23.5 13 L29.5 15.5 M40.5 13 L34.5 15.5"/>' +
    '<path class="eq1-br eq1-br-sad" d="M23.5 15.5 L29.5 13 M40.5 15.5 L34.5 13"/>' +
    '<circle class="eq1-eye" cx="27" cy="19" r="1.8"/><circle class="eq1-eye" cx="37" cy="19" r="1.8"/>' +
    '<path class="eq1-mo eq1-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="eq1-mo eq1-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="eq1-mo eq1-mo-sad" d="M26.5 28.5 Q32 24 37.5 28.5"/></svg>';
  var fig = function (id, x, y, name, t) {
    return I(id, x, y, FIG + '<b>' + name + '</b>', { w: 84, cls: 'eq1-fig ' + (t || 'gray') + ' hidden' });
  };
  var mood = function (a, id, m) { a.rm(id, 'eq1-hap eq1-sad eq1-ang'); if (m) a.add(id, 'eq1-' + m); };
  /* bubble; tail: bl / br (down) or tu (up); tx = tail offset from the left edge in px */
  var bub = function (id, x, y, w, tail, tx) {
    return I(id, x, y, '', { w: w, cls: 'eq1-bub eq1-' + tail + ' gray hidden', style: '--tx:' + tx + 'px;' });
  };
  /* say (speech) or think (dashed thought bubble) */
  var say = function (a, id, html, t) { a.rm(id, 'eq1-th'); tone(a, id, t || 'gray'); a.text(id, html); a.show(id); a.flash(id); };
  var think = function (a, id, html, t) { say(a, id, html, t); a.add(id, 'eq1-th'); };
  /* ten-cell intensity bar: cells <p>0..9 */
  var cells = function (p) { return '<span class="eq1-cells">' + range(10).map(function (k) { return '<i id="' + p + k + '"></i>'; }).join('') + '</span>'; };
  var level = function (a, p, n) {
    range(10).forEach(function (k) { if (k < n) a.add(p + k, 'eq1-fill'); else a.rm(p + k, 'eq1-fill'); });
  };

  var S = [];

  /* ======================= 1. What Emotional Intelligence Is ======================= */
  var wiCode = [
    '# 感情知性（EQ）',
    '感情に気づき、理解し、うまく扱うこと',
    '  自分の感情も、他者の感情も',
    '広めた人物：Daniel Goleman（1995）',
    '  土台は Salovey & Mayer の研究（1990）',
    '',
    '# Goleman の 5 つの要素',
    '1. 自己認識：何を、なぜ感じているかを知る',
    '2. 自己調整：どう反応するかを選ぶ',
    '3. 動機づけ：報酬だけでなく、内側からの意欲',
    '4. 共感：相手の気持ちと必要としていることを察する',
    '5. 社会的スキル：信頼関係を築き、対立を解決する',
    '',
    '# 例：会議での批判',
    '身構える → 気づく → 間を置く → 目標を見失わない',
    '  → 相手の不安を察する → 一緒に解決する',
    '',
    '# 2 つの方向',
    '内向き（自分）：要素 1–3',
    '外向き（他者）：要素 4–5',
    '',
    '# なぜ大切か',
    '- 生まれつきの特性ではなくスキル：練習で伸びる',
    '- 感情はデータであり、命令ではない',
    '- EQ は「いつも感じよくすること」ではない'
  ];
  var wiAt = finder(wiCode);
  var PARTS = [
    { n: '自己認識', h: '何を、なぜ感じているかを知る', dir: 0 },
    { n: '自己調整', h: '反応の仕方を選ぶ', dir: 0 },
    { n: '動機づけ', h: '内側から湧く意欲', dir: 0 },
    { n: '共感', h: '他者の感情を感じ取る', dir: 1 },
    { n: '社会的スキル', h: '信頼関係、対立の解決', dir: 1 }
  ];
  var DIRS = [{ t: 'blue', l: '内向き · 自分' }, { t: 'green', l: '外向き · 他者' }];
  var dirCount = [0, 0];
  PARTS.forEach(function (p) { dirCount[p.dir]++; });
  if (PARTS.length !== 5 || dirCount[0] !== 3 || dirCount[1] !== 2) throw new Error('what-is-eq: data');
  var wiPart = function (a, k) {
    range(5).forEach(function (j) {
      a.rm('eq1-wi-r' + j, 'eq1-on eq1-done');
      if (j < k) a.add('eq1-wi-r' + j, 'eq1-done');
    });
    a.add('eq1-wi-r' + k, 'eq1-on'); a.flash('eq1-wi-r' + k);
  };
  var feel = function (a, id, html, t) { a.show(id); a.set(id, html); tone(a, id, t); };
  S.push({
    level: 'core', id: 'what-is-eq', title: '感情知性とは', pillar: '基礎', file: 'what-is-eq.md',
    tag: '自分と他者の感情に気づき、理解し、うまく扱うこと。<b>Goleman の 5 つの要素</b>で学びます。',
    code: wiCode.join('\n'),
    html:
      I('eq1-wi-def', 20, 20, '<b>EQ</b> = 感情に気づく · 理解する · 扱う', { cls: 'chip big blue hidden' }) +
      I('eq1-wi-def2', 20, 66, '自分の中<b>と</b>他者の中で', { cls: 'chip gray hidden' }) +
      I('eq1-wi-slide', 188, 232, '<div class="eq1-scr"><i></i><i></i><i class="s"></i></div><small>ローンチ計画</small>', { w: 124, cls: 'eq1-slide hidden' }) +
      fig('eq1-wi-mia', 62, 206, 'Mia', 'blue') +
      fig('eq1-wi-sam', 346, 206, 'Sam', 'amber') +
      I('eq1-wi-fm', 14, 326, '', { w: 200, cls: 'eq1-feel chip gray hidden' }) +
      I('eq1-wi-fs', 298, 326, '', { w: 180, cls: 'eq1-feel chip gray hidden' }) +
      bub('eq1-wi-bm', 14, 112, 236, 'bl', 76) +
      bub('eq1-wi-bs', 252, 112, 220, 'br', 132) +
      I('eq1-wi-card', 490, 50, '<div class="hd">Goleman の 5 つの要素</div>' + PARTS.map(function (p, k) {
        return '<div class="eq1-part gray" id="eq1-wi-r' + k + '"><span class="eq1-num">' + (k + 1) + '</span><div><b>' + p.n + '</b><small>' + p.h + '</small></div></div>';
      }).join(''), { w: 290, cls: 'card purple hidden' }) +
      I('eq1-wi-dir', 490, 350, DIRS.map(function (d, k) {
        return '<span class="chip ' + d.t + '">' + (k === 0 ? '1–3' : '4–5') + ' ' + d.l + '</span>';
      }).join(''), { w: 290, cls: 'eq1-dirs hidden' }) +
      I('eq1-wi-why', 14, 140, '<div class="hd">なぜ大切か</div>' +
        '<div class="eq1-li green">✓ 生まれつきの特性ではなくスキル：練習で伸びる</div>' +
        '<div class="eq1-li blue">✓ 感情はデータであり、命令ではない</div>' +
        '<div class="eq1-li red">✗ 「いつも感じよくすること」ではない</div>', { w: 456, cls: 'card green hidden' }) +
      moral('eq1-wi-m', 398, '気づき、名づけ、どうするかを選ぶ'),
    steps: [
      { line: wiAt('# 感情知性', '感情に気づき、理解し', '自分の感情も、他者'), say: '<b>感情知性</b>（EQ）とは、自分と他者の感情に気づき、理解し、うまく扱うことです。', run: function (a) {
        a.show('eq1-wi-def eq1-wi-mia eq1-wi-sam eq1-wi-slide');
        a.later(500, function () { a.show('eq1-wi-def2'); });
        mood(a, 'eq1-wi-mia', ''); mood(a, 'eq1-wi-sam', '');
      }, wait: 3000 },
      { line: wiAt('広めた人物', '土台は Salovey', '# Goleman の 5 つの要素'), say: '心理学者の <b>Daniel Goleman</b> が、Salovey と Mayer の研究を土台に、1995 年にこの考え方を広めました。そのモデルには <b>5 つの要素</b>があります。', run: function (a) {
        a.show('eq1-wi-card'); a.rm(ids('eq1-wi-r', 5), 'eq1-on eq1-done');
      }, wait: 3200 },
      { line: wiAt('# 例：会議での批判', '身構える'), say: 'よくある場面です。会議で Sam が、Mia のスライドはわかりにくいと言います。Mia はカッと<b>身構える</b>気持ちになります。', run: function (a) {
        say(a, 'eq1-wi-bs', '「このスライド、わかりにくいね。誰か確認した？」', 'amber');
        mood(a, 'eq1-wi-mia', 'ang');
        feel(a, 'eq1-wi-fm', 'Mia の気持ち：身構え', 'red');
      }, wait: 3200 },
      { line: wiAt('1. 自己認識'), say: '<b>自己認識</b>：Mia は、自分が何を、なぜ感じているかに気づきます。「身構えている。顔が熱い」', run: function (a) {
        wiPart(a, 0); a.hide('eq1-wi-bs');
        think(a, 'eq1-wi-bm', '<i>身構えている…顔が熱い。</i>', 'blue');
      }, wait: 3200 },
      { line: wiAt('2. 自己調整'), say: '<b>自己調整</b>：Mia は答える前にひと呼吸置き、きつい返事ではなく落ち着いた返事を選びます。', run: function (a) {
        wiPart(a, 1);
        say(a, 'eq1-wi-bm', '「ありがとう。どの部分がわかりにくい？」', 'blue');
        mood(a, 'eq1-wi-mia', '');
        feel(a, 'eq1-wi-fm', 'Mia の気持ち：少し落ち着いた', 'amber');
      }, wait: 3200 },
      { line: wiAt('3. 動機づけ'), say: '<b>動機づけ</b>：Mia は議論に勝つことではなく、自分の目標（クライアントが気に入る計画）に集中し続けます。', run: function (a) {
        wiPart(a, 2);
        think(a, 'eq1-wi-bm', '<i>目標：クライアントが気に入る計画。</i>', 'blue');
        feel(a, 'eq1-wi-fm', 'Mia の気持ち：集中', 'blue');
      }, wait: 3000 },
      { line: wiAt('4. 共感'), say: '<b>共感</b>：Sam は緊張した様子です。Mia は言葉の裏にある不安を察します。今日、Sam はクライアントに厳しく言われていたのです。', run: function (a) {
        wiPart(a, 3);
        say(a, 'eq1-wi-bs', '「ごめん。今日はクライアントに厳しく言われてね」', 'amber');
        mood(a, 'eq1-wi-sam', 'sad');
        feel(a, 'eq1-wi-fs', 'Sam の気持ち：不安', 'amber');
        think(a, 'eq1-wi-bm', '<i>Sam は不安なだけで、攻撃しているわけじゃない。</i>', 'blue');
      }, wait: 3400 },
      { line: wiAt('5. 社会的スキル', '→ 相手の不安を察する'), say: '<b>社会的スキル</b>：Mia はこれをチームワークに変えます。2 人は同じ側に立って会議を終えます。', run: function (a) {
        wiPart(a, 4);
        say(a, 'eq1-wi-bm', '「このあと一緒に直そう」', 'green');
        a.later(600, function () { say(a, 'eq1-wi-bs', '「ありがとう、本当に助かるよ」', 'green'); });
        mood(a, 'eq1-wi-mia', 'hap'); mood(a, 'eq1-wi-sam', 'hap');
        feel(a, 'eq1-wi-fm', 'Mia の気持ち：安定', 'green');
        feel(a, 'eq1-wi-fs', 'Sam の気持ち：安心', 'green');
      }, wait: 3400 },
      { line: wiAt('# 2 つの方向', '内向き（自分）', '外向き（他者）'), say: '2 つの方向：要素 1–3 は<b>内向き</b>（自分）、要素 4–5 は<b>外向き</b>（他者）です。', run: function (a) {
        PARTS.forEach(function (p, k) { a.rm('eq1-wi-r' + k, 'eq1-on eq1-done'); tone(a, 'eq1-wi-r' + k, DIRS[p.dir].t); a.add('eq1-wi-r' + k, 'eq1-done'); });
        a.show('eq1-wi-dir'); a.flash('eq1-wi-dir');
      }, wait: 3000 },
      { line: wiAt('# なぜ大切か', '- 生まれつきの特性ではなくスキル', '- 感情はデータ', '- EQ は'), say: 'これらは練習できる<b>スキル</b>です。感情は命令ではなく役に立つデータです。そして EQ は、いつも感じよくすることではありません。', run: function (a) {
        a.hide('eq1-wi-bm eq1-wi-bs eq1-wi-def eq1-wi-def2 eq1-wi-mia eq1-wi-sam eq1-wi-slide eq1-wi-fm eq1-wi-fs');
        a.show('eq1-wi-why');
        a.later(900, function () { a.show('eq1-wi-m'); });
      }, wait: 3800 }
    ]
  });

  /* ======================= 2. Self-Awareness ======================= */
  var saCode = [
    '# 自己認識',
    '今感じていることと、その理由に、その場で気づく',
    '',
    '# 1. 体に気づく',
    '体のサインが先に現れることが多い：',
    '  顔が熱い、あごがこわばる、鼓動が速い、胃が張る',
    '',
    '# 2. 正確に名づける',
    '曖昧な言葉から正確な言葉へ：',
    '  いやな気分 → 動揺 → いら立ち → がっかり',
    '強さを 1〜10 で評価する',
    '感情を言葉にすると、少し落ち着くことが多い',
    '',
    '# 3. きっかけを見つける',
    '出来事 → 自分に語るストーリー → 感情 → 衝動',
    '同じ出来事でも、ストーリーが違えば感情も違う',
    '',
    '# 4. 自分のパターンを見つける',
    '短い記録をつける：いつ、何が、感情、1–10',
    '繰り返しを探す：時間帯、人、状況',
    '',
    '# ポイント',
    '- 感情はサインであり、良い・悪いではない',
    '- 1 日に数回「今、何を感じている？」と問う',
    '- 自分を責めずに気づく'
  ];
  var saAt = finder(saCode);
  /* body signals: dot position on the big figure (viewBox 140 x 190) and label row */
  var SIG = [
    { l: '顔が熱い', cx: 88, cy: 48, ly: 140 },
    { l: 'あごがこわばる', cx: 70, cy: 66, ly: 176 },
    { l: '鼓動が速い', cx: 86, cy: 112, ly: 226 },
    { l: '胃が張る', cx: 70, cy: 150, ly: 266 }
  ];
  var FX = 36, FY = 120;   /* big figure position */
  var WORDS = [
    { w: 'いやな気分', h: '曖昧すぎて行動につながらない', t: 'gray' },
    { w: '動揺', h: 'より近い', t: 'amber' },
    { w: 'いら立ち', h: 'さらに近い', t: 'amber' },
    { w: 'がっかり', h: '正確', t: 'red' }
  ];
  var INT = { before: 7, after: 5 };
  if (!(INT.after < INT.before && INT.before <= 10)) throw new Error('self-awareness: intensity');
  var CHAIN = [
    { st: '「自分の仕事がダメだと思われている」', f: 'がっかり', n: 7, u: 'きつい返信を送る', t: 'red' },
    { st: '「クライアントのために正確さが必要なんだ」', f: '多少のプレッシャー', n: 3, u: '何を直せばよいか聞く', t: 'green' }
  ];
  if (CHAIN[0].n !== INT.before) throw new Error('self-awareness: chain');
  var COLS = ['出来事', '自分に語るストーリー', '感情', '衝動'];
  var CX = [20, 214, 408, 602], CW = 176;
  var LOG = [
    { d: '月', t: '09:30', w: '朝会が 30 分延びた', f: 'もどかしい', n: 4 },
    { d: '火', t: '16:45', w: 'レポートが差し戻された', f: 'がっかり', n: 7 },
    { d: '水', t: '11:00', w: 'クライアントがデモを褒めた', f: '誇らしい', n: 6 },
    { d: '木', t: '17:10', w: '急ぎの依頼で昼食抜き', f: 'いらいら', n: 8 },
    { d: '金', t: '16:30', w: 'ビルドがまた失敗', f: '不安', n: 6 }
  ];
  var late = LOG.map(function (r) { return +r.t.slice(0, 2) >= 16; });
  var lateN = late.filter(Boolean).length;
  var lateAvg = LOG.reduce(function (s, r, k) { return s + (late[k] ? r.n : 0); }, 0) / lateN;
  if (lateN !== 3 || lateAvg !== 7 || LOG[1].n !== INT.before) throw new Error('self-awareness: log');
  var bigFig = '<svg class="eq1-big" viewBox="0 0 140 190" width="140" height="190" aria-hidden="true">' +
    '<path class="eq1-bd" d="M20 190 C20 112 40 84 70 84 C100 84 120 112 120 190 Z"/>' +
    '<circle class="eq1-hd" cx="70" cy="42" r="30"/>' +
    '<path class="eq1-brw" d="M52 30 L64 34 M88 30 L76 34"/>' +
    '<circle class="eq1-eye" cx="60" cy="40" r="3"/><circle class="eq1-eye" cx="80" cy="40" r="3"/>' +
    '<path class="eq1-mth" d="M60 57 L80 57"/>' +
    SIG.map(function (s, k) { return '<circle id="eq1-sa-s' + k + '" class="eq1-sig" cx="' + s.cx + '" cy="' + s.cy + '" r="9"/>'; }).join('') +
    '</svg>';
  var chainRow = function (r, y) {
    var c = CHAIN[r];
    var box = function (k, html) {
      return I('eq1-sa-c' + r + k, CX[k], y, html, { w: CW, cls: 'eq1-box ' + (k === 0 ? 'gray' : c.t) + ' hidden' });
    };
    return box(0, '<span>レポート差し戻し：<br>「金曜までにやり直し」</span>') +
      box(1, '<span><i>' + c.st + '</i></span>') +
      box(2, '<span><b>' + c.f + '</b> · ' + c.n + '/10</span>') +
      box(3, '<span>' + c.u + '</span>');
  };
  var chainWires = [0, 1].map(function (r) {
    var y = r === 0 ? 132 : 256;
    return [0, 1, 2].map(function (k) {
      return wire('eq1-sa-w' + r + k, 'M ' + (CX[k] + CW + 2) + ' ' + y + ' L ' + (CX[k + 1] - 3) + ' ' + y, { cls: 'eq1-arr' });
    }).join('');
  }).join('');
  var saPhaseA = 'eq1-sa-mail eq1-sa-fig eq1-sa-name eq1-sa-int ' + ids('eq1-sa-l', 4);
  var saChain = function (r) { return ids('eq1-sa-c' + r, 4); };
  var saWires = function (r) { return ids('eq1-sa-w' + r, 3); };
  S.push({
    level: 'core', id: 'self-awareness', title: '自己認識', pillar: '自己', file: 'self-awareness.md',
    tag: '<b>体のサイン</b>をとらえ、感情に<b>正確な名前</b>をつけ、<b>きっかけ</b>を見つけ、自分のパターンに気づきます。',
    code: saCode.join('\n'),
    html: svg(chainWires) +
      I('eq1-sa-mail', 20, 40, '<div class="hd">✉ 差出人：上司 · 16:45</div><div class="eq1-mail">「金曜日までにレポートをやり直してください」</div>', { w: 330, cls: 'card gray hidden' }) +
      I('eq1-sa-fig', FX, FY, bigFig + '<b>Leo</b>', { w: 140, cls: 'eq1-bigfig blue hidden' }) +
      SIG.map(function (s, k) {
        return I('eq1-sa-l' + k, 196, s.ly, '← ' + s.l, { cls: 'chip red hidden' });
      }).join('') +
      I('eq1-sa-name', 486, 50, '<div class="hd">名づける：曖昧 → 正確</div>' + WORDS.map(function (w, k) {
        return '<div class="eq1-word ' + w.t + '" id="eq1-sa-n' + k + '"><b>' + w.w + '</b><small>' + w.h + '</small></div>';
      }).join(''), { w: 296, cls: 'card amber hidden' }) +
      I('eq1-sa-int', 486, 284, '<div class="hd">強さ · 1〜10</div><div class="eq1-irow">' + cells('eq1-sa-i') +
        '<b id="eq1-sa-iv">–</b></div><small id="eq1-sa-in" class="eq1-note"></small>', { w: 296, cls: 'card red hidden' }) +
      COLS.map(function (c, k) { return I('eq1-sa-h' + k, CX[k], 64, c, { w: CW, cls: 'eq1-colh hidden' }); }).join('') +
      chainRow(0, 92) +
      I('eq1-sa-alt', 20, 190, '同じ出来事、別のストーリー ↓', { w: 760, cls: 'eq1-alt hidden' }) +
      chainRow(1, 216) +
      I('eq1-sa-lesson', 0, 322, '<span class="chip big purple">同じ出来事 · 違うストーリー → 違う感情</span>', { w: 800, cls: 'eq1-c hidden' }) +
      I('eq1-sa-log', 20, 50, '<div class="hd">Leo の感情ログ · 1 週間</div>' +
        '<div class="eq1-lrow eq1-lhd"><span>曜日</span><span>時刻</span><span>出来事</span><span>感情</span><span>1–10</span></div>' +
        LOG.map(function (r, k) {
          return '<div class="eq1-lrow" id="eq1-sa-g' + k + '"><span>' + r.d + '</span><span>' + r.t + '</span><span>' + r.w + '</span><span><b>' + r.f + '</b></span>' +
            '<span class="eq1-mini"><i style="width:' + r.n * 12 + 'px"></i><em>' + r.n + '</em></span></div>';
        }).join(''), { w: 760, cls: 'card blue hidden' }) +
      I('eq1-sa-pat', 0, 316, '<span class="chip big amber">' + lateN + ' / ' + LOG.length + ' 件の強い感情が 16:00 以降 · 平均 ' + lateAvg + '/10 → 疲れ？ 空腹？</span>', { w: 800, cls: 'eq1-c hidden' }) +
      I('eq1-sa-tips', 0, 356, '<span class="chip blue">体に気づく</span> → <span class="chip amber">名づける</span> → <span class="chip red">きっかけを見つける</span> → <span class="chip purple">パターンを見つける</span>', { w: 800, cls: 'eq1-c eq1-flow hidden' }) +
      moral('eq1-sa-m', 398, '気づいていないものは扱えない'),
    steps: [
      { line: saAt('# 自己認識', '今感じていることと'), say: '自己認識とは、自分が何を感じているかと、その理由に<b>その場で</b>気づくことです。16:45、Leo にメールが届きます。', run: function (a) {
        a.show('eq1-sa-mail eq1-sa-fig'); a.flash('eq1-sa-mail');
        a.rm(ids('eq1-sa-s', 4), 'eq1-on');
      }, wait: 2800 },
      { line: saAt('# 1. 体に気づく', '体のサインが先に', '顔が熱い、あごがこわばる'), say: '多くの場合、先に反応するのは<b>体</b>です。顔が熱い、あごがこわばる、鼓動が速い、胃が張る。これらは早めの手がかりです。', run: function (a) {
        a.add('eq1-sa-fig', 'eq1-tense');
        SIG.forEach(function (s, k) {
          a.later(k * 350, function () { a.add('eq1-sa-s' + k, 'eq1-on'); a.show('eq1-sa-l' + k); });
        });
      }, wait: 3400 },
      { line: saAt('# 2. 正確に名づける', '曖昧な言葉から', 'いやな気分 → 動揺'), say: '<b>正確に名づけます</b>。「いやな気分」では曖昧すぎて行動につながりません。しっくりくる言葉が見つかるまで問い続けます。Leo の気持ちは<b>がっかり</b>です。', run: function (a) {
        a.show('eq1-sa-name');
        WORDS.forEach(function (w, k) {
          a.rm('eq1-sa-n' + k, 'eq1-on eq1-past');
          a.later(k * 450, function () {
            if (k > 0) { a.rm('eq1-sa-n' + (k - 1), 'eq1-on'); a.add('eq1-sa-n' + (k - 1), 'eq1-past'); }
            a.add('eq1-sa-n' + k, 'eq1-on');
          });
        });
      }, wait: 3600 },
      { line: saAt('強さを 1〜10 で評価'), say: '次に、その強さを 1〜10 で評価します。Leo の評価は <b>' + INT.before + '</b>.', run: function (a) {
        a.show('eq1-sa-int');
        level(a, 'eq1-sa-i', INT.before); a.set('eq1-sa-iv', INT.before + ' / 10');
        a.text('eq1-sa-in', 'がっかり · Leo の自己評価');
      }, wait: 2800 },
      { line: saAt('感情を言葉にすると'), say: '感情を言葉にすること（「感情のラベリング」）で、<b>少し落ち着く</b>ことがよくあります。名づけた後の Leo の評価は ' + INT.after + '.', run: function (a) {
        a.rm('eq1-sa-fig', 'eq1-tense');
        a.rm(ids('eq1-sa-s', 2), 'eq1-on'); a.hide('eq1-sa-l0 eq1-sa-l1');
        level(a, 'eq1-sa-i', INT.after); a.set('eq1-sa-iv', INT.after + ' / 10');
        a.text('eq1-sa-in', '名づけた後： ' + INT.before + ' → ' + INT.after + ' · 少し和らぐことが多い');
      }, wait: 3200 },
      { line: saAt('# 3. きっかけを見つける', '出来事 → 自分に語るストーリー'), say: '<b>きっかけ</b>を見つけます。出来事と感情の間には、自分に語る<b>ストーリー</b>があり、そのストーリーが衝動を生みます。', run: function (a) {
        a.hide(saPhaseA); a.rm(ids('eq1-sa-s', 4), 'eq1-on');
        a.show(ids('eq1-sa-h', 4));
        range(4).forEach(function (k) { a.later(k * 350, function () { a.show('eq1-sa-c0' + k); if (k) a.draw('eq1-sa-w0' + (k - 1)); }); });
      }, wait: 3600 },
      { line: saAt('同じ出来事でも、ストーリーが違えば'), say: '同じメールでも、別のストーリー：「クライアントのために正確さが必要なんだ」。すると感情は穏やかになり、衝動も建設的になります。', run: function (a) {
        a.show('eq1-sa-alt');
        range(4).forEach(function (k) { a.later(k * 350, function () { a.show('eq1-sa-c1' + k); if (k) a.draw('eq1-sa-w1' + (k - 1)); }); });
        a.later(1500, function () { a.show('eq1-sa-lesson'); });
      }, wait: 3800 },
      { line: saAt('# 4. 自分のパターンを見つける', '短い記録をつける', '繰り返しを探す'), say: '1 週間の<b>感情ログ</b>からパターンが見えます： ' + lateN + ' 件（Leo の強い感情 ' + LOG.length + ' 件中）は、疲れている午後遅くに生じていました。', run: function (a) {
        a.hide(ids('eq1-sa-h', 4) + ' ' + saChain(0) + ' ' + saChain(1) + ' eq1-sa-alt eq1-sa-lesson');
        a.rm(saWires(0) + ' ' + saWires(1), 'drawn');
        a.show('eq1-sa-log'); a.rm(ids('eq1-sa-g', 5), 'eq1-hit');
        a.later(700, function () { late.forEach(function (l, k) { if (l) a.add('eq1-sa-g' + k, 'eq1-hit'); }); a.show('eq1-sa-pat'); });
      }, wait: 3800 },
      { line: saAt('# ポイント', '- 感情はサイン', '- 1 日に数回「今、何を', '- 自分を責めずに'), say: '感情は良い・悪いではなく<b>サイン</b>です。1 日に数回自分の状態を確かめ、自分を責めずに気づきましょう。', run: function (a) {
        a.show('eq1-sa-tips');
        a.later(800, function () { a.show('eq1-sa-m'); });
      }, wait: 3800 }
    ]
  });

  /* ======================= 3. Self-Regulation ======================= */
  var srCode = [
    '# 自己調整',
    '感情は十分に感じ、行動は自分で選ぶ',
    '',
    '# 間（ギャップ）',
    'きっかけ →（間）→ 反応',
    '間がないと、自動操縦のように反応してしまう',
    '',
    '# 1. 間を置く',
    'ゆっくり 1 回息を吐く、または 6 まで数える',
    '送信を遅らせる：今は下書き、送るのは後で',
    '',
    '# 2. 捉え直す（再評価）',
    '問う：「ほかにどんな意味があり得る？」',
    '問う：「1 週間後もこれは重要？」',
    '再評価は感情そのものを変える',
    '抑制は隠すだけ：ストレスは内側に残る',
    '',
    '# 3. 応答する',
    '目標に役立つ応答を選ぶ',
    '落ち着いて感情を言葉にし、それから依頼する',
    '',
    '# ポイント',
    '- 怒りを感じないこととは違う',
    '- HALT：空腹、怒り、孤独、疲れ？ それなら待つ。'
  ];
  var srAt = finder(srCode);
  /* Priya's own rating of how upset she is, after each move */
  var G = [
    { n: 8, why: 'きっかけ：チームチャットの「また？！」' },
    { n: 6, why: 'ゆっくり 1 回息を吐いた後' },
    { n: 4, why: '「Ben はストレスを抱えている。今日がリリース日だ」' },
    { n: 3, why: '「1 週間後に大事なのは修正だけ」' }
  ];
  G.forEach(function (g, k) { if (k && g.n >= G[k - 1].n) throw new Error('self-regulation: gauge'); });
  var SUPP = G[0].n, REAP = G[G.length - 1].n;
  if (SUPP - REAP !== 5) throw new Error('self-regulation: compare');
  var gauge = function (a, k) {
    var g = G[k];
    level(a, 'eq1-sr-i', g.n); a.set('eq1-sr-gv', g.n + ' / 10'); a.text('eq1-sr-gw', g.why);
    tone(a, 'eq1-sr-g', g.n >= 7 ? 'red' : g.n >= 5 ? 'amber' : 'green');
  };
  var msg = function (id, who, t, extra) {
    return '<div class="eq1-msg ' + t + ' hidden" id="' + id + '"><b>' + who + '</b><span id="' + id + '-t"></span>' + (extra || '') + '</div>';
  };
  var miniFace = function (m) {
    return '<svg class="eq1-svg eq1-sm" viewBox="0 0 64 44" aria-hidden="true"><circle class="eq1-hd" cx="32" cy="22" r="18"/>' +
      '<circle class="eq1-eye" cx="26" cy="20" r="2"/><circle class="eq1-eye" cx="38" cy="20" r="2"/><path class="eq1-mth" d="' + m + '"/></svg>';
  };
  var panel = function (id, x, t, title, n, note) {
    return I(id, x, 312, miniFace('M25 29 L39 29') + '<div><b>' + title + '</b><small>外見：落ち着いている</small>' +
      '<span class="eq1-in">内側 ' + '<span class="eq1-mini"><i style="width:' + n * 7 + 'px"></i><em>' + n + '</em></span></span><small>' + note + '</small></div>',
      { w: 212, cls: 'eq1-pan ' + t + ' hidden' });
  };
  S.push({
    level: 'core', id: 'self-regulation', title: '自己調整', pillar: '自己', file: 'self-regulation.md',
    tag: '感情は十分に感じ、そのうえで選びます。<b>間を置き</b>、<b>捉え直し</b>、目標に役立つ形で<b>応答します</b>。',
    code: srCode.join('\n'),
    html:
      I('eq1-sr-chat', 20, 40, '<div class="hd"># チームチャット</div>' +
        msg('eq1-sr-m0', 'Ben', 'amber') + msg('eq1-sr-m1', 'Priya', 'red') + msg('eq1-sr-m2', 'Ben', 'amber') + msg('eq1-sr-m3', 'Priya · 後で 1on1', 'purple'),
        { w: 440, h: 256, cls: 'card gray hidden' }) +
      I('eq1-sr-g', 486, 50, '<div class="hd">Priya の動揺の強さ</div><div class="eq1-irow">' + cells('eq1-sr-i') +
        '<b id="eq1-sr-gv">–</b></div><small id="eq1-sr-gw" class="eq1-note"></small>', { w: 296, cls: 'card red hidden' }) +
      I('eq1-sr-ring', 494, 168, '<i></i><small>息を吐いて…</small>', { w: 100, cls: 'eq1-ring blue hidden' }) +
      fig('eq1-sr-pri', 640, 168, 'Priya', 'purple') +
      bub('eq1-sr-th', 486, 296, 296, 'tu', 190) +
      I('eq1-sr-tl0', 20, 306, 'きっかけ', { w: 110, cls: 'eq1-tl red hidden' }) +
      I('eq1-sr-tl1', 140, 306, '<span>間を置く</span>', { w: 20, cls: 'eq1-tl eq1-gap amber hidden' }) +
      I('eq1-sr-tl2', 344, 306, '応答', { w: 116, cls: 'eq1-tl green hidden' }) +
      panel('eq1-sr-p0', 20, 'red', '抑制', SUPP, 'ストレスは残る') +
      panel('eq1-sr-p1', 248, 'green', '再評価', REAP, '感情そのものが変わる') +
      I('eq1-sr-halt', 486, 296, '<div class="hd">HALT — こんなときは待つ…</div><div class="eq1-halt">' +
        ['hungry', 'angry', 'lonely', 'tired'].map(function (w) { return '<span><b>' + w.charAt(0).toUpperCase() + '</b>' + w + '</span>'; }).join('') + '</div>', { w: 296, cls: 'card amber hidden' }) +
      moral('eq1-sr-m', 398, '十分に感じてから、行動を選ぶ'),
    steps: [
      { line: srAt('# 自己調整', '感情は十分に感じ'), say: '自己調整とは、感情を隠すことではありません。感情を十分に<b>感じ</b>、そのうえで行動を<b>選びます</b>。きっかけは Ben のメッセージです。', run: function (a) {
        a.show('eq1-sr-chat eq1-sr-m0 eq1-sr-g eq1-sr-pri');
        a.text('eq1-sr-m0-t', '「誰がまたビルドを壊したの？！」'); a.flash('eq1-sr-m0');
        gauge(a, 0); mood(a, 'eq1-sr-pri', 'ang');
      }, wait: 3200 },
      { line: srAt('間がないと'), say: '<b>自動操縦</b>だと、返信は勝手に書けてしまい、口論が始まります。Priya は下書きしますが…まだ送信しません。', run: function (a) {
        a.show('eq1-sr-m1'); tone(a, 'eq1-sr-m1', 'red'); a.rm('eq1-sr-m1', 'eq1-cut');
        a.text('eq1-sr-m1-t', '<i>下書き：</i>「私じゃない。自分のコードを確認して」<small>自動操縦 → 口論、チームの緊張</small>');
        a.flash('eq1-sr-m1');
      }, wait: 3200 },
      { line: srAt('# 間（ギャップ）', 'きっかけ →（間）'), say: 'きっかけと反応の間には<b>間</b>があります。その間を少しだけ広げることがスキルです。', run: function (a) {
        a.show('eq1-sr-tl0 eq1-sr-tl1 eq1-sr-tl2');
        a.css('eq1-sr-tl1', 'width', '20px');
        a.later(500, function () { a.css('eq1-sr-tl1', 'width', '192px'); a.flash('eq1-sr-tl1'); });
      }, wait: 3000 },
      { line: srAt('# 1. 間を置く', 'ゆっくり 1 回息を吐く', '送信を遅らせる'), say: '<b>間を置く</b>：ゆっくり 1 回息を吐くか、6 まで数えます。下書きは保留です。Priya の評価の変化： ' + G[0].n + ' → ' + G[1].n + '.', run: function (a) {
        a.show('eq1-sr-ring'); a.add('eq1-sr-ring', 'eq1-go');
        a.add('eq1-sr-m1', 'eq1-cut');
        a.text('eq1-sr-m1-t', '<i>下書き：</i>「私じゃない。自分のコードを確認して」<small>保存済み · 未送信</small>');
        gauge(a, 1); mood(a, 'eq1-sr-pri', '');
      }, wait: 3600 },
      { line: srAt('# 2. 捉え直す（再評価）', '問う：「ほかに'), say: '<b>捉え直す</b>：「ほかにどんな意味があり得る？」Ben はストレスを抱えている。今日がリリース日だ。すると感情そのものが和らぎます。', run: function (a) {
        a.rm('eq1-sr-ring', 'eq1-go'); a.hide('eq1-sr-ring');
        think(a, 'eq1-sr-th', '<i>ほかにどんな意味があり得る？</i><br>→ Ben はストレスを抱えている。今日がリリース日だ。', 'purple');
        gauge(a, 2);
      }, wait: 3400 },
      { line: srAt('問う：「1 週間後も'), say: '「1 週間後もこれは重要？」いいえ。重要なのは修正だけです。Priya の評価は今 <b>' + G[3].n + '</b>.', run: function (a) {
        think(a, 'eq1-sr-th', '<i>1 週間後もこれは重要？</i><br>→ いいえ。重要なのは修正だけ。', 'purple');
        gauge(a, 3);
      }, wait: 3200 },
      { line: srAt('再評価は', '抑制は隠す'), say: '比べてみましょう。<b>抑制</b>は外見こそ落ち着いて見えますが、内側は ' + SUPP + ' のままです。<b>再評価</b>は感情そのものを変え、内側の値は ' + REAP + '.', run: function (a) {
        a.hide('eq1-sr-tl0 eq1-sr-tl1 eq1-sr-tl2');
        a.show('eq1-sr-p0'); a.later(500, function () { a.show('eq1-sr-p1'); });
      }, wait: 3800 },
      { line: srAt('# 3. 応答する', '目標に役立つ応答'), say: '目標（動くビルド）を意識して<b>応答します</b>。落ち着いた返信のおかげで、ビルドは 20 分で直ります。', run: function (a) {
        a.hide('eq1-sr-th');
        tone(a, 'eq1-sr-m1', 'green'); a.rm('eq1-sr-m1', 'eq1-cut');
        a.text('eq1-sr-m1-t', '「最後に push したのは私です。今確認します。エラーを送ってもらえますか？」');
        a.flash('eq1-sr-m1'); mood(a, 'eq1-sr-pri', 'hap');
        a.later(700, function () { a.show('eq1-sr-m2'); a.text('eq1-sr-m2-t', '「ありがとう！ログを添付します。20 分で直った 🎉」'); });
      }, wait: 3400 },
      { line: srAt('落ち着いて感情を言葉にし', '- 怒りを感じない'), say: '後で Priya は落ち着いて<b>感情を言葉にし</b>、依頼をします。自己調整とは、いら立たなかったふりをすることではありません。', run: function (a) {
        a.show('eq1-sr-m3');
        a.text('eq1-sr-m3-t', '「『また』と読んだとき、責められたように感じました。まずスレッドで聞いてもらえますか？」');
        a.flash('eq1-sr-m3');
      }, wait: 3600 },
      { line: srAt('- HALT'), say: '<b>HALT</b>：空腹（Hungry）、怒り（Angry）、孤独（Lonely）、疲れ（Tired）のときは、大事な返信や決定の前に待ちましょう。', run: function (a) {
        a.hide('eq1-sr-p0 eq1-sr-p1');
        a.show('eq1-sr-halt');
        a.later(800, function () { a.show('eq1-sr-m'); });
      }, wait: 3800 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'what-is-eq': {
      facts: [
        ['起源', '心理学者の Peter Salovey と John Mayer が 1990 年に「感情知性」を提唱し、Daniel Goleman の 1995 年の著書で広く知られるようになった'],
        ['能力モデルと混合モデル', 'Mayer & Salovey は EQ を能力（感情の知覚・利用・理解・管理）とみなす。Goleman のモデルは動機づけなどの特性も含む'],
        ['5 つの要素', '自己認識、自己調整、動機づけ、共感、社会的スキル。後の版では 4 つの領域にまとめられている'],
        ['エビデンス', '研究では EQ はチームワークやリーダーシップと関連するが、効果量はまちまち。スキルや知識に取って代わるものではなく、それらに上乗せされるもの']
      ],
      pitfalls: [
        'EQ を、あるかないかの固定スコアとして扱う：各要素は練習とフィードバックで伸びるスキルです。',
        'EQ とは感情を隠すこと、いつも愛想よくすることだと考える：EQ とは感情をうまく使うことであり、率直な反対意見も含みます。',
        '感情のスキルを人を操るために使う：誠実さのない共感は、すぐに信頼を壊します。'
      ],
      uses: [
        '会議やレビュー：批判を受けても落ち着きを保ち、一緒に解決する流れに変える。',
        '顧客・クライアント対応：言葉の裏にある相手のニーズを読み取る。',
        'チームのリード：ストレスに早く気づき、対立になる前に対応する。'
      ],
      interview: [
        { q: 'Goleman の感情知性の 5 つの要素を挙げてください。', a: '自己認識、自己調整、動機づけ、共感、社会的スキルです。最初の 3 つは内向き、最後の 2 つは外向きです。' },
        { q: 'EQ が高い人とは、決して怒らない人のことですか？', a: 'いいえ。誰とも同じように怒りを感じますが、それに気づき、理解し、役に立つ行動の仕方を選びます。' }
      ]
    },
    'self-awareness': {
      facts: [
        ['感情の粒度', 'Lisa Feldman Barrett らの研究者は、感情を表す言葉の細かさを「粒度」と呼ぶ。より正確な言葉を持つ人は、ストレスにうまく対処できることが多い'],
        ['感情のラベリング', '脳画像研究（例：Lieberman ら、2007）では、感情に名前をつけると警報反応が少し弱まることが示された'],
        ['内受容感覚', '体の内側のサイン（心拍、呼吸、筋肉）を感じ取ることは、感情に気づくための土台になる'],
        ['内側と外側', '自己認識には 2 つの側面がある：自分を知ること、そして他者から自分がどう見えるかを知ること。後者にはフィードバックが役立つ']
      ],
      pitfalls: [
        '「気分が悪い」「ストレスがある」で止まる：曖昧な言葉では、次に何をすべきかの手がかりになりません。',
        '感情を裁く（「こんなふうに感じるべきじゃない」）：最初の動揺の上に、もう一層の動揺を重ねてしまいます。',
        '延々と反すうする：自己認識は短いチェックインであり、何時間も同じ考えを堂々巡りすることではありません。'
      ],
      uses: [
        '難しい会話の前：まず自分の状態を確かめ、最初から 8/10 の状態で臨まないようにする。',
        'その場で：体のサインに早く気づき、返事をする前に時間をとる。',
        '週次の振り返り：記録を見て、どの時間帯・人・タスクで感情が揺さぶられるかを確認する。'
      ],
      interview: [
        { q: '感情に名前をつけると、なぜ役立つのですか？', a: '正確な名前は、自分に何が必要かを教えてくれます（たとえば「がっかり」は、満たされなかった期待を示します）。また、言葉にすることで感情が少し落ち着くことがよくあります。' },
        { q: 'トリガーの連鎖とは何ですか？', a: '出来事 → それについて自分に語るストーリー → 感情 → 衝動、という流れです。感情と行動を変えるには、ストーリーを変えるのが最も簡単なことが多いです。' }
      ]
    },
    'self-regulation': {
      facts: [
        ['プロセスモデル', 'James Gross のモデルによれば、調整できるポイントは複数ある：状況を選ぶ、注意を移す、再評価する、反応を変える'],
        ['再評価と抑制', '研究では、再評価は感じている感情を弱める一方、抑制は表情を隠すだけで体のストレスは高いままであることが多く示されている'],
        ['間を置く', '数秒間、ゆっくり 1 回息を吐くだけでも、反射的な返信を止められる。「送信」を遅らせれば、さらに時間ができる'],
        ['HALT', '回復支援プログラム由来の覚え方：空腹（hungry）、怒り（angry）、孤独（lonely）、疲れ（tired）。反応がきつくなりやすい状態']
      ],
      pitfalls: [
        'ずっと溜め込む：抑え込んだ感情は、後で皮肉や燃え尽きとして漏れ出しがちです。',
        '「吐き出す」ために発散する：怒鳴ったりまくし立てたりすると、怒りは解消されるどころか長引くことが多いです。',
        '怒りのメールにすぐ返信する：下書きはしてもよいですが、送るのは後にしましょう。'
      ],
      uses: [
        'チャットとメール：今は下書きし、休憩後に読み直してから、落ち着いた版を送る。',
        '会議：批判に反応する前に、息を吐き、質問をして時間を稼ぐ。',
        'フォローアップ：落ち着いた 1on1 で感情を言葉にし、明確な依頼をする。'
      ],
      interview: [
        { q: '再評価と抑制の違いは何ですか？', a: '再評価は出来事の解釈を変えるので、感情そのものが変わります。抑制は外に出るサインを隠すだけで、ストレスは内側に残ります。' },
        { q: '感情を言葉にした落ち着いた応答の例を挙げてください。', a: '「『また』と読んだとき、責められたように感じました。次からは、まずスレッドで聞いてもらえますか？」感情、きっかけ、明確な依頼を言葉にしています。' }
      ]
    }
  });
})();
