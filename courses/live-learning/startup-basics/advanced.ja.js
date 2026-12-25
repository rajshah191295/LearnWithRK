/* Startup Basics track: Advanced lessons (level 'adv'): burn and runway, fundraising and dilution,
 * product-market fit. Stage is 800 x 450 px; the right panel is a NOTES panel.
 * Notes are [key, line] pairs and steps point at keys, so the Japanese copy stays aligned. Every step paints
 * its full end state (`when` + draw(a, k)), so a jump lands on the same picture as playback.
 * Every class and id starts with stb- (CSS: advanced.css; shared styles in core.css).
 * People, companies and figures are fictional examples. General education, not financial or legal advice. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var cls = function (a, ids, c, yes) { if (yes) a.add(ids, c); else a.rm(ids, c); };
  var moral = function (id, text) { return I(id, 0, 402, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var fld = function (id, label, value, vid) {
    return '<div class="field stb-fld" id="' + id + '"><i>' + label + '</i><b' + (vid ? ' id="' + vid + '"' : '') + '>' + value + '</b></div>';
  };
  var S = [];
  var lesson = function (o) {
    var keys = o.notes.map(function (r) { return r[0]; });
    var at = function (list) {
      return list.map(function (key) { var i = keys.indexOf(key); if (i < 0) throw new Error(o.id + ': no note ' + key); return i; });
    };
    var ids = Object.keys(o.when), n = o.steps.length;
    S.push({
      level: 'adv', id: o.id, title: o.title, pillar: o.pillar, file: o.id + '.md', tag: o.tag,
      code: o.notes.map(function (r) { return r[1]; }).join('\n'),
      html: o.html,
      steps: o.steps.map(function (s, k) {
        return {
          line: s.l ? at(s.l) : undefined, say: s.say, wait: s.w || 3400,
          run: function (a) {
            var on = [], off = [];
            ids.forEach(function (id) {
              var w = o.when[id], f = Array.isArray(w) ? w[0] : w, t = Array.isArray(w) ? w[1] : n;
              (k >= f && k < t ? on : off).push(o.p + id);
            });
            if (off.length) a.hide(off);
            if (on.length) a.show(on);
            if (o.draw) o.draw(a, k);
          }
        };
      })
    });
  };
  var tick = function (x, y, text, al) { return '<span class="stb-tk" style="left:' + x + 'px;top:' + y + 'px' + (al ? ';' + al : '') + '">' + text + '</span>'; };

  /* ======================= 1. Burn Rate and Runway ======================= */
  (function () {
    var P = 'stb-rw-';
    var CASH = 60, COSTS = 6, REV = 1;               /* ¥M */
    var NET = COSTS - REV, RUNWAY = CASH / NET, RAISE = 6;
    var NET_B = (COSTS - 0.5) - (REV + 0.5), RUNWAY_B = CASH / NET_B;
    if (NET !== 5 || RUNWAY !== 12 || NET_B !== 4 || RUNWAY_B !== 15 || RUNWAY - RAISE !== 6) throw new Error('sb-runway: data drifted');
    /* plot: month m -> x = 70 + 25 m; cash c (¥M) -> y = 340 - c / 60 x 280 */
    var X = function (m) { return 70 + 25 * m; }, Y = function (c) { return Math.round(340 - c / 60 * 280); };
    var axes = '<div class="stb-plot" style="left:50px;top:40px;width:400px;height:280px"></div>' +
      tick(4, 34, '¥60M') + tick(4, 127, '¥40M') + tick(4, 220, '¥20M') + tick(26, 314, '0') +
      [0, 4, 8, 12, 16].map(function (m) { return tick(X(m) - 24, 326, String(m)); }).join('') +
      '<span class="stb-ax" style="left:50px;top:342px">今日からの月数 →</span>';
    lesson({
      p: P, id: 'sb-runway', title: 'バーンレートとランウェイ', pillar: '資金',
      tag: 'ランウェイ ＝ 現金 ÷ 純バーン。<b>資金ゼロの日</b>を知り、そのずっと前に資金調達を始めます。',
      notes: [
        ['h1', '# バーンレートとランウェイ'],
        ['p1', '生き残れる期間を決めるのは利益ではなく現金'],
        ['', ''],
        ['h2', '# バーン'],
        ['b1', '- グロスバーン：毎月出ていく現金のすべて'],
        ['b2', '- ネットバーン：グロスバーン − 売上'],
        ['', ''],
        ['h3', '# ランウェイ'],
        ['r1', '- ランウェイ ＝ 現金 ÷ ネットバーン'],
        ['r2', '- 資金ゼロの日に印をつける'],
        ['', ''],
        ['h4', '# 資金調達には時間がかかる'],
        ['f1', '- 約6か月を見込む'],
        ['f2', '- ランウェイが長いうちに始める'],
        ['', ''],
        ['h5', '# 打ち手'],
        ['s1', '- コスト削減、売上拡大、またはその両方'],
        ['s2', '- デフォルト・アライブ：間に合ううちに売上がコストを上回るか？']
      ],
      html:
        I(P + 'ax', 20, 20, axes, { w: 480, h: 360, cls: 'stb-chart hidden' }) +
        I(P + 'band', X(RUNWAY - RAISE), Y(CASH), '<span>資金調達の期間：最後の6か月</span>', { w: X(RUNWAY) - X(RUNWAY - RAISE), h: 280, cls: 'stb-fband hidden' }) +
        svg(wire(P + 'la', 'M ' + X(0) + ' ' + Y(CASH) + ' L ' + X(RUNWAY) + ' ' + Y(0), { marker: 'none', cls: 'stb-ln stb-lred' }) +
          wire(P + 'lb', 'M ' + X(0) + ' ' + Y(CASH) + ' L ' + X(RUNWAY_B) + ' ' + Y(0), { marker: 'none', cls: 'stb-ln stb-lgreen' })) +
        I(P + 'za', X(RUNWAY) - 9, Y(0) - 9, '', { w: 18, h: 18, cls: 'stb-dot red hidden' }) +
        I(P + 'zb', X(RUNWAY_B) - 9, Y(0) - 9, '', { w: 18, h: 18, cls: 'stb-dot green hidden' }) +
        I(P + 'zt', 300, 362, '資金ゼロ：12か月目', { w: 130, cls: 'stb-tag red hidden' }) +
        I(P + 'cash', 520, 18, '<div class="stb-h">資金計画</div>' + fld(P + 'f1', '銀行の現金', '¥60M') + fld(P + 'f2', 'グロスバーン', '600万円／月') +
          fld(P + 'f3', '売上', '100万円／月') + fld(P + 'f4', 'ネットバーン', '500万円／月') + fld(P + 'f5', 'ランウェイ', '12か月'), { w: 260, cls: 'card blue stb-cmp hidden' }) +
        I(P + 'planb', 520, 212, '<div class="stb-h">プランB</div><div class="stb-txt">コスト −50万円、売上 +50万円 → ネットバーン <b>400万円</b> → ランウェイ <b>15か月</b></div>',
          { w: 260, cls: 'card green hidden' }) +
        I(P + 'alive', 520, 304, '<div class="stb-h">デフォルト・アライブ？</div><div class="stb-txt">今のペースで売上が伸び続けたら、現金が尽きる前にコストをまかなえますか？</div>',
          { w: 260, cls: 'card purple hidden' }) +
        moral(P + 'moral', '資金ゼロの日を知り、何か月も前に動こう'),
      when: { ax: 0, cash: 0, f1: 0, f2: 1, f3: 2, f4: 2, f5: 3, la: 3, za: 4, zt: 4, band: 5, lb: 6, zb: 6, planb: 6, alive: 7, moral: 8 },
      steps: [
        { l: ['h1', 'p1'], say: 'アヤのスタートアップには<b>6,000万円</b>の現金があります。創業者が必ず答えるべき問いは「いつ尽きるか」です。' },
        { l: ['h2', 'b1'], say: '<b>グロスバーン</b>は毎月出ていく現金のすべてです。給与、オフィス、サーバー。ここでは600万円です。' },
        { l: ['b2'], say: '売上が100万円入るので、<b>ネットバーン</b>は600万円 − 100万円 ＝ 月500万円です。' },
        { l: ['h3', 'r1'], say: '<b>ランウェイ</b> ＝ 現金 ÷ ネットバーン ＝ 6,000万円 ÷ 500万円 ＝ 12か月。線は毎月500万円ずつ下がります。' },
        { l: ['r2'], say: '12か月目が<b>資金ゼロの日</b>です。その後は給与が払えないので、全員のカレンダーに入れておきます。' },
        { l: ['h4', 'f1', 'f2'], say: '資金調達には<b>6か月</b>かかることも珍しくありません。だから調達の期間は11か月目ではなく6か月目に始まります。', w: 3800 },
        { l: ['h5', 's1'], say: '打ち手は2つ。コストを50万円削り、売上を50万円伸ばします。ネットバーンは<b>400万円</b>に下がり、ランウェイは<b>15か月</b>に延びます。', w: 4000 },
        { l: ['s2'], say: '<b>デフォルト・アライブ</b>とは、今のペースで売上が伸びたら現金が尽きる前にコストをまかなえるか、という問いです。無理なら今すぐ動きます。', w: 4000 },
        { say: '<b>資金ゼロの日</b>を知り、何か月も前に動きましょう。' }
      ],
      draw: function (a, k) {
        cls(a, P + 'la', 'drawn', k >= 3); cls(a, P + 'lb', 'drawn', k >= 6);
        cls(a, P + 'la', 'stb-dim', k >= 6); cls(a, P + 'f4', 'stb-key', k >= 2 && k < 6); cls(a, P + 'f5', 'stb-key', k >= 3);
        if (k >= 1 && k <= 3) a.flash(P + ['', 'f2', 'f4', 'f5'][k]);
        if (k === 4) a.flash(P + 'za ' + P + 'zt'); if (k === 5) a.flash(P + 'band'); if (k === 6) a.flash(P + 'planb'); if (k === 7) a.flash(P + 'alive');
      }
    });
  })();

  /* ======================= 2. Fundraising and Dilution ======================= */
  (function () {
    var P = 'stb-fr-';
    var SEED = { pre: 400, raise: 100 }, A = { pre: 2000, raise: 500 };   /* ¥M */
    SEED.post = SEED.pre + SEED.raise; A.post = A.pre + A.raise;
    SEED.pct = SEED.raise / SEED.post; A.pct = A.raise / A.post;
    var founder0 = 0.5, founder1 = founder0 * (1 - SEED.pct), founder2 = founder1 * (1 - A.pct), seed2 = SEED.pct * (1 - A.pct);
    var r = function (x) { return Math.round(x * 1000) / 1000; };
    var paper1 = Math.round(founder1 * SEED.post), paper2 = Math.round(founder2 * A.post);
    if (SEED.post !== 500 || A.post !== 2500 || SEED.pct !== 0.2 || A.pct !== 0.2 || r(founder1) !== 0.4 || r(founder2) !== 0.32 || r(seed2) !== 0.16 ||
        r(2 * founder2 + seed2 + A.pct) !== 1 || paper1 !== 200 || paper2 !== 800) throw new Error('sb-dilution: data drifted');
    /* labels for the formula card (pre, new, post), kept literal so the Japanese copy can show them in 億円 */
    var LAB_SEED = ['4億円', '1億円', '5億円'], LAB_A = ['20億円', '5億円', '25億円'];
    if ([SEED.pre, SEED.raise, SEED.post, A.pre, A.raise, A.post].join() !== '400,100,500,2000,500,2500') throw new Error('sb-dilution: labels drifted');
    var seg = function (name, pct, t) {
      return '<i class="' + t + '" style="width:' + Math.round(pct * 100) + '%"><b>' + name + '</b><span>' + Math.round(pct * 100) + '%</span></i>';
    };
    var bar = function (id, y, label, segs) {
      return I(P + 'n' + id, 20, y + 12, label, { w: 112, cls: 'stb-rowl hidden' }) + I(P + 'b' + id, 140, y, segs, { w: 360, h: 52, cls: 'stb-cap hidden' });
    };
    lesson({
      p: P, id: 'sb-dilution', title: '資金調達と希薄化', pillar: '資金調達',
      tag: 'プレマネー、ポストマネー、持ち株比率。ラウンドのたびに、<b>大きくなるはずのパイ</b>の<b>小さな一切れ</b>になります。',
      notes: [
        ['h1', '# 資金調達と希薄化'],
        ['p1', '一般的な教育情報であり、金融・法律の助言ではありません'],
        ['', ''],
        ['h2', '# シードラウンド'],
        ['s1', '- プレマネー：新しいお金が入る前の価値'],
        ['s2', '- ポストマネー ＝ プレマネー ＋ 新しいお金'],
        ['s3', '- 投資家の比率 ＝ 新しいお金 ÷ ポストマネー'],
        ['', ''],
        ['h3', '# シリーズA'],
        ['a1', '- 新しいラウンド、新しいポストマネー'],
        ['a2', '- 既存株主は持ち分の（1 − 新比率）を保つ'],
        ['', ''],
        ['h4', '# いくらの価値があるか'],
        ['v1', '- 一切れは小さく、パイは大きく'],
        ['', ''],
        ['h5', '# 条件を読む'],
        ['t1', '- コンバーティブル：J-KISS（日本）、SAFE（米国）'],
        ['t2', '- 取締役の席、残余財産の優先分配']
      ],
      html:
        I(P + 'title', 20, 22, '会社の持ち主は誰か', { w: 480, cls: 'stb-cnt hidden' }) +
        bar(0, 62, '創業時', seg('アヤ', founder0, 'blue') + seg('ケン', founder0, 'purple')) +
        bar(1, 152, 'シード後', seg('アヤ', founder1, 'blue') + seg('ケン', founder1, 'purple') + seg('シード', SEED.pct, 'amber')) +
        bar(2, 242, 'シリーズA後', seg('アヤ', founder2, 'blue') + seg('ケン', founder2, 'purple') + seg('シード', seed2, 'amber') + seg('A', A.pct, 'green')) +
        I(P + 'edu', 20, 330, '数字は例です。一般的な教育情報であり、金融・法律の助言ではありません。', { w: 480, cls: 'stb-sm hidden' }) +
        I(P + 'frm', 520, 18, '<div class="stb-h" id="' + P + 'fh"></div>' + fld(P + 'fp', 'プレマネー', '', P + 'vp') + fld(P + 'fn', '新しいお金', '', P + 'vn') +
          fld(P + 'fo', 'ポストマネー', '', P + 'vo') + fld(P + 'fs', '投資家の比率', '20%'), { w: 260, cls: 'card amber hidden' }) +
        I(P + 'val', 520, 192, '<div class="stb-h">アヤの持ち分の評価額</div>' + fld(P + 'p1', 'シード：40% × 5億円', '2億円') +
          fld(P + 'p2', 'A：32% × 25億円', '8億円'), { w: 260, cls: 'card blue hidden' }) +
        I(P + 'terms', 520, 304, '<div class="stb-h">条件を読む</div><div class="stb-txt">シードの資金はコンバーティブルで入ることが多くあります。日本では<b>J-KISS</b>、米国ではSAFE。 ' +
          '取締役の席や残余財産の優先分配も確認しましょう。</div>', { w: 260, cls: 'card gray hidden' }) +
        moral(P + 'moral', '大きくなったパイの、小さな一切れを持とう'),
      when: { title: 0, n0: 0, b0: 0, edu: 0, frm: 1, fp: 1, fn: 1, fo: 2, fs: 3, n1: 3, b1: 3, n2: 5, b2: 5, val: 6, terms: 7, moral: 8 },
      steps: [
        { l: ['h1', 'p1'], say: 'アヤとケンが会社を作り、<b>50%ずつ</b>持っています。資金調達のたびに、このパイは切り直されます。' },
        { l: ['h2', 's1'], say: 'シードファンドが、<b>プレマネー</b>評価額4億円で1億円の出資を提案します。プレマネーとは、新しいお金が入る前の会社の価値です。', w: 3800 },
        { l: ['s2'], say: '<b>ポストマネー</b> ＝ プレマネー ＋ 新しいお金 ＝ 4億円 ＋ 1億円 ＝ 5億円。' },
        { l: ['s3'], say: 'ファンドの持ち分は 新しいお金 ÷ ポストマネー ＝ 1億円 ÷ 5億円 ＝ <b>20%</b>。アヤとケンは40%ずつになります。', w: 3800 },
        { l: ['h3', 'a1'], say: '2年後にシリーズA。プレマネー20億円で5億円を調達し、ポストマネーは<b>25億円</b>です。', w: 3800 },
        { l: ['a2'], say: '新しい投資家は 5 ÷ 25 ＝ <b>20%</b>。ほかの全員は持ち分の80%を保ちます。アヤとケンは32%ずつ、シードファンドは16%です。', w: 4200 },
        { l: ['h4', 'v1'], say: 'アヤの一切れは50%から32%に減りましたが、評価額は 32% × 25億円 ＝ <b>8億円</b>。シード後の2億円から増えています。', w: 4200 },
        { l: ['h5', 't1', 't2'], say: 'シードの資金はコンバーティブルで調達されることが多く、日本では<b>J-KISS</b>、米国ではSAFEです。価格以外の条件も読みましょう。', w: 3800 },
        { say: '<b>ずっと大きくなったパイ</b>の、小さな一切れを持ちましょう。' }
      ],
      draw: function (a, k) {
        var isA = k >= 4, R = isA ? A : SEED;
        a.text(P + 'fh', isA ? 'シリーズA' : 'シードラウンド');
        var L = isA ? LAB_A : LAB_SEED;
        a.text(P + 'vp', L[0]); a.text(P + 'vn', L[1]); a.text(P + 'vo', L[2]);
        if (k === 4) a.hide(P + 'fs');
        tone(a, P + 'frm', isA ? 'green' : 'amber');
        if (k >= 1 && k <= 5) a.flash(P + ['', 'fp', 'fo', 'b1', 'frm', 'b2'][k]);
        if (k === 6) a.flash(P + 'val'); if (k === 7) a.flash(P + 'terms');
      }
    });
  })();

  /* ======================= 3. Product-Market Fit ======================= */
  (function () {
    var P = 'stb-pm-';
    var V1 = [100, 70, 50, 36, 25, 17, 11], V2 = [100, 80, 70, 66, 64, 63, 63];
    var SURVEY = { v1: 18, v2: 46 }, BAR = 40;
    if (V1[6] !== 11 || V2[6] !== 63 || V2[5] !== V2[6] || !(SURVEY.v1 < BAR && SURVEY.v2 > BAR)) throw new Error('sb-pmf: data drifted');
    /* plot: month m -> x = 70 + 65 m; retention r% -> y = 340 - 2.8 r */
    var X = function (m) { return 70 + 65 * m; }, Y = function (v) { return Math.round(340 - 2.8 * v); };
    var path = function (d) { return d.map(function (v, m) { return (m ? 'L ' : 'M ') + X(m) + ' ' + Y(v); }).join(' '); };
    var axes = '<div class="stb-plot" style="left:50px;top:40px;width:390px;height:280px"></div>' +
      tick(2, 34, '100%') + tick(10, 174, '50%') + tick(20, 314, '0%') +
      [0, 1, 2, 3, 4, 5, 6].map(function (m) { return tick(X(m) - 24, 326, String(m)); }).join('') +
      '<span class="stb-ax" style="left:120px;top:342px">クリニックが使い始めてからの月数 →</span>';
    var sbar = function (id, label, v) {
      return '<div class="stb-srow" id="' + P + id + '"><span>' + label + '</span><div class="stb-track"><i class="stb-fill" id="' + P + id + 'f"></i>' +
        '<em class="stb-pass" style="left:' + BAR + '%"></em></div><b>' + v + '%</b></div>';
    };
    lesson({
      p: P, id: 'sb-pmf', title: 'プロダクト・マーケット・フィット', pillar: 'フィット',
      tag: 'フィットは<b>継続率</b>に表れます。コホートの曲線が下げ止まって平らになれば、中心となる顧客が価値を得続けている証拠です。',
      notes: [
        ['h1', '# プロダクト・マーケット・フィット'],
        ['p1', '市場が引っ張り、自分は押さなくてよくなる'],
        ['', ''],
        ['h2', '# コホート継続率'],
        ['c1', '- 開始月ごとにユーザーをまとめる'],
        ['c2', '- ゼロに向かって落ちる：まだフィットしていない'],
        ['c3', '- 広告を増やす ＝ 穴のあいたバケツ'],
        ['d1', '- セグメントを絞り、中心の用事を直す'],
        ['d2', '- 平らになる：中心の顧客が残る'],
        ['', ''],
        ['h3', '# アンケートテスト'],
        ['e1', '- 「使えなくなったらどう感じますか？」'],
        ['e2', '- 「とても残念」が40%はよく使われる目安'],
        ['', ''],
        ['h4', '# ほかのサイン'],
        ['g1', '- 紹介、利用の増加、止まったときの強い苦情']
      ],
      html:
        I(P + 'ax', 20, 20, axes, { w: 470, h: 360, cls: 'stb-chart hidden' }) +
        svg(wire(P + 'l1', path(V1), { marker: 'none', cls: 'stb-ln stb-lred' }) + wire(P + 'l2', path(V2), { marker: 'none', cls: 'stb-ln stb-lgreen' })) +
        I(P + 't1', 424, Y(V1[6]) + 6, 'v1: 11%', { w: 66, cls: 'stb-tag red hidden' }) +
        I(P + 't2', 424, Y(V2[6]) - 34, 'v2: 63%', { w: 66, cls: 'stb-tag green hidden' }) +
        I(P + 'leak', 250, 62, '<div class="stb-h">穴のあいたバケツ</div><div class="stb-txt">広告を増やしても、すぐやめるクリニックが入るだけ。</div>', { w: 200, cls: 'card red hidden' }) +
        I(P + 'sv', 510, 18, '<div class="stb-h">アンケート：もう使えなくなったら、どう感じますか？</div><div class="stb-sm">「とても残念」と答えた割合 · 線 ＝ 40%</div>' +
          sbar('s1', 'v1', SURVEY.v1) + sbar('s2', 'v2', SURVEY.v2), { w: 270, cls: 'card purple hidden' }) +
        I(P + 'sig', 510, 196, '<div class="stb-h">ほかのサイン</div><div class="stb-flow"><span class="stb-chip green">クリニックが紹介し合う</span>' +
          '<span class="stb-chip green">利用が伸びる</span><span class="stb-chip green">止まると強い苦情が来る</span></div>', { w: 270, cls: 'card green hidden' }) +
        I(P + 'chg', 510, 316, '<div class="stb-h">v2で変えたこと</div><div class="stb-txt">紙を使うクリニックに絞り、写真の取り込みを追加</div>', { w: 270, cls: 'card blue hidden' }) +
        moral(P + 'moral', '平らになる継続率の曲線こそ、フィットのいちばん確かなサイン'),
      when: { ax: 1, l1: 2, t1: 2, leak: [3, 5], l2: 4, t2: 4, chg: 4, sv: 6, s1: 6, s2: 6, sig: 7, moral: 8 },
      steps: [
        { l: ['h1', 'p1'], say: '<b>プロダクト・マーケット・フィット</b>とは、市場がプロダクトを引っ張ってくれる状態です。顧客が残り、使い、人に勧めます。' },
        { l: ['h2', 'c1'], say: 'アヤは<b>コホート</b>を追います。同じ月に使い始めた100のクリニックのうち、毎月何院がまだ使っているかです。' },
        { l: ['c2'], say: 'バージョン1：曲線は下がり続け、6か月後には<b>11%</b>。ゼロに向かっています。' },
        { l: ['c3'], say: '広告を増やしても<b>穴のあいたバケツ</b>に水を注ぐだけです。成長にお金を使う前に継続率を直します。' },
        { l: ['d1'], say: '紙を使うクリニックに絞り、写真の取り込みを加えました。バージョン2は最初は下がりますが、<b>63%で平らに</b>なります。', w: 3800 },
        { l: ['d2'], say: '<b>平らな尾</b>は、中心の顧客が長く価値を得ている証拠です。これで新しいクリニックが増えるほど、残る土台が大きくなります。' },
        { l: ['h3', 'e1', 'e2'], say: 'アンケートで「もう使えなくなったらどう感じますか？」と聞くと、v2のユーザーの<b>46%</b>が「とても残念」と答えました。よく使われる40%の目安を超えています。', w: 4200 },
        { l: ['h4', 'g1'], say: 'ほかのサイン：クリニックがほかのクリニックを<b>紹介</b>し、利用が伸び、止まると強い苦情が来ます。' },
        { say: '<b>平らになる</b>継続率の曲線こそ、フィットのいちばん確かなサインです。' }
      ],
      draw: function (a, k) {
        cls(a, P + 'l1', 'drawn', k >= 2); cls(a, P + 'l2', 'drawn', k >= 4);
        cls(a, P + 'l1', 'stb-dim', k >= 4);
        a.css(P + 's1f', 'width', k >= 6 ? SURVEY.v1 + '%' : '0%');
        a.css(P + 's2f', 'width', k >= 6 ? SURVEY.v2 + '%' : '0%');
        tone(a, P + 's1f', 'red'); tone(a, P + 's2f', 'green');
        if (k === 3) a.flash(P + 'leak'); if (k === 5) a.flash(P + 't2'); if (k === 6) a.flash(P + 's2'); if (k === 7) a.flash(P + 'sig');
      }
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'sb-runway': {
      facts: [
        ['グロスバーン', '1か月に使う現金のすべて'],
        ['ネットバーン', 'グロスバーンから売上で入る現金を引いたもの'],
        ['ランウェイ', '現金 ÷ ネットバーン（月数）'],
        ['資金ゼロの日', '何も変えなければ銀行残高がゼロになる月'],
        ['デフォルト・アライブ', 'ポール・グレアムの問い：今の成長とコストのままで、現金が尽きる前に黒字になれるか？']
      ],
      pitfalls: [
        '現金ではなく損益計算書の利益を使うこと。未回収の請求書では給与は払えません。',
        '残り3か月で資金調達を始めること。投資家にも切羽詰まっているのが分かります。',
        'まだ決まっていないラウンドを当てにして採用を計画すること。'
      ],
      uses: [
        '取締役会への毎月の資金報告：現金、ネットバーン、ランウェイ、資金ゼロの日。',
        '資金調達のあと、どれくらいの速さで採用するかを決める。'
      ],
      interview: [
        { q: 'スタートアップに6,000万円があり、ネットバーンが500万円です。いつ資金調達を始めるべきですか？', a: 'ランウェイは12か月です。調達には約6か月かかることがあるので、6か月目までに始め、同時にコストや売上などデフォルト・アライブの打ち手にも取り組みます。' }
      ]
    },
    'sb-dilution': {
      facts: [
        ['プレマネー評価額', '新しい投資の前に合意した会社の価値'],
        ['ポストマネー評価額', 'プレマネー ＋ 新しいお金'],
        ['希薄化', '投資家に新しい株を発行すると、自分の比率が下がること'],
        ['J-KISS', '日本で広く使われるシード向けの標準的なコンバーティブル契約。通常は次の株価のつくラウンドで株式に転換されます'],
        ['残余財産の優先分配', '会社が売却されたとき、投資家が先にお金を回収できる条件']
      ],
      pitfalls: [
        '評価額だけを見て、優先分配や取締役会の支配などの条件を見ないこと。',
        '最初のラウンドで出しすぎて、後で創業者の意欲が続かなくなること。',
        '従業員のストックオプション枠を忘れること。これも創業者の比率を下げます。'
      ],
      uses: [
        'ラウンドごとに更新する資本政策表（キャップテーブル）。',
        '2つのタームシートを、価格だけでなく創業者の持ち分と条件で比べる。'
      ],
      interview: [
        { q: '投資家がプレマネー4億円の会社に1億円を出資します。持ち分はいくつですか？', a: 'ポストマネーは5億円なので、100 ÷ 500 ＝ 20%。既存株主は以前の持ち分の80%を保ちます。' }
      ]
    },
    'sb-pmf': {
      facts: [
        ['プロダクト・マーケット・フィット', '良い市場に、その市場を満たせるプロダクトがある状態（マーク・アンドリーセンの言葉）'],
        ['コホート', '使い始めた月ごとにまとめ、時間を追って見るユーザーの集団'],
        ['継続率曲線', 'コホートのうち毎月まだ使っている割合。平らな尾が重要なサイン'],
        ['ショーン・エリスのテスト', 'アンケートで40%以上が「ないと、とても残念」と答えるなら、フィットしている可能性が高い']
      ],
      pitfalls: [
        'コホート継続率ではなくユーザー総数の伸びを見ること。新規登録が穴のあいたバケツを隠します。',
        '曲線が平らになる前に、営業と広告を拡大すること。',
        '一度試しただけの人も含め、全員にアンケートすること。'
      ],
      uses: [
        '探索から拡大に移るタイミングを決める。',
        'トラクションの証拠として、投資家にコホートのグラフを見せる。'
      ],
      interview: [
        { q: 'プロダクト・マーケット・フィットがあるかは、どう分かりますか？', a: 'コホート継続率がゼロに落ちずに平らになり、多くのユーザーがないと「とても残念」と答え、成長が紹介から生まれ始めます。' }
      ]
    }
  });
})();
