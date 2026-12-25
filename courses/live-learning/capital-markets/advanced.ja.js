/* Capital Markets & Trading track: Advanced lessons (level 'adv'): market risk and VaR, market abuse and surveillance, algorithms, controls and AI.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; every notes line has a fixed key and steps find
 * their lines by key with `N.at('key')` (throws if a key is missing), so the Japanese copy stays aligned.
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest; wires() draws
 * exactly the listed wires), so a deep link or a jump lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * Sentences with numbers use f('text {0}', value), so each sentence is one string to translate; yen() writes
 * money the way each language reads it (¥9.6 bn / 96億円).
 * People, companies and figures are fictional examples. Japan facts are structural, as of 2026.
 * General education, not investment or legal advice.
 * CSS: kit classes cmtk- in core.css; this level's ids and classes start with cmta- (advanced.css). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  /* ---------- kit (the same block opens every level file) ---------- */
  var JA = !!(window.RK && RK.lang === 'ja');
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var f = function (s) { var v = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return v[+k + 1]; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var num = function (v, d) { var s = (d ? v.toFixed(d) : String(Math.round(v))); return s.replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var trim = function (v) { return String(parseFloat(v.toFixed(2))); };
  /* money in yen, written the way each language reads it: ¥9.6 bn / 96億円, ¥1.4 m / 140万円 */
  var yen = function (v) {
    var s = v < 0 ? '−' : '', x = Math.abs(v);
    if (JA) {
      if (x >= 1e8) return s + num(+trim(x / 1e8), (x / 1e8) % 1 ? 1 : 0) + '億円';
      if (x >= 1e4) return s + num(+trim(x / 1e4), (x / 1e4) % 1 ? 1 : 0) + '万円';
      return s + num(x) + '円';
    }
    if (x >= 1e9) return s + '¥' + trim(x / 1e9) + ' bn';
    if (x >= 1e6) return s + '¥' + trim(x / 1e6) + ' m';
    return s + '¥' + num(x);
  };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (html, cls) { return '<div class="cmtk-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; };
  var moral = function (id, text) { return I(id, 0, 402, '<span>' + text + '</span>', { w: 800, cls: 'moral cmtk-moral hidden' }); };
  var box = function (id, x, y, w, h, title, sub, t) { return I(id, x, y, '<b>' + title + '</b>' + (sub ? '<small>' + sub + '</small>' : ''), { w: w, h: h, cls: 'cmtk-box ' + (t || 'gray') + ' hidden' }); };
  var tag = function (id, x, y, w, html, t) { return I(id, x, y, html, { w: w, cls: 'cmtk-tag ' + (t || 'gray') + ' hidden' }); };
  var cap = function (id, x, y, w, html) { return I(id, x, y, html, { w: w, cls: 'cmtk-cap hidden' }); };
  /* the explanation card on the right of the stage */
  var SIDE = function (id) { return I(id, 516, 20, '', { w: 268, cls: 'card gray cmtk-side hidden' }); };
  /* a Japanese term: kanji · reading · English */
  var jp = function (j, r, e) { return '<span class="cmtk-jp">' + j + '</span> <span class="cmtk-ro">' + r + '</span>' + (e ? ' <span class="cmtk-en">· ' + e + '</span>' : ''); };
  /* notes panel: rows of [key, text]; N.code for the panel, N.at('k1', 'k2') -> [line indexes] */
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0) throw new Error('capital-markets ' + name + ': notes key not found: ' + arguments[k]);
          out.push(i);
        }
        return out;
      }
    };
  };
  /* show exactly the ids in `on` (space separated) among `all` */
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };
  /* draw exactly the wires in `on` among `all` */
  var wires = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
  };
  /* add class c to exactly the ids in `on` (space separated) among `all` */
  var mark = function (a, all, on, c) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
  };

  var S = [];

  /* ======================= 1. Market risk: VaR, expected shortfall and limits ======================= */
  /* Kitsune Securities' Japan equity desk (fictional): the last 40 daily market moves, in tenths of a percent */
  var VR_R = [4, -12, 8, -3, 15, -26, 2, 9, -7, 11, -36, 5, -18, 3, 19, -4, 6, -11, 22, -9,
    1, -31, 13, -2, 7, -15, 4, 10, -22, 8, -6, 16, -13, 3, -8, 12, -1, 9, -19, 5];
  var VR_POS0 = 2e9, VR_POS1 = 2.5e9, VR_LIM = 6e7, VR_STRESS = 80, VR_BT_DAYS = 250, VR_BT_EXC = 14;
  var vrPnl = function (pos, r) { return pos * r / 1000; };
  var VR_ORD = range(VR_R.length).sort(function (p, q) { return VR_R[p] - VR_R[q] || p - q; });
  var VR_SLOT = range(VR_R.length).map(function (k) { return VR_ORD.indexOf(k); });
  var vrVar = function (pos) { return -vrPnl(pos, VR_R[VR_ORD[2]]); };
  var vrEs = function (pos) { return -(vrPnl(pos, VR_R[VR_ORD[0]]) + vrPnl(pos, VR_R[VR_ORD[1]])) / 2; };
  var VR_VAR0 = vrVar(VR_POS0), VR_ES0 = vrEs(VR_POS0), VR_VAR1 = vrVar(VR_POS1);
  var VR_USE0 = Math.round(100 * VR_VAR0 / VR_LIM), VR_USE1 = Math.round(100 * VR_VAR1 / VR_LIM);
  var VR_ST = VR_POS0 * VR_STRESS / 1000, VR_BT_EXP = VR_BT_DAYS * 5 / 100, VR_TAIL = VR_R.length * 5 / 100;
  if (VR_R.length !== 40 || VR_TAIL !== 2 || VR_VAR0 !== 52e6 || VR_ES0 !== 67e6 || VR_VAR1 !== 65e6 || VR_USE0 !== 87 || VR_USE1 !== 108 ||
    VR_ST !== 16e7 || VR_BT_EXP !== 12.5) throw new Error('market-risk-var: data');
  var VR_Y0 = 200, VR_K = 1.4 / 1e6;
  var VR_C = ids('cmta-vr-c', 40), VR_KP = ids('cmta-vr-k', 3);
  var VR_ALL = VR_C.concat(VR_KP, ['cmta-vr-ax', 'cmta-vr-cap', 'cmta-vr-var', 'cmta-vr-lim', 'cmta-vr-t0', 'cmta-vr-t1', 'cmta-vr-t2', 'cmta-vr-alert', 'cmta-vr-side', 'cmta-vr-moral']);
  var vr = notes('market-risk-var', [
    ['h1', '# 市場リスク(キツネ証券、架空)'],
    ['pos', f('ポジション:日本株 {0}', yen(VR_POS0))],
    ['q', '問い:明日いくら損する可能性があるか?'],
    ['b1', ''],
    ['h2', '# ヒストリカル法の VaR'],
    ['m1', f('過去 {0} 日の日次変動を今日のポジションに当てはめる', VR_R.length)],
    ['m2', '結果を悪い順に並べる'],
    ['m3', f('{0} 日の 5% = {1} 日は VaR より悪くてもよい', VR_R.length, VR_TAIL)],
    ['var', f('95% 1日 VaR = {0}(3番目に悪い日)', yen(VR_VAR0))],
    ['es', f('期待ショートフォール = 最悪 2 日の平均 = {0}', yen(VR_ES0))],
    ['b2', ''],
    ['h3', '# リミット'],
    ['lim', f('VaR リミット {0} · 使用率 {1}%', yen(VR_LIM), VR_USE0)],
    ['grow', f('ポジション {0} → VaR {1} = リミットの {2}% → 超過', yen(VR_POS1), yen(VR_VAR1), VR_USE1)],
    ['b3', ''],
    ['h4', '# VaR の先へ'],
    ['st', f('ストレステスト:−{0}% の日なら損失 {1}', VR_STRESS / 10, yen(VR_ST))],
    ['bt', f('バックテスト:{1} 日中 {0} 日が VaR 超え(期待値 {2})', VR_BT_EXC, VR_BT_DAYS, VR_BT_EXP)]
  ]);
  var vrLine = function (v) { return VR_Y0 + 2 + Math.round(v * VR_K) - 1; };
  /* place all 40 columns for a position; sorted = worst on the left; hi = colour the tail */
  var vrLay = function (a, pos, sorted, hi) {
    VR_C.forEach(function (id, k) {
      var slot = sorted ? VR_SLOT[k] : k, p = vrPnl(pos, VR_R[k]);
      var h = Math.max(2, Math.round(Math.abs(p) * VR_K));
      a.move(id, 16 + slot * 12, p >= 0 ? VR_Y0 - h : VR_Y0 + 2);
      a.css(id, 'height', h + 'px');
      tone(a, id, hi && slot < 2 ? 'red' : hi && slot === 2 ? 'amber' : p >= 0 ? 'blue' : 'gray');
    });
  };
  var vrTiles = function (a, pos, v, use, t) {
    a.text('cmta-vr-k0', '<small>ポジション</small><b>' + yen(pos) + '</b><i>日本株</i>');
    a.text('cmta-vr-k1', '<small>VaR 95% · 1日</small><b>' + (v ? yen(v) : '?') + '</b><i>ヒストリカル法</i>');
    a.text('cmta-vr-k2', '<small>VaR リミット</small><b>' + yen(VR_LIM) + '</b><i>' + (use ? f('{0}% 使用', use) : 'リスク部門が設定') + '</i>');
    tone(a, 'cmta-vr-k2', t || 'gray');
  };
  var vrSide = function (a, html) { a.text('cmta-vr-side', html); };
  S.push({
    level: 'adv', id: 'market-risk-var', title: '市場リスク:VaR、ストレステスト、リミット', pillar: 'リスク', file: 'market-risk.md',
    tag: '<b>バリュー・アット・リスク</b>は過去の相場変動を今日のポジションに当てはめて悪い日を見積もり、<b>リミット</b>がその数字をルールに変えます。',
    code: vr.code,
    html: VR_C.map(function (id, k) {
      var p = vrPnl(VR_POS0, VR_R[k]), h = Math.max(2, Math.round(Math.abs(p) * VR_K));
      return I(id, 16 + k * 12, p >= 0 ? VR_Y0 - h : VR_Y0 + 2, '', { w: 10, h: h, cls: 'cmtk-col' + (p < 0 ? ' cmtk-neg' : '') + ' ' + (p >= 0 ? 'blue' : 'gray') + ' hidden' });
    }).join('') +
      I('cmta-vr-ax', 16, VR_Y0, '', { w: 480, h: 2, cls: 'cmtk-axis hidden' }) +
      I('cmta-vr-k0', 16, 22, '', { w: 150, cls: 'cmtk-kpi blue hidden' }) +
      I('cmta-vr-k1', 181, 22, '', { w: 150, cls: 'cmtk-kpi amber hidden' }) +
      I('cmta-vr-k2', 346, 22, '', { w: 150, cls: 'cmtk-kpi gray hidden' }) +
      cap('cmta-vr-cap', 16, 102, 480, '今日のポジションを過去の各日に持っていた場合の日次損益') +
      I('cmta-vr-var', 16, vrLine(VR_VAR0), '', { w: 480, h: 0, cls: 'cmta-line amber hidden' }) +
      I('cmta-vr-lim', 16, vrLine(VR_LIM), '', { w: 480, h: 0, cls: 'cmta-line red hidden' }) +
      tag('cmta-vr-t0', 16, 340, 154, f('VaR <b>{0}</b>', yen(VR_VAR0)), 'amber') +
      tag('cmta-vr-t1', 179, 340, 154, f('ES <b>{0}</b>', yen(VR_ES0)), 'red') +
      tag('cmta-vr-t2', 342, 340, 154, f('リミット <b>{0}</b>', yen(VR_LIM)), 'purple') +
      I('cmta-vr-alert', 16, 140, f('リミット超過:VaR {0} > リミット {1}', yen(VR_VAR1), yen(VR_LIM)), { w: 250, h: 44, cls: 'cmtk-alert hidden' }) +
      SIDE('cmta-vr-side') +
      moral('cmta-vr-moral', 'VaR は普通の悪い日を測るおおまかな物差し。見逃す日はストレステストで補う'),
    steps: [
      { line: vr.at('h1', 'pos', 'q'), say: f('キツネ証券の株式デスクは日本株を <b>{0}</b> 保有しています。リスク部門は毎晩、明日いくら損する可能性があるかに答えなければなりません。', yen(VR_POS0)), run: function (a) {
        vrSide(a, hd('市場リスク') + li('<b>価格が動く</b>ことで損をするリスクです。株式、金利、為替、商品など。') + li('トレーダーではなく<b>ミドルオフィス</b>が毎日測ります。'));
        vrTiles(a, VR_POS0, 0, 0); vrLay(a, VR_POS0, false, false);
        paint(a, VR_ALL, 'cmta-vr-k0 cmta-vr-k1 cmta-vr-k2 cmta-vr-side');
      }, wait: 3800 },
      { line: vr.at('h2', 'm1'), say: f('<b>ヒストリカル法</b>:過去 {0} 日の日次変動を取り出し、それぞれが今日のポジションにどう効くかを計算します。青は利益の日、灰色は損失の日です。', VR_R.length), run: function (a) {
        vrSide(a, hd('過去を再生する') + li(f('−3.6% の日:{0} × −3.6% = <b>{1}</b>。', yen(VR_POS0), yen(vrPnl(VR_POS0, -36)))) + li('実際のシステムは 250 日以上と数千のリスク要因を使います。40 日なのは図を読みやすくするためです。'));
        vrTiles(a, VR_POS0, 0, 0); vrLay(a, VR_POS0, false, false);
        paint(a, VR_ALL, 'cmta-vr-k0 cmta-vr-k1 cmta-vr-k2 cmta-vr-ax cmta-vr-cap cmta-vr-side ' + VR_C.join(' '));
      }, wait: 4000 },
      { line: vr.at('m2'), say: '40 個の結果を、左の<b>最悪</b>の損失から右の最大の利益まで並べ替えます。', run: function (a) {
        vrSide(a, hd('並べ替えた損益') + li('左端が<b>テール</b>、まれで痛い日です。') + li('VaR はこのテールから読み取ります。'));
        vrTiles(a, VR_POS0, 0, 0); vrLay(a, VR_POS0, true, false);
        paint(a, VR_ALL, 'cmta-vr-k0 cmta-vr-k1 cmta-vr-k2 cmta-vr-ax cmta-vr-cap cmta-vr-side ' + VR_C.join(' '));
      }, wait: 3600 },
      { line: vr.at('m3'), say: f('<b>95%</b> の信頼水準では、5% の日はそれより悪くてもよいとします。{0} 日の 5% は <b>{1} 日</b>で、赤で示しています。', VR_R.length, VR_TAIL), run: function (a) {
        vrSide(a, hd('信頼水準') + li('95%:VaR より悪い日はおよそ <b>20 日に 1 日</b>。') + li('99%:およそ 100 日に 1 日。銀行は用途に応じて両方を使います。'));
        vrTiles(a, VR_POS0, 0, 0); vrLay(a, VR_POS0, true, true); tone(a, VR_C[VR_ORD[2]], 'gray');
        paint(a, VR_ALL, 'cmta-vr-k0 cmta-vr-k1 cmta-vr-k2 cmta-vr-ax cmta-vr-cap cmta-vr-side ' + VR_C.join(' '));
      }, wait: 3800 },
      { line: vr.at('var'), say: f('その次、3 番目に悪い日が線を決めます。<b>95% 1日 VaR = {0}</b>。40 日中それ以上損したのは 2 日だけです。', yen(VR_VAR0)), run: function (a) {
        vrSide(a, hd('バリュー・アット・リスク') + li(f('「95% の日は損失が <b>{0} 未満</b>に収まるはず」', yen(VR_VAR0))) + li('最悪のケースではありません。悪い日がどこまで悪くなるかは何も語りません。', 'cmtk-bad'));
        vrTiles(a, VR_POS0, VR_VAR0, 0); vrLay(a, VR_POS0, true, true);
        a.move('cmta-vr-var', 16, vrLine(VR_VAR0));
        paint(a, VR_ALL, 'cmta-vr-k0 cmta-vr-k1 cmta-vr-k2 cmta-vr-ax cmta-vr-cap cmta-vr-var cmta-vr-t0 cmta-vr-side ' + VR_C.join(' '));
        a.flash('cmta-vr-k1');
      }, wait: 4000 },
      { line: vr.at('es'), say: f('<b>期待ショートフォール</b>は線の先を見ます。最悪 2 日の平均は <b>{0}</b>。テールの深さがわかります。', yen(VR_ES0)), run: function (a) {
        vrSide(a, hd('期待ショートフォール(ES)') + li(f('({0} + {1}) ÷ 2 = <b>{2}</b>', yen(-vrPnl(VR_POS0, VR_R[VR_ORD[0]])), yen(-vrPnl(VR_POS0, VR_R[VR_ORD[1]])), yen(VR_ES0))) + li('このため、トレーディング勘定の銀行資本規制は VaR から ES へ移りました。'));
        vrTiles(a, VR_POS0, VR_VAR0, 0); vrLay(a, VR_POS0, true, true);
        a.move('cmta-vr-var', 16, vrLine(VR_VAR0));
        paint(a, VR_ALL, 'cmta-vr-k0 cmta-vr-k1 cmta-vr-k2 cmta-vr-ax cmta-vr-cap cmta-vr-var cmta-vr-t0 cmta-vr-t1 cmta-vr-side ' + VR_C.join(' '));
        a.flash('cmta-vr-t1');
      }, wait: 4000 },
      { line: vr.at('h3', 'lim'), say: f('取締役会はデスクに {0} の <b>VaR リミット</b>を設定しています。今日の使用率は <b>{1}%</b> で、リミット内です。', yen(VR_LIM), VR_USE0), run: function (a) {
        vrSide(a, hd('リミット') + li('取締役会のリスクアペタイトを、デスクごとのリミットに分けます。') + li('トレーダーは取引の<b>前に</b>リミット使用率を確認できます。'));
        vrTiles(a, VR_POS0, VR_VAR0, VR_USE0, 'green'); vrLay(a, VR_POS0, true, true);
        a.move('cmta-vr-var', 16, vrLine(VR_VAR0));
        paint(a, VR_ALL, 'cmta-vr-k0 cmta-vr-k1 cmta-vr-k2 cmta-vr-ax cmta-vr-cap cmta-vr-var cmta-vr-lim cmta-vr-t0 cmta-vr-t1 cmta-vr-t2 cmta-vr-side ' + VR_C.join(' '));
      }, wait: 3800 },
      { line: vr.at('grow'), say: f('デスクがポジションを {0} に増やします。すべての棒が伸び、VaR は <b>{1}</b> になってリミットを超えます。<b>超過</b>です。', yen(VR_POS1), yen(VR_VAR1)), run: function (a) {
        vrSide(a, hd('リミット超過') + li('その日のうちにポジションを減らすか、リスク部門の承認で<b>一時的なリミット引き上げ</b>を受けます。') + li('超過はすべて記録され、経営陣に報告されます。'));
        vrTiles(a, VR_POS1, VR_VAR1, VR_USE1, 'red'); vrLay(a, VR_POS1, true, true);
        a.move('cmta-vr-var', 16, vrLine(VR_VAR1));
        a.text('cmta-vr-t0', f('VaR <b>{0}</b>', yen(VR_VAR1)));
        paint(a, VR_ALL, 'cmta-vr-k0 cmta-vr-k1 cmta-vr-k2 cmta-vr-ax cmta-vr-cap cmta-vr-var cmta-vr-lim cmta-vr-t0 cmta-vr-t2 cmta-vr-alert cmta-vr-side ' + VR_C.join(' '));
        a.flash('cmta-vr-alert');
      }, wait: 4200 },
      { line: vr.at('h4', 'st', 'bt'), say: f('VaR は見た過去しか知りません。<b>ストレステスト</b>は −{0}% の暴落日({1})を問い、<b>バックテスト</b>は実際の日々でモデルを検証します。', VR_STRESS / 10, yen(VR_ST)), run: function (a) {
        vrSide(a, hd('VaR の先へ') + li(f('ストレス:{0} × −{1}% = <b>{2}</b>。', yen(VR_POS0), VR_STRESS / 10, yen(VR_ST)), 'cmtk-bad') +
          li(f('バックテスト:{1} 日中 {0} 日が VaR 超え。期待値は約 {2} なので、モデルは妥当に見えます。', VR_BT_EXC, VR_BT_DAYS, VR_BT_EXP)) + li(jp('市場リスク', 'shijou risuku', 'market risk')));
        vrTiles(a, VR_POS0, VR_VAR0, VR_USE0, 'green'); vrLay(a, VR_POS0, true, true);
        a.move('cmta-vr-var', 16, vrLine(VR_VAR0));
        a.text('cmta-vr-t0', f('VaR <b>{0}</b>', yen(VR_VAR0)));
        paint(a, VR_ALL, 'cmta-vr-k0 cmta-vr-k1 cmta-vr-k2 cmta-vr-ax cmta-vr-cap cmta-vr-var cmta-vr-lim cmta-vr-t0 cmta-vr-t1 cmta-vr-t2 cmta-vr-side cmta-vr-moral ' + VR_C.join(' '));
      }, wait: 4400 }
    ]
  });

  /* ======================= 2. Market abuse and surveillance ======================= */
  /* Sora Air shares (fictional). Price ladder from 1,506 down to 1,500; each state is [bid qty, ask qty] per row */
  var MS_PX = [1506, 1505, 1504, 1503, 1502, 1501, 1500];
  var MS_SPOOF = [40000, 50000], MS_Y = 6000, MS_SELL = 5000, MS_SECS = 1.3;
  var MS_B0 = [[0, 3000], [0, 2500], [0, 1800], [0, 0], [2000, 0], [2600, 0], [3100, 0]];
  var msState = function (n) {           /* 0 normal, 1 spoof bids in, 2 others bid 1,503, 3 X sold, 4 X cancelled */
    var b = MS_B0.map(function (r) { return r.slice(); });
    if (n >= 1 && n < 4) { b[5][0] += MS_SPOOF[0]; b[6][0] += MS_SPOOF[1]; }
    if (n >= 2) b[3][0] = MS_Y;
    if (n >= 3) b[3][0] = MS_Y - MS_SELL;
    return b;
  };
  var MS_PLACED = MS_SPOOF[0] + MS_SPOOF[1], MS_CANC = Math.round(100 * MS_PLACED / (MS_PLACED + MS_SELL)), MS_GAIN = MS_SELL * (MS_PX[3] - MS_PX[4]);
  var MS_F = [1500, 120, 9, 2], MS_FP = Math.round(100 * MS_F[1] / MS_F[0]);
  if (MS_PLACED !== 90000 || MS_CANC !== 95 || MS_GAIN !== 5000 || msState(1)[5][0] !== 42600 || msState(3)[3][0] !== 1000 || MS_FP !== 8) throw new Error('market-abuse-surveillance: data');
  var MS_ROW = ids('cmta-ms-r', 7), MS_MSG = ids('cmta-ms-m', 5), MS_FUN = ids('cmta-ms-f', 4);
  var MS_ALL = MS_ROW.concat(MS_MSG, MS_FUN, ['cmta-ms-bb', 'cmta-ms-hd', 'cmta-ms-cap', 'cmta-ms-alert', 'cmta-ms-fcap', 'cmta-ms-side', 'cmta-ms-moral']);
  var MS_BOOK = MS_ROW.concat(['cmta-ms-hd', 'cmta-ms-cap', 'cmta-ms-bb']).join(' ');
  var MS_MT = [f('09:30:00.10 · <b>X</b> が {1} で {0} 買い', num(MS_SPOOF[0]), num(MS_PX[5])), f('09:30:00.12 · <b>X</b> が {1} で {0} 買い', num(MS_SPOOF[1]), num(MS_PX[6])),
    f('09:30:00.80 · <b>Y</b> が {1} で {0} 買い', num(MS_Y), num(MS_PX[3])), f('09:30:00.95 · <b>X</b> が {1} で {0} 売り', num(MS_SELL), num(MS_PX[3])),
    f('09:30:01.40 · <b>X</b> が {0} 取消', num(MS_PLACED))];
  var MS_MTONE = ['red', 'red', 'blue', 'amber', 'red'];
  var ms = notes('market-abuse-surveillance', [
    ['h1', '# 不公正取引'],
    ['ins', 'インサイダー取引:株価を動かす未公表の情報で売買する'],
    ['man', '相場操縦:見せ玉や仮装売買などの偽のシグナル'],
    ['b1', ''],
    ['h2', '# 見せ玉のパターン(ソラ航空、架空)'],
    ['s1', f('X が約定させる気のない買い注文を {0} 株出す', num(MS_PLACED))],
    ['s2', '他の参加者が需要を見て、より高く買い注文を出す'],
    ['s3', f('X が {1} で {0} 売り、その後すべての買い注文を取り消す', num(MS_SELL), num(MS_PX[3]))],
    ['s4', f('出した数量の {0}% を {1} 秒以内に取消', MS_CANC, MS_SECS)],
    ['b2', ''],
    ['h3', '# 監視のファネル(1か月、架空)'],
    ['f1', f('アラート {0} 件 → 案件 {1} → エスカレーション {2} → 報告 {3}', num(MS_F[0]), MS_F[1], MS_F[2], MS_F[3])],
    ['b3', ''],
    ['h4', '# 日本で監視するのは誰か'],
    ['jp', '金融庁と証券取引等監視委員会 · 法律:金融商品取引法'],
    ['jpx', '日本取引所自主規制法人が JPX の市場の売買を監視']
  ]);
  var msRow = function (k, st) {
    var r = st[k];
    return '<span class="cmtk-bq">' + (r[0] ? num(r[0]) : '') + '</span><span class="cmtk-px">' + num(MS_PX[k]) + '</span><span class="cmtk-aq">' + (r[1] ? num(r[1]) : '') + '</span>';
  };
  /* paint the book for state n; hl = rows to highlight in a tone */
  var msBook = function (a, n, hl, t) {
    var st = msState(n);
    MS_ROW.forEach(function (id, k) { a.text(id, msRow(k, st)); });
    var on = (hl || []).map(function (k) { return MS_ROW[k]; });
    mark(a, MS_ROW, on.join(' '), 'cmtk-hl');
    MS_ROW.forEach(function (id) { tone(a, id, on.indexOf(id) >= 0 ? t : ''); });
    var bid = 0, ask = 0;
    st.forEach(function (r, k) { if (r[0] && !bid) bid = MS_PX[k]; if (r[1]) ask = MS_PX[k]; });
    var bids = sum(st.map(function (r) { return r[0]; }));
    a.text('cmta-ms-bb', f('最良買気配 <b>{0}</b> · 最良売気配 <b>{1}</b> · 買い数量 {2}', num(bid), num(ask), num(bids)));
  };
  var msMsgs = function (n) { return MS_MSG.slice(0, n).join(' '); };
  var msSide = function (a, html) { a.text('cmta-ms-side', html); };
  S.push({
    level: 'adv', id: 'market-abuse-surveillance', title: '不公正取引と売買審査', pillar: '規制', file: 'market-abuse.md',
    tag: '見せ玉、仮装売買、インサイダー取引は<b>データにパターン</b>を残します。監視チームはそのパターンをアラートと案件に変えます。',
    code: ms.code,
    html: I('cmta-ms-hd', 16, 40, '<span>買数量</span><span>値段</span><span>売数量</span>', { w: 280, cls: 'cmtk-head hidden' }) +
      MS_ROW.map(function (id, k) { return I(id, 16, 62 + k * 30, msRow(k, MS_B0), { w: 280, h: 26, cls: 'cmtk-row hidden' }); }).join('') +
      cap('cmta-ms-cap', 16, 14, 280, 'ソラ航空の板') +
      MS_MSG.map(function (id, k) { return I(id, 312, 40 + k * 46, MS_MT[k], { w: 186, cls: 'cmtk-msg ' + MS_MTONE[k] + ' hidden' }); }).join('') +
      tag('cmta-ms-bb', 16, 284, 482, '', 'blue') +
      I('cmta-ms-alert', 16, 326, f('見せ玉アラート · 数量の {0}% を {1} 秒で取消 · 反対側で約定', MS_CANC, MS_SECS), { w: 482, h: 46, cls: 'cmtk-alert hidden' }) +
      cap('cmta-ms-fcap', 16, 24, 482, 'キツネ証券の 1 か月の売買審査(架空)') +
      MS_FUN.map(function (id, k) {
        var w = [460, 360, 260, 170][k];
        return tag(id, 16 + (482 - w) / 2, 60 + k * 62, w, [f('ルールからのアラート <b>{0}</b> 件', num(MS_F[0])), f('審査した案件 <b>{0}</b>', MS_F[1]),
          f('エスカレーション <b>{0}</b>', MS_F[2]), f('報告 <b>{0}</b>', MS_F[3])][k], ['gray', 'blue', 'amber', 'red'][k]);
      }).join('') +
      SIDE('cmta-ms-side') +
      moral('cmta-ms-moral', '不正は普通に見える注文に隠れる。監視がパターンを見つけ、人が判断する'),
    steps: [
      { line: ms.at('h1', 'ins', 'man'), say: '<b>不公正取引</b>には二つの系統があります。内部情報による売買と、偽のシグナルによる価格操作です。', run: function (a) {
        msSide(a, hd('不公正取引') + li('<b>インサイダー取引</b>:未公表の好材料が出る前に買うこと。') + li('<b>相場操縦</b>:見せ玉、仮装売買(自分自身との売買)、偽の噂を流すこと。'));
        msBook(a, 0); paint(a, MS_ALL, MS_BOOK + ' cmta-ms-side');
      }, wait: 3800 },
      { line: ms.at('h2'), say: f('ソラ航空の普通の板です。最良買気配 <b>{0}</b>、最良売気配 <b>{1}</b>。トレーダー X に注目してください。', num(MS_PX[4]), num(MS_PX[2])), run: function (a) {
        msSide(a, hd('板') + li('買い注文(買い手)は青、売り注文(売り手)は赤。') + li(f('{0} にはまだ誰も買い注文を出していません。', num(MS_PX[3]))));
        msBook(a, 0, [2, 4], 'green'); paint(a, MS_ALL, MS_BOOK + ' cmta-ms-side');
      }, wait: 3400 },
      { line: ms.at('s1'), say: f('X は最良買気配のすぐ下に、合計 <b>{0}</b> 株の大きな買い注文を出します。強い需要に見えますが、X は約定させる気がありません。', num(MS_PLACED)), run: function (a) {
        msSide(a, hd('見せ玉') + li('約定する前に<b>取り消す</b>つもりで出す注文です。') + li('最良値段から離して出すので、約定しにくくなっています。'));
        msBook(a, 1, [5, 6], 'red'); paint(a, MS_ALL, MS_BOOK + ' ' + msMsgs(2) + ' cmta-ms-side');
      }, wait: 4000 },
      { line: ms.at('s2'), say: f('他のトレーダーは買い手の壁を見ます。Y は値上がりすると判断し、<b>{0}</b> で {1} 株の買い注文を出します。', num(MS_PX[3]), num(MS_Y)), run: function (a) {
        msSide(a, hd('偽のシグナルが効く') + li('アルゴリズムも人も、板に見える数量に反応します。') + li(f('最良買気配が {0} から <b>{1}</b> に上がります。', num(MS_PX[4]), num(MS_PX[3]))));
        msBook(a, 2, [3], 'blue'); paint(a, MS_ALL, MS_BOOK + ' ' + msMsgs(3) + ' cmta-ms-side');
      }, wait: 3800 },
      { line: ms.at('s3'), say: f('X は Y に {1} で {0} 株を<b>売り</b>ます。前より 1 円有利です。この取引で {2}、一日中繰り返せば大きくなります。', num(MS_SELL), num(MS_PX[3]), yen(MS_GAIN)), run: function (a) {
        msSide(a, hd('本当の狙い') + li('X は最初から、よい値段で<b>売り</b>たかったのです。') + li(f('1 回あたり {0} × 1 円 = <b>{1}</b>。', num(MS_SELL), yen(MS_GAIN))));
        msBook(a, 3, [3], 'amber'); paint(a, MS_ALL, MS_BOOK + ' ' + msMsgs(4) + ' cmta-ms-side');
      }, wait: 4000 },
      { line: ms.at('s3'), say: f('そして X は {0} 株の買い注文をすべて<b>取り消し</b>ます。壁は消え、Y は嘘で押し上げられた値段で買った株を持っています。', num(MS_PLACED)), run: function (a) {
        msSide(a, hd('取消のあと') + li('板は元に戻り、値段も戻っていきます。') + li('Y たちが偽のシグナルの代償を払いました。', 'cmtk-bad'));
        msBook(a, 4, [5, 6], 'gray'); paint(a, MS_ALL, MS_BOOK + ' ' + msMsgs(5) + ' cmta-ms-side');
      }, wait: 3800 },
      { line: ms.at('s4'), say: f('監視ルールがパターンを見つけます。反対側で約定した直後に、出した数量の <b>{0}%</b> が {1} 秒以内に取り消されました。', MS_CANC, MS_SECS), run: function (a) {
        msSide(a, hd('監視アラート') + li(f('出した {1} 株のうち {0} 株を取消。', num(MS_PLACED), num(MS_PLACED + MS_SELL))) + li('ルールには、新規・訂正・取消のすべてをタイムスタンプ付きで記録した注文履歴が必要です。'));
        msBook(a, 4, [5, 6], 'gray'); paint(a, MS_ALL, MS_BOOK + ' ' + msMsgs(5) + ' cmta-ms-alert cmta-ms-side');
        a.flash('cmta-ms-alert');
      }, wait: 4000 },
      { line: ms.at('h3', 'f1'), say: f('アラートの多くは問題ありません。1 か月のアラート {0} 件のうち、担当者は {1} 件({2}%)を案件にし、{3} 件をエスカレーションし、<b>{4}</b> 件を当局に報告します。', num(MS_F[0]), MS_F[1], MS_FP, MS_F[2], MS_F[3]), run: function (a) {
        msSide(a, hd('ファネル') + li('誤報が多すぎると本物が埋もれ、少なすぎると不正を見逃します。') + li('チームはしきい値を調整し、<b>AI スコアリング</b>でアラートに順位を付けますが、最終判断は人がします。'));
        paint(a, MS_ALL, MS_FUN.join(' ') + ' cmta-ms-fcap cmta-ms-side');
      }, wait: 4200 },
      { line: ms.at('h4', 'jp', 'jpx'), say: '日本では<b>金融庁</b>と<b>証券取引等監視委員会</b>が金融商品取引法に基づいて不正を調査し、日本取引所自主規制法人が JPX の市場の売買を監視しています。', run: function (a) {
        msSide(a, hd('日本語では') + li(jp('金融庁', 'kin\'yuuchou', 'FSA')) + li(jp('証券取引等監視委員会', 'SESC', 'surveillance commission')) + li(jp('金融商品取引法', 'kinshouhou', 'FIEA')) + li(jp('インサイダー取引', 'insaidaa torihiki', 'insider dealing')));
        paint(a, MS_ALL, MS_FUN.join(' ') + ' cmta-ms-fcap cmta-ms-side cmta-ms-moral');
      }, wait: 4400 }
    ]
  });

  /* ======================= 3. Algorithmic trading, controls and AI ======================= */
  /* a fund's parent order sliced by a VWAP algorithm into six time slots (fictional volume profile) */
  var AL_PAR = 300000, AL_PROF = [25, 15, 10, 10, 15, 25], AL_TIME = ['9:00', '10:00', '11:00', '12:30', '13:30', '14:30'];
  var AL_SL = AL_PROF.map(function (p) { return AL_PAR * p / 100; });
  var AL_LAST = 2000, AL_CHQ = 6000, AL_CHPX = 2004, AL_MAXQ = 50000, AL_COLLAR = 3, AL_BADQ = 600000, AL_BADPX = 2150, AL_RATE = 900, AL_MAXRATE = 100;
  var AL_LO = AL_LAST * (100 - AL_COLLAR) / 100, AL_HI = AL_LAST * (100 + AL_COLLAR) / 100, AL_OFF = 100 * (AL_BADPX - AL_LAST) / AL_LAST;
  if (sum(AL_SL) !== AL_PAR || AL_SL[0] !== 75000 || AL_LO !== 1940 || AL_HI !== 2060 || AL_OFF !== 7.5 || AL_BADQ / AL_MAXQ !== 12) throw new Error('algo-controls-ai: data');
  var AL_COL = ids('cmta-al-c', 6), AL_VAL = ids('cmta-al-v', 6), AL_TL = ids('cmta-al-l', 6), AL_G = ids('cmta-al-g', 6), AL_W = ids('cmta-al-w', 5), AL_AI = ids('cmta-al-a', 4);
  var AL_GT = [['アルゴ', 'VWAP 分割', 'blue'], ['数量', f('≤ {0}', num(AL_MAXQ)), 'gray'], ['値段', f('直近の ±{0}%', AL_COLLAR), 'gray'],
    ['リミット', '顧客の与信枠', 'gray'], ['頻度', f('≤ {0} 件/秒', AL_MAXRATE), 'gray'], ['取引所', '東証', 'green']];
  var AL_AIT = [['監視アラートの優先付け', 'リスク順にアラートを並べる · 担当者が判断', 'purple'], ['ニュースとテキストのシグナル', 'ニュースや開示を読む · トレーダーが判断', 'blue'],
    ['決済不履行の予測', '失敗しそうな取引を知らせる · 業務部門が早めに対処', 'amber'], ['顧客サービス', '回答や取引サマリーの下書き · 担当者が確認', 'green']];
  var AL_ALL = AL_COL.concat(AL_VAL, AL_TL, AL_G, AL_AI, ['cmta-al-par', 'cmta-al-res', 'cmta-al-kill', 'cmta-al-side', 'cmta-al-moral']);
  var AL_PIPE = AL_G.join(' ');
  var AL_PROFILE = AL_COL.concat(AL_VAL, AL_TL, ['cmta-al-par']).join(' ');
  var al = notes('algo-controls-ai', [
    ['h1', '# アルゴリズム取引'],
    ['par', f('親注文:{0} 株を当日の VWAP 前後で買う', num(AL_PAR))],
    ['sl', f('分割はいつもの出来高に合わせる:{0}%', AL_PROF.join(' / '))],
    ['b1', ''],
    ['h2', '# すべての子注文に発注前チェック'],
    ['g1', f('数量 ≤ {0} · 値段は ±{1}% 以内 · 与信枠 · ≤ {2} 件/秒', num(AL_MAXQ), AL_COLLAR, AL_MAXRATE)],
    ['g2', f('誤発注:{0} 株 → 拒否', num(AL_BADQ))],
    ['g3', f('値段 {0}、直近 {1} に対し +{2}% → 拒否', num(AL_BADPX), num(AL_LAST), AL_OFF)],
    ['g4', f('暴走ループ:{0} 件/秒 → キルスイッチ', AL_RATE)],
    ['b2', ''],
    ['h3', '# ルール'],
    ['r1', '日本:高速取引行為者は登録が必要(2018年から)'],
    ['r2', '米国のマーケットアクセス・ルール · EU の MiFID II:検証済みのチェックとキルスイッチ'],
    ['b3', ''],
    ['h4', '# AI の活用例'],
    ['ai', '監視の優先付け · ニュースのシグナル · 不履行の予測 · 顧客サービス'],
    ['mr', 'モデルリスク:検証し、説明し、劣化を監視し、人が判断に加わる']
  ]);
  var alSide = function (a, html) { a.text('cmta-al-side', html); };
  /* gate tones: array of 6 tones or null for the defaults */
  var alGates = function (a, t) { AL_G.forEach(function (id, k) { tone(a, id, (t && t[k]) || AL_GT[k][2]); }); };
  S.push({
    level: 'adv', id: 'algo-controls-ai', title: 'トレーディングフロアのアルゴリズム、統制、AI', pillar: 'デジタル', file: 'algo-controls.md',
    tag: 'アルゴリズムは 1 分間に何千もの注文を出すので、悪い注文は<b>自動のチェック</b>で止める必要があります。AI は人を助けますが、AI 自体にも統制が要ります。',
    code: al.code,
    html: svg(range(5).map(function (k) { return wire(AL_W[k], 'M ' + (88 + k * 82) + ' 218 L ' + (98 + k * 82) + ' 218', {}); }).join('')) +
      tag('cmta-al-par', 16, 12, 482, f('親注文:みなと食品株 <b>{0} 株の買い</b>を VWAP 前後で', num(AL_PAR)), 'blue') +
      AL_SL.map(function (v, k) {
        var h = Math.round(v / 75000 * 80);
        return I(AL_COL[k], 40 + k * 76, 140 - h, '', { w: 50, h: h, cls: 'cmtk-col blue hidden' }) +
          cap(AL_VAL[k], 26 + k * 76, 140 - h - 20, 78, num(v)) + cap(AL_TL[k], 26 + k * 76, 146, 78, AL_TIME[k]);
      }).join('') +
      AL_GT.map(function (g, k) { return box(AL_G[k], 16 + k * 82, 186, 72, 64, g[0], g[1], g[2]); }).join('') +
      tag('cmta-al-res', 16, 266, 482, '', 'gray') +
      I('cmta-al-kill', 66, 312, f('キルスイッチ:{0} 件/秒 > {1} · 未約定の注文をすべて取消', AL_RATE, AL_MAXRATE), { w: 382, h: 44, cls: 'cmtk-alert hidden' }) +
      AL_AIT.map(function (r, k) { return box(AL_AI[k], 16, 16 + k * 92, 482, 80, r[0], r[1], r[2]); }).join('') +
      SIDE('cmta-al-side') +
      moral('cmta-al-moral', '売買を自動化し、ブレーキも自動化し、どちらも人が責任を持つ'),
    steps: [
      { line: al.at('h1', 'par'), say: f('あるファンドがキツネ証券に、みなと食品株 <b>{0}</b> 株を一日かけて平均価格前後で買うよう依頼します。手で入力する人はいません。<b>アルゴリズム</b>が行います。', num(AL_PAR)), run: function (a) {
        alSide(a, hd('VWAP アルゴリズム') + li('<b>VWAP</b>:その日の出来高加重平均価格。') + li('大きな<b>親</b>注文を多数の小さな<b>子</b>注文に分け、市場にほとんど気付かれないようにします。'));
        paint(a, AL_ALL, 'cmta-al-par cmta-al-side'); wires(a, AL_W, '');
      }, wait: 3800 },
      { line: al.at('sl'), say: '市場が活発な時間、つまり寄り付きと引けに多く売買します。各時間帯が親注文の取り分を受け持ちます。', run: function (a) {
        alSide(a, hd('出来高プロファイル') + li(f('時間帯:注文の {0}%。', AL_PROF.join(' / '))) + li('東証の取引時間は 9:00–11:30 と 12:30–15:30 で、昼休みがあります。'));
        paint(a, AL_ALL, AL_PROFILE + ' cmta-al-side'); wires(a, AL_W, '');
      }, wait: 3800 },
      { line: al.at('h2', 'g1'), say: f('すべての子注文は会社から出る前に<b>発注前チェック</b>を通ります。普通の分割注文 {1} で {0} は、四つのゲートをすべて通過します。', num(AL_CHQ), num(AL_CHPX)), run: function (a) {
        alSide(a, hd('発注前チェック') + li('注文経路の中で、マイクロ秒単位で動きます。') + li('アルゴの開発者ではなく、リスク部門が管理します。'));
        alGates(a, ['blue', 'green', 'green', 'green', 'green', 'green']); a.text('cmta-al-res', f('<b>通過</b> · {1} で {0} 買い', num(AL_CHQ), num(AL_CHPX))); tone(a, 'cmta-al-res', 'green');
        paint(a, AL_ALL, AL_PROFILE + ' ' + AL_PIPE + ' cmta-al-res cmta-al-side'); wires(a, AL_W, AL_W.join(' '));
        if (!a.instant) a.send(AL_G[0], AL_G[5], num(AL_CHQ), 'ok');
      }, wait: 4000 },
      { line: al.at('g2'), say: f('バグで 1 回の注文が <b>{0}</b> 株になります。数量上限の {1} 倍です。数量ゲートが拒否します。', num(AL_BADQ), AL_BADQ / AL_MAXQ), run: function (a) {
        alSide(a, hd('誤発注') + li('入力ミスやコードのバグでゼロが増えること。') + li('上限は商品と顧客ごとに、通常の一日の出来高をもとに決めることが多いです。'));
        alGates(a, ['blue', 'red', '', '', '', '']); a.text('cmta-al-res', f('<b>拒否</b>:数量 · {0} > {1}', num(AL_BADQ), num(AL_MAXQ))); tone(a, 'cmta-al-res', 'red');
        paint(a, AL_ALL, AL_PROFILE + ' ' + AL_PIPE + ' cmta-al-res cmta-al-side'); wires(a, AL_W, AL_W[0]);
        a.flash(AL_G[1]);
      }, wait: 3800 },
      { line: al.at('g3'), say: f('値段 {0} は直近の約定 {2} より <b>+{1}%</b> 高い値段です。許容範囲は {3}〜{4} なので、これも拒否されます。', num(AL_BADPX), AL_OFF, num(AL_LAST), num(AL_LO), num(AL_HI)), run: function (a) {
        alSide(a, hd('価格カラー') + li(f('範囲:{0} ± {1}% = <b>{2}–{3}</b>。', num(AL_LAST), AL_COLLAR, num(AL_LO), num(AL_HI))) + li('市場から遠く離れた値段をアルゴが追いかけるのを防ぎます。'));
        alGates(a, ['blue', 'green', 'red', '', '', '']); a.text('cmta-al-res', f('<b>拒否</b>:値段 · {0} は {1}–{2} の範囲外', num(AL_BADPX), num(AL_LO), num(AL_HI))); tone(a, 'cmta-al-res', 'red');
        paint(a, AL_ALL, AL_PROFILE + ' ' + AL_PIPE + ' cmta-al-res cmta-al-side'); wires(a, AL_W, AL_W[0] + ' ' + AL_W[1]);
        a.flash(AL_G[2]);
      }, wait: 4000 },
      { line: al.at('g4'), say: f('最悪の場合:ループが毎秒 <b>{0}</b> 件のメッセージを送ります。頻度ゲートが抑え、デスクが<b>キルスイッチ</b>を押して、未約定の注文をすべて取り消します。', AL_RATE), run: function (a) {
        alSide(a, hd('キルスイッチ') + li('アルゴを止めて注文を引き上げるボタン(または自動のトリガー)です。') + li('避難訓練のように、定期的にテストしなければなりません。'));
        alGates(a, ['red', 'green', 'green', 'green', 'red', '']); a.text('cmta-al-res', f('<b>抑制</b>:頻度 · {0} > {1} 件/秒', AL_RATE, AL_MAXRATE)); tone(a, 'cmta-al-res', 'red');
        paint(a, AL_ALL, AL_PROFILE + ' ' + AL_PIPE + ' cmta-al-res cmta-al-kill cmta-al-side'); wires(a, AL_W, AL_W.slice(0, 4).join(' '));
        a.flash('cmta-al-kill');
      }, wait: 4200 },
      { line: al.at('h3', 'r1', 'r2'), say: '規制当局はこうしたブレーキを求めています。日本は 2018 年から<b>高速取引行為者の登録</b>を義務付け、米国と EU は検証済みの発注前チェックとキルスイッチを求めています。', run: function (a) {
        alSide(a, hd('ルール') + li(jp('高速取引行為者', 'kousoku torihiki kouisha', 'registered high-speed trader')) + li('会社はチェックが機能することを示す必要があります。文書、テスト、ログです。') + li('アルゴの変更も、他のリリースと同じくテストと承認を経ます。'));
        alGates(a); a.text('cmta-al-res', 'すべてのゲートが記録され、テストされ、担当者がいる'); tone(a, 'cmta-al-res', 'purple');
        paint(a, AL_ALL, AL_PROFILE + ' ' + AL_PIPE + ' cmta-al-res cmta-al-side'); wires(a, AL_W, AL_W.join(' '));
      }, wait: 4200 },
      { line: al.at('h4', 'ai'), say: 'AI はいまよく四つの場面で役立っています。どの場面でも、モデルが<b>提案</b>し、人が<b>判断</b>します。', run: function (a) {
        alSide(a, hd('AI の活用例') + li('向いている:データが多く、結果が明確で、確認する人がいる。') + li('向いていない:誰も見ていない状態でモデルに売買や不正の報告をさせること。', 'cmtk-bad'));
        mark(a, AL_AI, '', 'cmtk-on');
        paint(a, AL_ALL, AL_AI.join(' ') + ' cmta-al-side'); wires(a, AL_W, '');
      }, wait: 4000 },
      { line: al.at('mr'), say: 'AI モデルには<b>モデルリスク</b>があります。間違う、偏る、市場の変化で劣化することがあります。検証し、説明し、見張りましょう。', run: function (a) {
        alSide(a, hd('モデルリスク') + li('使う前に、作ったチームとは別のチームが<b>検証</b>します。') + li('精度と劣化を<b>監視</b>し、モデルの出力の記録を残します。') + li(jp('モデルリスク', 'moderu risuku', 'model risk')));
        mark(a, AL_AI, AL_AI.join(' '), 'cmtk-on');
        paint(a, AL_ALL, AL_AI.join(' ') + ' cmta-al-side cmta-al-moral'); wires(a, AL_W, '');
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'market-risk-var': {
      facts: [['VaR', 'バリュー・アット・リスク:決めた割合(例えば 5%)の日しか超えないはずの損失額'], ['ヒストリカル法', '過去の相場変動を今日のポジションに当てはめて求める VaR'],
        ['期待ショートフォール(ES)', 'VaR より悪い日の平均損失。テールの深さを示す'], ['ストレステスト', '選んだ厳しいシナリオ(実際のものや仮想のもの)での損失'],
        ['バックテスト', 'VaR を超えた実際の日数を数えてモデルを検証すること'], ['リミット超過', '合意したリミットを超えたリスク。削減か承認が必要で、報告される']],
      pitfalls: ['VaR を最悪のケースと読むこと。テールの日がどれほど悪いかは何も語らない。', '穏やかな期間の履歴を使うこと。嵐の直前に VaR が小さく見えてしまう。',
        'デスクごとの VaR を足し合わせること。分散効果で会社全体の数字は通常小さくなるので、合計は誤解を招く。'],
      uses: ['トレーダー、デスク長、取締役会への日次リスク報告。', 'トレーディング勘定の銀行資本や清算機関の証拠金モデルも、似た考え方を使う。'],
      interview: [{ q: '95% 1日 VaR が 5,200万円です。どういう意味ですか?', a: '約 95% の日は損失が 5,200万円未満に収まるはずで、約 20 日に 1 日はそれを超えることがあり、どこまで超えるかは VaR からはわかりません。だから期待ショートフォールとストレステストも見ます。' },
        { q: 'VaR があるのに、なぜストレステストをするのですか?', a: 'VaR は与えられた履歴しか知りません。ストレステストは、暴落や急な金利上昇のように、その期間に含まれない厳しい変動を問います。' }]
    },
    'market-abuse-surveillance': {
      facts: [['インサイダー取引', '重要な未公表情報に基づく売買'], ['見せ玉 / レイヤリング', '価格を動かすため、取り消すつもりの注文を出すこと'],
        ['仮装売買', '活発に見せかけるため、自分自身と売買すること'], ['売買審査', '注文と約定を調べて不正を探すシステムと担当者'],
        ['SESC', '日本の証券取引等監視委員会。金融庁に置かれている'], ['FIEA', '金融商品取引法:日本の証券分野の中心となる法律']],
      pitfalls: ['約定だけを見ること。見せ玉は注文と取消に現れるので、注文履歴のすべてが必要。', 'アラートを緩くしすぎて担当者が埋もれる、または厳しくしすぎて本物の不正をすり抜けさせること。',
        '通信を忘れること。チャットや通話には、注文データでは見えない意図が表れることが多い。'],
      uses: ['証券会社のコンプライアンス部門がアラートを審査し、当局に報告する。', '取引所も、全取引参加者の注文を対象に独自の監視を行う。'],
      interview: [{ q: '見せ玉を見つけるにはどんなデータが必要ですか?', a: 'トレーダーと口座ごとに、正確なタイムスタンプ付きのすべての注文イベント(新規、訂正、取消、約定)と、その時点の板です。反対側で約定した後に大きな注文が取り消されたことがわかるようにします。' },
        { q: '不正を見逃さずに誤報を減らすにはどうしますか?', a: '商品と流動性ごとにしきい値を調整し、複数のシグナルをスコアにまとめ、リスク順にアラートを並べ、変更は有効にする前に過去の確定事例で検証します。' }]
    },
    'algo-controls-ai': {
      facts: [['親注文 / 子注文', 'アルゴリズムが多数の小さな注文に分ける大きな注文'], ['VWAP', '出来高加重平均価格。よく使われるベンチマークでありアルゴ'],
        ['発注前チェック', '注文が出る前に数量、値段、与信、メッセージ頻度を自動で確認するチェック'], ['キルスイッチ', 'アルゴを止め、未約定の注文を一度に取り消す'],
        ['高速取引行為者の登録', '日本では高速取引を行う会社に登録が必要(2018年から)'], ['モデルリスク', '間違ったモデルや誤った使い方による損失']],
      pitfalls: ['アルゴのチームに自分たちのリミットを管理させること。チェックには独立した担当が必要。', '必要になるその日まで、キルスイッチを一度もテストしないこと。',
        '提案の記録を残さずに AI モデルを使うこと。後で誰も判断を説明できない。'],
      uses: ['証券会社はファンド向けに執行アルゴ(VWAP、TWAP、インプリメンテーション・ショートフォール)を動かす。', '監視や業務部門は機械学習でアラートの順位付けや決済不履行の予測を行う。'],
      interview: [{ q: 'アルゴの発注前チェックを四つ挙げてください。', a: '最大注文数量、直近約定を中心とした価格カラー、与信またはポジションのリミット、メッセージ頻度の制限。そしてそれらすべての上にキルスイッチです。' },
        { q: 'トレーディング会社のどこで AI を使い、どう統制しますか?', a: '例えば監視アラートの順位付けや決済不履行の予測です。独立して検証し、精度と劣化を監視し、出力を記録し、判断は人が行います。' }]
    }
  });
})();
