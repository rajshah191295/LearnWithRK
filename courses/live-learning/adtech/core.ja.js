/* Advertising & Marketing Tech track: Foundations lessons (level 'core'): the ad ecosystem, buying models
 * (CPM, CPC, CPA), the funnel KPIs and the ad auction.
 * Stage is 800 x 450 px. The right panel is a NOTES panel; each step finds its note lines by a fixed KEY,
 * so the Japanese copy stays aligned. Every number on stage is computed from the fixed data at the top of
 * each lesson, with a check that throws if it drifts. Every step paints its full end state (kit().paint
 * shows exactly the listed items and draws exactly the listed wires), so a deep link looks like playback.
 * People, companies and figures are fictional examples. Every class and id starts with tadtech- (core.css). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  /* f('Total: {v}', { v: 3 }): one whole sentence per translatable string */
  var f = function (s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k]; }); };
  var notes = function (N) { return N.map(function (r) { return r[1]; }).join('\n'); };
  var finder = function (N, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < N.length; j++) if (N[j][0] === arguments[k]) { hit = j; break; }
        if (hit < 0) throw new Error(name + ': note key not found: ' + arguments[k]);
        out.push(hit);
      }
      return out;
    };
  };
  var num = function (n) { return Math.round(n).toLocaleString('en-US'); };
  var yen = function (n) { return '¥' + num(n); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  /* kit(prefix, items, wires): paint(a, 'x y') shows exactly those items and draws exactly those wires */
  var kit = function (pre, items, wires) {
    var full = function (s) { return String(s).split(' ').filter(Boolean).map(function (x) { return pre + x; }).join(' '); };
    var K = {
      $: full,
      paint: function (a, on) {
        var list = String(on || '').split(' ').filter(Boolean);
        list.forEach(function (x) { if (items.indexOf(x) < 0 && wires.indexOf(x) < 0) throw new Error(pre + ': unknown item ' + x); });
        var off = items.filter(function (x) { return list.indexOf(x) < 0; });
        var onI = items.filter(function (x) { return list.indexOf(x) >= 0; });
        if (off.length) a.hide(full(off.join(' ')));
        if (onI.length) a.show(full(onI.join(' ')));
        wires.forEach(function (w) { if (list.indexOf(w) >= 0) a.draw(pre + w); else a.rm(pre + w, 'drawn'); });
      },
      tone: function (a, ids, t) { a.rm(full(ids), TONES); if (t) a.add(full(ids), t); },
      steps: function (list, state) {
        return list.map(function (s, k) {
          return { line: s.line, say: s.say, wait: s.wait || 3500, run: function (a) {
            K.paint(a, s.on); if (state) state(a, k); if (s.fx) s.fx(a);
          } };
        });
      }
    };
    return K;
  };
  var S = [];

  /* ======================= 1. The Ad Ecosystem ======================= */
  (function () {
    var N = [
      ['t', '# 広告のエコシステム'],
      ['t1', '4種類のプレーヤー、1つのお金の流れ'],
      ['', ''],
      ['a', '# 広告主'],
      ['a1', '- お金を払うブランド：売上や認知が欲しい'],
      ['', ''],
      ['g', '# 広告会社'],
      ['g1', '- 広告主のために計画・購入・報告'],
      ['g2', '- 手数料や媒体費のマージンで稼ぐ'],
      ['', ''],
      ['p', '# プラットフォーム'],
      ['p1', '- 検索、SNS、動画、リテールメディア：'],
      ['p2', '  自社のアプリで広告枠を売る'],
      ['p3', '- アドテクがオープンウェブに届く（DSP、SSP）'],
      ['', ''],
      ['u', '# パブリッシャー'],
      ['u1', '- 注目を持つ：サイト、アプリ、テレビ'],
      ['u2', '- 広告枠（「在庫」）を売る'],
      ['', ''],
      ['m', '# お金とデータ'],
      ['m1', '- お金は注目のある方へ流れる'],
      ['m2', '- レポートは広告主へ戻る']
    ];
    var at = finder(N, 'ad-ecosystem');
    var BUDGET = 10000;                         /* ¥ thousands per month */
    var FEE_PCT = 15, FEE = BUDGET * FEE_PCT / 100;
    var MEDIA = [['検索', 4000], ['SNS', 2500], ['オープンウェブ', 2000]];
    var TECH_PCT = 30, TECH = MEDIA[2][1] * TECH_PCT / 100, PUB = MEDIA[2][1] - TECH;
    var SUM = FEE + MEDIA[0][1] + MEDIA[1][1] + TECH + PUB;
    if (FEE !== 1500 || TECH !== 600 || PUB !== 1400 || SUM !== BUDGET) throw new Error('ad-ecosystem: data drifted');
    var yk = function (k) { return yen(k * 1000); };
    var pc = function (k) { return Math.round(k / BUDGET * 100); };
    var SEG = [['広告会社手数料 {v}%', FEE, '--amber'], ['検索 {v}%', MEDIA[0][1], '--blue'], ['SNS {v}%', MEDIA[1][1], '--purple'],
      ['アドテク {v}%', TECH, '--gray'], ['パブリッシャー {v}%', PUB, '--green']];
    var p = 'tadtech-c-e-';
    var K = kit(p, 'adv ag s0 s1 s2 pub bar rep moral'.split(' '), 'w0 w1 w2 w3 w4 d0 d1'.split(' '));
    var state = function (a, k) {
      a[k >= 5 ? 'rm' : 'add'](p + 'own0 ' + p + 'own1', 'tadtech-off');
      a[k >= 4 ? 'rm' : 'add'](p + 'tech', 'tadtech-off');
      SEG.forEach(function (s, j) { a.css(p + 'k' + j, 'width', k >= 6 ? (s[1] / BUDGET * 100) + '%' : '0%'); });
    };
    S.push({
      level: 'core', id: 'ad-ecosystem', title: '広告業界の登場人物', pillar: 'エコシステム', file: 'ad-ecosystem.md',
      tag: '広告主が払い、<b>広告会社</b>が計画して買い、<b>プラットフォーム</b>と<b>パブリッシャー</b>が注目を売ります。そして途中の段階ごとに取り分があります。',
      code: notes(N),
      html:
        svg(wire(p + 'w0', 'M170 195 L193 195') + wire(p + 'w1', 'M380 180 L418 55') + wire(p + 'w2', 'M380 195 L418 150') +
          wire(p + 'w3', 'M380 210 L418 245') + wire(p + 'w4', 'M590 245 L618 245') +
          wire(p + 'd0', 'M420 40 C 340 26 305 80 300 146', { cls: 'dashed' }) + wire(p + 'd1', 'M197 168 C 180 118 125 112 95 146', { cls: 'dashed' })) +
        I(p + 'adv', 20, 150, '<div class="hd">広告主</div><b>Hanami Tea</b><div class="tadtech-sub">月の広告予算</div><div class="tadtech-mid">' + yk(BUDGET) + '</div>', { w: 150, cls: 'card amber hidden' }) +
        I(p + 'ag', 195, 150, '<div class="hd">広告会社</div><b>Kumo Agency</b><div class="tadtech-sub">計画・購入・報告</div>' +
          '<div class="field"><i>' + f('手数料 {v}%', { v: FEE_PCT }) + '</i><b>' + yk(FEE) + '</b></div>', { w: 185, cls: 'card purple hidden' }) +
        MEDIA.map(function (m, k) {
          return I(p + 's' + k, 420, 8 + k * 96, '<div class="hd">' + m[0] + '</div><div class="tadtech-mid">' + yk(m[1]) + '</div>' +
            (k < 2 ? '<div class="tadtech-sub tadtech-off" id="' + p + 'own' + k + '">自社が媒体を兼ねる</div>'
              : '<div class="tadtech-sub tadtech-off" id="' + p + 'tech">' + f('アドテクの取り分 {v}', { v: yk(TECH) }) + '</div>'),
            { w: 170, cls: 'card blue hidden' });
        }).join('') +
        I(p + 'pub', 620, 196, '<div class="hd">パブリッシャー</div><b>ニュース・レシピサイト</b><div class="tadtech-mid">' + yk(PUB) + '</div>', { w: 160, cls: 'card green hidden' }) +
        I(p + 'rep', 20, 52, 'レポート：表示、クリック、売上', { cls: 'chip hidden' }) +
        I(p + 'bar', 20, 330, '<div class="tadtech-stack">' + SEG.map(function (s, j) { return '<i id="' + p + 'k' + j + '" style="--k:var(' + s[2] + ')"></i>'; }).join('') + '</div>' +
          '<div class="tadtech-legend">' + SEG.map(function (s) { return '<span style="--k:var(' + s[2] + ')">' + f(s[0], { v: pc(s[1]) }) + '</span>'; }).join('') + '</div>', { w: 760, cls: 'hidden' }) +
        moral(p + 'moral', 'お金を追う：途中の段階ごとに取り分がある'),
      steps: K.steps([
        { line: at('t', 't1', 'a', 'a1'), on: 'adv', say: f('Hanami Tea の広告費は月 <b>{b}</b>。お金を払う<b>広告主</b>です。', { b: yk(BUDGET) }) },
        { line: at('g', 'g1', 'g2'), on: 'adv ag w0', say: f('<b>広告会社</b>がメディアを計画して買います。この例では広告会社が <b>{p}% の手数料</b>（{v}）を受け取ります。', { p: FEE_PCT, v: yk(FEE) }),
          fx: function (a) { a.later(200, function () { a.send(p + 'adv', p + 'ag', '¥'); }); } },
        { line: at('p', 'p1', 'p2'), on: 'adv ag w0 s0 s1 w1 w2', say: f('{s} が検索へ、{o} が SNS へ。これらの<b>プラットフォーム</b>は自社のアプリやページの広告枠を売ります。', { s: yk(MEDIA[0][1]), o: yk(MEDIA[1][1]) }) },
        { line: at('p3'), on: 'adv ag w0 s0 s1 s2 w1 w2 w3', say: f('{w} はアドテクを通じて<b>オープンウェブ</b>へ。アドテクは何千もの他サイトに届く購入用のソフトウェアです。', { w: yk(MEDIA[2][1]) }) },
        { line: at('u', 'u1', 'u2'), on: 'adv ag w0 s0 s1 s2 w1 w2 w3 pub w4', say: f('アドテクが手数料として {t} を取り、ページを持つ<b>パブリッシャー</b>には {p} が届きます。', { t: yk(TECH), p: yk(PUB) }),
          fx: function (a) { a.later(200, function () { a.send(p + 's2', p + 'pub', '¥'); }); } },
        { line: at('p1', 'p2'), on: 'adv ag w0 s0 s1 s2 w1 w2 w3 pub w4', say: '検索や SNS では<b>プラットフォーム自身がパブリッシャー</b>です。こうした閉じた仕組みはよく「ウォールドガーデン」と呼ばれます。',
          fx: function (a) { a.flash(p + 's0 ' + p + 's1'); } },
        { line: at('m', 'm1'), on: 'adv ag w0 s0 s1 s2 w1 w2 w3 pub w4 bar', say: f('円を追うと、この例では ¥100 のうちオープンウェブのパブリッシャーに届くのは <b>¥{v}</b> だけです。', { v: pc(PUB) }) },
        { line: at('m2'), on: 'adv ag w0 s0 s1 s2 w1 w2 w3 pub w4 bar rep d0 d1', say: 'データは逆に流れます。プラットフォームは表示、クリック、売上を広告会社と広告主に<b>報告</b>します。' },
        { line: at('m1', 'm2'), on: 'adv ag w0 s0 s1 s2 w1 w2 w3 pub w4 bar rep d0 d1 moral', say: 'お金を追うと、<b>どの段階も取り分を取り</b>、どの段階も報告を返します。', wait: 3200 }
      ], state)
    });
  })();

  /* ======================= 2. CPM, CPC and CPA ======================= */
  (function () {
    var N = [
      ['t', '# 3つの支払い方'],
      ['t1', '同じキャンペーン、3つの値札'],
      ['', ''],
      ['f', '# ファネル'],
      ['f1', '- インプレッション：広告が表示された回数'],
      ['f2', '- CTR = クリック ÷ インプレッション'],
      ['f3', '- CVR = 購入 ÷ クリック'],
      ['', ''],
      ['m', '# CPM：1,000 回表示あたり'],
      ['m1', '- 1,000 インプレッションごとに支払う'],
      ['c', '# CPC：クリック単価'],
      ['c1', '- クリックされたときだけ支払う'],
      ['a', '# CPA：成果単価'],
      ['a1', '- 購入や登録があったときだけ支払う'],
      ['', ''],
      ['r', '# リスクを負うのは誰？'],
      ['r1', '- CPM：広告主'],
      ['r2', '- CPC：分け合う'],
      ['r3', '- CPA：売り手。だから高くなる'],
      ['', ''],
      ['x', '# まとめ'],
      ['x1', '- どの取引も 1 件あたりの購入単価で比べる']
    ];
    var at = finder(N, 'buying-models');
    var IMPS = 1000000, CTR = [0.5, 0.25], CVR = 2;    /* CTR in %, scenario 0 and "CTR halves" */
    var clicks = function (sc) { return IMPS * CTR[sc] / 100; };
    var sales = function (sc) { return clicks(sc) * CVR / 100; };
    var MODELS = [['CPM', '1,000 インプレッションあたり', 500, function (sc) { return IMPS / 1000; }, 'リスクは広告主', 'red'],
      ['CPC', 'クリックあたり', 80, clicks, 'リスクを分け合う', 'amber'],
      ['CPA', '購入あたり', 4000, sales, 'リスクは売り手', 'green']];
    var cost = function (k, sc) { return MODELS[k][2] * MODELS[k][3](sc); };
    var per = function (k, sc) { return cost(k, sc) / sales(sc); };
    if (clicks(0) !== 5000 || sales(0) !== 100 || sales(1) !== 50 || cost(0, 0) !== 500000 || cost(1, 0) !== 400000 ||
      cost(2, 0) !== 400000 || per(0, 0) !== 5000 || per(0, 1) !== 10000 || per(1, 1) !== 4000 || per(2, 1) !== 4000) throw new Error('buying-models: data drifted');
    var p = 'tadtech-c-b-';
    var K = kit(p, 'fun m0 m1 m2 half moral'.split(' '), []);
    var state = function (a, k) {
      var sc = k >= 6 ? 1 : 0;
      a.text(p + 'v0', num(IMPS)); a.text(p + 'v1', num(clicks(sc))); a.text(p + 'v2', num(sales(sc)));
      a.text(p + 'r1', f('CTR {v}%', { v: CTR[sc] })); a.css(p + 'b1', 'width', (sc ? 30 : 60) + '%'); a.css(p + 'b2', 'width', (sc ? 18 : 35) + '%');
      a[k >= 1 ? 'rm' : 'add'](p + 'x1 ' + p + 'x2', 'tadtech-off');
      MODELS.forEach(function (m, j) {
        a.text(p + 'c' + j, k >= 2 + j ? yen(cost(j, sc)) : '—');
        a.text(p + 'q' + j, k >= 5 ? yen(per(j, sc)) : '—');
        a[k >= 7 ? 'rm' : 'add'](p + 'k' + j, 'tadtech-off');
      });
      a[sc ? 'add' : 'rm'](p + 'q0', 'tadtech-bad');
    };
    S.push({
      level: 'core', id: 'buying-models', title: 'CPM・CPC・CPA：3つの支払い方', pillar: '買い方', file: 'buying-models.md',
      tag: '同じキャンペーンでも <b>CPM</b>、<b>CPC</b>、<b>CPA</b> で費用が変わり、モデルが<b>誰がリスクを負うか</b>を決めます。',
      code: notes(N),
      html:
        I(p + 'fun', 20, 30, '<div class="hd">ファネル</div>' +
          '<div class="tadtech-row"><i>インプレッション</i><b id="' + p + 'v0">—</b></div><div class="tadtech-bar"><i style="width:100%"></i></div>' +
          '<div id="' + p + 'x1"><div class="tadtech-rate" id="' + p + 'r1">—</div><div class="tadtech-row"><i>クリック</i><b id="' + p + 'v1">—</b></div><div class="tadtech-bar"><i id="' + p + 'b1"></i></div></div>' +
          '<div id="' + p + 'x2"><div class="tadtech-rate">' + f('CVR {v}%', { v: CVR }) + '</div><div class="tadtech-row"><i>購入</i><b id="' + p + 'v2">—</b></div><div class="tadtech-bar"><i id="' + p + 'b2"></i></div></div>',
          { w: 240, cls: 'card blue hidden' }) +
        MODELS.map(function (m, j) {
          return I(p + 'm' + j, 280, 20 + j * 118, '<div class="tadtech-mrow"><div><div class="hd">' + m[0] + '</div><div class="tadtech-sub">' + m[1] + '</div><div class="tadtech-big">' + yen(m[2]) + '</div></div>' +
            '<div><div class="field"><i>費用</i><b id="' + p + 'c' + j + '">—</b></div><div class="field"><i>購入単価</i><b id="' + p + 'q' + j + '">—</b></div></div></div>' +
            '<div class="tadtech-chipline tadtech-off" id="' + p + 'k' + j + '"><span class="chip ' + m[5] + '">' + m[4] + '</span></div>', { w: 500, cls: 'card gray hidden' });
        }).join('') +
        I(p + 'half', 20, 250, '<div class="hd">CTR が半分になったら？</div><div class="tadtech-note">' + f('広告が弱くなり、CTR が {a}% から {b}% に下がります。', { a: CTR[0], b: CTR[1] }) + '</div>', { w: 240, cls: 'card red hidden' }) +
        moral(p + 'moral', 'どの取引も購入単価で比べる'),
      steps: K.steps([
        { line: at('t', 't1', 'f', 'f1'), on: 'fun', say: f('Hanami Tea の広告は <b>{n}</b> 回表示されます。1回の表示が 1 <b>インプレッション</b>です。', { n: num(IMPS) }) },
        { line: at('f2', 'f3'), on: 'fun', say: f('{c}% がクリックし（<b>{k} クリック</b>）、そのうち {v}% が購入：<b>{s} 件</b>。', { c: CTR[0], k: num(clicks(0)), v: CVR, s: sales(0) }) },
        { line: at('m', 'm1'), on: 'fun m0', say: f('<b>CPM</b> は 1,000 インプレッションあたりの価格。{n} 千 × {p} = <b>{t}</b>。クリックの有無に関係ありません。', { n: IMPS / 1000, p: yen(MODELS[0][2]), t: yen(cost(0, 0)) }) },
        { line: at('c', 'c1'), on: 'fun m0 m1', say: f('<b>CPC</b> はクリックにだけ課金：{n} × {p} = <b>{t}</b>。', { n: num(clicks(0)), p: yen(MODELS[1][2]), t: yen(cost(1, 0)) }) },
        { line: at('a', 'a1'), on: 'fun m0 m1 m2', say: f('<b>CPA</b> は購入にだけ課金：{n} × {p} = <b>{t}</b>。', { n: sales(0), p: yen(MODELS[2][2]), t: yen(cost(2, 0)) }) },
        { line: at('x', 'x1'), on: 'fun m0 m1 m2', say: f('比べるには、それぞれの費用を購入数で割ります：購入 1 件あたり <b>{a}</b>、{b}、{c}。', { a: yen(per(0, 0)), b: yen(per(1, 0)), c: yen(per(2, 0)) }) },
        { line: at('f2'), on: 'fun m0 m1 m2 half', say: f('広告が弱くなり CTR が半分に。CPM では費用は {t} のままなので、1 件あたり <b>{q}</b> になります。', { t: yen(cost(0, 1)), q: yen(per(0, 1)) }),
          fx: function (a) { a.flash(p + 'q0'); } },
        { line: at('r', 'r1', 'r2', 'r3'), on: 'fun m0 m1 m2 half', say: 'CPC と CPA では、代わりに売り手の収入が減ります。モデルが<b>誰がリスクを負うか</b>を決めるので、CPA の価格は高めに設定されます。' },
        { line: at('x1'), on: 'fun m0 m1 m2 half moral', say: '値札が何であれ、<b>どの取引も購入単価で比べましょう</b>。', wait: 3200 }
      ], state)
    });
  })();

  /* ======================= 3. Funnel KPIs ======================= */
  (function () {
    var N = [
      ['t', '# リーチから利益まで'],
      ['t1', '1つのキャンペーン、8つの数字'],
      ['', ''],
      ['r', '# 認知'],
      ['r1', '- リーチ：広告を見た人の数（重複なし）'],
      ['r2', '- フリークエンシー = インプレッション ÷ リーチ'],
      ['i', '# 興味'],
      ['i1', '- CTR = クリック ÷ インプレッション'],
      ['s', '# 購入'],
      ['s1', '- CVR = 購入 ÷ クリック'],
      ['s2', '- CPA = 広告費 ÷ 購入数'],
      ['v', '# 価値'],
      ['v1', '- 売上 = 購入数 × 平均注文額'],
      ['v2', '- ROAS = 売上 ÷ 広告費'],
      ['', ''],
      ['g', '# 利益'],
      ['g1', '- 粗利 = 売上 × 粗利率'],
      ['g2', '- 損益分岐 ROAS = 1 ÷ 粗利率'],
      ['', ''],
      ['x', '# 目的に合う KPI を選ぶ'],
      ['x1', '- 認知キャンペーン：リーチ、フリークエンシー'],
      ['x2', '- 販売キャンペーン：CPA、ROAS、利益']
    ];
    var at = finder(N, 'funnel-kpis');
    var SPEND = 400000, IMPS = 1000000, REACH = 250000, CLICKS = 5000, SALES = 100, AOV = 12000, MARGIN = 40;
    var FREQ = IMPS / REACH, CTR = CLICKS / IMPS * 100, CVR = SALES / CLICKS * 100, CPA = SPEND / SALES;
    var REV = SALES * AOV, ROAS = REV / SPEND * 100, GROSS = REV * MARGIN / 100, PROFIT = GROSS - SPEND, BE = 100 / MARGIN * 100;
    if (FREQ !== 4 || CTR !== 0.5 || CVR !== 2 || CPA !== 4000 || REV !== 1200000 || ROAS !== 300 || PROFIT !== 80000 || BE !== 250) throw new Error('funnel-kpis: data drifted');
    /* tile: name, value, formula, the step it appears in, stage tone */
    var T = [['リーチ', num(REACH), '人数', 1, 'purple'], ['フリークエンシー', FREQ + '×', 'インプレッション ÷ リーチ', 1, 'purple'],
      ['CTR', CTR + '%', 'クリック ÷ 表示', 2, 'blue'], ['CVR', CVR + '%', '購入 ÷ クリック', 3, 'green'],
      ['CPA', yen(CPA), '費用 ÷ 購入', 3, 'green'], ['売上', yen(REV), '購入 × 注文額', 4, 'amber'],
      ['ROAS', ROAS + '%', '売上 ÷ 費用', 5, 'amber'], ['利益', yen(PROFIT), '全費用の後', 6, 'amber']];
    var F = [['広告費', yen(SPEND), 0], ['インプレッション', num(IMPS), 0], ['リーチした人', num(REACH), 1], ['クリック', num(CLICKS), 2],
      ['購入', num(SALES), 3], ['平均注文額', yen(AOV), 4], ['粗利率', MARGIN + '%', 6]];
    var p = 'tadtech-c-k-';
    var K = kit(p, 'cmp t0 t1 t2 t3 t4 t5 t6 t7 prof leg moral'.split(' '), []);
    var state = function (a, k) {
      F.forEach(function (r, j) { a.text(p + 'f' + j, k >= r[2] ? r[1] : '—'); });
      T.forEach(function (t, j) { a.text(p + 'v' + j, k >= t[3] ? t[1] : '—'); K.tone(a, 't' + j, k >= 7 ? t[4] : 'gray'); });
    };
    S.push({
      level: 'core', id: 'funnel-kpis', title: 'リーチから利益まで：KPI', pillar: 'KPIs', file: 'funnel-kpis.md',
      tag: 'ファネルの段階ごとに KPI がありますが、キャンペーンが得をしたかを語るのは<b>広告費を引いた後の利益</b>だけです。',
      code: notes(N),
      html:
        I(p + 'cmp', 15, 30, '<div class="hd">キャンペーン</div><b>Hanami Tea · 検索</b>' +
          F.map(function (r, j) { return '<div class="tadtech-row"><i>' + r[0] + '</i><b id="' + p + 'f' + j + '">—</b></div>'; }).join(''), { w: 215, cls: 'card blue hidden' }) +
        T.map(function (t, j) {
          return I(p + 't' + j, 245 + (j % 4) * 137, 30 + Math.floor(j / 4) * 112, '<div class="hd">' + t[0] + '</div><div class="tadtech-mid" id="' + p + 'v' + j + '">—</div><div class="tadtech-sub">' + t[2] + '</div>',
            { w: 128, cls: 'card gray tadtech-tile hidden' });
        }).join('') +
        I(p + 'prof', 245, 262, '<div class="hd">利益チェック</div><div class="tadtech-note">' +
          f('粗利 {g} − 広告費 {s} = <b>{p}</b>。粗利率 {m}% なら損益分岐 ROAS は <b>{b}%</b>。', { g: yen(GROSS), s: yen(SPEND), p: yen(PROFIT), m: MARGIN, b: BE }) + '</div>', { w: 539, cls: 'card amber hidden' }) +
        I(p + 'leg', 15, 262, '<div class="hd">ファネルの段階</div><div class="tadtech-chipline"><span class="chip purple">認知</span><span class="chip blue">興味</span><span class="chip green">購入</span><span class="chip amber">価値</span></div>', { w: 215, cls: 'card gray hidden' }) +
        moral(p + 'moral', '広告はクリックではなく利益で判断する'),
      steps: K.steps([
        { line: at('t', 't1'), on: 'cmp', say: f('Hanami Tea は検索広告に <b>{s}</b> を使い、{n} インプレッションを得ます。', { s: yen(SPEND), n: num(IMPS) }) },
        { line: at('r', 'r1', 'r2'), on: 'cmp t0 t1', say: f('そのインプレッションは <b>{r} 人</b>に届いたので、1人あたり平均 <b>{q} 回</b>見たことになります。これがフリークエンシーです。', { r: num(REACH), q: FREQ }) },
        { line: at('i', 'i1'), on: 'cmp t0 t1 t2', say: f('{n} インプレッションで {c} クリックなら <b>CTR は {v}%</b>。', { c: num(CLICKS), n: num(IMPS), v: CTR }) },
        { line: at('s', 's1', 's2'), on: 'cmp t0 t1 t2 t3 t4', say: f('{c} クリックで {s} 件の購入なら <b>CVR は {v}%</b>。購入 1 件の広告費は <b>{a}</b>（CPA）です。', { s: SALES, c: num(CLICKS), v: CVR, a: yen(CPA) }) },
        { line: at('v', 'v1'), on: 'cmp t0 t1 t2 t3 t4 t5', say: f('{s} 件 × 平均注文額 {o} = 売上 <b>{r}</b>。', { s: SALES, o: yen(AOV), r: yen(REV) }) },
        { line: at('v2'), on: 'cmp t0 t1 t2 t3 t4 t5 t6', say: f('<b>ROAS</b>（広告費用対効果）= {r} ÷ {s} = <b>{v}%</b>。とても良く見えます。', { r: yen(REV), s: yen(SPEND), v: ROAS }) },
        { line: at('g', 'g1', 'g2'), on: 'cmp t0 t1 t2 t3 t4 t5 t6 t7 prof', say: f('でもお茶を作るにもお金がかかります。粗利率 {m}% なら、広告費を引いた利益はわずか <b>{p}</b> です。', { m: MARGIN, p: yen(PROFIT) }) },
        { line: at('x', 'x1', 'x2'), on: 'cmp t0 t1 t2 t3 t4 t5 t6 t7 prof leg', say: 'KPI はそれぞれ<b>ファネルの段階</b>に属します。認知キャンペーンはリーチで、販売キャンペーンは CPA と利益で判断します。' },
        { line: at('g2', 'x2'), on: 'cmp t0 t1 t2 t3 t4 t5 t6 t7 prof leg moral', say: '広告はクリックではなく<b>利益</b>で判断しましょう。', wait: 3200 }
      ], state)
    });
  })();

  /* ======================= 4. The Ad Auction ======================= */
  (function () {
    var N = [
      ['t', '# 広告オークション'],
      ['t1', '検索のたびに一瞬で行われる'],
      ['', ''],
      ['b', '# 1. 入札'],
      ['b1', '- 各広告主がクリックの上限価格を決める'],
      ['q', '# 2. 品質'],
      ['q1', '- プラットフォームが予測：クリックされるか、'],
      ['q2', '  ランディングページは役に立つか'],
      ['r', '# 3. 順位'],
      ['r1', '- 広告ランク = 入札額 × 品質（簡略化）'],
      ['r2', '- 上位が広告枠を獲得'],
      ['p', '# 4. 価格'],
      ['p1', '- 順位を保つのに必要な額だけ払う：'],
      ['p2', '  次の順位のランク ÷ 自分の品質'],
      ['', ''],
      ['o', '# オープンウェブでは'],
      ['o1', '- 今はほとんどの取引所がファーストプライス：'],
      ['o2', '  勝者は自分の入札額を払う'],
      ['o3', '- だから買い手は入札を「シェード」（下げる）']
    ];
    var at = finder(N, 'ad-auction');
    var B = [['Hanami Tea', 120, 5], ['Mori Leaf', 80, 9], ['Kawa Shop', 90, 6]];   /* name, bid ¥, quality 1-10 */
    var SLOTS = 2;
    var rank = B.map(function (b) { return b[1] * b[2]; });
    var order = [0, 1, 2].sort(function (x, y) { return rank[y] - rank[x]; });
    var price = function (pos) { return Math.ceil(rank[order[pos + 1]] / B[order[pos]][2]); };
    if (rank.join() !== '600,720,540' || order.join() !== '1,0,2' || price(0) !== 67 || price(1) !== 108) throw new Error('ad-auction: data drifted');
    var Y = [86, 178, 270];
    var p = 'tadtech-c-a-';
    var K = kit(p, 'q b0 b1 b2 res fp moral'.split(' '), []);
    var state = function (a, k) {
      B.forEach(function (b, j) {
        a.text(p + 'bd' + j, k >= 1 ? yen(b[1]) : '—');
        a.text(p + 'ql' + j, k >= 2 ? String(b[2]) : '—');
        a.text(p + 'rk' + j, k >= 3 ? String(rank[j]) : '—');
        var pos = order.indexOf(j);
        a.move(p + 'b' + j, 20, Y[k >= 4 ? pos : j]);
        var pay = '';
        if (pos < SLOTS && k >= 5 + pos) pay = f('クリック単価 {p}（入札 {b}）', { p: yen(price(pos)), b: yen(b[1]) });
        if (pos >= SLOTS && k >= 4) pay = '順位が低く枠なし';
        a.text(p + 'py' + j, pay);
        a[pay ? 'rm' : 'add'](p + 'py' + j, 'tadtech-off');
        K.tone(a, 'b' + j, k >= 4 ? (pos < SLOTS ? 'green' : 'gray') : 'blue');
        a[k >= 4 && pos >= SLOTS ? 'add' : 'rm'](p + 'b' + j, 'tadtech-dim');
      });
      for (var s = 0; s < SLOTS; s++) {
        a.text(p + 'sl' + s, k >= 4 ? f('広告 · {n}', { n: B[order[s]][0] }) : '');
        a[k >= 4 ? 'add' : 'rm'](p + 'sl' + s, 'tadtech-won');
      }
    };
    S.push({
      level: 'core', id: 'ad-auction', title: '広告オークションが勝者を選ぶ仕組み', pillar: 'オークション', file: 'ad-auction.md',
      tag: '検索広告はオークションで売られます。<b>入札額 × 品質</b>で順位が決まるので、良い広告は高い入札に勝てます。',
      code: notes(N),
      html:
        I(p + 'q', 20, 20, '<div class="hd">検索</div><b>「緑茶 ギフト」</b>', { w: 380, cls: 'card gray hidden' }) +
        B.map(function (b, j) {
          return I(p + 'b' + j, 20, Y[j], '<b>' + b[0] + '</b><div class="tadtech-bid"><span><i>入札</i> <b id="' + p + 'bd' + j + '">—</b></span>' +
            '<span><i>品質</i> <b id="' + p + 'ql' + j + '">—</b></span><span><i>ランク</i> <b id="' + p + 'rk' + j + '">—</b></span></div>' +
            '<div class="tadtech-sub tadtech-off" id="' + p + 'py' + j + '"></div>', { w: 380, cls: 'card blue hidden' });
        }).join('') +
        I(p + 'res', 430, 20, '<div class="hd">検索結果ページ</div>' +
          '<div class="tadtech-slot" id="' + p + 'sl0"></div><div class="tadtech-slot" id="' + p + 'sl1"></div>' +
          '<div class="tadtech-sub">広告の下に通常の検索結果</div>', { w: 350, cls: 'card gray hidden' }) +
        I(p + 'fp', 430, 200, '<div class="hd">オープンウェブ：ファーストプライス</div><div class="tadtech-note">今はほとんどの広告取引所で、勝者は<b>自分の入札額</b>を払います。買い手はソフトウェアで、入札を枠の価値まで下げます（「シェーディング」）。</div>', { w: 350, cls: 'card purple hidden' }) +
        moral(p + 'moral', '広告オークションでは、品質がお金に勝てる'),
      steps: K.steps([
        { line: at('t', 't1'), on: 'q b0 b1 b2 res', say: '誰かが<b>緑茶 ギフト</b>と検索します。3つのショップが検索結果の上の広告枠を狙います。' },
        { line: at('b', 'b1'), on: 'q b0 b1 b2 res', say: f('それぞれが<b>入札額</b>（1クリックに払う上限）を決めます。最も高いのは Hanami Tea の {b}。', { b: yen(B[0][1]) }) },
        { line: at('q', 'q1', 'q2'), on: 'q b0 b1 b2 res', say: 'プラットフォームは各広告の<b>品質</b>を 1〜10 で採点します：予想クリック率、関連性、ランディングページ。' },
        { line: at('r', 'r1'), on: 'q b0 b1 b2 res', say: f('<b>広告ランク = 入札額 × 品質</b>。Mori Leaf は入札が低くても広告が最も良い：{a} × {b} = {r}。', { a: B[1][1], b: B[1][2], r: rank[1] }) },
        { line: at('r2'), on: 'q b0 b1 b2 res', say: f('上位 {n} つが枠を獲得。1位は Mori Leaf、2位は Hanami Tea、Kawa Shop は<b>枠なし</b>です。', { n: SLOTS }) },
        { line: at('p', 'p1', 'p2'), on: 'q b0 b1 b2 res', say: f('勝者は順位を保つのに必要な額だけ払います：{r} ÷ {q}、切り上げて <b>{p}</b>。入札額より安くなります。', { r: rank[order[1]], q: B[order[0]][2], p: yen(price(0)) }) },
        { line: at('p2'), on: 'q b0 b1 b2 res', say: f('Hanami Tea は {r} ÷ {q} = <b>{p}</b>。広告が良ければ、もっと安く上の枠を取れたはずです。', { r: rank[order[2]], q: B[order[1]][2], p: yen(price(1)) }) },
        { line: at('o', 'o1', 'o2', 'o3'), on: 'q b0 b1 b2 res fp', say: 'これは簡略化したモデルです。オープンウェブでは今ほとんどの取引所が<b>ファーストプライス</b>で、勝者は自分の入札額を払います。' },
        { line: at('r1'), on: 'q b0 b1 b2 res fp moral', say: '広告オークションでは、<b>品質がお金に勝てます</b>。', wait: 3200 }
      ], state)
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ad-ecosystem': {
      facts: [
        ['広告主', '広告にお金を払うブランド。地元の店から世界的な消費財企業まで'],
        ['広告会社', 'メディアの計画、クリエイティブ制作、枠の購入、報告を行う。報酬は手数料、コミッション、またはその両方'],
        ['パブリッシャー', '人が見るコンテンツ（ニュースサイト、アプリ、テレビ局）を持ち、その横の広告枠を売る'],
        ['在庫（インベントリ）', 'パブリッシャーが売れる広告枠。インプレッションや時間枠で数える'],
        ['ウォールドガーデン', '売り手でありパブリッシャーでもあり、ユーザーデータを内部に留めるプラットフォーム（大手の検索、SNS、動画アプリ）'],
        ['ワーキングメディア', '予算のうち広告そのものを買う部分。手数料、技術、データの費用はノンワーキング'],
        ['広告主 · 広告会社 · 媒体社', '日本語で広告主・広告会社・媒体社（パブリッシャー）']
      ],
      pitfalls: [
        '媒体価格だけを見て、パブリッシャーに届くまでに手数料や技術費が各円からどれだけ取るかを無視する。',
        'プラットフォーム自身のレポートを中立だと思う：売り手が自分の仕事を採点している。',
        'どの広告会社も同じ報酬体系だと思い込む。手数料、コミッション、リベートは契約書で確認する。'
      ],
      uses: [
        '広告主がサプライチェーンを監査し、予算のワーキングメディア比率を上げる。',
        'パブリッシャーがアドテク経由で売るか、自社の営業で売るかを決める。',
        '新しいマーケティング担当者が、最初の広告会社との会議の前に登場人物を整理する。'
      ],
      interview: [
        { q: 'ウォールドガーデンとは何か。広告主にとってなぜ重要か。', a: '自社の場で広告を売り、ユーザーデータを内部に留めるプラットフォームです。規模とターゲティングは優れていますが、広告主はプラットフォーム自身の計測を信じるしかなく、データを持ち出せません。' },
        { q: '広告主からパブリッシャーまでの間で、お金はどこへ行く？', a: '広告会社の手数料、次に買い側プラットフォーム、データ・検証の費用、そして売り側プラットフォーム。残りがパブリッシャーに届きます。サプライパスの監査はその比率を上げようとします。' }
      ]
    },
    'buying-models': {
      facts: [
        ['CPM', 'Cost per mille：1,000 インプレッションあたりの価格。認知や動画でよく使う'],
        ['CPC', 'Cost per click：検索や多くの SNS 広告で一般的'],
        ['CPA', 'Cost per action（購入、登録、インストール）。日本では注文について CPO とも呼ぶ'],
        ['eCPM', '実効 CPM：どの取引でも 1,000 インプレッションあたりの収入や費用に直し、比較できるようにしたもの'],
        ['CPV / CPCV', '再生単価 / 完全再生単価。動画で使う'],
        ['固定料金', '掲載枠や期間の固定価格。例：トップページのジャック広告やテレビの枠']
      ],
      pitfalls: [
        'CPM ¥500 と CPC ¥80 をそのまま比べる：先に両方を購入単価に直す。',
        'どうせ起きていた売上まで数えるパートナーの低い CPA を喜ぶ。',
        'CPA の売り手は、あなたのコンバージョン率が十分なときしか取引を受けないことを忘れる。'
      ],
      uses: [
        'ブランドが動画をリーチ目的で CPM、検索を CPC、アフィリエイトを CPA で買う。',
        'メディアバイヤーが 3 社の提案を eCPM と購入単価に直してから選ぶ。',
        'アプリ企業がインストール単価で払い、その後何件が課金ユーザーになるか確認する。'
      ],
      interview: [
        { q: 'ある媒体は CPM ¥600、別の媒体は CPC ¥90 を提示。どう比べる？', a: 'それぞれの CTR とコンバージョン率を見積もり、両方をクリック単価か購入単価（または eCPM）に直します。表示価格が安い方が安い取引とは限りません。' },
        { q: 'CPA の価格が同等の CPM より高いのはなぜ？', a: 'CPA では広告が成果につながらないリスクを売り手が負うので、その分の対価を求めるからです。' }
      ]
    },
    'funnel-kpis': {
      facts: [
        ['リーチ', '広告を少なくとも1回見た人の数（重複なし）'],
        ['フリークエンシー', 'リーチした人が平均で何回見たか：インプレッション ÷ リーチ'],
        ['CTR', 'クリック率：クリック ÷ インプレッション'],
        ['CVR', 'コンバージョン率：コンバージョン ÷ クリック（または ÷ 訪問）'],
        ['ROAS', '広告費用対効果：売上 ÷ 広告費。% や「3.0」のように表す'],
        ['損益分岐 ROAS', '1 ÷ 粗利率：これを下回ると初回注文では赤字'],
        ['LTV', '顧客生涯価値：初回注文だけでなく、長期的に顧客がもたらす価値']
      ],
      pitfalls: [
        '販売キャンペーンで CTR を成功として報告する：クリックは売上ではない。',
        '粗利率を確認せずに ROAS 300% を黒字と呼ぶ。',
        '売上ベースの ROAS と利益ベースの ROAS を 1 つのレポートで混ぜる。'
      ],
      uses: [
        '月次レポートでファネルの段階ごとに KPI を 1 つ示し、1つの数字だけで議論しないようにする。',
        'D2C ブランドが粗利率と期待リピート数から目標 CPA を決める。',
        '認知キャンペーンを CPA ではなく、リーチとフリークエンシーの上限で計画する。'
      ],
      interview: [
        { q: 'ROAS 300%、粗利率 30% のキャンペーン。黒字か？', a: '損益分岐 ROAS は 1 ÷ 0.30 ≈ 333% なので、初回注文では赤字です。顧客がリピートすれば（LTV）元が取れるかもしれません。' },
        { q: 'ブランド認知の動画キャンペーンにはどの KPI を使う？', a: 'ターゲット層でのリーチとフリークエンシー、完全視聴数、できればブランドリフト調査。CPA ではありません。' }
      ]
    },
    'ad-auction': {
      facts: [
        ['広告ランク', '広告の順番を決めるスコア。単純なモデルでは入札額 × 品質、実際のシステムはさらに多くのシグナルを使う'],
        ['品質スコア', '予想クリック率、広告の関連性、ランディングページの利便性についてのプラットフォームの評価'],
        ['セカンドプライス', '勝者は次点の入札をわずかに上回る額を払う。検索オークションの古典的な考え方'],
        ['ファーストプライス', '勝者は自分の入札額を払う。今はほとんどのオープンウェブ取引所で標準'],
        ['ビッドシェーディング', 'ファーストプライスの入札を、勝つのに本当に必要な価格まで下げること'],
        ['最低価格（フロア）', '売り手が受け入れる最低の価格']
      ],
      pitfalls: [
        '広告とランディングページを改善せず、入札を上げて弱い広告をごまかす。',
        'ファーストプライスのオークションで本当の価値をそのまま入札し、払いすぎる。',
        '単純な入札額 × 品質の式がすべてだと思う：プラットフォームはもっと多くのシグナルを使う。'
      ],
      uses: [
        '検索マーケターが広告文とランディングページを改善してクリック単価を下げる。',
        'DSP がファーストプライスの取引所でビッドシェーディングを使う。',
        'パブリッシャーが枠を安売りしないようにフロア価格を設定する。'
      ],
      interview: [
        { q: '検索オークションで、低い入札が勝てるのはなぜ？', a: '順位は入札額と品質で決まります。関連性が高くランディングページの良い広告は品質スコアが高いので、高い入札より上位になり、クリック単価も安くなります。' },
        { q: '取引所がファーストプライスに移ったとき、何が変わった？', a: '勝者は自分の入札額を払うので、買い手は払いすぎないよう入札を下げる（シェードする）ようになりました。オークションは監査しやすくなりました。' }
      ]
    }
  });
})();
