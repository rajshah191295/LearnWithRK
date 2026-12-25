/* Automotive track — Foundations (level 'core'): how a car maker makes money, the supplier pyramid,
 * dealers and after-sales, vehicle programmes and platforms.
 * Stage is 800 x 450 px. The right panel is a NOTES panel; steps find their note lines by EXACT text with
 * AUTV.finder (it throws if a line is missing), so notes and steps cannot drift apart, also in Japanese.
 * Every step paints its full end state: render(a, k) sets every value for step k and returns the ids that
 * are visible; AUTV hides the rest. So a deep link or a jump lands on the same picture as playback.
 * window.AUTV holds small helpers shared by every level file of this track (classes aut-*, CSS in core.css).
 * People, companies and figures are fictional examples (Hoshizora Motors is not a real company);
 * prices are example prices. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var JA = document.documentElement.lang === 'ja';

  var AUTV = window.AUTV = {
    TONES: TONES,
    ja: JA,
    /* at('full line', 'full line') -> index (or indexes) of the note lines with exactly that text */
    finder: function (lines, name) {
      return function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var hit = lines.indexOf(arguments[k]);
          if (hit < 0) throw new Error(name + ': note line not found: ' + arguments[k]);
          out.push(hit);
        }
        return out.length === 1 ? out[0] : out;
      };
    },
    tone: function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); },
    num: function (n) { return n.toLocaleString('en-US'); },
    yen: function (n) { return '¥' + Math.round(n).toLocaleString('en-US'); },
    /* large yen amounts: ¥144bn / ¥400M in English, 1,440億円 / 4億円 / 4,500万円 in Japanese */
    big: function (n) {
      var f = function (v) { return v.toLocaleString('en-US', { maximumFractionDigits: 2 }); };
      if (JA) return n >= 1e8 ? f(n / 1e8) + '億円' : f(n / 1e4) + '万円';
      return n >= 1e9 ? '¥' + f(n / 1e9) + 'bn' : '¥' + f(n / 1e6) + 'M';
    },
    pct: function (v, max, d) { var p = Math.pow(10, d || 0); return (Math.round(v / max * 100 * p) / p) + '%'; },
    sq: function (t) { return '<span class="aut-sq" style="--c:var(--' + t + ')"></span>'; },
    /* a bar row: label, track with a fill (#id-f), value (#id-v) */
    bar: function (id, label, t, lw, vw) {
      return '<div class="aut-brow" id="' + id + '" style="' + (lw ? '--lw:' + lw + 'px;' : '') + (vw ? '--vw:' + vw + 'px' : '') + '"><span>' + label + '</span>' +
        '<div class="aut-btr"><i class="aut-bf ' + (t || 'blue') + '" id="' + id + '-f"></i></div><b id="' + id + '-v"></b></div>';
    },
    /* a registry of the items one lesson shows and hides; every item starts hidden */
    reg: function () {
      var ids = [], wires = [];
      var R = {
        I: function (id, x, y, html, o) {
          o = o || {}; ids.push(id);
          return I(id, x, y, html, { w: o.w, h: o.h, style: o.style, cls: (o.cls || '') + ' hidden' });
        },
        /* a row inside a card: label left, value (#vid) right */
        row: function (id, label, vid, cls) {
          ids.push(id);
          return '<div class="aut-row ' + (cls || '') + ' hidden" id="' + id + '"><i>' + label + '</i><b id="' + vid + '"></b></div>';
        },
        part: function (id, html, cls) { ids.push(id); return '<div class="' + (cls || '') + ' hidden" id="' + id + '">' + html + '</div>'; },
        w: function (id, d, o) { wires.push(id); return wire(id, d, o); },
        node: function (id, x, y, w, title, sub, t, h) {
          return R.I(id, x, y, title + (sub ? '<small>' + sub + '</small>' : ''), { w: w, h: h, cls: 'card aut-c aut-node ' + (t || 'gray') });
        },
        card: function (id, x, y, w, hd, body, t, h) {
          return R.I(id, x, y, (hd ? '<div class="hd">' + hd + '</div>' : '') + body, { w: w, h: h, cls: 'card aut-c ' + (t || 'gray') });
        },
        moral: function (id, text) { return R.I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral' }); },
        paint: function (a, vis) {
          var on = {};
          [].concat(vis).join(' ').split(/\s+/).forEach(function (v) { if (v) on[v] = 1; });
          Object.keys(on).forEach(function (id) {
            if (ids.indexOf(id) < 0 && wires.indexOf(id) < 0) throw new Error('AUTV: unknown id ' + id);
          });
          var sh = [], hd = [], dr = [], ud = [];
          ids.forEach(function (id) { (on[id] ? sh : hd).push(id); });
          wires.forEach(function (id) { (on[id] ? dr : ud).push(id); });
          if (hd.length) a.hide(hd);
          if (sh.length) a.show(sh);
          if (ud.length) a.rm(ud, 'drawn');
          if (dr.length) a.add(dr, 'drawn');
        }
      };
      return R;
    },
    /* build a scene: d = { level, id, title, pillar, file, tag, lines, html, R, steps: [{ at, say, wait }],
       render(a, k) -> visible ids, after(a, k) optional (runs after painting, for staggered reveals) } */
    lesson: function (d) {
      if (d.steps.length < 8 || d.steps.length > 10) throw new Error(d.id + ': needs 8-10 steps');
      return {
        level: d.level, id: d.id, title: d.title, pillar: d.pillar, file: d.file, tag: d.tag,
        code: d.lines.join('\n'), html: d.html,
        steps: d.steps.map(function (s, k) {
          return { line: s.at, say: s.say, wait: s.wait || 3600,
            run: function (a) { var v = d.render(a, k); d.R.paint(a, v); if (d.after) d.after(a, k); } };
        })
      };
    },
    svg: svg
  };
  var yen = AUTV.yen, big = AUTV.big, num = AUTV.num, pct = AUTV.pct, tone = AUTV.tone, sq = AUTV.sq, bar = AUTV.bar;

  var S = [];

  /* ======================= 1. How a Car Maker Makes Money ======================= */
  (function () {
    var L = [
      '# 自動車メーカーはどう稼ぐか',
      'Hoshizora Motors は中型車 Breeze を販売している',
      '',
      '# バリューチェーン',
      '- Tier 3 → Tier 2 → Tier 1 → OEM → 販売店 → 顧客',
      '',
      '# 4,000,000円の価格の行き先',
      '- 販売店のマージンと費用：400,000円（10%）',
      '- OEM の売上：1台3,600,000円',
      '',
      '# OEM の1台あたりコスト',
      '- サプライヤーからの購入部品：2,520,000円（70%）',
      '- 自社組立（人件費、エネルギー、工場）：360,000円',
      '- 研究開発と金型：1,440億円 ÷ 500,000台 = 288,000円',
      '- 販売、広告、保証、間接費：252,000円',
      '- 営業利益：180,000円（OEM 売上の5%）',
      '',
      '# 台数がすべてを決める',
      '- 400,000台だけなら：研究開発費1台360,000円、利益108,000円（3%）',
      '',
      '# 新車以外の利益',
      '- ファイナンス、部品とサービス、中古車、コネクテッドサービス',
      '',
      '# まとめ',
      '- 大量販売で薄利。価値の大半はサプライヤーが生む'
    ];
    var at = AUTV.finder(L, 'aut-value-chain');
    var PRICE = 4000000, DEALER = 400000, REV = PRICE - DEALER, PARTS = 2520000, PROD = 360000, SGA = 252000;
    var PROG = 144e9, CARS = 500000, CARS2 = 400000;
    var RD = PROG / CARS, RD2 = PROG / CARS2, PROFIT = REV - PARTS - PROD - RD - SGA, PROFIT2 = REV - PARTS - PROD - RD2 - SGA;
    if (REV !== 3600000 || PARTS / REV !== 0.7 || RD !== 288000 || RD2 !== 360000 || PROFIT !== 180000 || PROFIT2 !== 108000 ||
      PROFIT / REV !== 0.05 || PROFIT2 / REV !== 0.03) throw new Error('aut-value-chain: data drifted');
    var R = AUTV.reg();
    var NODES = [['Tier 3', '鉄鋼、樹脂'], ['Tier 2', 'モーター、半導体'], ['Tier 1', 'シート、ブレーキ'], ['OEM', 'Hoshizora'], ['販売店', '販売・整備'], ['顧客', '400万円を支払う']];
    var NT = ['blue', 'blue', 'blue', 'purple', 'green', 'gray'];
    var SEG = ['gray', 'amber', 'blue', 'purple', 'red', 'green'];
    var html = svg([0, 1, 2, 3, 4].map(function (k) {
      var x = 8 + k * 132 + 116;
      return R.w('aut1-w' + k, 'M' + (x + 1) + ' 40 L' + (x + 15) + ' 40', { cls: 'aut-blue' });
    }).join('')) + NODES.map(function (n, k) { return R.node('aut1-n' + k, 8 + k * 132, 14, 116, n[0], n[1], NT[k]); }).join('');
    html += R.card('aut1-price', 16, 92, 470, '4,000,000円の行き先',
      '<div class="aut-stack">' + SEG.map(function (t, k) { return '<i class="' + t + '" id="aut1-s' + k + '"></i>'; }).join('') + '</div>' +
      R.row('aut1-r0', sq('gray') + '販売店のマージンと費用', 'aut1-v0') +
      R.row('aut1-r1', 'OEM の1台あたり売上', 'aut1-v1', 'aut-key') +
      R.row('aut1-r2', sq('amber') + 'サプライヤーからの購入部品', 'aut1-v2') +
      R.row('aut1-r3', sq('blue') + '自社組立', 'aut1-v3') +
      R.row('aut1-r4', sq('purple') + '研究開発と金型', 'aut1-v4') +
      R.row('aut1-r5', sq('red') + '販売・保証・間接費', 'aut1-v5') +
      R.row('aut1-r6', sq('green') + '営業利益', 'aut1-v6'), 'gray');
    html += R.card('aut1-vol', 506, 92, 278, '1台あたりの研究開発・金型費',
      '<div class="aut-row"><i>プログラム費用</i><b>' + big(PROG) + '</b></div>' +
      '<div class="aut-row"><i>生涯の生産台数</i><b id="aut1-vc"></b></div>' +
      '<div class="aut-row aut-key"><i>1台あたり</i><b id="aut1-vp"></b></div>', 'purple');
    html += R.card('aut1-pool', 506, 250, 278, '新車以外の利益',
      '<div class="aut-chips"><span class="chip green">ファイナンス・リース</span><span class="chip green">部品・サービス</span>' +
      '<span class="chip green">中古車</span><span class="chip green">コネクテッドサービス</span></div>', 'green');
    html += R.moral('aut1-moral', '大量販売で薄利。価値の大半はサプライヤーが生む');

    S.push(AUTV.lesson({
      level: 'core', id: 'aut-value-chain', title: '自動車メーカーはどう稼ぐか', pillar: 'ビジネス', file: 'value-chain.md',
      tag: '自動車メーカーの手元に残るのは価格の<b>薄いマージン</b>だけ。だから<b>台数</b>とサプライヤーが利益を決めます。',
      lines: L, html: html, R: R,
      steps: [
        { at: at('# 自動車メーカーはどう稼ぐか', 'Hoshizora Motors は中型車 Breeze を販売している'),
          say: '架空の自動車メーカー Hoshizora Motors は Breeze を<b>4,000,000円</b>で販売しています。そのお金はどこへ行くのでしょう？' },
        { at: at('# バリューチェーン', '- Tier 3 → Tier 2 → Tier 1 → OEM → 販売店 → 顧客'),
          say: '車の背後には連鎖があります：素材（<b>Tier 3</b>）→ 部品（<b>Tier 2</b>）→ システム（<b>Tier 1</b>）→ 組み立ててブランドを付ける <b>OEM</b> → <b>販売店</b>。' },
        { at: at('# 4,000,000円の価格の行き先', '- 販売店のマージンと費用：400,000円（10%）'),
          say: '販売店はショールーム、スタッフ、自社の利益のために約<b>400,000円</b>（10%）を受け取ります。' },
        { at: at('- OEM の売上：1台3,600,000円'),
          say: 'つまり OEM が受け取るのは1台<b>3,600,000円</b>。すべての費用と利益をこの中に収めなければなりません。' },
        { at: at('# OEM の1台あたりコスト', '- サプライヤーからの購入部品：2,520,000円（70%）'),
          say: '圧倒的に大きいコストは、サプライヤーからの購入部品<b>2,520,000円</b>（70%）。車の大部分は OEM の外で作られます。' },
        { at: at('- 自社組立（人件費、エネルギー、工場）：360,000円', '- 研究開発と金型：1,440億円 ÷ 500,000台 = 288,000円'),
          say: '自社組立が<b>360,000円</b>。研究開発と金型はプログラム全体で1,440億円、500,000台で割ると1台<b>288,000円</b>です。', wait: 4200 },
        { at: at('- 販売、広告、保証、間接費：252,000円', '- 営業利益：180,000円（OEM 売上の5%）'),
          say: '販売、保証、間接費が<b>252,000円</b>。残りは<b>180,000円</b>：営業利益率5%です。' },
        { at: at('# 台数がすべてを決める', '- 400,000台だけなら：研究開発費1台360,000円、利益108,000円（3%）'),
          say: '<b>400,000</b>台しか売れなければ、1台が研究開発費360,000円を背負い、利益は<b>108,000円</b>（3%）に落ちます。台数がすべてを決めます。', wait: 4200 },
        { at: at('# 新車以外の利益', '- ファイナンス、部品とサービス、中古車、コネクテッドサービス'),
          say: '計画に戻ります。新車の薄い利益は、メーカーを何年も続く収入へ向かわせます：<b>ファイナンス</b>、<b>部品とサービス</b>、中古車、コネクテッドサービスです。' },
        { at: at('# まとめ', '- 大量販売で薄利。価値の大半はサプライヤーが生む'),
          say: 'まとめ：自動車メーカーは<b>大量販売で薄く稼ぎ</b>、どの車でも価値の大半はサプライヤーが生みます。' }
      ],
      render: function (a, k) {
        var v = ['aut1-price'];
        v.push(k === 0 ? 'aut1-n3 aut1-n5' : 'aut1-n0 aut1-n1 aut1-n2 aut1-n3 aut1-n4 aut1-n5 aut1-w0 aut1-w1 aut1-w2 aut1-w3 aut1-w4');
        var rows = [2, 3, 4, 5, 5, 6, 6];
        rows.forEach(function (from, i) { if (k >= from) v.push('aut1-r' + i); });
        if (k >= 5) v.push('aut1-vol');
        if (k >= 8) v.push('aut1-pool');
        if (k === 9) v.push('aut1-moral');
        var cars = k === 7 ? CARS2 : CARS, rd = PROG / cars, profit = REV - PARTS - PROD - rd - SGA;
        var vals = [yen(DEALER) + ' · 10%', yen(REV), yen(PARTS) + ' · 70%', yen(PROD), yen(rd), yen(SGA), yen(profit) + ' · ' + pct(profit, REV)];
        vals.forEach(function (t, i) { a.text('aut1-v' + i, t); });
        a.text('aut1-vc', num(cars)); a.text('aut1-vp', yen(rd));
        var segs = [DEALER, PARTS, PROD, rd, SGA, profit], segFrom = [2, 4, 5, 5, 6, 6];
        segs.forEach(function (s, i) { a.css('aut1-s' + i, 'width', k >= segFrom[i] ? pct(s, PRICE, 2) : '0%'); });
        if (k === 7) a.add('aut1-r6 aut1-r4', 'aut-bad'); else a.rm('aut1-r6 aut1-r4', 'aut-bad');
        tone(a, 'aut1-n0 aut1-n1 aut1-n2', k === 4 ? 'amber' : 'blue');
        if (k === 2) a.send('aut1-n5', 'aut1-n4', '¥4.0M');
        if (k === 3) a.send('aut1-n4', 'aut1-n3', '¥3.6M');
        if (k === 4) a.send('aut1-n3', 'aut1-n2', '¥2.52M');
        return v;
      }
    }));
  })();

  /* ======================= 2. OEMs and the Supplier Pyramid ======================= */
  (function () {
    var L = [
      '# OEM とサプライヤーのピラミッド',
      '- OEM：車を設計し、組み立て、ブランドを持つ',
      '- Tier 1：OEM にシステム一式を納める（シート、ブレーキ、ECU）',
      '- Tier 2：Tier 1 向けの部品（モーター、ウレタン、半導体）',
      '- Tier 3：素材と基礎部品（鉄鋼、樹脂、電線）',
      '',
      '# 1組のシート、複数の階層',
      '- Kumo Seats（Tier 1）はシート1台分を120,000円で販売',
      '- 中身：Minami Denshi（Tier 2）のモーター4個、各6,000円',
      '',
      '# ジャストインタイム、順序納入',
      '- ライン：1時間60台。シートは2時間ごとに到着',
      '- トラック1台に120台分、すでに組立順',
      '',
      '# チェーンの奥での断絶',
      '- Tier 3 で樹脂が止まる。在庫：Tier 2 は3日、Tier 1 は1日',
      '- 工場のシートは2時間分、その後ラインが止まる',
      '',
      '# ピラミッドを数える',
      '- OEM 1社 ← Tier 1 約250社 ← Tier 2 約2,000社 ← 多数の Tier 3',
      '',
      '# まとめ',
      '- OEM に見えるのは Tier 1。リスクはもっと奥に潜む'
    ];
    var at = AUTV.finder(L, 'aut-supplier-pyramid');
    var SEAT = 120000, MOTOR = 6000, NMOT = 4, RATE = 60, EVERY = 2, RESIN_D = 3, MOTOR_D = 1, SEAT_H = 2;
    var MOTORS = MOTOR * NMOT, SETS = RATE * EVERY, STOP_H = (RESIN_D + MOTOR_D) * 24 + SEAT_H;
    if (MOTORS !== 24000 || MOTORS / SEAT !== 0.2 || SETS !== 120 || STOP_H !== 98) throw new Error('aut-supplier-pyramid: data drifted');
    var R = AUTV.reg();
    var LAY = [['OEM', '設計・組立・ブランド', 'purple', 150], ['Tier 1', 'シート · ブレーキ · ECU', 'blue', 250],
      ['Tier 2', 'モーター · ウレタン · 半導体', 'green', 350], ['Tier 3', '鉄鋼 · 樹脂 · 電線', 'amber', 440]];
    var CNT = ['1', '約250社', '約2,000社', '多数の企業'];
    var html = LAY.map(function (l, k) {
      return R.I('aut2-l' + k, 232 - l[3] / 2, 16 + k * 72, '<b>' + l[0] + '</b><small>' + l[1] + '</small>', { w: l[3], h: 62, cls: 'card aut-c aut-node aut2-layer ' + l[2] });
    }).join('') + CNT.map(function (c, k) { return R.I('aut2-t' + k, 462, 36 + k * 72, c, { cls: 'aut-tag gray' }); }).join('');
    html += R.card('aut2-seat', 540, 16, 244, 'シート1組（1台分）',
      '<div class="aut-row"><i>Kumo Seats · Tier 1</i><b>' + yen(SEAT) + '</b></div>' +
      '<div class="aut-row"><i>' + NMOT + ' モーター × ' + yen(MOTOR) + '</i><b>' + yen(MOTORS) + '</b></div>' +
      '<div class="aut-row aut-key"><i>Tier 2 の割合</i><b>' + pct(MOTORS, SEAT) + '</b></div>', 'blue');
    html += R.card('aut2-jit', 540, 164, 244, 'ジャストインタイム、順序納入',
      '<div class="aut-row"><i>ライン速度</i><b>' + RATE + ' 台/時</b></div>' +
      '<div class="aut-row"><i>トラックの間隔</i><b>' + EVERY + ' h</b></div>' +
      '<div class="aut-row aut-key"><i>トラック1台のシート数</i><b>' + SETS + '</b></div>' +
      '<div class="aut-cap">組立順、大きな在庫なし</div>', 'green');
    html += R.card('aut2-rip', 540, 164, 244, 'Tier 3 で樹脂が止まる',
      R.row('aut2-q0', 'Tier 2 の在庫', 'aut2-qv0') + R.row('aut2-q1', 'Tier 1 の在庫', 'aut2-qv1') +
      R.row('aut2-q2', '工場のシート', 'aut2-qv2') + R.row('aut2-q3', 'ライン停止まで', 'aut2-qv3', 'aut-bad'), 'red');
    html += R.card('aut2-vis', 10, 312, 440, 'Hoshizora に見えるもの',
      '<div class="aut-chips"><span class="chip green">Tier 1：契約・データあり</span><span class="chip red">Tier 2〜3：ほぼ見えない</span></div>', 'gray');
    html += R.moral('aut2-moral', 'OEM に見えるのは Tier 1。リスクはもっと奥に潜む');

    S.push(AUTV.lesson({
      level: 'core', id: 'aut-supplier-pyramid', title: 'OEM とサプライヤーのピラミッド', pillar: 'サプライチェーン', file: 'supplier-pyramid.md',
      tag: '車は<b>サプライヤーのピラミッド</b>で作られます。底辺での断絶が頂点のラインを止めることがあります。',
      lines: L, html: html, R: R,
      steps: [
        { at: at('# OEM とサプライヤーのピラミッド', '- OEM：車を設計し、組み立て、ブランドを持つ'),
          say: '頂点にいるのが <b>OEM</b>（完成車メーカー）。Hoshizora は車を設計し、組み立て、ブランドを持ちます。' },
        { at: at('- Tier 1：OEM にシステム一式を納める（シート、ブレーキ、ECU）'),
          say: '<b>Tier 1</b> サプライヤーは OEM にシステム一式を直接納めます：シート、ブレーキ、電子制御ユニット（<b>ECU</b>）。' },
        { at: at('- Tier 2：Tier 1 向けの部品（モーター、ウレタン、半導体）'),
          say: '<b>Tier 2</b> サプライヤーは Tier 1 向けの部品を作ります：電気モーター、シート用ウレタン、半導体。' },
        { at: at('- Tier 3：素材と基礎部品（鉄鋼、樹脂、電線）'),
          say: '<b>Tier 3</b> は素材と基礎部品を供給します：鉄鋼、プラスチック樹脂、銅線。ピラミッドは下へ行くほど広がります。' },
        { at: at('# 1組のシート、複数の階層', '- Kumo Seats（Tier 1）はシート1台分を120,000円で販売', '- 中身：Minami Denshi（Tier 2）のモーター4個、各6,000円'),
          say: 'Kumo Seats（Tier 1）はシート1台分を<b>120,000円</b>で販売。中には Tier 2 のモーターが4個、各6,000円：価値の<b>20%</b>です。', wait: 4000 },
        { at: at('# ジャストインタイム、順序納入', '- ライン：1時間60台。シートは2時間ごとに到着', '- トラック1台に120台分、すでに組立順'),
          say: 'シートは<b>ジャストインタイム・順序納入</b>で届きます。2時間ごとにトラックが120台分を、車の組立順に並べて運びます。', wait: 4000 },
        { at: at('# チェーンの奥での断絶', '- Tier 3 で樹脂が止まる。在庫：Tier 2 は3日、Tier 1 は1日', '- 工場のシートは2時間分、その後ラインが止まる'),
          say: 'ここで Tier 3 の樹脂が止まります。Tier 2 は3日で、Tier 1 はその1日後に在庫が尽き、工場は<b>約4日後に停止</b>します。', wait: 4400 },
        { at: at('# ピラミッドを数える', '- OEM 1社 ← Tier 1 約250社 ← Tier 2 約2,000社 ← 多数の Tier 3'),
          say: 'OEM 1社は約<b>250</b>社の Tier 1 から買い、Tier 1 は数千社の Tier 2 から買います。Hoshizora が契約しているのは Tier 1 だけなので、その下はほとんど見えません。', wait: 4000 },
        { at: at('# まとめ', '- OEM に見えるのは Tier 1。リスクはもっと奥に潜む'),
          say: 'まとめ：OEM は Tier 1 を管理しますが、<b>リスクはピラミッドのもっと奥に潜んでいる</b>ことが多いのです。' }
      ],
      render: function (a, k) {
        var v = [];
        for (var i = 0; i < 4; i++) if (k >= i) v.push('aut2-l' + i);
        if (k >= 4) v.push('aut2-seat');
        if (k === 5) v.push('aut2-jit');
        if (k === 6) v.push('aut2-rip aut2-q0 aut2-q1 aut2-q2 aut2-q3');
        if (k >= 7) v.push('aut2-t0 aut2-t1 aut2-t2 aut2-t3 aut2-vis');
        if (k === 8) v.push('aut2-moral');
        a.text('aut2-qv0', RESIN_D + '日'); a.text('aut2-qv1', MOTOR_D + '日'); a.text('aut2-qv2', SEAT_H + '時間');
        a.text('aut2-qv3', '≈ ' + Math.floor(STOP_H / 24) + '日');
        LAY.forEach(function (l, i) { tone(a, 'aut2-l' + i, l[2]); });
        if (k === 4) a.send('aut2-l2', 'aut2-l1', 'モーター4個');
        return v;
      },
      after: function (a, k) {
        if (k !== 6) return;
        [3, 2, 1, 0].forEach(function (i, n) { a.later(150 + n * 450, function () { tone(a, 'aut2-l' + i, 'red'); }); });
        if (!a.instant) {
          a.hide('aut2-q1 aut2-q2 aut2-q3');
          [1, 2, 3].forEach(function (i) { a.later(i * 450, function () { a.show('aut2-q' + i); }); });
        }
      }
    }));
  })();

  /* ======================= 3. Dealers and After-Sales ======================= */
  (function () {
    var L = [
      '# 販売店とアフターサービス',
      '横浜の販売店 Hoshizora Minato の1年間',
      '',
      '# 売上（百万円）',
      '- 新車 4,000 · 中古車 1,200',
      '- サービス・部品 800 · ファイナンス・保険 100',
      '',
      '# 粗利益（百万円）',
      '- 新車 200（5%）· 中古車 120（10%）',
      '- サービス・部品 360（45%）· ファイナンス・保険 90（90%）',
      '',
      '# 本当の利益はどこにあるか',
      '- サービス：売上の13%、粗利益の47%',
      '- 吸収率：サービス粗利 ÷ 固定費 = 360 ÷ 450 = 80%',
      '',
      '# 顧客のループ',
      '- 販売 → 保証修理 → 点検 → 下取り → 次の販売',
      '',
      '# OEM から見たアフターサービス',
      '- 純正部品とアクセサリーは利益率が高い',
      '- 保証が切れると独立系整備工場と競合',
      '',
      '# まとめ',
      '- 新車が顧客を連れてきて、サービスが販売店を支える'
    ];
    var at = AUTV.finder(L, 'aut-dealers-aftersales');
    var LINES = [['新車', 4000, 200], ['中古車', 1200, 120], ['サービス・部品', 800, 360], ['ファイナンス・保険', 100, 90]];
    var REV = 0, GP = 0, FIXED = 450;
    LINES.forEach(function (l) { REV += l[1]; GP += l[2]; });
    var SVC_REV = Math.round(800 / REV * 100), SVC_GP = Math.round(360 / GP * 100), ABS = Math.round(360 / FIXED * 100);
    var MAXR = 4000, MAXG = 360;
    if (REV !== 6100 || GP !== 770 || SVC_REV !== 13 || SVC_GP !== 47 || ABS !== 80) throw new Error('aut-dealers-aftersales: data drifted');
    var R = AUTV.reg();
    var html = R.card('aut3-main', 16, 14, 500, '販売店 Hoshizora Minato の1年間（百万円）',
      '<div class="aut1-legend"><span>' + sq('blue') + '売上</span><span>' + sq('green') + '粗利益</span><span>棒ごとに縮尺が異なる</span></div>' +
      LINES.map(function (l, k) {
        return '<div class="aut3-grp"><span>' + l[0] + '</span><div class="aut3-bars">' +
          '<div class="aut-btr"><i class="aut-bf blue" id="aut3-g' + k + '-rf"></i></div><b id="aut3-g' + k + '-rv"></b>' +
          '<div class="aut-btr"><i class="aut-bf green" id="aut3-g' + k + '-pf"></i></div><b id="aut3-g' + k + '-pv"></b></div></div>';
      }).join(''), 'gray');
    html += R.card('aut3-share', 532, 14, 252, 'サービス・部品',
      '<div class="aut-row"><i>売上に占める割合</i><b>' + SVC_REV + '%</b></div>' +
      '<div class="aut-row aut-good"><i>粗利益に占める割合</i><b>' + SVC_GP + '%</b></div>', 'green');
    html += R.card('aut3-abs', 532, 132, 252, 'サービス吸収率',
      '<div class="aut-row"><i>サービス粗利益</i><b>' + big(360e6) + '</b></div>' +
      '<div class="aut-row"><i>固定費</i><b>' + big(FIXED * 1e6) + '</b></div>' +
      '<div class="aut-row aut-key"><i>吸収率</i><b>' + ABS + '%</b></div>', 'amber');
    var LOOP = ['販売', '保証修理', '点検', '下取り', '次の販売'];
    html += svg([0, 1, 2, 3].map(function (k) {
      var x = 16 + k * 102 + 88;
      return R.w('aut3-pw' + k, 'M' + (x + 1) + ' 292 L' + (x + 13) + ' 292', { cls: 'aut-green' });
    }).join('') + R.w('aut3-pw4', 'M468 322 Q 264 372 60 322', { cls: 'aut-green dashed' })) +
      LOOP.map(function (t, k) { return R.I('aut3-p' + k, 16 + k * 102, 270, t, { w: 88, cls: 'card aut-c aut3-loop ' + (k === 0 || k === 4 ? 'blue' : 'green') }); }).join('');
    html += R.card('aut3-oem', 532, 262, 252, 'OEM 側',
      '<div class="aut-chips"><span class="chip green">純正部品</span><span class="chip green">アクセサリー</span>' +
      '<span class="chip red">独立系整備工場</span><span class="chip blue">遠隔診断</span></div>', 'purple');
    html += R.moral('aut3-moral', '新車が顧客を連れてきて、サービスが販売店を支える');

    S.push(AUTV.lesson({
      level: 'core', id: 'aut-dealers-aftersales', title: '販売店とアフターサービス', pillar: 'ビジネス', file: 'dealers.md',
      tag: '販売店は薄い利益で車を売り、<b>サービス、部品、ファイナンス</b>で稼いでいます。',
      lines: L, html: html, R: R,
      steps: [
        { at: at('# 販売店とアフターサービス', '横浜の販売店 Hoshizora Minato の1年間'),
          say: 'Hoshizora Minato は横浜にある架空の販売店です。事業は4つ：<b>新車</b>、<b>中古車</b>、<b>サービスと部品</b>、<b>ファイナンスと保険</b>。' },
        { at: at('# 売上（百万円）', '- 新車 4,000 · 中古車 1,200', '- サービス・部品 800 · ファイナンス・保険 100'),
          say: '売上では新車が圧倒的：61億円のうち<b>40億円</b>。サービスと部品は8億円で小さく見えます。' },
        { at: at('# 粗利益（百万円）', '- 新車 200（5%）· 中古車 120（10%）', '- サービス・部品 360（45%）· ファイナンス・保険 90（90%）'),
          say: '粗利益で見ると話は別です。サービスと部品は<b>3.6億円</b>を稼ぎ、新車（2億円）より多いのです。' },
        { at: at('- 新車 200（5%）· 中古車 120（10%）', '- サービス・部品 360（45%）· ファイナンス・保険 90（90%）'),
          say: '利益率がその理由です：新車<b>5%</b>、中古車10%、サービスと部品<b>45%</b>、ファイナンス手数料90%。' },
        { at: at('# 本当の利益はどこにあるか', '- サービス：売上の13%、粗利益の47%'),
          say: 'サービスと部品は売上のわずか<b>13%</b>ですが、粗利益の<b>47%</b>を占めます。' },
        { at: at('- 吸収率：サービス粗利 ÷ 固定費 = 360 ÷ 450 = 80%'),
          say: '販売店は<b>吸収率</b>を追います：サービス粗利益 ÷ 固定費。80%なら、車を1台も売らないうちに整備工場が家賃と給与の大半を払っています。', wait: 4400 },
        { at: at('# 顧客のループ', '- 販売 → 保証修理 → 点検 → 下取り → 次の販売'),
          say: '目標は<b>ループ</b>です：車を売り、保証期間中に整備し、点検を行い、下取りして、次の車を売る。' },
        { at: at('# OEM から見たアフターサービス', '- 純正部品とアクセサリーは利益率が高い', '- 保証が切れると独立系整備工場と競合'),
          say: 'OEM は<b>純正部品</b>とアクセサリーで稼ぎます。保証が切れると独立系整備工場が競合しますが、コネクテッドカーと遠隔診断が顧客をつなぎとめます。', wait: 4400 },
        { at: at('# まとめ', '- 新車が顧客を連れてきて、サービスが販売店を支える'),
          say: 'まとめ：<b>新車が顧客を連れてきて</b>、サービス・部品・ファイナンスが販売店を支えます。' }
      ],
      render: function (a, k) {
        var v = ['aut3-main'];
        if (k >= 4) v.push('aut3-share');
        if (k >= 5) v.push('aut3-abs');
        if (k >= 6) v.push('aut3-p0 aut3-p1 aut3-p2 aut3-p3 aut3-p4 aut3-pw0 aut3-pw1 aut3-pw2 aut3-pw3 aut3-pw4');
        if (k >= 7) v.push('aut3-oem');
        if (k === 8) v.push('aut3-moral');
        LINES.forEach(function (l, i) {
          var g = 'aut3-g' + i;
          a.css(g + '-rf', 'width', k >= 1 ? pct(l[1], MAXR, 1) : '0%');
          a.text(g + '-rv', k >= 1 ? num(l[1]) : '');
          a.css(g + '-pf', 'width', k >= 2 ? pct(l[2], MAXG, 1) : '0%');
          a.text(g + '-pv', k >= 2 ? num(l[2]) + (k >= 3 ? ' · ' + pct(l[2], l[1]) : '') : '');
        });
        return v;
      }
    }));
  })();

  /* ======================= 4. Vehicle Programmes, SOP and Platforms ======================= */
  (function () {
    var L = [
      '# 車両プログラム、SOP、プラットフォーム',
      '- プログラム：開発に約3〜4年、生産は約7年',
      '',
      '# Breeze プログラムのマイルストーン',
      '- コンセプトと事業計画：0〜18か月目',
      '- 18か月目にデザインフリーズ：大きな変更は止まる',
      '- 設計、試作、試験：18〜36か月目',
      '- サプライヤーの金型と部品承認（PPAP）：30〜40か月目',
      '- 実ラインでの量産試作：36〜42か月目',
      '- SOP（量産開始）：42か月目',
      '- 中間期にマイナーチェンジ、約7年後に EOP',
      '',
      '# 遅い変更のコスト（目安）',
      '- ゲートを1つ越えるごとに変更コストは約10倍',
      '',
      '# プラットフォームの共有',
      '- 1つのプラットフォームにセダン、SUV、ワゴン',
      '- 単独：3 × 1,000億円 = 3,000億円',
      '- 共有：プラットフォーム1,200億円 + 3 × 400億円 = 2,400億円',
      '- 3,000,000台で：1台100,000円 → 80,000円',
      '- リスク：1つの欠陥が3車種すべてのリコールになる',
      '',
      '# まとめ',
      '- 早く決め、期限どおりに凍結し、顧客に見えない部分を共有する'
    ];
    var at = AUTV.finder(L, 'aut-programmes-sop');
    var ALONE = 100e9, PLAT = 120e9, HAT = 40e9, CARS = 3e6;
    var A3 = 3 * ALONE, SH = PLAT + 3 * HAT, SAVE = A3 - SH, PC1 = A3 / CARS, PC2 = SH / CARS;
    if (A3 !== 300e9 || SH !== 240e9 || SAVE / A3 !== 0.2 || PC1 !== 100000 || PC2 !== 80000) throw new Error('aut-programmes-sop: data drifted');
    var R = AUTV.reg();
    var BLK = [['コンセプトと事業計画', '0〜18か月目'], ['設計と試作', '18〜36か月目'], ['金型と PPAP', '30〜40か月目'],
      ['量産試作', '36〜42か月目'], ['SOP', '42か月目'], ['生産・マイチェン・EOP', '42〜126か月目']];
    var html = BLK.map(function (b, k) { return R.I('aut4-b' + k, 8 + k * 132, 16, b[0] + '<small>' + b[1] + '</small>', { w: 120, cls: 'card aut-c aut4-blk blue' }); }).join('');
    html += R.I('aut4-fz', 70, 94, 'デザインフリーズ · 18か月目', { cls: 'aut-tag red' });
    var COST = [['コンセプト段階', '×1'], ['デザインフリーズ後', '×10'], ['金型製作後', '×100'], ['SOP 後', '×1,000']];
    html += R.card('aut4-cost', 16, 130, 360, '遅い変更のコスト（対数目盛）',
      COST.map(function (c, k) { return R.part('aut4-c' + k, bar('aut4-cb' + k, c[0], k < 2 ? 'amber' : 'red', 150, 56)); }).join('') +
      '<div class="aut-cap">目安：ゲートごとに約10倍</div>', 'amber');
    html += R.card('aut4-plat', 392, 130, 392, 'プラットフォーム共有：1つの土台に3車種',
      '<div class="aut4-hat"><span>セダン</span><span>SUV</span><span>ワゴン</span></div>' +
      '<div class="aut4-base">HP-1 プラットフォーム：フロア、車軸、電子系</div>' +
      R.row('aut4-p0', '各車を単独開発', 'aut4-pv0') + R.row('aut4-p1', 'プラットフォーム共有', 'aut4-pv1', 'aut-good') +
      R.row('aut4-p2', '1台あたり（300万台）', 'aut4-pv2', 'aut-key') + R.row('aut4-p3', '1つの欠陥 → 3車種すべてリコール', 'aut4-pv3', 'aut-bad'), 'purple');
    html += R.moral('aut4-moral', '早く決め、期限どおりに凍結し、顧客に見えない部分を共有する');

    S.push(AUTV.lesson({
      level: 'core', id: 'aut-programmes-sop', title: '車両プログラム、SOP、プラットフォーム', pillar: 'プログラム', file: 'programme.md',
      tag: '車は <b>SOP</b> へ向かう数年がかりの<b>プログラム</b>です。共有<b>プラットフォーム</b>がコストを分散します。',
      lines: L, html: html, R: R,
      steps: [
        { at: at('# 車両プログラム、SOP、プラットフォーム', '- プログラム：開発に約3〜4年、生産は約7年', '- コンセプトと事業計画：0〜18か月目'),
          say: '新しい車は<b>プログラム</b>です：開発に約3〜4年、その後約7年生産します。Breeze はコンセプトと事業計画から始まります。', wait: 4200 },
        { at: at('- 18か月目にデザインフリーズ：大きな変更は止まる'),
          say: '18か月目に<b>デザインフリーズ</b>が来ます。その後の変更はずっと高くつくので、議論は早いうちに済ませます。' },
        { at: at('- 設計、試作、試験：18〜36か月目'),
          say: 'エンジニアは<b>試作車</b>を作って試験します：衝突、耐久、寒冷・高温、ソフトウェア。' },
        { at: at('- サプライヤーの金型と部品承認（PPAP）：30〜40か月目'),
          say: 'サプライヤーは<b>金型</b>を作り、OEM が受け入れる前に <b>PPAP</b>（生産部品承認プロセス）で各部品と工程を証明します。', wait: 4200 },
        { at: at('- 実ラインでの量産試作：36〜42か月目'),
          say: '<b>量産試作</b>車を本物の金型で実ラインに流し、顧客より先に問題を見つけます。' },
        { at: at('- SOP（量産開始）：42か月目'),
          say: '42か月目に <b>SOP</b>（量産開始）。工場はその後数週間でフル稼働まで立ち上げます。' },
        { at: at('- 中間期にマイナーチェンジ、約7年後に EOP'),
          say: '中間期に<b>マイナーチェンジ</b>で車を刷新し、約7年後に生産終了（<b>EOP</b>）。補修部品はその後も長く供給されます。' },
        { at: at('# プラットフォームの共有', '- 1つのプラットフォームにセダン、SUV、ワゴン', '- 単独：3 × 1,000億円 = 3,000億円', '- 共有：プラットフォーム1,200億円 + 3 × 400億円 = 2,400億円'),
          say: '<b>プラットフォーム</b>は共有の土台です。3車種を単独で作れば3,000億円、1つのプラットフォームなら<b>2,400億円</b>：20%少なくなります。', wait: 4200 },
        { at: at('- 3,000,000台で：1台100,000円 → 80,000円', '- リスク：1つの欠陥が3車種すべてのリコールになる'),
          say: '300万台で割ると1台100,000円ではなく<b>80,000円</b>。リスクは、プラットフォームの1つの欠陥が3車種すべてのリコールになることです。', wait: 4200 },
        { at: at('# まとめ', '- 早く決め、期限どおりに凍結し、顧客に見えない部分を共有する'),
          say: 'まとめ：早く決め、<b>期限どおりに凍結し</b>、顧客に見えない部品を共有します。' }
      ],
      render: function (a, k) {
        var v = [], cur = Math.min(k <= 1 ? 0 : k - 1, 5);
        for (var i = 0; i <= cur; i++) v.push('aut4-b' + i);
        for (i = 0; i < 6; i++) tone(a, 'aut4-b' + i, i === 4 && k >= 5 ? 'green' : i === cur && k < 7 ? 'amber' : 'blue');
        if (k >= 1) v.push('aut4-fz aut4-cost aut4-c0 aut4-c1');
        var costFrom = [1, 1, 3, 5];
        COST.forEach(function (c, i) {
          if (k >= costFrom[i]) v.push('aut4-c' + i);
          a.css('aut4-cb' + i + '-f', 'width', k >= costFrom[i] ? (25 * (i + 1)) + '%' : '0%');
          a.text('aut4-cb' + i + '-v', c[1]);
        });
        if (k >= 7) v.push('aut4-plat aut4-p0 aut4-p1');
        if (k >= 8) v.push('aut4-p2 aut4-p3');
        if (k === 9) v.push('aut4-moral');
        a.text('aut4-pv0', '3 × ' + big(ALONE) + ' = ' + big(A3));
        a.text('aut4-pv1', big(SH) + ' · −20%');
        a.text('aut4-pv2', yen(PC1) + ' → ' + yen(PC2));
        a.text('aut4-pv3', '3車種');
        return v;
      }
    }));
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'aut-value-chain': {
      facts: [
        ['OEM', '完成車メーカー：車を設計・組立し、ブランドを付ける自動車メーカー'],
        ['購入部品', '車のコストの半分を大きく超えることが多い。価値の大半はサプライヤーが生む'],
        ['営業利益率', '営業利益 ÷ 売上。量販車メーカーは一桁台半ばが多い'],
        ['プログラム費用', '1モデルの研究開発と金型。その生涯に作られる全車に配分する'],
        ['利益プール', 'ファイナンス、部品とサービス、中古車、コネクテッドサービスは、売上1円あたりで新車より稼ぐことが多い']
      ],
      pitfalls: [
        '車両価格を OEM の売上と考える：先に販売店のマージンが引かれる。',
        '1台あたりの研究開発費を固定と考える：プログラムの販売台数で変わる。',
        'アフターサービスを無視する：車の生涯では部品とサービスが最初の販売より稼ぐこともある。'
      ],
      uses: [
        'IT やコンサルの案件規模の見積もり：購入部品の1%のコスト削減は OEM にとって巨額。',
        'OEM が毎年サプライヤーに厳しく値下げを求める理由の説明。',
        '新モデルやコネクテッドサービスの事業計画づくり。'
      ],
      interview: [
        { q: '自動車メーカーはなぜ台数をそれほど重視するのですか？', a: '研究開発と金型はプログラムにとって固定費です。台数が減れば1台の負担が増えます。レッスンでは500,000台が400,000台になると、1台の利益が180,000円から108,000円に下がりました。' },
        { q: '車の価値の大半はどこから来ますか？', a: 'サプライヤーからです。例では購入部品が OEM 売上の約70%。OEM は設計、組立、ブランド、販売網を加えます。' }
      ]
    },
    'aut-supplier-pyramid': {
      facts: [
        ['Tier 1', 'OEM にシステムやモジュールを直接納める（シート、ブレーキ、ECU、ランプ）'],
        ['Tier 2', 'Tier 1 に部品を納める（モーター、鋳物、半導体、ウレタン）'],
        ['Tier 3', '素材と基礎部品を供給する（鉄鋼、樹脂、電線、締結部品）'],
        ['JIT / JIS', 'ジャストインタイム / ジャストインシーケンス：部品が使う直前に組立順で届く'],
        ['可視性', 'OEM が契約するのは通常 Tier 1 だけ。より深い階層は見えにくい']
      ],
      pitfalls: [
        '大手 Tier 1 ならリスクは低いと考える：小さな Tier 2・3 の部品でもラインは止まる。',
        '単一調達の部品を知らずに、すべての安全在庫を減らす。',
        'サプライヤーは1社の OEM だけに納めると考える：大手 Tier 1 の多くは複数の自動車メーカーに売っている。'
      ],
      uses: [
        'サプライヤーリスクマップ：重要部品の下位サプライヤーを洗い出す。',
        'どこに安全在庫（半導体、特殊樹脂）を持ち、どこなら JIT で安全かを決める。',
        'サプライチェーンのソフトウェア：順序指示、事前出荷通知、Tier 1 との EDI。'
      ],
      interview: [
        { q: 'Tier 3 の素材が止まりました。Tier 2 の在庫は3日、Tier 1 は1日、工場は2時間。ラインはいつ止まりますか？', a: '約4日後（98時間）です。在庫はチェーンに沿って足し算され、OEM が問題を知るのは遅れがちです。' },
        { q: 'シートをまとめてではなく順序納入するのはなぜですか？', a: '車ごとにシートの仕様が違うからです。順序納入なら在庫をほとんど持たずに、正しいシートを正しい時にラインへ届けられ、場所とお金を節約できます。ただし余裕はほとんどありません。' }
      ]
    },
    'aut-dealers-aftersales': {
      facts: [
        ['販売店', '通常は OEM のフランチャイズを持つ独立企業で、その車を販売・整備する'],
        ['粗利益', '売上 − 売上原価。新車の粗利率は低い'],
        ['吸収率', 'サービス・部品の粗利益 ÷ 販売店の固定費。高いほど販売店は安全'],
        ['F&I', 'ファイナンスと保険：ローン、リース、保険の手数料'],
        ['アフターサービス', '販売後のすべて：整備、部品、アクセサリー、点検、保証修理']
      ],
      pitfalls: [
        '販売店を新車の販売台数だけで評価する。',
        '保証が切れると独立系整備工場が激しく競合することを忘れる。',
        'サービスを顧客関係の中心ではなくコストセンターとして扱う。'
      ],
      uses: [
        '販売店管理システム（DMS）：販売、整備工場、部品、会計を1つのツールで。',
        'コネクテッドカーのデータと連動した点検案内・予約アプリ。',
        '顧客満足と定着率に応じて販売店に報奨を払う OEM の制度。'
      ],
      interview: [
        { q: '新車販売が不振の年でも販売店が生き残れるのはなぜですか？', a: '粗利益の大半をサービス、部品、ファイナンスが稼ぐからです。吸収率80%なら、整備工場だけで固定費の大半を賄えます。' },
        { q: 'コネクテッドカーはアフターサービスをどう変えますか？', a: '遠隔診断と整備アラートで OEM と販売店が先にオーナーへ連絡できるため、車が独立系整備工場ではなく販売店に戻ってくる可能性が高まります。' }
      ]
    },
    'aut-programmes-sop': {
      facts: [
        ['プログラム', 'モデルの全生涯：コンセプト、開発、生産、生産終了'],
        ['デザインフリーズ', 'それ以降の設計変更に正式な承認が必要になり、コストが大きく増える時点'],
        ['PPAP', '生産部品承認プロセス：供給開始前にサプライヤーが部品と工程を証明する'],
        ['SOP / EOP', '量産開始 / 量産終了。SOP の日付がサプライチェーン全体を動かす'],
        ['プラットフォーム', '複数モデルで使う共有の土台（フロア、車軸、電子系）。見える「トップハット」は異なる']
      ],
      pitfalls: [
        'デザインフリーズ後も変更を続ける：金型と承認をやり直すことになる。',
        'サプライヤーに早く伝えずに SOP を動かす：金型と生産能力はその日付に合わせて計画されている。',
        '共有しすぎる：同じプラットフォームの車が似た感じになり、1つの欠陥が全モデルに及ぶ。'
      ],
      uses: [
        'OEM と Tier 1 のプログラム管理ツール（ゲート、マイルストーン、課題）。',
        'BOM と変更要求を管理する製品ライフサイクル管理（PLM）。',
        'サプライヤー選定：SOP の何年も前に Tier 1 を選ぶ。'
      ],
      interview: [
        { q: '遅い変更はなぜずっと高くつくのですか？', a: 'デザインフリーズ後の変更は、図面、金型、サプライヤー承認、試験、ソフトウェアに波及します。ゲートを1つ越えるごとに約10倍、というのがよく使われる目安です。' },
        { q: '3車種が1つのプラットフォームを共有：1,200億円 + トップハット1つ400億円。各1,000億円と比べた削減額は？', a: '3,000億円 − 2,400億円 = 600億円、つまり20%。300万台なら1台100,000円ではなく80,000円です。' }
      ]
    }
  });
})();
