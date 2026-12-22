/* Leadership & Strategy track — Foundations (level 'core'): leading vs managing, vision & purpose, OKRs.
 * Stage is 800 x 450 px. The right panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates, looked up by text with `at` (it throws if a line is missing, so notes
 * and steps cannot drift apart). People are simple schematic SVG figures with fictional names
 * (managers wear a tie); moods change the mouth. Numbers come from fixed data with throw checks.
 * Every step sets its end state directly (a.later runs immediately while fast-forwarding), so a deep
 * link lands on the same picture as live playback. CSS: core.css (every class and id prefixed ld1-). */
(function () {
  'use strict';
  var I = LL.item;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };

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

  /* ---- a person: head, body, eyes, three mouths (ok / happy / sad), optional tie ---- */
  var FIG = '<svg class="ld1-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="ld1-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<path class="ld1-tie" d="M32 40 L28.5 46 L32 58 L35.5 46 Z"/>' +
    '<circle class="ld1-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="ld1-eye" cx="27" cy="18.5" r="1.8"/><circle class="ld1-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="ld1-mo ld1-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="ld1-mo ld1-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="ld1-mo ld1-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b><small>' + (role || '') + '</small>', { w: 64, cls: 'ld1-fig ' + (cls || 'gray') + ' hidden' });
  };
  var mood = function (a, ids, m) { a.rm(ids, 'ld1-hap ld1-sad'); if (m) a.add(ids, 'ld1-' + m); };
  var bub = function (id, x, y, w, tail, cls) { return I(id, x, y, '', { w: w, cls: 'ld1-bub ld1-' + tail + ' ' + (cls || 'gray') + ' hidden' }); };
  var talk = function (a, id, html) { a.text(id, html); a.show(id); a.flash(id); };
  var tag = function (a, id, html, t) { a.text(id, html); tone(a, id, t); a.show(id); a.flash(id); };
  var li = function (html, cls) { return '<div class="ld1-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }).join(' '); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };

  var S = [];

  /* ======================= 1. Leading vs Managing ======================= */
  var lmCode = [
    '# リーダーシップとマネジメント',
    'どちらも大切。担う仕事が違う',
    'John Kotter：マネジメントは複雑さに対処し、',
    '  リーダーシップは変化に対処する（leadership copes with change）',
    '',
    '# マネジメント：秩序と成果',
    '- 計画と予算',
    '- 組織化と人員配置',
    '- 統制と問題解決',
    '',
    '# リーダーシップ：方向性と変化',
    '- 方向を示す：どこへ、なぜ向かうのか',
    '- メンバーの足並みをその方向にそろえる',
    '- 動機づけ、鼓舞する',
    '',
    '# 変化が来たとき',
    '- 良いマネジメントは今日の計画を回し続ける',
    '- リーダーシップは問う：その計画はまだ正しいか？',
    '',
    '# 両方が必要',
    '- 管理過多・リーダーシップ不足：整然としているが停滞',
    '- リーダーシップ過多・管理不足：刺激的な混沌',
    '- 両方が強い：定着する変化',
    '',
    '# 自分の 1 週間を見直す',
    '- 自分の時間はどこに使われているか？',
    '- リードする時間を守る（回すだけにしない）'
  ];
  var lmAt = finder(lmCode, 'leading-vs-managing');
  /* fixed data: today's load, the change, and Nadia's week (manage, lead, own tickets) */
  var LM_TICKETS = 120, LM_AGENTS = 4, LM_PER = LM_TICKETS / LM_AGENTS, LM_GROW = 50;
  var LM_NEW = LM_TICKETS * (100 + LM_GROW) / 100, LM_GAP = LM_NEW - LM_TICKETS;
  var LM_REPLY = 6, LM_TARGET = 8, LM_HOURS = 40;
  var LM_WEEK = [[22, 6, 12], [20, 12, 8]];
  if (LM_PER !== 30 || LM_NEW !== 180 || LM_GAP !== 60 || !(LM_REPLY < LM_TARGET) ||
    sum(LM_WEEK[0]) !== LM_HOURS || sum(LM_WEEK[1]) !== LM_HOURS || !(LM_WEEK[1][1] > LM_WEEK[0][1])) throw new Error('leading-vs-managing: data');
  var LM_M = [['計画と予算', '目標、シフト、お金'], ['組織化と人員配置', '役割、採用、誰が何をするか'], ['統制と問題解決', '問題を直す']];
  var LM_L = [['方向を示す', 'どこへ、なぜ向かうのか'], ['足並みをそろえる', '全員が同じ方向を向く'], ['動機づけ、鼓舞する', '大変な局面を乗り切る活力']];
  var LM_TEAM = [['Omar', '担当者'], ['Lena', '担当者'], ['Ravi', '担当者'], ['Sam', '新任担当者']];
  var LM_T = ids('ld1-lm-t', LM_TEAM.length);
  var lmRows = function (p, rows, t) {
    return rows.map(function (r, k) {
      return '<div class="ld1-row ' + t + '" id="ld1-lm-' + p + k + '"><i>' + (k + 1) + '</i><b>' + r[0] + '</b><span>' + r[1] + '</span></div>';
    }).join('');
  };
  /* light rows 0..n-1 of a card; row n-1 is the current one */
  var lmLight = function (a, p, n) {
    range(3).forEach(function (k) {
      if (k < n) a.add('ld1-lm-' + p + k, 'ld1-on'); else a.rm('ld1-lm-' + p + k, 'ld1-on');
      if (k === n - 1) a.add('ld1-lm-' + p + k, 'ld1-cur'); else a.rm('ld1-lm-' + p + k, 'ld1-cur');
    });
  };
  var lmBoard = function (a, hd, rows, t) { a.text('ld1-lm-board', '<div class="hd">' + hd + '</div>' + rows.join('')); tone(a, 'ld1-lm-board', t || 'gray'); };
  var LM_SEG = [['マネジメント', 'blue'], ['リーダーシップ', 'purple'], ['自分のチケット', 'gray']];
  var lmWeek = function (k, label) {
    return '<div class="ld1-wrow"><span>' + label + '</span><div class="ld1-stack">' + LM_WEEK[k].map(function (h, j) {
      return '<i class="' + LM_SEG[j][1] + '" style="width:' + (h / LM_HOURS * 100) + '%">' + h + ' h</i>';
    }).join('') + '</div></div>';
  };
  var LM_MX = [
    ['刺激的な混沌', 'アイデアは多いが、実行が少ない', 'amber'],
    ['定着する変化', '明確な方向性と確実な実行', 'green'],
    ['漂流', '計画も方向性もない', 'red'],
    ['整然としているが停滞', 'うまく回るが、適応しない', 'blue']
  ];
  S.push({
    level: 'core', id: 'leading-vs-managing', title: 'リーダーシップとマネジメント', pillar: 'ロール', file: 'leading-vs-managing.md',
    tag: '<b>マネジメント</b>は今日を回し、<b>リーダーシップ</b>はチームを新しい場所へ導きます。良いチームリーダーは両方を行います。',
    code: lmCode.join('\n'),
    html:
      I('ld1-lm-board', 20, 44, '', { w: 370, cls: 'card gray ld1-board hidden' }) +
      I('ld1-lm-tag', 20, 222, '', { w: 370, cls: 'ld1-tag gray hidden' }) +
      fig('ld1-lm-n', 30, 266, 'Nadia', 'チームリーダー', 'amber ld1-mgr') +
      LM_TEAM.map(function (p, k) { return fig('ld1-lm-t' + k, 120 + k * 72, 266, p[0], p[1], 'gray'); }).join('') +
      I('ld1-lm-mc', 420, 44, '<div class="hd">マネジメント · 秩序と成果</div>' + lmRows('m', LM_M, 'blue'), { w: 360, cls: 'card blue hidden' }) +
      I('ld1-lm-lc', 420, 212, '<div class="hd">リーダーシップ · 方向性と変化</div>' + lmRows('l', LM_L, 'purple'), { w: 360, cls: 'card purple hidden' }) +
      I('ld1-lm-mx', 420, 44, '<div class="hd">両方が必要</div><div class="ld1-mx">' +
        '<div class="ld1-mxy">リーダーシップ →</div><div class="ld1-mxg">' + LM_MX.map(function (c, k) {
          return '<div class="ld1-cell ' + c[2] + '" id="ld1-lm-c' + k + '"><b>' + c[0] + '</b><span>' + c[1] + '</span></div>';
        }).join('') + '</div><div></div><div class="ld1-mxx">マネジメント →</div></div>', { w: 360, cls: 'card gray hidden' }) +
      moral('ld1-lm-moral', '仕事はマネジメントし、人は変化の中でリードする'),
    steps: [
      { line: lmAt('# リーダーシップとマネジメント', 'どちらも大切', 'John Kotter', 'leadership copes'), say: 'Nadia は ShopCo のサポートチームのリーダーになったばかりです。新しい仕事には<b>マネジメント</b>と<b>リーダーシップ</b>の 2 つの面があります。', run: function (a) {
        a.show('ld1-lm-n ' + LM_T + ' ld1-lm-mc ld1-lm-lc');
        lmBoard(a, 'ShopCo サポート · 第 1 週', [li('Nadia：新任の<b>チームリーダー</b>'), li('チーム： ' + LM_AGENTS + ' 人'), li(LM_TICKETS + ' 通の顧客メール（1 日あたり）')]);
        a.show('ld1-lm-board'); lmLight(a, 'm', 0); lmLight(a, 'l', 0);
      }, wait: 3400 },
      { line: lmAt('# マネジメント：秩序', '- 計画と予算'), say: 'マネジメントは<b>計画と予算</b>から始まります。1 日 ' + LM_TICKETS + ' 件のチケットは、1 人あたり ' + LM_PER + ' 件ずつ、 ' + LM_AGENTS + ' 人の担当者で分担します。', run: function (a) {
        lmLight(a, 'm', 1);
        lmBoard(a, '計画', [li('目標：1 日 ' + LM_TICKETS + ' 件、返信期限 ' + LM_TARGET + ' h'), li('シフト： ' + LM_AGENTS + ' 人 × ' + LM_PER + ' 件'), li('予算：ツール + パートタイムの補助 1 名')], 'blue');
        a.flash('ld1-lm-m0');
      }, wait: 3400 },
      { line: lmAt('- 組織化と人員配置'), say: '<b>組織化と人員配置</b>：役割を明確にし、誰が何を担当するかを全員がわかるようにします。', run: function (a) {
        lmLight(a, 'm', 2);
        lmBoard(a, '誰が何をするか', [li('<b>Omar</b> · 返金'), li('<b>Lena</b> · 注文'), li('<b>Ravi</b> · 技術的な質問'), li('<b>Sam</b> · 研修中、Lena とペア')], 'blue');
        a.flash('ld1-lm-m1');
      }, wait: 3400 },
      { line: lmAt('- 統制と問題'), say: '<b>統制と問題解決</b>：数字を見守り、うまくいかない所を直します。返信時間は ' + LM_REPLY + ' 時間で、 ' + LM_TARGET + ' 時間の目標内です。', run: function (a) {
        lmLight(a, 'm', 3);
        lmBoard(a, '週次ダッシュボード', [li('返信時間：<b>' + LM_REPLY + ' 時間</b> (目標 ' + LM_TARGET + ' h) ✓', 'ld1-yes'), li('未処理：14 件 ✓', 'ld1-yes'), li('滞った返金 → 新たな「1 日ルール」')], 'blue');
        mood(a, 'ld1-lm-n ' + LM_T, 'hap');
        tag(a, 'ld1-lm-tag', '順調に回っている：それが良いマネジメント', 'green');
      }, wait: 3600 },
      { line: lmAt('# 変化が来たとき', '- 良いマネジメントは'), say: 'そこへ知らせが届きます。3 か月後にライブチャットが始まり、問い合わせは ' + LM_GROW + '% 増えて 1 日 <b>' + LM_NEW + '</b> 件になります。今の計画ではまかなえません。', run: function (a) {
        lmLight(a, 'm', 3); a.rm('ld1-lm-m2', 'ld1-cur');
        lmBoard(a, '今の計画 vs 新しい負荷', [li('現在：1 日 ' + LM_TICKETS + ' 件の問い合わせ'), li('ライブチャット導入後：+' + LM_GROW + '% → ' + LM_NEW + ' 件／日'), li('不足：<b>' + LM_GAP + ' 件／日</b>。古い計画を必死に回しても埋まらない', 'ld1-no')], 'red');
        mood(a, LM_T, 'sad'); mood(a, 'ld1-lm-n', null);
        tag(a, 'ld1-lm-tag', '知らせ：3 か月後にライブチャット開始', 'red');
      }, wait: 3800 },
      { line: lmAt('- リーダーシップは問う', '- 方向を示す'), say: 'ここからがリーダーシップです。Nadia は「その計画はまだ正しいか？」と問い、<b>方向を示します</b>。どこへ、なぜ向かうのかを。', run: function (a) {
        lmLight(a, 'l', 1);
        lmBoard(a, '方向性', [li('<b>どこへ：</b>遅いメールから、チャットで数分以内のサポートへ'), li('<b>なぜ：</b>今はお客様が回答まで ' + LM_REPLY + ' 時間待っている'), li('詳しい計画はこの後、チームと一緒に')], 'purple');
        tag(a, 'ld1-lm-tag', 'Nadia：「3 か月後、私たちはどこにいるべきか。それはなぜか？」', 'purple');
        a.flash('ld1-lm-l0'); a.add('ld1-lm-n', 'glow');
      }, wait: 3800 },
      { line: lmAt('- メンバーの足並み'), say: '<b>足並みをそろえる</b>：一人ひとりが新しい方向の中で自分の役割を理解し、同じ方向に力を合わせます。', run: function (a) {
        lmLight(a, 'l', 2); a.rm('ld1-lm-n', 'glow');
        lmBoard(a, '全員が自分の役割を知っている', [li('<b>Omar</b> · チャットの試行を運営'), li('<b>Lena</b> · FAQ の回答を作成'), li('<b>Ravi</b> · チャットツールを設定'), li('<b>Sam</b> · 初日からチャットを学ぶ')], 'purple');
        tone(a, LM_T, 'purple'); mood(a, LM_T, null);
        range(LM_TEAM.length).forEach(function (k) { a.later(180 * k, function () { a.send('ld1-lm-n', 'ld1-lm-t' + k, '→'); }); });
        a.hide('ld1-lm-tag');
      }, wait: 3600 },
      { line: lmAt('- 動機づけ、鼓舞する'), say: '<b>動機づけ、鼓舞する</b>：仕事を人々が大切にしていることと結びつけ、早い段階の成果を祝います。', run: function (a) {
        lmLight(a, 'l', 3);
        lmBoard(a, '大変な局面を乗り切る活力', [li('理由：お客様を数時間ではなく数分で助ける'), li('早期の成果：最初の 100 件のチャットに対応 ✓', 'ld1-yes'), li('チームの前で、名前を挙げて感謝する')], 'purple');
        mood(a, 'ld1-lm-n ' + LM_T, 'hap');
        tag(a, 'ld1-lm-tag', '「お客様が数分で助けを得られるようにしよう。一緒に作ろう。」', 'purple');
      }, wait: 3600 },
      { line: lmAt('# 両方が必要', '- 管理過多', '- リーダーシップ過多', '- 両方が強い'), say: '<b>両方</b>が必要です。マネジメントが強くリーダーシップが弱いと、整然としていても停滞します。逆なら刺激的な混沌になります。', run: function (a) {
        lmLight(a, 'l', 3); a.rm('ld1-lm-l2', 'ld1-cur');
        a.hide('ld1-lm-mc ld1-lm-lc ld1-lm-tag'); a.show('ld1-lm-mx');
        a.add(ids('ld1-lm-c', 4), 'ld1-dim');
        [3, 0, 2, 1].forEach(function (c, k) { a.later(300 * k, function () { a.rm('ld1-lm-c' + c, 'ld1-dim'); a.flash('ld1-lm-c' + c); }); });
        a.later(1300, function () { a.add('ld1-lm-c1', 'glow'); });
      }, wait: 4000 },
      { line: lmAt('# 自分の 1 週間を見直す', '- 自分の時間はどこに使われているか', '- リードする時間を守る'), say: '自分の 1 週間を見直しましょう。Nadia はリードに使う時間を ' + LM_WEEK[0][1] + ' から <b>' + LM_WEEK[1][1] + ' 時間</b>に増やします（全 ' + LM_HOURS + '時間中）。時間は同じでも、配分が変わります。', run: function (a) {
        lmBoard(a, 'Nadia の ' + LM_HOURS + '時間の 1 週間', [lmWeek(0, '変更前'), lmWeek(1, '変更後'),
          '<div class="ld1-key">' + LM_SEG.map(function (s) { return '<i class="' + s[1] + '"></i>' + s[0]; }).join(' ') + '</div>'], 'gray');
        a.show('ld1-lm-moral');
      }, wait: 4200 }
    ]
  });

  /* ======================= 2. Vision & Purpose ======================= */
  var vpCode = [
    '# ビジョンと目的（パーパス）',
    '人は理由を知ると、より力を発揮する',
    '',
    '# 3 人の石工（古いたとえ話）',
    '- 「石を切っている」→ タスク',
    '- 「壁を造っている」→ 目標',
    '- 「大聖堂を建てている」→ 目的',
    '',
    '# 3 つの層',
    '- 目的：なぜ存在し、誰を助けるのか',
    '- ビジョン：未来の明確な姿',
    '- 計画：今年やること',
    '（Simon Sinek：「なぜ」から始めよ）',
    '',
    '# 良いビジョンとは',
    '- 目に浮かぶ姿である',
    '- なぜ大切かが明確',
    '- 期限がある：いつまでに',
    '- 覚えられるほど短い',
    '- 全員の日々の仕事につながっている',
    '',
    '# 定着させる',
    '- チームと一緒に書く（チームのために書くのではなく）',
    '- 繰り返し伝える：何度も、さまざまな場で',
    '- 意思決定に使う',
    '',
    '# ライン・オブ・サイト',
    '- 一人ひとりが、自分の仕事がどう役立つかを言えるか？'
  ];
  var vpAt = finder(vpCode, 'vision-purpose');
  var VP_PURPOSE = 'ShopCo のすべてのお客様に、大切にされていると感じてもらう。';
  var VP_VISION = 'By 2029, every ShopCo customer gets a real answer within 1 hour, on any channel.';
  var VP_PLAN = '2027 年：ライブチャットの試行 · FAQ ライブラリ · 新規採用 2 名';
  var VP_WORDS = VP_VISION.split(/\s+/).length, VP_MAXW = 25;
  /* the 5 tests: [criterion, draft A, draft B] (1 = passes) */
  var VP_CRIT = [['目に浮かぶ姿', 0, 1], ['なぜ大切かが明確', 0, 1], ['期限がある', 0, 1], ['覚えられるほど短い', 1, 1], ['日々の仕事につながる', 0, 1]];
  var VP_SA = sum(VP_CRIT.map(function (c) { return c[1]; })), VP_SB = sum(VP_CRIT.map(function (c) { return c[2]; }));
  /* line of sight: can each person say how their work helps? (Nadia, Omar, Lena, Ravi, Sam) */
  var VP_TEAM = [['Nadia', 'リーダー', 'amber ld1-mgr'], ['Omar', '担当者', 'gray'], ['Lena', '担当者', 'gray'], ['Ravi', '担当者', 'gray'], ['Sam', '新任担当者', 'gray']];
  var VP_BEFORE = [1, 0, 1, 0, 0], VP_AFTER = [1, 1, 1, 1, 0];
  var VP_NB = sum(VP_BEFORE), VP_NA = sum(VP_AFTER), VP_N = VP_TEAM.length;
  if (VP_WORDS !== 15 || VP_WORDS > VP_MAXW || VP_SA !== 1 || VP_SB !== 5 || VP_NB !== 2 || VP_NA !== 4 ||
    VP_BEFORE.length !== VP_N || VP_AFTER.length !== VP_N) throw new Error('vision-purpose: data');
  var vpPct = function (n) { return Math.round(n / VP_N * 100); };
  var VP_SC = [['石を切っています。', 'タスク', 'gray'], ['壁を造っています。', '目標', 'blue'], ['大聖堂を建てています。', '目的', 'purple']];
  var VP_F = ids('ld1-vp-f', VP_N);
  var vpLos = function (a, flags) {
    flags.forEach(function (v, k) {
      a.text('ld1-vp-q' + k, v ? '✓ 言える' : '? 自信がない');
      tone(a, 'ld1-vp-q' + k, v ? 'green' : 'amber');
      mood(a, 'ld1-vp-f' + k, v ? 'hap' : null);
    });
  };
  var vpBar = function (k, label, n, t) {
    return '<div class="ld1-brow" id="ld1-vp-r' + k + '"><span>' + label + '</span><div class="ld1-track"><i class="' + t + '" style="width:' + vpPct(n) + '%"></i></div><b>' + n + ' / ' + VP_N + '</b></div>';
  };
  S.push({
    level: 'core', id: 'vision-purpose', title: 'ビジョンと目的', pillar: '方向性', file: 'vision-purpose.md',
    tag: 'チームに<b>理由</b>と、目指す先の明確な<b>姿</b>を示し、日々の仕事に意味を持たせます。',
    code: vpCode.join('\n'),
    html:
      I('ld1-vp-strip', 150, 34, '3 人の職人に同じ質問：<b>「何をしているのですか？」</b>', { w: 500, cls: 'ld1-strip hidden' }) +
      VP_SC.map(function (s, k) {
        return bub('ld1-vp-b' + k, 66 + k * 240, 118, 190, 'bl', s[2]) +
          fig('ld1-vp-s' + k, 128 + k * 240, 214, '職人 ' + (k + 1), '石工', 'gray') +
          I('ld1-vp-g' + k, 100 + k * 240, 326, '→ ' + s[1], { w: 120, cls: 'ld1-tag ' + s[2] + ' hidden' });
      }).join('') +
      /* three layers */
      I('ld1-vp-circ', 24, 48, '<div class="ld1-ring ld1-r2" id="ld1-vp-c2"><span>計画<br>何を · 今年</span>' +
        '<div class="ld1-ring ld1-r1" id="ld1-vp-c1"><span>ビジョン<br>どこへ · 2〜5 年</span>' +
        '<div class="ld1-ring ld1-r0" id="ld1-vp-c0"><span>目的<br>なぜ</span></div></div></div>', { w: 286, h: 286, cls: 'ld1-circ hidden' }) +
      I('ld1-vp-card', 330, 48, '<div class="hd">ShopCo サポート · 私たちの方向性</div>' +
        '<div class="ld1-vrow purple" id="ld1-vp-v0"><small>目的 · なぜ</small>' + VP_PURPOSE + '</div>' +
        '<div class="ld1-vrow blue" id="ld1-vp-v1"><small>ビジョン · どこへ</small>' + VP_VISION + ' <span class="chip green">' + VP_WORDS + ' 語</span></div>' +
        '<div class="ld1-vrow green" id="ld1-vp-v2"><small>計画 · 何を</small>' + VP_PLAN + '</div>', { w: 450, cls: 'card gray hidden' }) +
      /* draft A vs draft B */
      I('ld1-vp-tbl', 30, 48, '<table class="ld1-tbl"><thead><tr><th></th>' +
        '<th class="red">案 A<br><span>「世界一のサポートチームになる。」</span></th>' +
        '<th class="green">案 B<br><span>“' + VP_VISION + '”</span></th></tr></thead><tbody>' +
        VP_CRIT.map(function (c, k) {
          return '<tr id="ld1-vp-k' + k + '"><td>' + c[0] + '</td><td>' + (c[1] ? '✓' : '✗') + '</td><td>' + (c[2] ? '✓' : '✗') + '</td></tr>';
        }).join('') +
        '<tr class="ld1-tot" id="ld1-vp-tot"><td>スコア</td><td>' + VP_SA + ' / ' + VP_CRIT.length + '</td><td>' + VP_SB + ' / ' + VP_CRIT.length + '</td></tr>' +
        '</tbody></table>', { w: 740, cls: 'card gray hidden' }) +
      /* make it stick + line of sight */
      I('ld1-vp-stick', 30, 44, '<div class="hd">定着させる</div>' +
        li('<b>一緒に書く：</b>1 時間のチームワークショップで、全員が草案を編集') +
        li('<b>繰り返す：</b>チーム会議、ダッシュボードの見出し、1on1、オンボーディング') +
        li('<b>判断に使う：</b>「これでお客様はもっと早く本当の答えを得られるか？」'), { w: 740, cls: 'card purple hidden' }) +
      I('ld1-vp-los', 150, 44, '<div class="hd">「あなたの仕事がビジョンにどう役立つか、言えますか？」</div>' +
        vpBar(0, '変更前', VP_NB, 'amber') + vpBar(1, '3 か月後', VP_NA, 'green'), { w: 500, cls: 'card gray hidden' }) +
      VP_TEAM.map(function (p, k) {
        return fig('ld1-vp-f' + k, 112 + k * 130, 266, p[0], p[1], p[2]) +
          I('ld1-vp-q' + k, 84 + k * 130, 226, '', { w: 120, cls: 'ld1-tag amber hidden' });
      }).join('') +
      moral('ld1-vp-moral', '「なぜ」から始め、姿を描き、全員が言えるまで繰り返す'),
    steps: [
      { line: vpAt('# ビジョンと目的（パーパス）', '人は理由を知ると'), say: '古いたとえ話です。旅人が 3 人の石工に同じ質問をします。<b>「何をしているのですか？」</b>', run: function (a) {
        a.show('ld1-vp-strip ' + ids('ld1-vp-s', 3));
      }, wait: 3200 },
      { line: vpAt('# 3 人の石工', '- 「石を切っている', '- 「壁を造っている', '- 「大聖堂を建てている'), say: '同じ仕事でも答えは 3 つ。<b>タスク</b>、<b>目標</b>、<b>目的</b>です。3 人目は、その石がなぜ大切かを知っています。', run: function (a) {
        VP_SC.forEach(function (s, k) {
          a.later(600 * k, function () { talk(a, 'ld1-vp-b' + k, s[0]); a.show('ld1-vp-g' + k); });
        });
        a.later(1500, function () { tone(a, 'ld1-vp-s2', 'purple'); mood(a, 'ld1-vp-s2', 'hap'); a.add('ld1-vp-s2', 'glow'); });
      }, wait: 4000 },
      { line: vpAt('# 3 つの層', '- 目的：', '（Simon Sinek'), say: 'リーダーはチームに 3 つの層を示します。中心にあるのは<b>目的</b>：なぜ存在し、誰を助けるのか。「なぜ」から始めます。', run: function (a) {
        a.hide('ld1-vp-strip ' + ids('ld1-vp-s', 3) + ' ' + ids('ld1-vp-b', 3) + ' ' + ids('ld1-vp-g', 3));
        a.show('ld1-vp-circ ld1-vp-card'); a.add('ld1-vp-v1 ld1-vp-v2', 'ld1-off');
        a.add('ld1-vp-c0', 'ld1-lit'); a.flash('ld1-vp-v0');
      }, wait: 3600 },
      { line: vpAt('- ビジョン：'), say: '<b>ビジョン</b>：2〜5 年先の未来の明確な姿です。実現したかどうかを確かめられます。', run: function (a) {
        a.rm('ld1-vp-v1', 'ld1-off'); a.flash('ld1-vp-v1'); a.add('ld1-vp-c1', 'ld1-lit');
      }, wait: 3600 },
      { line: vpAt('- 計画：'), say: '<b>計画</b>：ビジョンに近づくために今年やることです。計画はよく変わりますが、目的はめったに変わりません。', run: function (a) {
        a.rm('ld1-vp-v2', 'ld1-off'); a.flash('ld1-vp-v2'); a.add('ld1-vp-c2', 'ld1-lit');
      }, wait: 3400 },
      { line: vpAt('# 良いビジョンとは', '- 目に浮かぶ姿', '- なぜ大切か', '- 期限がある', '- 覚えられるほど', '- 全員の日々の仕事'), say: 'ビジョンを 5 つの問いで確かめます。案 A は壮大に聞こえますが <b>' + VP_SA + ' / 5</b> 点、案 B は <b>' + VP_SB + ' / 5</b> 点です。', run: function (a) {
        a.hide('ld1-vp-circ ld1-vp-card'); a.show('ld1-vp-tbl');
        a.add(ids('ld1-vp-k', VP_CRIT.length) + ' ld1-vp-tot', 'ld1-dim');
        range(VP_CRIT.length).forEach(function (k) { a.later(350 * k, function () { a.rm('ld1-vp-k' + k, 'ld1-dim'); }); });
        a.later(350 * VP_CRIT.length, function () { a.rm('ld1-vp-tot', 'ld1-dim'); a.flash('ld1-vp-tot'); });
      }, wait: 4400 },
      { line: vpAt('# 定着させる', '- チームと一緒に書く', '- 繰り返し伝える', '- 意思決定に'), say: '壁に貼っただけのビジョンは何も生みません。<b>チームと一緒に書き</b>、何度も繰り返し、実際の意思決定に使います。', run: function (a) {
        a.hide('ld1-vp-tbl'); a.show('ld1-vp-stick ' + VP_F);
        range(VP_N - 1).forEach(function (k) { a.later(200 * k, function () { a.send('ld1-vp-f0', 'ld1-vp-f' + (k + 1), '★'); }); });
      }, wait: 3800 },
      { line: vpAt('# ライン・オブ・サイト', '- 一人ひとりが'), say: '本当のテストは<b>ライン・オブ・サイト</b>です。自分の仕事がどう役立つかを説明できたのは ' + VP_NB + ' / ' + VP_N + ' 人でした。3 か月後には ' + VP_NA + ' / ' + VP_N + '人になりました。Sam はまだ新人なので、続けていきます。', run: function (a) {
        a.hide('ld1-vp-stick'); a.show('ld1-vp-los ' + ids('ld1-vp-q', VP_N));
        a.add('ld1-vp-r1', 'ld1-off'); vpLos(a, VP_BEFORE);
        a.later(1400, function () { a.rm('ld1-vp-r1', 'ld1-off'); a.flash('ld1-vp-r1'); vpLos(a, VP_AFTER); });
      }, wait: 4400 },
      { say: '<b>「なぜ」から始め</b>、明確な姿を描き、全員が自分の言葉で言えるまで繰り返しましょう。', run: function (a) {
        a.show('ld1-vp-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 3. Setting Direction with OKRs ======================= */
  var okCode = [
    '# OKR で方向を定める',
    'Objectives and Key Results（目標と主要な成果）',
    '（Andy Grove／Intel、のちに John Doerr）',
    '',
    '# 目標：どこへ向かいたいか',
    '- 定性的で、意欲をかき立てる',
    '- ビジョンにつながる',
    '',
    '# 主要な成果：達成をどう確かめるか',
    '- 目標 1 つにつき 2〜5 個',
    '- 測定可能：期日までに X から Y へ',
    '- タスクではなく成果',
    '',
    '# イニシアチブ：試してみる施策',
    '- KR を動かすはずのプロジェクト',
    '',
    '# 四半期の間',
    '- 毎週のチェックイン：進捗 + 確信度',
    '- 変えるのはイニシアチブ。目標は変えない',
    '',
    '# 採点：0.0〜1.0',
    '- スコア = (実績 − 開始値) ÷ (目標値 − 開始値)',
    '- ストレッチ目標：0.7 前後が健全',
    '- いつも 1.0？目標が安全すぎるかもしれない',
    '',
    '# 健全に保つ',
    '- 目標は少なく：長いリストより集中',
    '- 多くはボトムアップで設定（トップダウンだけにしない）',
    '- スコアと報酬を切り離す'
  ];
  var okAt = finder(okCode, 'okrs');
  /* key results: [name, start, target, week-6 value, end value, unit, confidence at week 6] */
  var OK_KR = [
    ['初回返信時間', 9, 1, 5, 2.6, ' h', 'high'],
    ['顧客満足度', 80, 90, 83, 87, '%', 'medium'],
    ['FAQ で解決した質問', 10, 30, 12, 22, '%', 'low']
  ];
  var r1 = function (x) { return Math.round(x * 10) / 10; };
  var okScore = function (kr, v) { return r1((v - kr[1]) / (kr[2] - kr[1])); };
  var OK_MID = OK_KR.map(function (kr) { return okScore(kr, kr[3]); });
  var OK_END = OK_KR.map(function (kr) { return okScore(kr, kr[4]); });
  var OK_AVG = r1(sum(OK_END) / OK_END.length);
  (function () {
    var want = [[0.5, 0.3, 0.1], [0.8, 0.7, 0.6]];
    [OK_MID, OK_END].forEach(function (got, g) { got.forEach(function (v, k) { if (Math.abs(v - want[g][k]) > 1e-9) throw new Error('okrs: data'); }); });
    if (Math.abs(OK_AVG - 0.7) > 1e-9) throw new Error('okrs: data');
  })();
  var f1 = function (x) { return x.toFixed(1); };
  var CONF = { high: 'green', medium: 'amber', low: 'red' };
  var OK_IN = [['ライブチャットの試行', 'KR1'], ['FAQ ライブラリ：50 件の回答', 'KR3'], ['返信テンプレート + コーチング', 'KR1 · KR2']];
  var okBars = function (a, vals, scores) {
    OK_KR.forEach(function (kr, k) {
      a.css('ld1-ok-b' + k, 'width', (vals ? Math.max(0, scores[k]) * 100 : 0) + '%');
      a.text('ld1-ok-s' + k, vals ? f1(scores[k]) : '–');
      a.text('ld1-ok-n' + k, vals ? '現在 ' + vals[k] + kr[5] : '');
    });
  };
  var okSide = function (a, html, t) { a.text('ld1-ok-side', html); tone(a, 'ld1-ok-side', t); a.show('ld1-ok-side'); a.flash('ld1-ok-side'); };
  var okChips = function (a, list) {
    a.text('ld1-ok-chips', list.map(function (c) { return '<span class="chip ' + c[1] + '">' + c[0] + '</span>'; }).join(' '));
    a.show('ld1-ok-chips');
  };
  /* the 0–1 scale with the average marker */
  var okScale = '<div class="hd">スコアの読み方</div><div class="ld1-scale"><i class="red" style="width:40%"></i><i class="amber" style="width:20%"></i>' +
    '<i class="green" style="width:20%"></i><i class="blue" style="width:20%"></i><em style="left:' + (OK_AVG * 100) + '%"></em></div>' +
    '<div class="ld1-sclab"><span>0.0</span><span>0.5</span><span>1.0</span></div>' +
    li('<b>' + f1(OK_AVG) + '</b> 私たちのスコア：健全なストレッチ', 'ld1-yes') +
    li('0.4 未満：原因を学び、考え直す') + li('いつも 1.0：次はもっと高く狙う');
  S.push({
    level: 'core', id: 'okrs', title: 'OKR で方向を定める', pillar: '目標', file: 'okrs.md',
    tag: 'ビジョンを 1 つの<b>目標</b>と、測定可能な少数の<b>主要な成果</b>に落とし込み、毎週チェックインします。',
    code: okCode.join('\n'),
    html:
      I('ld1-ok-obj', 30, 44, '', { w: 740, cls: 'card purple ld1-obj hidden' }) +
      I('ld1-ok-krs', 30, 150, '<div class="hd">主要な成果 · 2027 年 Q1（13 週間）</div>' + OK_KR.map(function (kr, k) {
        return '<div class="ld1-kr" id="ld1-ok-k' + k + '"><i>KR' + (k + 1) + '</i><div><b>' + kr[0] + '</b><small>' + kr[1] + kr[5] + ' → ' + kr[2] + kr[5] + '</small></div>' +
          '<div class="ld1-krb"><div class="ld1-track"><i class="blue" id="ld1-ok-b' + k + '"></i></div><small id="ld1-ok-n' + k + '"></small></div><strong id="ld1-ok-s' + k + '">–</strong></div>';
      }).join(''), { w: 470, cls: 'card blue hidden' }) +
      I('ld1-ok-side', 520, 150, '', { w: 250, cls: 'card gray ld1-side hidden' }) +
      I('ld1-ok-chips', 30, 352, '', { w: 740, cls: 'ld1-chips hidden' }) +
      moral('ld1-ok-moral', '目標は少なく、成果で測り、毎週確認する'),
    steps: [
      { line: okAt('# OKR で方向', 'Objectives and Key', '（Andy Grove'), say: 'ビジョンは何年も先のものです。<b>OKR</b> はそれを今四半期に落とし込みます。1 つの<b>目標</b>と、到達したことを示す主要な成果です。', run: function (a) {
        a.text('ld1-ok-obj', '<div class="hd">OKR = Objectives and Key Results</div><div class="ld1-otxt">O：どこへ向かいたいか？ · KR：到達したことをどう確かめるか？</div>');
        a.show('ld1-ok-obj');
      }, wait: 3400 },
      { line: okAt('# 目標：', '- 定性的で', '- ビジョンにつながる'), say: 'Nadia のチームは、ビジョンにつながる<b>定性的で意欲をかき立てる</b>目標を書きます。', run: function (a) {
        a.text('ld1-ok-obj', '<div class="hd">目標 · 2027 年 Q1</div><div class="ld1-otxt">お客様が素早く助けを得て、大切にされていると感じる</div>' +
          '<small>↑ ビジョン：2029 年までに、どのチャネルでも 1 時間以内に本当の答えを</small>');
        a.flash('ld1-ok-obj');
        okChips(a, [['✓ 定性的', 'purple'], ['✓ 意欲をかき立てる', 'purple'], ['✓ ビジョンにつながる', 'purple']]);
      }, wait: 3600 },
      { line: okAt('# 主要な成果：', '- 目標 1 つにつき', '- 測定可能'), say: '次に<b>3 つの主要な成果</b>を設定します。どれも測定可能で、四半期末までに X から Y へ、という形です。', run: function (a) {
        a.show('ld1-ok-krs'); okBars(a, null);
        a.add(ids('ld1-ok-k', 3), 'ld1-dim');
        range(3).forEach(function (k) { a.later(350 * k, function () { a.rm('ld1-ok-k' + k, 'ld1-dim'); a.flash('ld1-ok-k' + k); }); });
        okChips(a, [['主要な成果 3 つ', 'blue'], ['X から → Y へ', 'blue'], ['Q1 末までに', 'blue']]);
      }, wait: 3800 },
      { line: okAt('- タスクではなく成果'), say: '「FAQ ページを公開する」は<b>タスク</b>です。やったかどうかだけで、お客様については何もわかりません。KR は<b>成果</b>です。', run: function (a) {
        a.hide('ld1-ok-chips');
        okSide(a, '<div class="hd">タスクではなく成果</div>' + li('✗ 「FAQ ページを公開する」<br><small>タスク：完了したが、役に立った？</small>', 'ld1-no') +
          li('✓ KR3：FAQ で解決した質問<br><small>' + OK_KR[2][1] + '% → ' + OK_KR[2][2] + '%</small>', 'ld1-yes'), 'red');
        a.add('ld1-ok-k2', 'glow');
      }, wait: 3800 },
      { line: okAt('# イニシアチブ：', '- KR を動かす'), say: 'タスクは<b>イニシアチブ</b>になります。主要な成果を動かすためにチームが試す賭けです。', run: function (a) {
        a.rm('ld1-ok-k2', 'glow');
        okSide(a, '<div class="hd">イニシアチブ</div>' + OK_IN.map(function (n) { return li('<b>' + n[0] + '</b><br><small>→ ' + n[1] + '</small>'); }).join(''), 'green');
        a.later(400, function () { a.send('ld1-ok-side', 'ld1-ok-k0', '→'); a.send('ld1-ok-side', 'ld1-ok-k2', '→'); });
      }, wait: 3600 },
      { line: okAt('# 四半期の間', '- 毎週のチェックイン', '- 変えるのはイニシアチブ'), say: '第 6 週のチェックイン：進捗と<b>確信度</b>を確認します。KR3 が停滞しているので、チームは新しいイニシアチブを加えます。目標はそのままです。', run: function (a) {
        okBars(a, OK_KR.map(function (kr) { return kr[3]; }), OK_MID);
        okSide(a, '<div class="hd">第 6 週 / 13 週 · チェックイン</div>' + OK_KR.map(function (kr, k) {
          return li('KR' + (k + 1) + ' の確信度 <span class="chip ' + CONF[kr[6]] + '">' + kr[6] + '</span>');
        }).join('') + li('KR3 が低い → 新施策：ヘルプページに検索ボックス', 'ld1-yes'), 'amber');
      }, wait: 4200 },
      { line: okAt('# 採点：', '- スコア = (実績'), say: '四半期末：各 KR を 0.0〜1.0 で採点します。初回返信は 9 h → 2.6 h になりました：(2.6 − 9) ÷ (1 − 9) = <b>' + f1(OK_END[0]) + '</b>.', run: function (a) {
        okBars(a, OK_KR.map(function (kr) { return kr[4]; }), OK_END);
        okSide(a, '<div class="hd">採点</div><div class="ld1-f">(実績 − 開始値) ÷ (目標値 − 開始値)</div>' +
          OK_KR.map(function (kr, k) { return li('KR' + (k + 1) + ': (' + kr[4] + ' − ' + kr[1] + ') ÷ (' + kr[2] + ' − ' + kr[1] + ') = <b>' + f1(OK_END[k]) + '</b>'); }).join('') +
          li('平均：<b>' + f1(OK_AVG) + '</b>', 'ld1-yes'), 'blue');
      }, wait: 4400 },
      { line: okAt('- ストレッチ目標', '- いつも 1.0'), say: 'ストレッチ目標なら <b>0.7</b> 前後が健全です。毎回 1.0 を達成するなら、目標が安全すぎた可能性があります。', run: function (a) {
        okSide(a, okScale, 'green');
      }, wait: 4000 },
      { line: okAt('# 健全に保つ', '- 目標は少なく', '- 多くはボトムアップ', '- スコアと報酬'), say: 'OKR は<b>少なく</b>保ち、多くはチーム自身に書いてもらい、スコアは報酬と切り離します。そうすれば人は正直でいられます。', run: function (a) {
        okChips(a, [['✓ 目標は 1〜3 個', 'green'], ['✓ チームと一緒に書く', 'green'], ['✓ スコア ≠ ボーナス', 'green'], ['✓ 毎週のチェックイン', 'green']]);
      }, wait: 3800 },
      { say: '<b>目標は少なく</b>、成果で測り、毎週確認します。', run: function (a) {
        a.hide('ld1-ok-chips'); a.show('ld1-ok-moral');
      }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'leading-vs-managing': {
      facts: [
        ['Kotter による区別', 'John Kotter（「What Leaders Really Do」、1990 年）：マネジメントは複雑さに対処し、リーダーシップは変化に対処する'],
        ['マネジメント', '計画と予算策定、組織化と人員配置、統制と問題解決'],
        ['リーダーシップ', '方向を示す、人々の足並みをそろえる、動機づけ・鼓舞する'],
        ['別々の 2 人ではない', 'ほとんどの役割には両方が必要。配分は状況と変化のペースによって変わる'],
        ['Warren Bennis', 'よく引用される言葉：「マネージャーは物事を正しく行い、リーダーは正しいことを行う」']
      ],
      pitfalls: [
        'リーダーシップの方がマネジメントより「上」だと考える：マネジメントがなければ、良いアイデアは実現しません。',
        '以前の専門家の仕事にとどまる：難しいチケットをすべて自分で処理する新任リーダーには、リードする時間がありません。',
        '一人で方向を決めて発表する：自分も関わって形にした方向には、人はより早く足並みをそろえます。',
        '肩書きとリーダーシップを混同する：方向を示すことは誰にでもできます。肩書きが与えるのは権限だけです。'
      ],
      uses: [
        '新任チームリーダーの最初の数週間：仕事を回すことと方向を示すことのバランスを取る。',
        '1 週間の計画：報告書だけでなく、リードするための時間（1on1、方向づけ、変化への対応）を確保する。',
        '大きな変化が発表されたとき：「計画どおりか？」だけでなく「計画はまだ正しいか？」と問う。',
        '自分へのフィードバック：忙しいとき、どちらの面を避けているか？'
      ],
      interview: [
        { q: 'リーダーシップとマネジメントの違いは何ですか？', a: 'マネジメントは今日の秩序と成果を生み出します。計画、予算、役割、統制です。リーダーシップは変化を生み出します。方向性、その方向に足並みをそろえた人々、そしてそこへ向かう動機です。良いチームリーダーは両方を行い、変化が来たら配分を変えます。' },
        { q: '元のチームのリーダーに昇進しました。1 週間の過ごし方はどう変わりますか？', a: '自分の手を動かす仕事を減らし、チームに時間を使います。明確な計画と役割、定期的な 1on1、そして方向を示すための時間です。毎週カレンダーを確認し、仕事を回すだけでなく、リードする時間を確保します。' }
      ]
    },
    'vision-purpose': {
      facts: [
        ['目的', 'チームがなぜ存在し、誰に貢献するのか。何年も続く'],
        ['ビジョン', '具体的で明確な未来の姿。多くは 2〜5 年先で、実現したか確かめられるもの'],
        ['Collins & Porras', '「Built to Last」（1994 年）：基本理念（価値観 + 目的）と、思い描く未来'],
        ['「なぜ」から始める', 'Simon Sinek のゴールデンサークル：まず「なぜ」、次に「どうやって」、最後に「何を」を説明する'],
        ['Kotter のコミュニケーション論', 'リーダーはビジョンを伝える量が足りないことが多い。多くのチャネルで何度も繰り返す']
      ],
      pitfalls: [
        '姿の見えないスローガン：「最高を目指す」では判断の指針になりません。',
        '静かな部屋で一人でビジョンを書き、メールで発表する。',
        'キックオフで一度言ったきり、二度と言わない。',
        'リーダーが評価する行動と矛盾するビジョン：人はポスターではなく行動を信じます。'
      ],
      uses: [
        'チームのキックオフや、新任リーダーの最初の 1 か月。',
        'プロジェクトの選択：どちらがビジョンに近づけるか？',
        '採用とオンボーディング：チームが存在する理由を説明する。',
        '苦しい時期：仕事がなぜ大切かを思い出してもらう。'
      ],
      interview: [
        { q: '良いチームビジョンとは何ですか？', a: '確かめられる具体的な姿、なぜ大切かという理由、期限、覚えられる短さ、そして一人ひとりの日々の仕事との明確なつながりです。例：「2029 年までに、すべてのお客様がどのチャネルでも 1 時間以内に本当の答えを得られる」。' },
        { q: 'ビジョンが浸透したことは、どうすればわかりますか？', a: 'ライン・オブ・サイトです。自分の仕事がビジョンにどう役立つかを尋ねます。ほとんどの人が自分の言葉で説明でき、意思決定でもビジョンが参照されていれば、浸透しています。' }
      ]
    },
    'okrs': {
      facts: [
        ['OKR', 'Objectives and Key Results：Intel の Andy Grove が生み、John Doerr（「Measure What Matters」、2018 年）が広めた目標設定の手法'],
        ['目標', '定性的で、意欲をかき立て、期限がある。どこへ向かうかを示す'],
        ['主要な成果（Key Result）', '測定可能な成果。通常は目標 1 つにつき 2〜5 個。「期日までに X から Y へ」'],
        ['採点', '0.0〜1.0。ストレッチ目標では、多くのチームが 0.6〜0.7 程度を成功とみなす'],
        ['コミット型と野心的（アスピレーショナル）', 'コミット型 OKR は 1.0 に達するべき。野心的 OKR はストレッチ目標']
      ],
      pitfalls: [
        '成果ではなくタスクを主要な成果として書く（「FAQ ページを公開する」）。',
        'OKR が多すぎる：目標が 10 個では集中できません。',
        '1 月に OKR を設定し、次に見るのは 3 月。',
        'スコアをボーナスに直結させる：人は安全な目標を立て、正直でなくなります。'
      ],
      uses: [
        'ビジョンを今四半期の焦点に落とし込む。',
        '複数のチームを 1 つの会社目標にそろえる。',
        '毎週のチームチェックイン：進捗、確信度、何を変えるか。',
        '個人の目標：四半期ごとに目標 1 つと、測定可能な成果 3 つ。'
      ],
      interview: [
        { q: '主要な成果とタスクの違いは何ですか？', a: 'タスクは自分が行う作業です（「FAQ ページを公開する」）。主要な成果は測定可能な成果です（「FAQ で解決した質問：10% → 30%」）。タスクはイニシアチブとなり、主要な成果を動かそうとします。' },
        { q: 'あるチームが毎四半期、すべての OKR で 1.0 を達成しています。これは良いことですか？', a: '必ずしもそうではありません。ストレッチ目標なら 0.7 前後が健全で、いつも 1.0 なら目標が安全すぎる可能性があります。コミット型 OKR でない限り、もっと高い目標を目指すよう求めます。' }
      ]
    }
  });
})();
