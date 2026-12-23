/* How Human Behaviour Works — Intermediate lessons (level 'mid'):
 * choice architecture, the framing effect, how anchoring works, and the sunk cost trap.
 * Stage is 800 x 450 px; the right-hand panel is a NOTES panel (lang: 'notes').
 * Each step highlights the note line(s) it illustrates, looked up by text with `at`
 * (it throws if a looked-up line is missing, so notes and steps cannot drift apart).
 * Every number on stage comes from fixed data below, with a check that throws if it drifts.
 * Every step sets its end state directly (a.later runs immediately while fast-forwarding),
 * so a deep link lands on the same picture as live playback. CSS: intermediate.css (dbh-m-*). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var check = function (ok, msg) { if (!ok) throw new Error('behavior/intermediate: ' + msg); };
  var fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  /* pre('ca')('x y') -> 'dbh-m-ca-x dbh-m-ca-y' (ids only, never display text) */
  var pre = function (p) {
    return function (s) { return String(s).trim().split(/\s+/).map(function (k) { return 'dbh-m-' + p + '-' + k; }).join(' '); };
  };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  /* at('text a', 'text b') -> index (or array of indexes) of the first note line containing each text */
  var finder = function (lines, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error(name + ': note line not found');
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  /* a vertical bar that grows up from a baseline */
  var vbar = function (id, x, base, w, cls) { return I(id, x, base, '', { w: w, h: 0, cls: 'dbh-m-vbar ' + (cls || 'blue') + ' hidden' }); };
  var grow = function (a, id, x, base, h) { a.show(id); a.css(id, 'height', h + 'px'); a.move(id, x, base - h); };
  /* a horizontal meter row: track + value */
  var hbar = function (id) {
    return '<div class="dbh-m-hb"><span class="dbh-m-tr"><i id="' + id + '-v" style="width:0%"></i></span><b id="' + id + '-n">–</b></div>';
  };
  var setH = function (a, id, pct, label) { a.css(id + '-v', 'width', pct + '%'); a.set(id + '-n', label); };
  var FIG = '<svg viewBox="0 0 30 46" aria-hidden="true"><circle cx="15" cy="9" r="8"/><path d="M2 46 V33 a13 13 0 0 1 26 0 V46 Z"/></svg>';
  var person = function (id, x, y, w, cls) { return I(id, x, y, FIG, { w: w, h: Math.round(w * 46 / 30), cls: 'dbh-m-p ' + (cls || 'gray') }); };

  var S = [];

  /* ======================= 1. Choice architecture ======================= */
  var ca = pre('ca');
  var caCode = [
    '# 選択アーキテクチャ（Thaler & Sunstein、2008 年）',
    '- どんな選択肢も、何らかの形で示される',
    '- 中立なデザインは存在しない',
    '',
    '# ツール 1：デフォルト',
    '- オプトイン：加入には行動が必要 → 40% が加入',
    '- オプトアウト：脱退には行動が必要 → 90% が残る',
    '（Madrian & Shea 2001：米国の 1 社で 37% → 86%）',
    '',
    '# ツール 2：順序と位置',
    '- 先頭や目の高さにある品ほど選ばれやすい',
    '- 果物を先頭へ：選ばれる割合 18% → 34%',
    '',
    '# ツール 3：摩擦',
    '- ステップが 1 つ増えるごとに人が離脱（ここでは 20%）',
    '- 5 ステップ：1,000 → 328、1 ステップ：1,000 → 800',
    '',
    '# ツール 4：少なく明確な選択肢',
    '- ジャム 24 種：3% が購入、6 種：30% が購入',
    '（Iyengar & Lepper 2000、後の研究では結果がまちまち）',
    '',
    '# ナッジかスラッジか？',
    '- ナッジ：良い選択肢が簡単で、断る自由もある',
    '- スラッジ：本人の不利に働く摩擦',
    '- 検証：そのデザインを人前で説明できるか？'
  ];
  var caAt = finder(caCode, 'choice-architecture');
  var STAFF = 1000, DOT = 50, NDOT = STAFF / DOT;           /* 20 dots, each = 50 staff */
  var RATE = { optin: 0.40, optout: 0.90 };
  var JOIN = { i: Math.round(STAFF * RATE.optin), o: Math.round(STAFF * RATE.optout) };
  check(NDOT === 20 && JOIN.i === 400 && JOIN.o === 900, 'defaults');
  var POS = [34, 26, 22, 18];                                /* share of picks by counter position (illustrative) */
  var FOOD = [['🍎', 'フルーツ'], ['🥗', 'サラダ'], ['🍟', 'ポテト'], ['🍰', 'ケーキ']];
  var BEFORE = [3, 2, 1, 0];                                 /* slot of each food before; after: food k sits in slot k */
  var FRUIT = { was: POS[BEFORE[0]], now: POS[0] };
  check(POS[0] + POS[1] + POS[2] + POS[3] === 100 && FRUIT.was === 18 && FRUIT.now === 34, 'order');
  var KEEP = 0.8, NSTEP = 5;
  var FUN = [STAFF];
  for (var fk = 1; fk <= NSTEP; fk++) FUN.push(Math.round(STAFF * Math.pow(KEEP, fk)));
  var ONE = Math.round(STAFF * KEEP);
  check(FUN.join() === '1000,800,640,512,410,328' && ONE === 800, 'friction');
  var JAM = { many: 24, few: 6, buyMany: 3, buyFew: 30 };
  var caSlotX = function (k) { return 46 + k * 106; };
  var CA_BASE = 296, CA_PX = 3.6, CA_FH = 70;
  var caFunX = function (k) { return 150 + k * 52; };
  var CA_TABS = ['デフォルト', '順序', '摩擦', '選択肢を絞る'];
  var CA_SUM = [
    ['デフォルト', fmt(JOIN.i) + ' → ' + fmt(JOIN.o) + ' 人が加入'],
    ['順序', 'フルーツ ' + FRUIT.was + '% → ' + FRUIT.now + '%（選ばれる割合）'],
    ['摩擦', fmt(FUN[NSTEP]) + ' → ' + fmt(ONE) + ' 人が完了'],
    ['選択肢を絞る', JAM.buyMany + '% → ' + JAM.buyFew + '% が購入']
  ];
  var caDots = function (r) {
    return range(NDOT).map(function (k) {
      return I(ca('d' + r + '-' + k), 262 + (k % 10) * 20, (r ? 212 : 104) + Math.floor(k / 10) * 22, '', { w: 16, h: 16, cls: 'dbh-m-dot hidden' });
    }).join('');
  };
  var caDotIds = function (r) { return range(NDOT).map(function (k) { return ca('d' + r + '-' + k); }).join(' '); };
  var caFill = function (a, r, n) {
    range(NDOT).forEach(function (k) { if (k < n) a.add(ca('d' + r + '-' + k), 'dbh-m-in'); else a.rm(ca('d' + r + '-' + k), 'dbh-m-in'); });
  };
  var caJars = function (id, n, cols, x0, y0, gap) {
    return range(n).map(function (k) {
      return I(ca(id + k), x0 + (k % cols) * gap, y0 + Math.floor(k / cols) * gap, '', { w: 18, h: 22, cls: 'dbh-m-jar ' + ['red', 'amber', 'purple', 'green', 'blue'][k % 5] + ' hidden' });
    }).join('');
  };
  var G = [
    ca('intro'),
    ca('fa fb ra rb src1') + ' ' + caDotIds(0) + ' ' + caDotIds(1),
    ca('oh ocap') + ' ' + range(4).map(function (k) { return ca('pl' + k + ' b' + k + ' bl' + k + ' f' + k); }).join(' '),
    ca('fh f5l f1l fcap') + ' ' + range(NSTEP + 1).map(function (k) { return ca('u' + k + ' un' + k); }).join(' ') + ' ' + ca('w0 wn0 w1 wn1'),
    ca('jh jl0 jl1 jr0 jr1 jsrc') + ' ' + range(JAM.many).map(function (k) { return ca('jm' + k); }).join(' ') + ' ' +
      range(JAM.few).map(function (k) { return ca('jf' + k); }).join(' '),
    ca('nud slu q0 q1')
  ];
  var caGroup = function (a, g) { G.forEach(function (ids, k) { if (k !== g) a.hide(ids); }); };
  var caTab = function (a, k) {
    range(4).forEach(function (j) { tone(a, ca('t' + j), j === k ? 'blue' : 'gray'); if (j === k) a.add(ca('t' + j), 'dbh-m-on'); else a.rm(ca('t' + j), 'dbh-m-on'); });
  };
  var caSum = function (a, n) { range(4).forEach(function (k) { if (k < n) a.show(ca('s' + k)); else a.hide(ca('s' + k)); }); };

  S.push({
    level: 'mid', id: 'choice-architecture', title: '選択アーキテクチャ：デフォルト・順序・摩擦', pillar: '意思決定', file: 'choice-architecture.md',
    tag: '選択肢の<b>並べ方</b>（デフォルト、順序、ステップの数）で、人が選ぶものは変わります。',
    code: caCode.join('\n'),
    html:
      CA_TABS.map(function (t, k) { return I(ca('t' + k), 20 + k * 116, 48, t, { w: 108, cls: 'dbh-m-tab gray hidden' }); }).join('') +
      I(ca('panel'), 20, 88, '', { w: 460, h: 298, cls: 'region' }) +
      /* intro */
      I(ca('intro'), 40, 116, '<div class="hd">中立なデザインは存在しない</div>' +
        '<p class="dbh-m-p2">どのフォームにも、メニューにも、棚にも、最初の選択肢とデフォルトといくつかのステップがあります。</p>' +
        '<p class="dbh-m-p2">それを決めた人が<b>選択アーキテクト</b>です。多くの場合、それはあなたです。</p>' +
        '<div class="row"><span class="chip">📋 フォーム</span><span class="chip">🍽 メニュー</span><span class="chip">🛒 棚</span><span class="chip">📱 アプリ</span></div>',
        { w: 420, cls: 'card purple hidden' }) +
      /* tool 1: default */
      I(ca('fa'), 36, 104, '<span class="dbh-m-cb"></span><b>積立制度に加入する</b><small>オプトイン · チェックで加入</small>', { w: 210, cls: 'dbh-m-form gray hidden' }) +
      I(ca('fb'), 36, 212, '<span class="dbh-m-cb dbh-m-ck">✓</span><b>積立制度に加入済み</b><small>オプトアウト · チェックを外して脱退</small>', { w: 210, cls: 'dbh-m-form green hidden' }) +
      caDots(0) + caDots(1) +
      I(ca('ra'), 262, 152, '–', { w: 200, cls: 'dbh-m-txt hidden' }) +
      I(ca('rb'), 262, 260, '–', { w: 200, cls: 'dbh-m-txt hidden' }) +
      I(ca('src1'), 36, 304, '1 点 = ' + DOT + ' 人（Kestrel の社員 ' + fmt(STAFF) + ' 人中）<br>実際の研究：Madrian &amp; Shea 2001、37% → 86%', { w: 420, cls: 'dbh-m-cap hidden' }) +
      /* tool 2: order */
      I(ca('oh'), 36, 100, '<b>社員食堂のカウンター</b> · 位置ごとの選ばれる割合', { w: 420, cls: 'dbh-m-txt hidden' }) +
      range(4).map(function (k) {
        return I(ca('pl' + k), caSlotX(k), 126, ['1 番目 · 目の高さ', '2 番目', '3 番目', '4 番目'][k], { w: 90, cls: 'dbh-m-txt dbh-m-c hidden' }) +
          vbar(ca('b' + k), caSlotX(k) + 20, CA_BASE, 50, 'blue') +
          I(ca('bl' + k), caSlotX(k), CA_BASE - Math.round(POS[k] * CA_PX) - 22, POS[k] + '%', { w: 90, cls: 'dbh-m-txt dbh-m-c dbh-m-strong hidden' });
      }).join('') +
      FOOD.map(function (f, k) {
        return I(ca('f' + k), caSlotX(BEFORE[k]), CA_BASE + 8, f[0] + ' ' + f[1], { w: 90, h: 32, cls: 'dbh-m-food ' + (k ? 'gray' : 'green') + ' hidden' });
      }).join('') +
      I(ca('ocap'), 36, 348, '（割合は例示。食べ物ではなく位置が割合を決める）', { w: 420, cls: 'dbh-m-cap hidden' }) +
      /* tool 3: friction */
      I(ca('fh'), 36, 100, '<b>登録フォーム</b> · 各ステップで 80% が先へ進む（例示）', { w: 420, cls: 'dbh-m-txt hidden' }) +
      I(ca('f5l'), 36, 186, '5 ステップのフォーム', { w: 100, cls: 'dbh-m-txt dbh-m-strong hidden' }) +
      I(ca('f1l'), 36, 304, '1 クリックのフォーム', { w: 100, cls: 'dbh-m-txt dbh-m-strong hidden' }) +
      FUN.map(function (n, k) {
        return vbar(ca('u' + k), caFunX(k), 222, 36, k === NSTEP ? 'red' : 'amber') +
          I(ca('un' + k), caFunX(k) - 8, 226, fmt(n), { w: 52, cls: 'dbh-m-txt dbh-m-c hidden' });
      }).join('') +
      [STAFF, ONE].map(function (n, k) {
        return vbar(ca('w' + k), caFunX(k), 340, 36, k ? 'green' : 'amber') +
          I(ca('wn' + k), caFunX(k) - 8, 344, fmt(n), { w: 52, cls: 'dbh-m-txt dbh-m-c hidden' });
      }).join('') +
      I(ca('fcap'), 262, 300, '同じ人たち、ずっと少ないステップ', { w: 200, cls: 'dbh-m-cap hidden' }) +
      /* tool 4: fewer options */
      I(ca('jh'), 36, 100, '<b>試食スタンド</b> · 立ち止まった買い物客のうち、何人が買った？', { w: 430, cls: 'dbh-m-txt hidden' }) +
      caJars('jm', JAM.many, 6, 48, 134, 30) + caJars('jf', JAM.few, 3, 300, 148, 40) +
      I(ca('jl0'), 36, 262, JAM.many + ' 種類のジャム', { w: 190, cls: 'dbh-m-txt dbh-m-c hidden' }) +
      I(ca('jl1'), 262, 262, JAM.few + ' 種類のジャム', { w: 190, cls: 'dbh-m-txt dbh-m-c hidden' }) +
      I(ca('jr0'), 36, 282, JAM.buyMany + '% が購入', { w: 190, cls: 'dbh-m-big red hidden' }) +
      I(ca('jr1'), 262, 282, JAM.buyFew + '% が購入', { w: 190, cls: 'dbh-m-big green hidden' }) +
      I(ca('jsrc'), 36, 340, 'Iyengar &amp; Lepper 2000、後の研究では結果がまちまち', { w: 420, cls: 'dbh-m-cap hidden' }) +
      /* nudge vs sludge */
      I(ca('nud'), 36, 104, '<div class="hd">ナッジ ✓</div><p class="dbh-m-p2">自動加入で、1 クリックで脱退できる</p>' +
        '<p class="dbh-m-p2">果物が先頭で、ケーキも引き続き販売</p><p class="dbh-m-p2">明確なデフォルトのある短いフォーム</p>', { w: 206, cls: 'card green hidden' }) +
      I(ca('slu'), 258, 104, '<div class="hd">スラッジ ✗</div><p class="dbh-m-p2">無料体験だが、解約は電話でしかできない</p>' +
        '<p class="dbh-m-p2">オプトアウトが 4 ページ目に隠れている</p><p class="dbh-m-p2">返金に 6 つのフォームが必要</p>', { w: 206, cls: 'card red hidden' }) +
      I(ca('q0'), 36, 300, '❓ このデザインを人前で説明できますか？', { w: 428, cls: 'dbh-m-q hidden' }) +
      I(ca('q1'), 36, 340, '❓ もう一方の選択も簡単にできますか？', { w: 428, cls: 'dbh-m-q hidden' }) +
      /* summary card */
      I(ca('sum'), 500, 88, '<div class="hd">選択アーキテクトの道具箱</div>' +
        CA_SUM.map(function (s, k) { return '<div class="dbh-m-kv hidden" id="' + ca('s' + k) + '"><i>' + s[0] + '</i><b>' + s[1] + '</b></div>'; }).join(''),
        { w: 280, cls: 'card blue hidden' }) +
      moral(ca('moral'), '選択は必ず誰かがデザインしている：良い選択肢を簡単な選択肢にしよう'),
    steps: [
      { line: caAt('# 選択アーキテクチャ', '- どんな選択肢も', '- 中立なデザイン'), say: 'どんな選択肢も<b>何らかの形</b>で示されます。何かが先頭に来て、何かにチェックが入り、いくつかのステップが必要です。中立なデザインはありません。', run: function (a) {
        a.show(ca('t0 t1 t2 t3 sum intro')); caTab(a, -1); caSum(a, 0); caGroup(a, 0);
      }, wait: 3400 },
      { line: caAt('# ツール 1', '- オプトイン'), say: 'ツール 1 は<b>デフォルト</b>です。Kestrel は社員 ' + fmt(STAFF) + ' 人に、積立制度に加入するなら<b>チェックを入れる</b>よう求めます。加入したのは ' + fmt(JOIN.i) + ' 人だけです。', run: function (a) {
        caGroup(a, 1); a.hide(ca('intro')); caTab(a, 0); caSum(a, 0);
        a.show(ca('fa ra') + ' ' + caDotIds(0)); a.hide(ca('fb rb src1') + ' ' + caDotIds(1));
        caFill(a, 0, 0);
        range(JOIN.i / DOT).forEach(function (k) { a.later(200 + k * 120, function () { a.add(ca('d0-' + k), 'dbh-m-in'); }); });
        a.set(ca('ra'), '<b>' + fmt(JOIN.i) + '</b> / ' + fmt(STAFF) + ' 人が加入');
      }, wait: 3200 },
      { line: caAt('- オプトアウト', '（Madrian'), say: '同じ制度ですが、今度は<b>チェックを外さない限り加入</b>のままです。 ' + fmt(JOIN.o) + ' 人が残りました。誰も強制されていません。デフォルトが効いたのです。', run: function (a) {
        caGroup(a, 1); a.hide(ca('intro')); caTab(a, 0);
        a.show(ca('fa ra fb rb src1') + ' ' + caDotIds(0) + ' ' + caDotIds(1));
        caFill(a, 0, JOIN.i / DOT); caFill(a, 1, 0);
        a.set(ca('ra'), '<b>' + fmt(JOIN.i) + '</b> / ' + fmt(STAFF) + ' 人が加入');
        range(JOIN.o / DOT).forEach(function (k) { a.later(200 + k * 80, function () { a.add(ca('d1-' + k), 'dbh-m-in'); }); });
        a.set(ca('rb'), '<b>' + fmt(JOIN.o) + '</b> / ' + fmt(STAFF) + ' 人が残留');
        a.later(1400, function () { caSum(a, 1); a.flash(ca('s0')); });
      }, wait: 3600 },
      { line: caAt('# ツール 2', '- 先頭や目の高さ', '- 果物を先頭へ'), say: 'ツール 2 は<b>順序</b>です。社員食堂のカウンターでは、目の高さにある先頭の位置が選ばれる割合は ' + POS[0] + '% です。果物をそこへ移すと ' + FRUIT.was + '% → ' + FRUIT.now + '%.', run: function (a) {
        caGroup(a, 2); caTab(a, 1); caSum(a, 1);
        a.show(ca('oh ocap'));
        range(4).forEach(function (k) {
          a.show(ca('pl' + k + ' bl' + k + ' f' + k)); grow(a, ca('b' + k), caSlotX(k) + 20, CA_BASE, Math.round(POS[k] * CA_PX));
          a.move(ca('f' + k), caSlotX(BEFORE[k]), CA_BASE + 8);
        });
        a.later(1100, function () {
          range(4).forEach(function (k) { a.move(ca('f' + k), caSlotX(k), CA_BASE + 8); });
          a.add(ca('f0'), 'glow'); caSum(a, 2); a.flash(ca('s1'));
        });
      }, wait: 3800 },
      { line: caAt('# ツール 3', '- ステップが 1 つ増えるごとに'), say: 'ツール 3 は<b>摩擦</b>です。5 ステップのフォームは各ステップで 20% を失います。開始 ' + fmt(STAFF) + ' 人のうち、完了するのは <b>' + fmt(FUN[NSTEP]) + '</b> 人だけです。', run: function (a) {
        caGroup(a, 3); a.rm(ca('f0'), 'glow'); caTab(a, 2); caSum(a, 2);
        a.show(ca('fh f5l'));
        FUN.forEach(function (n, k) {
          a.later(k * 260, function () { grow(a, ca('u' + k), caFunX(k), 222, Math.round(n / STAFF * CA_FH)); a.show(ca('un' + k)); });
        });
      }, wait: 3600 },
      { line: caAt('- 5 ステップ：'), say: '<b>1 クリック</b>にすると ' + fmt(ONE) + ' 人が完了します。人は変わっていません。変わったのはステップの数です。', run: function (a) {
        caGroup(a, 3); caTab(a, 2);
        a.show(ca('fh f5l f1l fcap'));
        FUN.forEach(function (n, k) { grow(a, ca('u' + k), caFunX(k), 222, Math.round(n / STAFF * CA_FH)); a.show(ca('un' + k)); });
        [STAFF, ONE].forEach(function (n, k) {
          a.later(200 + k * 300, function () { grow(a, ca('w' + k), caFunX(k), 340, Math.round(n / STAFF * CA_FH)); a.show(ca('wn' + k)); });
        });
        a.later(900, function () { caSum(a, 3); a.flash(ca('s2')); });
      }, wait: 3400 },
      { line: caAt('# ツール 4', '- ジャム 24 種', '（Iyengar'), say: 'ツール 4 は<b>少なく明確な選択肢</b>です。ジャムを ' + JAM.many + ' 種類並べると ' + JAM.buyMany + '% が購入しました。並べる種類と購入率は ' + JAM.few + ', ' + JAM.buyFew + '% でした。選択肢が多すぎると、人は選べなくなることがあります。', run: function (a) {
        caGroup(a, 4); caTab(a, 3); caSum(a, 3);
        a.show(ca('jh jl0 jl1 jsrc'));
        range(JAM.many).forEach(function (k) { a.later(k * 30, function () { a.show(ca('jm' + k)); }); });
        range(JAM.few).forEach(function (k) { a.later(300 + k * 80, function () { a.show(ca('jf' + k)); }); });
        a.later(1000, function () { a.show(ca('jr0 jr1')); caSum(a, 4); a.flash(ca('s3')); });
      }, wait: 3800 },
      { line: caAt('# ナッジかスラッジか', '- ナッジ：', '- スラッジ：'), say: '同じツールが助けにも害にもなります。<b>ナッジ</b>は良い選択肢を簡単にし、選ぶ自由を残します。<b>スラッジ</b>はあなたの不利になる摩擦を加えます。', run: function (a) {
        caGroup(a, 5); caTab(a, -1); caSum(a, 4);
        a.show(ca('nud')); a.later(500, function () { a.show(ca('slu')); });
      }, wait: 3600 },
      { line: caAt('- 検証：'), say: '簡単な検証法：このデザインを<b>人前で説明できますか</b>？ そして、もう一方の選択も簡単にできますか？', run: function (a) {
        caGroup(a, 5); caTab(a, -1); caSum(a, 4);
        a.show(ca('nud slu q0'));
        a.later(500, function () { a.show(ca('q1')); });
        a.later(1000, function () { a.show(ca('moral')); });
      }, wait: 3800 }
    ]
  });

  /* ======================= 2. The framing effect ======================= */
  var fr = pre('fr');
  var frCode = [
    '# フレーミング効果（Tversky & Kahneman、1981 年）',
    '600 人に危険が迫る。対策を 1 つ選ぶ。',
    '',
    '# 利得フレーム（救われる命）',
    'A: 200 人が確実に助かる → 72% が A を選択',
    'B: 1/3 で 600 人全員が助かり、2/3 で誰も助からない → 28%',
    '',
    '# 損失フレーム（失われる命）',
    'C: 400 人が確実に死亡 → 22%',
    'D: 1/3 で誰も死なず、2/3 で全員死亡 → 78% が D を選択',
    '',
    '# 同じ事実、逆の選択',
    'A = C、B = D：平均すればどれも 200 人が助かる',
    '利得 → 安全策を取る、損失 → 賭けに出る',
    '',
    '# さらに 2 種類のフレーム',
    '- 属性：「脂肪 95% カット」vs「脂肪 5%」',
    '- ゴール：「年に $350 得する」vs「年に $350 損する」',
    '（属性とゴールの結果はここでは例示）',
    '',
    '# 自分を守る',
    '- 反転する：逆の言い方でも言ってみる',
    '- 両方の数を示す：200 人が助かり、400 人が死亡',
    '- 問う：何と比べて？'
  ];
  var frAt = finder(frCode, 'framing-effect');
  var N = 600, SURE = 200, P = 1 / 3;
  var EV = { A: SURE, B: Math.round(P * N), C: N - (N - SURE), D: Math.round(P * N) };
  var DIE = N - SURE;
  var PICK = { A: 72, B: 28, C: 22, D: 78 };                 /* Tversky & Kahneman (1981) */
  check(EV.A === 200 && EV.B === 200 && EV.C === 200 && EV.D === 200 && DIE === 400, 'expected values');
  check(PICK.A + PICK.B === 100 && PICK.C + PICK.D === 100, 'pick shares');
  var ATTR = { free: 95, fat: 5, rFree: 7.4, rFat: 5.1 };    /* ratings out of 10, illustrative */
  var GOAL = { usd: 350, gain: 41, loss: 57 };               /* % who insulate, illustrative */
  check(ATTR.free + ATTR.fat === 100, 'attribute');
  var frOpt = function (id, letter, text) {
    return '<div class="dbh-m-opt" id="' + fr(id) + '"><div class="dbh-m-ot">' + (letter ? '<b>' + letter + '</b>' : '') + '<span>' + text + '</span></div>' + hbar(fr(id)) + '</div>';
  };
  var frRows = ['gA', 'gB', 'lC', 'lD'];

  S.push({
    level: 'mid', id: 'framing-effect', title: 'フレーミング効果：同じ事実、違う選択', pillar: '意思決定', file: 'framing.md',
    tag: '同じ事実でも、<b>利得</b>として伝えるか<b>損失</b>として伝えるかで選択が変わります。フレームを反転する方法を学びましょう。',
    code: frCode.join('\n'),
    html:
      I(fr('ban'), 20, 48, '🦠 新しい病気で <b>' + N + '</b> 人が亡くなると予想されています。2 つの対策が提案されました。', { w: 760, cls: 'dbh-m-ban hidden' }) +
      I(fr('g'), 20, 98, '<div class="hd">フレーム 1 · 救われる命</div>' +
        frOpt('gA', 'A', SURE + ' 人が助かる') + frOpt('gB', 'B', '1/3 の確率で ' + N + ' 人全員が助かり、2/3 の確率で誰も助からない'), { w: 362, cls: 'card green hidden' }) +
      I(fr('l'), 418, 98, '<div class="hd">フレーム 2 · 失われる命</div>' +
        frOpt('lC', 'C', DIE + ' 人が死亡する') + frOpt('lD', 'D', '1/3 の確率で誰も死なず、2/3 の確率で全員 ' + N + ' 人が死亡する'), { w: 362, cls: 'card red hidden' }) +
      I(fr('e0'), 385, 148, '=', { w: 30, h: 30, cls: 'dbh-m-eq hidden' }) +
      I(fr('e1'), 385, 212, '=', { w: 30, h: 30, cls: 'dbh-m-eq hidden' }) +
      I(fr('ev'), 20, 286, '<div class="hd">救われる命の期待値</div><div class="row">' +
        '<span class="chip blue">A: ' + EV.A + '</span><span class="chip blue">B: 1/3 × ' + N + ' = ' + EV.B + '</span>' +
        '<span class="chip blue">C: ' + N + ' − ' + DIE + ' = ' + EV.C + '</span><span class="chip blue">D: 1/3 × ' + N + ' = ' + EV.D + '</span></div>',
        { w: 760, cls: 'card blue hidden' }) +
      I(fr('why'), 20, 286, '<div class="hd">理由：フレームが参照点を動かす</div><div class="row">' +
        '<span class="chip green">「助かる」→ 利得に感じる → 安全策（A）</span>' +
        '<span class="chip red">「死亡」→ 損失に感じる → 賭け（D）</span></div>', { w: 760, cls: 'card purple hidden' }) +
      I(fr('at'), 20, 98, '<div class="hd">属性フレーム · Rivo ヨーグルト</div>' +
        frOpt('a0', '', '“' + ATTR.free + '% 脂肪カット”') + frOpt('a1', '', '“' + ATTR.fat + '% 脂肪”') +
        '<div class="dbh-m-cap">どれくらい健康的？ 10 点満点の評価（例示）</div>', { w: 362, cls: 'card amber hidden' }) +
      I(fr('go'), 418, 98, '<div class="hd">ゴールフレーム · 断熱工事の案内状</div>' +
        frOpt('o0', '', '“断熱すると節約額 $' + GOAL.usd + ' / 年”') + frOpt('o1', '', '“見送ると損失額 $' + GOAL.usd + ' / 年”') +
        '<div class="dbh-m-cap">断熱する人の割合（例示）</div>', { w: 362, cls: 'card purple hidden' }) +
      I(fr('flip'), 20, 98, '<div class="hd">選ぶ前に、すべてのフレームを反転する</div>' +
        '<div class="dbh-m-flip"><span class="chip green">' + SURE + ' / ' + N + ' 人が助かる</span><i>⇄</i><span class="chip red">' + DIE + ' / ' + N + ' 人が死亡</span></div>' +
        '<div class="dbh-m-flip"><span class="chip green">' + ATTR.free + '% 脂肪カット</span><i>⇄</i><span class="chip red">' + ATTR.fat + '% 脂肪</span></div>' +
        '<div class="dbh-m-flip"><span class="chip green">節約 $' + GOAL.usd + ' / 年</span><i>⇄</i><span class="chip red">損失 $' + GOAL.usd + ' / 年</span></div>',
        { w: 760, cls: 'card blue hidden' }) +
      I(fr('def'), 20, 296, '<div class="hd">自分を守る</div><div class="row">' +
        '<span class="chip green">✓ 反転する</span><span class="chip green">✓ 両方の数を示す</span><span class="chip green">✓ 問う：何と比べて？</span></div>',
        { w: 760, cls: 'card green hidden' }) +
      moral(fr('moral'), '同じ事実でも、フレームが変われば選択も変わる：必ず逆の言い方もしてみよう'),
    steps: [
      { line: frAt('# フレーミング効果', '600 人に危険が迫る'), say: '古典的な実験です。ある病気で <b>' + N + '</b> 人が亡くなると予想されています。2 つの対策から 1 つを選ばなければなりません。', run: function (a) {
        a.show(fr('ban')); a.flash(fr('ban'));
      }, wait: 3000 },
      { line: frAt('# 利得フレーム', 'A: 200 人', 'B: 1/3 で'), say: '<b>救われる命</b>で伝えると、A は確実に ' + SURE + ' 人を救い、B は賭けです。<b>' + PICK.A + '%</b> が確実な A を選びました。', run: function (a) {
        a.show(fr('ban g'));
        a.later(500, function () { setH(a, fr('gA'), PICK.A, PICK.A + '%'); setH(a, fr('gB'), PICK.B, PICK.B + '%'); a.add(fr('gA'), 'dbh-m-win'); });
      }, wait: 3600 },
      { line: frAt('# 損失フレーム', 'C: 400 人', 'D: 1/3 で誰も'), say: '<b>失われる命</b>で伝えると、C は確実に ' + DIE + ' 人が亡くなり、D は賭けです。今度は <b>' + PICK.D + '%</b> が賭けの D を選びました。', run: function (a) {
        a.show(fr('ban g l'));
        setH(a, fr('gA'), PICK.A, PICK.A + '%'); setH(a, fr('gB'), PICK.B, PICK.B + '%'); a.add(fr('gA'), 'dbh-m-win');
        a.later(500, function () { setH(a, fr('lC'), PICK.C, PICK.C + '%'); setH(a, fr('lD'), PICK.D, PICK.D + '%'); a.add(fr('lD'), 'dbh-m-win'); });
      }, wait: 3600 },
      { line: frAt('# 同じ事実', 'A = C、B = D'), say: 'しかし A と C は<b>同じ結果</b>で、B と D も同じです。どの選択肢も平均 ' + EV.A + ' 人を救います。', run: function (a) {
        a.show(fr('ban g l'));
        a.later(300, function () { a.show(fr('e0')); }); a.later(700, function () { a.show(fr('e1')); });
        a.later(1100, function () { a.show(fr('ev')); });
      }, wait: 3600 },
      { line: frAt('利得 → 安全策を取る'), say: 'なぜでしょうか？「助かる」と言われると結果が<b>利得</b>に感じられ、利得では安全策を取ります。「死亡」と言われると<b>損失</b>に感じられ、確実な損失を避けようと賭けに出ます。', run: function (a) {
        a.show(fr('ban g l e0 e1')); a.hide(fr('ev')); a.show(fr('why'));
      }, wait: 4000 },
      { line: frAt('# さらに 2 種類', '- 属性：'), say: '<b>属性フレーミング</b>：同じヨーグルトでも「' + ATTR.free + '% 脂肪カット」と表示すると、「' + ATTR.fat + '% 脂肪」より健康的だと評価されます。', run: function (a) {
        a.hide(fr('g l e0 e1 ev why')); a.set(fr('ban'), 'さらに 2 種類のフレーム：ものをどう<b>表現する</b>か、選択で何を<b>得るか失うか</b>');
        a.show(fr('ban at'));
        a.later(400, function () { setH(a, fr('a0'), ATTR.rFree * 10, ATTR.rFree.toFixed(1)); setH(a, fr('a1'), ATTR.rFat * 10, ATTR.rFat.toFixed(1)); });
      }, wait: 3600 },
      { line: frAt('- ゴール：', '（属性とゴール'), say: '<b>ゴールフレーミング</b>：「年に $' + GOAL.usd + ' 損する」と伝えたほうが、「節約 $' + GOAL.usd + '」と伝えるよりも多くの人が断熱しました。同じ金額でも、損失のほうが大きく感じられます。', run: function (a) {
        a.hide(fr('g l e0 e1 ev why')); a.show(fr('ban at go'));
        setH(a, fr('a0'), ATTR.rFree * 10, ATTR.rFree.toFixed(1)); setH(a, fr('a1'), ATTR.rFat * 10, ATTR.rFat.toFixed(1));
        a.later(400, function () { setH(a, fr('o0'), GOAL.gain, GOAL.gain + '%'); setH(a, fr('o1'), GOAL.loss, GOAL.loss + '%'); });
      }, wait: 3800 },
      { line: frAt('# 自分を守る', '- 反転する', '- 両方の数を示す', '- 問う：何と比べて'), say: '自分を守るには、すべてのフレームを<b>反転</b>し、<b>両方の数</b>を示し、「何と比べて？」と問いましょう。', run: function (a) {
        a.hide(fr('g l e0 e1 ev why at go')); a.set(fr('ban'), '防御策：選ぶ<b>前に</b>両方の言い方をする');
        a.show(fr('ban flip')); a.later(600, function () { a.show(fr('def')); });
      }, wait: 3600 },
      { say: 'フレームは嘘ではありませんが、<b>選択</b>ではあります。人に向けて書くときは、両面を示して相手が判断できるようにしましょう。', run: function (a) {
        a.hide(fr('g l e0 e1 ev why at go')); a.show(fr('ban flip def moral'));
      }, wait: 3800 }
    ]
  });

  /* ======================= 3. Anchoring: how it works ======================= */
  var an = pre('an');
  var anCode = [
    '# アンカリング：その仕組み',
    'Hikari Volt の電動自転車、使用 2 年',
    '妥当な価格：約 $600–$900',
    '',
    '# アンカーと調整',
    '- Ana は「$1,600」を見る → $100 ずつ下げる',
    '- 最初の妥当な値で止まる：$900',
    '- Ben は「$200」を見る → 上げていく → $600 で止まる',
    '- 同じ自転車で $300 の差：調整が早く止まりすぎる',
    '（Epley & Gilovich 2006）',
    '',
    '# 選択的アクセシビリティ',
    '- アンカーが、それに合う理由を思い浮かばせる',
    '- 高い：「ほぼ未使用」、低い：「古いバッテリー」',
    '（Strack & Mussweiler 1997）',
    '',
    '# 最初の提示が取引のアンカーになる',
    '- 最初の提示 $1,200、対案 $700 → 合意 $950',
    '- 最初の提示 $900、対案 $700 → 合意 $800',
    '（単純な中間点モデル、Galinsky & Mussweiler 2001）',
    '',
    '# 防御策',
    '- 先に自分の見積もりを書く',
    '- 逆を考える：なぜ間違っている可能性があるか？',
    '- アンカーを置き直す：小さな歩み寄りではなく根拠で'
  ];
  var anAt = finder(anCode, 'anchoring');
  var LO = 600, HI = 900, STEP = 100, HIGH = 1600, LOW = 200;
  var adjust = function (v) {                                /* step toward the range; stop at the first plausible value */
    var out = [];
    while (v > HI) { v -= STEP; out.push(v); }
    while (v < LO) { v += STEP; out.push(v); }
    return out;
  };
  var TA = adjust(HIGH), TB = adjust(LOW);
  var FA = TA[TA.length - 1], FB = TB[TB.length - 1];
  check(TA.length === 7 && TB.length === 4 && FA === 900 && FB === 600 && FA - FB === 300, 'adjustment');
  var NEG = [{ open: 1200, counter: 700 }, { open: 900, counter: 700 }];
  NEG.forEach(function (d) { d.settle = (d.open + d.counter) / 2; });
  check(NEG[0].settle === 950 && NEG[1].settle === 800, 'negotiation');
  var xv = function (v) { return Math.round(60 + v * 0.38); }; /* $0..$1,800 → x 60..744 */
  var AXY = 170;
  var anTicks = range(7).map(function (k) { return k * 300; });
  var anMk = function (a, id, who, v) { a.move(an(id), xv(v) - 48, id === 'ma' ? 194 : 228); a.set(an(id), who + ': <b>$' + fmt(v) + '</b>'); };

  S.push({
    level: 'mid', id: 'anchoring', title: 'アンカリング：最初の数字が引っ張る仕組み', pillar: '思考', file: 'anchoring.md',
    tag: '人は最初に見た数字から出発し、<b>調整が足りない</b>ため、アンカーに見積もりが引きずられます。',
    code: anCode.join('\n'),
    html: svg(
      '<path class="dbh-m-axis" d="M 60 ' + AXY + ' L 780 ' + AXY + '"/>' +
      anTicks.map(function (v) { return '<path class="dbh-m-axis" d="M ' + xv(v) + ' ' + (AXY - 5) + ' L ' + xv(v) + ' ' + (AXY + 5) + '"/>'; }).join('')) +
      anTicks.map(function (v, k) { return I(an('tk' + k), xv(v) - 30, AXY + 8, '$' + fmt(v), { w: 60, cls: 'dbh-m-txt dbh-m-c dbh-m-tick' }); }).join('') +
      I(an('bike'), 20, 48, '🚲 <b>Hikari Volt の電動自転車</b> · 使用 2 年 · いくらの価値？', { w: 460, cls: 'dbh-m-ban' }) +
      I(an('band'), xv(LO), 128, '', { w: xv(HI) - xv(LO), h: AXY - 128, cls: 'dbh-m-band hidden' }) +
      I(an('bl'), xv(LO) - 30, 106, '妥当：$' + LO + '–$' + HI, { w: xv(HI) - xv(LO) + 60, cls: 'dbh-m-txt dbh-m-c dbh-m-strong hidden' }) +
      I(an('pa'), xv(HIGH) - 8, AXY - 8, '', { w: 16, h: 16, cls: 'dbh-m-pin amber hidden' }) +
      I(an('pal'), xv(HIGH) - 60, 132, '出品価格：$' + fmt(HIGH), { w: 120, cls: 'dbh-m-flag amber hidden' }) +
      I(an('pb'), xv(LOW) - 8, AXY - 8, '', { w: 16, h: 16, cls: 'dbh-m-pin amber hidden' }) +
      I(an('pbl'), xv(LOW) - 60, 132, '出品価格：$' + LOW, { w: 120, cls: 'dbh-m-flag amber hidden' }) +
      TA.map(function (v, k) { return I(an('ta' + k), xv(v) - 4, AXY - 4, '', { w: 8, h: 8, cls: 'dbh-m-trail blue hidden' }); }).join('') +
      TB.map(function (v, k) { return I(an('tb' + k), xv(v) - 4, AXY - 4, '', { w: 8, h: 8, cls: 'dbh-m-trail purple hidden' }); }).join('') +
      I(an('ma'), xv(HIGH) - 48, 194, 'Ana', { w: 96, cls: 'dbh-m-mk blue hidden' }) +
      I(an('mb'), xv(LOW) - 48, 228, 'Ben', { w: 96, cls: 'dbh-m-mk purple hidden' }) +
      I(an('gap'), 20, 268, '<div class="hd">同じ自転車で差は $' + (FA - FB) + '</div>' +
        '<p class="dbh-m-p2">Ana は妥当な範囲の<b>上端</b>で、Ben は<b>下端</b>で止まりました。</p>' +
        '<p class="dbh-m-p2">調整は、よさそうに感じる最初の値で止まります。</p>', { w: 370, cls: 'card amber hidden' }) +
      I(an('acc'), 410, 268, '<div class="hd">選択的アクセシビリティ</div>' +
        '<div class="row"><span class="chip blue">Ana：ほぼ未使用</span><span class="chip blue">一流ブランド</span></div>' +
        '<div class="row"><span class="chip purple">Ben：古いバッテリー</span><span class="chip purple">フレームに傷</span></div>', { w: 370, cls: 'card purple hidden' }) +
      I(an('neg'), 20, 268, '<div class="hd">最初の提示が取引のアンカーになる（単純な中間点モデル）</div>' +
        NEG.map(function (d, k) {
          return '<div class="dbh-m-deal" id="' + an('n' + k) + '"><span class="chip amber">売り手の提示 $' + fmt(d.open) + '</span><i>→</i>' +
            '<span class="chip blue">買い手の対案 $' + d.counter + '</span><i>→</i><span class="chip ' + (k ? 'green' : 'red') + '">合意 $' + d.settle + '</span></div>';
        }).join(''), { w: 760, cls: 'card gray hidden' }) +
      I(an('def'), 20, 268, '<div class="hd">防御策</div><div class="row">' +
        '<span class="chip green">✓ 先に自分の見積もりを書く</span><span class="chip green">✓ 逆を考える</span>' +
        '<span class="chip green">✓ 根拠でアンカーを置き直す</span></div>', { w: 760, cls: 'card green hidden' }) +
      moral(an('moral'), '最初の数字は磁石：相手の数字を見る前に、自分のアンカーを置こう'),
    steps: [
      { line: anAt('# アンカリング：', 'Hikari Volt', '妥当な価格'), say: 'この中古の電動自転車はいくらの価値があるでしょう？ 自転車に詳しい人なら、だいたい <b>$' + LO + '–$' + HI + '</b>.', run: function (a) {
        a.show(an('band bl')); a.flash(an('band'));
      }, wait: 3200 },
      { line: anAt('- Ana は'), say: 'Ana は最初に <b>$' + fmt(HIGH) + '</b> の出品を見ます。そこから出発し、<b>$' + STEP + '</b> ずつ下げていきます。', run: function (a) {
        a.show(an('band bl pa pal ma')); anMk(a, 'ma', 'Ana', HIGH); a.flash(an('pal'));
      }, wait: 3200 },
      { line: anAt('- 最初の妥当な値で止まる'), say: '妥当に思える最初の値で止まります：<b>$' + FA + '</b>、範囲の上端です。', run: function (a) {
        a.show(an('band bl pa pal ma'));
        TA.forEach(function (v, k) { a.later(150 + k * 260, function () { a.show(an('ta' + k)); anMk(a, 'ma', 'Ana', v); }); });
      }, wait: 3600 },
      { line: anAt('- Ben は'), say: 'Ben は最初に <b>$' + LOW + '</b> を見ます。値を上げていき、下端で止まります：<b>$' + FB + '</b>.', run: function (a) {
        a.show(an('band bl pa pal ma pb pbl mb') + ' ' + TA.map(function (v, k) { return an('ta' + k); }).join(' ')); anMk(a, 'ma', 'Ana', FA); anMk(a, 'mb', 'Ben', LOW);
        TB.forEach(function (v, k) { a.later(300 + k * 300, function () { a.show(an('tb' + k)); anMk(a, 'mb', 'Ben', v); }); });
      }, wait: 3600 },
      { line: anAt('- 同じ自転車', '（Epley'), say: '同じ自転車なのに <b>$' + (FA - FB) + ' の差</b>。どちらも調整しましたが、足りませんでした。それぞれ自分のアンカーに近い端で止まったのです。', run: function (a) {
        a.show(an('gap')); a.add(an('ma mb'), 'glow');
      }, wait: 3400 },
      { line: anAt('# 選択的アクセシビリティ', '- アンカーが', '- 高い：'), say: 'アンカーは<b>何が頭に浮かぶか</b>も変えます。高い価格は良い理由を、低い価格は欠点を思い出させます。', run: function (a) {
        a.rm(an('ma mb'), 'glow'); a.show(an('gap acc'));
      }, wait: 3600 },
      { line: anAt('# 最初の提示', '- 最初の提示 $1,200', '- 最初の提示 $900'), say: '取引では<b>最初の提示</b>がアンカーです。買い手も対案も同じなのに、$' + fmt(NEG[0].open) + ' で始めると合意額が $' + (NEG[0].settle - NEG[1].settle) + ' 高くなります。', run: function (a) {
        a.hide(an('gap acc')); a.show(an('neg'));
      }, wait: 3800 },
      { line: anAt('# 防御策', '- 先に自分の見積もり', '- 逆を考える', '- アンカーを置き直す'), say: '防御策：<b>先に自分の見積もり</b>を書き、アンカーが間違っている理由を挙げ、小さな歩み寄りではなく根拠のある数字で答えましょう。', run: function (a) {
        a.hide(an('gap acc neg')); a.show(an('def'));
      }, wait: 3800 },
      { say: '数字は見なかったことにはできませんが、見る前に<b>自分の数字を決める</b>ことはできます。', run: function (a) {
        a.hide(an('gap acc neg')); a.show(an('def moral'));
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. The sunk cost trap ======================= */
  var sc = pre('sc');
  var scCode = [
    '# サンクコストの罠',
    'Sunk cost: money, time or effort already spent',
    'that you cannot get back, whatever you do next',
    '',
    '# Kestrel の Orbit アプリ',
    '- これまでの支出：$80k（計画の 2/3）',
    '- 完成まで：あと $40k → 価値は $30k',
    '- 別案：Beacon アプリ、$40k → 価値は $70k',
    '- 「$80k も使ったのに、今さらやめられない！」',
    '',
    '# 前だけを見る',
    '- $80k はどちらの未来でも戻らない',
    '- 続行：30 − 40 = −$10k',
    '- 切り替え：70 − 40 = +$30k',
    '（$80k を含めても：−90 vs −50、差は同じ）',
    '',
    '# なぜ罠にはまるのか',
    '- 損失回避：損切りが負けのように感じる',
    '- 自己正当化：「自分が選んだのだから」',
    '- 無駄の回避と「もうすぐ完成」という感覚',
    '',
    '# 対策',
    '- 問う：今日ゼロから始めるなら、出資するか？',
    '- 始める前に撤退ルールを決める',
    '- 過去の支出は情報であって、理由ではない'
  ];
  var scAt = finder(scCode, 'sunk-cost');
  var SPENT = 80, NEED = 40, OVAL = 30, BCOST = 40, BVAL = 70;
  var DONE = Math.round(100 * SPENT / (SPENT + NEED));
  var NET = { c: OVAL - NEED, s: BVAL - BCOST };
  var ALL = { c: -SPENT + NET.c, s: -SPENT + NET.s };
  check(DONE === 67 && NET.c === -10 && NET.s === 30 && ALL.c === -90 && ALL.s === -50 && NET.s - NET.c === ALL.s - ALL.c, 'sunk numbers');
  var k$ = function (n) { return (n < 0 ? '−' : '') + '$' + Math.abs(n) + 'k'; };
  var sg$ = function (n) { return (n > 0 ? '+' : '') + k$(n); };
  var BAR = { x: 40, w: 420 };
  var SPW = Math.round(BAR.w * SPENT / (SPENT + NEED));
  var NOWX = BAR.x + SPW;
  var scCell = function (r, c) { return '<span class="dbh-m-cell" id="' + sc('c' + r + c) + '">–</span>'; };
  var SC_WHY = ['損失回避', '自己正当化', '浪費回避', '「もうすぐ完成」'];
  var SC_FIX = ['今日始めるなら？', '撤退ルールを先に決める', '新しい目で見直す', '過去の支出 = 情報'];

  S.push({
    level: 'mid', id: 'sunk-cost', title: 'サンクコストの罠', pillar: '意思決定', file: 'sunk-cost.md',
    tag: '使ったお金はどちらを選んでも戻らないので、良い判断は<b>未来</b>だけを比べます。',
    code: scCode.join('\n'),
    html: I(sc('proj'), 20, 48, '<div class="hd">Orbit アプリ · Kestrel Logistics</div>', { w: 460, h: 128, cls: 'card gray' }) +
      svg(wire(sc('now'), 'M ' + NOWX + ' 84 L ' + NOWX + ' 130', { marker: 'none', cls: 'dbh-m-now' })) +
      I(sc('track'), BAR.x, 92, '', { w: BAR.w, h: 30, cls: 'dbh-m-btrack' }) +
      I(sc('sp'), BAR.x, 92, '<span>$' + SPENT + 'k 支出済み</span>', { w: 0, h: 30, cls: 'dbh-m-spent' }) +
      I(sc('rem'), NOWX, 92, '<span>$' + NEED + 'k 残り</span>', { w: BAR.w - SPW, h: 30, cls: 'dbh-m-rem hidden' }) +
      I(sc('nl'), NOWX + 6, 124, 'now', { w: 60, cls: 'dbh-m-txt dbh-m-strong hidden' }) +
      I(sc('pct'), 40, 150, '–', { w: 260, cls: 'dbh-m-txt' }) +
      I(sc('say'), 500, 48, '「$' + SPENT + 'k も使ったんだ。今さらやめられない！」', { w: 280, cls: 'dbh-m-bub red hidden' }) +
      range(3).map(function (k) { return person(sc('p' + k), 590 + k * 36, 112, 26, 'gray'); }).join('') +
      I(sc('tbl'), 20, 190, '<div class="dbh-m-tbl">' +
        '<span class="dbh-m-th">選択肢</span><span class="dbh-m-th">支出済み</span><span class="dbh-m-th">今後のコスト</span><span class="dbh-m-th">今後の価値</span><span class="dbh-m-th">今後の純額</span>' +
        '<span class="dbh-m-rh" id="' + sc('r0') + '">Orbit を続行</span>' + scCell(0, 0) + scCell(0, 1) + scCell(0, 2) + scCell(0, 3) +
        '<span class="dbh-m-rh" id="' + sc('r1') + '">Beacon に切り替え</span>' + scCell(1, 0) + scCell(1, 1) + scCell(1, 2) + scCell(1, 3) +
        '</div>', { w: 760, cls: 'card blue' }) +
      I(sc('note'), 20, 318, 'それでも $' + SPENT + 'k を含めると： ' + k$(ALL.c) + ' vs ' + k$(ALL.s) + '。差は変わらず $' + (NET.s - NET.c) + 'k.', { w: 760, cls: 'dbh-m-txt dbh-m-c hidden' }) +
      I(sc('why'), 20, 346, '<span class="chip red">理由：</span>' + SC_WHY.map(function (t, k) { return '<span class="chip amber hidden" id="' + sc('w' + k) + '">' + t + '</span>'; }).join(''),
        { w: 760, cls: 'dbh-m-chips hidden' }) +
      I(sc('fix'), 20, 346, '<span class="chip green">対策：</span>' + SC_FIX.map(function (t, k) { return '<span class="chip green hidden" id="' + sc('x' + k) + '">' + t + '</span>'; }).join(''),
        { w: 760, cls: 'dbh-m-chips hidden' }) +
      moral(sc('moral'), '使ったものは戻らない：未来が一番良くなる選択をしよう'),
    steps: [
      { line: scAt('# サンクコストの罠', 'Sunk cost:', 'that you cannot', '- これまでの支出'), say: '<b>サンクコスト（埋没費用）</b>は、次に何をしても戻らない支出です。Kestrel は Orbit アプリにすでに <b>$' + SPENT + 'k</b> を使いました。計画の ' + DONE + '% です。', run: function (a) {
        a.css(sc('sp'), 'width', SPW + 'px'); a.set(sc('pct'), '<b>' + DONE + '%</b> 完了（計画比）');
      }, wait: 3400 },
      { line: scAt('- 完成まで'), say: '新しい事実：完成にはあと <b>$' + NEED + 'k</b> 必要で、市場調査によると Orbit の価値はわずか <b>$' + OVAL + 'k</b>.', run: function (a) {
        a.css(sc('sp'), 'width', SPW + 'px'); a.show(sc('rem'));
        a.set(sc('pct'), '<b>' + DONE + '%</b> 完了 · 完成しても価値は <b>$' + OVAL + 'k</b>');
        a.later(500, function () { a.set(sc('c01'), k$(NEED)); a.set(sc('c02'), k$(OVAL)); });
      }, wait: 3400 },
      { line: scAt('- 別案：Beacon'), say: '同じチームで代わりに <b>Beacon</b> を作ることもできます。開発費は $' + BCOST + 'k、価値は約 <b>$' + BVAL + 'k</b>.', run: function (a) {
        a.css(sc('sp'), 'width', SPW + 'px'); a.show(sc('rem'));
        a.text(sc('c01'), k$(NEED)); a.text(sc('c02'), k$(OVAL));
        a.later(300, function () { a.set(sc('c11'), k$(BCOST)); a.set(sc('c12'), k$(BVAL)); });
      }, wait: 3200 },
      { line: scAt('- 「$80k も使った'), say: 'チームの直感はこう言います。「$' + SPENT + 'k も使ったんだ。<b>今さらやめられない</b>！」すでに使ったお金が判断を引っ張っています。', run: function (a) {
        a.show(sc('say')); tone(a, sc('p0 p1 p2'), 'red'); a.flash(sc('say'), 'shake');
        a.set(sc('c00'), k$(SPENT)); a.add(sc('c00'), 'dbh-m-hot');
      }, wait: 3400 },
      { line: scAt('# 前だけを見る', '- $80k は'), say: '<b>今</b>の位置に線を引きます。続けても切り替えても、$' + SPENT + 'k は<b>すでに失われています</b>。両方の行に入っているので、選択肢の違いにはなりません。', run: function (a) {
        a.draw(sc('now')); a.show(sc('nl')); a.add(sc('sp'), 'dbh-m-gone'); a.rm(sc('c00'), 'dbh-m-hot');
        a.text(sc('c00'), k$(SPENT)); a.set(sc('c10'), k$(SPENT));
        a.later(600, function () { a.add(sc('c00 c10'), 'dbh-m-x'); });
      }, wait: 3800 },
      { line: scAt('- 続行：', '- 切り替え：', '（$80k を含めても'), say: '未来だけを比べます。続行は <b>' + sg$(NET.c) + '</b>、切り替えは <b>' + sg$(NET.s) + '</b> です。$' + SPENT + 'k を含めても、差は同じです。', run: function (a) {
        a.add(sc('c00 c10'), 'dbh-m-x');
        a.set(sc('c03'), sg$(NET.c)); tone(a, sc('c03'), 'red');
        a.later(400, function () { a.set(sc('c13'), sg$(NET.s)); tone(a, sc('c13'), 'green'); a.add(sc('r1'), 'dbh-m-best'); });
        a.later(900, function () { a.show(sc('note')); });
      }, wait: 4000 },
      { line: scAt('# なぜ罠にはまる', '- 損失回避', '- 自己正当化', '- 無駄の回避'), say: 'なぜやめるのはこれほど難しいのでしょう？ 損切りは<b>損失</b>に感じられ、過去の選択を<b>正当化</b>したくなり、<b>無駄</b>を嫌い、「もうすぐ完成」がゴールを近く感じさせるからです。', run: function (a) {
        a.hide(sc('fix')); a.show(sc('why'));
        range(4).forEach(function (k) { a.later(k * 280, function () { a.show(sc('w' + k)); }); });
      }, wait: 3800 },
      { line: scAt('# 対策', '- 問う：今日ゼロから始めるなら', '- 始める前に撤退ルール', '- 過去の支出'), say: '対策：「<b>今日ゼロから始めるなら</b>、これに出資するか？」と問い、始める前に<b>撤退ルール</b>を決め、新しい目で見てもらいましょう。過去の支出は情報であって、理由ではありません。', run: function (a) {
        a.hide(sc('why')); a.show(sc('fix'));
        range(4).forEach(function (k) { a.later(k * 280, function () { a.show(sc('x' + k)); }); });
      }, wait: 4000 },
      { say: 'Kestrel は「今日始めるなら」の問いを立て、<b>Beacon に切り替えます</b>。$' + SPENT + 'k はどちらにしても戻らなかったのです。', run: function (a) {
        a.hide(sc('why')); a.show(sc('fix') + ' ' + range(4).map(function (k) { return sc('x' + k); }).join(' '));
        tone(a, sc('say'), 'green'); a.set(sc('say'), '「今日始めるなら、Beacon に出資する」'); tone(a, sc('p0 p1 p2'), 'green');
        a.later(600, function () { a.show(sc('moral')); });
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'choice-architecture': {
      facts: [
        ['提唱者', 'Richard Thaler と Cass Sunstein の <i>Nudge</i>（2008 年）。Thaler は後に行動経済学の業績で 2017 年のノーベル経済学賞を受賞'],
        ['デフォルト', '単独で最も強力なツール。人がデフォルトに留まるのは、変える手間、「推奨」だという暗示、そして損失回避のため'],
        ['年金', 'Madrian &amp; Shea（2001 年）：米国のある企業で自動加入にしたところ、新入社員の制度加入率が約 37% から 86% に上昇'],
        ['順序効果', 'リストや投票用紙の先頭の項目、目の高さやレジ近くの商品ほど選ばれやすい'],
        ['EAST', '英国 Behavioural Insights Team のチェックリスト：Easy（簡単）、Attractive（魅力的）、Social（社会的）、Timely（タイムリー）にする']
      ],
      pitfalls: [
        '「デザインしなければ」人に影響を与えずに済むと考えること。そのまま残した配置も、やはりデザインです。',
        'スラッジ（隠れたオプトアウト、長い解約手続き）を使いながら、ナッジと呼ぶこと。',
        'どのナッジもどこでも効くと期待すること。再現研究での効果は、最初の研究より小さいことがよくあります。',
        '本人ではなく組織に都合のよいデフォルトを設定すること（例：高価なオプションに最初からチェックを入れておく）。'
      ],
      uses: [
        '人事：年金や研修に自動加入させ、簡単にオプトアウトできるようにする。',
        'プロダクトデザイン：最も役立つ選択肢を先頭に置き、それをデフォルトにする。',
        'フォーム：不要なステップや入力欄はすべて削る。',
        '私生活：自分のデフォルトを変える（机の上に水を置く、スマホを寝室の外に置く）。'
      ],
      interview: [
        { q: 'デフォルトは操作（manipulation）ですか？', a: 'それ自体は操作ではありません。何らかのデフォルトは避けられないからです。本人のためになり、簡単に変更でき、人前で喜んで説明できるなら、公正なナッジです。' },
        { q: 'デフォルトはなぜこれほど効くのですか？', a: '変えるには手間がかかり、デフォルトは推奨のように見え、そこから離れると何かを手放すように感じられるからです。' }
      ]
    },
    'framing-effect': {
      facts: [
        ['古典的研究', 'Tversky &amp; Kahneman（1981 年）の「アジアの疾病」問題：「助かる」フレームでは 72% が確実な選択肢を、「死亡」フレームでは 78% が賭けを選んだ'],
        ['3 つの種類', 'Levin、Schneider &amp; Gaeth（1998 年）：リスク選択フレーミング、属性フレーミング、ゴールフレーミング'],
        ['プロスペクト理論との関係', '利得では人はリスク回避的に、損失ではリスク追求的になる。どちらを感じるかをフレームが決める'],
        ['専門家も例外ではない', '研究では医師やマネージャーにもフレーミング効果が見られる。ただし訓練や数字の提示で弱まる'],
        ['自然頻度', '「600 人中 200 人が助かり、600 人中 400 人が死亡」と言えば両面が見え、効果が弱まる']
      ],
      pitfalls: [
        'フレーミングを嘘と同じに扱うこと。どちらのフレームも真実ですが、それぞれ一方の側に目を向けさせます。',
        '自分に都合のよい割合（「稼働率 95%」）だけを報告し、反対側（「年に 18 日停止」）を決して示さないこと。',
        '損失フレームが常に勝つと思い込むこと。ゴールフレーミングでは効くことが多いものの、結果はテーマや相手によって変わります。',
        '異なるフレームで表現された選択肢を比べること。例えば一方は「助かる」、もう一方は「死亡」で書かれている場合です。'
      ],
      uses: [
        '意思決定：比べる前に、すべての選択肢を同じフレームで言い直す。',
        '報告書の作成：両方の数を示す（「20 件中 3 件が失敗、17 件が合格」）。',
        '健康・安全のメッセージ：どのフレームが人の行動を促すかを検証し、誠実に使う。',
        '交渉：相手があなたの譲歩を「あなたの得」としてフレーミングしていないか気づく。'
      ],
      interview: [
        { q: '属性フレーミングとリスク選択フレーミングの違いは何ですか？', a: '属性フレーミングは、1 つの特徴を肯定的または否定的に表現します（「脂肪 95% カット」vs「脂肪 5%」）。リスク選択フレーミングは、リスクのある選択肢を利得か損失として表現し、人が取るリスクの大きさを変えます。' },
        { q: 'フレーミングから意思決定を守るにはどうしますか？', a: '各選択肢を両方の言い方で書き直し、両方の結果を数で示し、参照点は何か、つまり「何と比べて？」と問います。' }
      ]
    },
    'anchoring': {
      facts: [
        ['アンカーと調整', 'Tversky &amp; Kahneman（1974 年）：人はある値から出発して調整するが、たいてい調整が足りない'],
        ['調整が止まる理由', 'Epley &amp; Gilovich（2006 年）：人は妥当に思える最初の値で止まるため、範囲の端の近くに落ち着く'],
        ['選択的アクセシビリティ', 'Strack &amp; Mussweiler（1997 年）：アンカーを検討すると、それに合う事実が頭に浮かび、それが見積もりを形作る'],
        ['最初の提示', 'Galinsky &amp; Mussweiler（2001 年）：交渉では、最初の提示が最終価格を強く予測する'],
        ['精密なアンカー', 'Janiszewski &amp; Uy（2008 年）：$4,988 のような細かい数字は、切りのよい $5,000 より強く引っ張る']
      ],
      pitfalls: [
        'アンカリングを知っているから自分は影響されないと考えること。不動産業者や裁判官のような専門家にも見られます。',
        '最初の提示に対して、そこから少しだけ離れた数字で返すこと。それは相手のアンカーを受け入れることになります。',
        '自分の見積もりを作る前に、過去の見積もりや昨年の予算を読むこと。',
        '明らかにばかげたアンカーなら影響しないと信じること。ランダムな数字でも見積もりは引っ張られます。'
      ],
      uses: [
        '見積もり：グループで話す前に、各自が見積もりを書く（プランニングポーカーのように）。',
        '交渉：根拠のある自分の数字を用意し、状況に合えば先に提示する。',
        '採用と給与：候補者の現在の年収を聞く前に、給与レンジを決めておく。',
        '買い物：「通常価格」は無視し、自分にとっての価値を考える。'
      ],
      interview: [
        { q: 'アンカーからの調整が小さすぎるのはなぜですか？', a: '人はアンカーから離れていき、妥当に思える値に達するとそこで止まります。その地点は範囲の中央ではなく、アンカーに最も近い端です。' },
        { q: '最初の提示はこちらからすべきですか？', a: '価値をよく分かっているなら、多くの場合はそうです。アンカーを設定できるからです。よく分からないなら、まず質問をして、最初の提示が当てずっぽうにならないようにします。' }
      ]
    },
    'sunk-cost': {
      facts: [
        ['定義', 'すでに支払い済みで、次に何を決めても取り戻せないコスト'],
        ['コミットメントのエスカレーション', 'Staw（1976 年）：最初の決定を下した人は、そうでない人よりも、失敗しつつある方針にさらにお金をつぎ込んだ'],
        ['演劇のチケット', 'Arkes &amp; Blumer（1985 年）：シーズンチケットを定価で買った人は、割引を受けた人より多くの公演に足を運んだ'],
        ['コンコルドの誤謬', '採算が悪いと分かった後も長く資金が投じられ続けた英仏共同開発の旅客機に由来する呼び名'],
        ['常に誤謬とは限らない', 'やめることで実際に生じる将来のコスト（違約金、約束の破棄、評判）は、前向きな比較に含めるべき']
      ],
      pitfalls: [
        '残りの 10% が膨らみ続けているのに「90% 完了」と言うこと。',
        'プロジェクトを始めた本人だけに、続けるかどうかを決めさせること。',
        '実際の撤退コストを無視すること。それは将来のコストなので、必ず数えなければなりません。',
        'やめることを失敗と扱い、人々がそれを避けようと悪い知らせを隠すようになること。'
      ],
      uses: [
        'プロジェクトレビュー：各ゲートで「今日ゼロから始めるなら、これに出資するか？」と問う。',
        '中止の基準を事前に決める（例：コストが $X を超えたら、またはユーザーが Y 未満のままなら中止）。',
        '私生活：退屈な映画やつまらない講座は途中でやめる。チケット代はどちらにしても支払い済み。',
        '投資：株は買った値段ではなく、その将来で判断する。'
      ],
      interview: [
        { q: '遅延し予算超過したプロジェクトを中止するかどうか、どう判断しますか？', a: 'すでに使ったお金は無視します。完成までの残りのコストと期待される価値を、同じ人とお金の最良の別の使い道と比べます。実際の撤退コストも含めます。' },
        { q: 'チームがやめやすくするにはどうすればよいですか？', a: '撤退ルールを事前に合意し、新しいレビュアーを入れ、良い撤退を称えます。そうすれば、人は問題を早く報告するようになります。' }
      ]
    }
  });
})();
