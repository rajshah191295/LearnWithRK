/* Telecommunications track: Foundations lessons (level 'core'):
 * how a telco makes money, ARPU and churn (a worked example), and the value chain with its terms.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); notes are written as
 * [key, text] pairs and steps find their lines by key, so translations stay aligned.
 * Every step paints its full end state: K.scene() shows exactly the listed items and draws exactly the
 * listed wires, so a deep link or a jump lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples. CSS: core.css (every class and id starts with tcm-).
 *
 * This file also defines window.TCM, the small toolkit the other level files of this track reuse
 * (core.js is always loaded first). */
(function () {
  'use strict';
  var TONES = 'gray blue green red amber purple';
  var K = window.TCM = {
    I: LL.item, svg: LL.svg, wire: LL.wire, TONES: TONES,
    tone: function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); },
    range: function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; },
    sum: function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); },
    /* fill {0} {1} … in a sentence; the whole template is one string for translation */
    fm: function (s) { var args = arguments; return String(s).replace(/\{(\d)\}/g, function (m, k) { return args[+k + 1]; }); },
    yen: function (n) { return '¥' + Math.round(n).toLocaleString('en-US'); },
    num: function (n, d) { return Number(n).toLocaleString('en-US', { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }); },
    r1: function (x) { return Math.round(x * 10) / 10; },
    check: function (ok, msg) { if (!ok) throw new Error('telecom-drift ' + msg); },
    /* notes panel from [key, text] pairs: { code, at(key, ...) -> line index or array } */
    notes: function (name, pairs) {
      var keys = pairs.map(function (p) { return p[0]; });
      return {
        code: pairs.map(function (p) { return p[1]; }).join('\n'),
        at: function () {
          var out = [];
          for (var k = 0; k < arguments.length; k++) {
            var i = keys.indexOf(arguments[k]);
            if (i < 0) throw new Error('telecom-notes ' + name + ' ' + arguments[k]);
            out.push(i);
          }
          return out.length === 1 ? out[0] : out;
        }
      };
    },
    hd: function (t) { return '<div class="hd">' + t + '</div>'; },
    li: function (html, cls) { return '<div class="tcm-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; },
    /* a box in a flow: bold title + small subtitle */
    node: function (id, x, y, w, h, title, sub, tone) {
      return LL.item(id, x, y, '<b>' + title + '</b>' + (sub ? '<small>' + sub + '</small>' : ''), { w: w, h: h, cls: 'tcm-node ' + (tone || 'gray') + ' hidden' });
    },
    tag: function (id, x, y, w, html, tone) { return LL.item(id, x, y, html, { w: w, cls: 'tcm-tag ' + (tone || 'gray') + ' hidden' }); },
    side: function (id, x, y, w) { return LL.item(id, x, y, '', { w: w, cls: 'card gray tcm-side hidden' }); },
    moral: function (id, text, y) { return LL.item(id, 0, y || 400, '<span>' + text + '</span>', { w: 800, cls: 'moral tcm-moral hidden' }); },
    width: function (a, id, px) { a.css(id, 'width', Math.max(0, Math.round(px)) + 'px'); },
    /* a floating column between values v0 and v1 above baseline y0 (waterfalls) */
    col: function (a, id, y0, v0, v1, px) {
      var top = y0 - Math.max(v0, v1) * px, h = Math.max(2, Math.abs(v1 - v0) * px);
      a.css(id, 'top', Math.round(top) + 'px'); a.css(id, 'height', Math.round(h) + 'px');
    },
    /* class c on exactly the ids in `on` among `all` */
    mark: function (a, all, on, c) {
      var keep = {};
      on.forEach(function (k) { keep[k] = 1; });
      all.forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
    },
    /* Build one lesson. c = { level, id, title, pillar, file, tag, p (id prefix), notes, html, base, draw, steps }.
     * A step = { at: [note keys], say, on: 'suffixes shown', w: 'suffixes of wires drawn', side: [title, row…], run(a, P), wait }.
     * Every item and wire found in html that is not listed is hidden / undrawn, so each step paints its end state. */
    scene: function (c) {
      var P = function (s) {
        return (Array.isArray(s) ? s : String(s || '').split(/\s+/)).filter(Boolean).map(function (x) { return c.p + x; });
      };
      var items = [], wires = [];
      c.html.replace(/<div id="([^"]+)" class="item/g, function (m, id) { items.push(id); return m; });
      c.html.replace(/<path id="([^"]+)" class="wire/g, function (m, id) { wires.push(id); return m; });
      var base = P(c.base);
      return {
        level: c.level, id: c.id, title: c.title, pillar: c.pillar, file: c.file, tag: c.tag,
        code: c.notes.code, html: c.html,
        steps: c.steps.map(function (o) {
          return {
            line: c.notes.at.apply(null, o.at), say: o.say, wait: o.wait || 3800,
            run: function (a) {
              var on = P(o.on).concat(base), keep = {}, wk = {};
              if (o.side) {
                a.text(c.p + 'side', K.hd(o.side[0]) + o.side.slice(1).map(function (r) { return K.li(r); }).join(''));
                on.push(c.p + 'side');
              }
              on.forEach(function (k) { keep[k] = 1; });
              var off = items.filter(function (k) { return !keep[k]; });
              if (off.length) a.hide(off);
              if (on.length) a.show(on);
              P(o.w).forEach(function (k) { wk[k] = 1; });
              wires.forEach(function (k) { if (wk[k]) a.draw(k); else a.rm(k, 'drawn'); });
              if (c.draw) c.draw(a, o, P);
              if (o.run) o.run(a, P);
            }
          };
        })
      };
    }
  };

  var I = K.I, svg = K.svg, wire = K.wire, fm = K.fm, yen = K.yen, num = K.num, node = K.node, tag = K.tag;
  var S = [];

  /* ======================= 1. How a telco makes money ======================= */
  var N1 = K.notes('tcm-business-lines', [
    ['h', '# 通信事業者の稼ぎ方'],
    ['sub', 'お客さまが毎月、接続の料金を払う'],
    ['', ''],
    ['h2', '# 4つの事業'],
    ['l1', '1. モバイル: 携帯プラン、データ、端末販売'],
    ['l2', '2. 固定ブロードバンド: 家庭向け光回線'],
    ['l3', '3. 法人: 回線、専用ネットワーク、クラウド、IoT'],
    ['l4', '4. 卸: MVNOなどにネットワークを貸す'],
    ['', ''],
    ['h3', '# MVNO = 仮想移動体通信事業者'],
    ['mv', '自社のブランド、プラン、請求を持つが、無線ネットワークは持たない'],
    ['', ''],
    ['h4', '# 重い固定費'],
    ['cx', '設備投資: 毎年ネットワークを作り、更新する'],
    ['eb', 'EBITDAマージンは高くても、設備投資が大きく削る'],
    ['', ''],
    ['h5', '# 日本語の用語'],
    ['j1', '通信事業者 tsūshin jigyōsha · carrier'],
    ['j2', '格安SIM kakuyasu SIM · budget SIM (often an MVNO)']
  ]);
  /* Aozora Telecom (fictional), one year, ¥bn: [line, revenue, tone] */
  var L1 = [['モバイル', 620, 'blue'], ['固定ブロードバンド', 240, 'green'], ['法人', 280, 'purple'], ['卸・MVNO', 60, 'amber']];
  var L1_REV = K.sum(L1.map(function (r) { return r[1]; }));
  var L1_SH = L1.map(function (r) { return Math.round(100 * r[1] / L1_REV); });
  /* waterfall: revenue − opex = EBITDA; EBITDA − capex = cash left (¥bn) */
  var L1_OPEX = 780, L1_CAPEX = 180;
  var L1_EBITDA = L1_REV - L1_OPEX, L1_CASH = L1_EBITDA - L1_CAPEX;
  var L1_EBM = Math.round(100 * L1_EBITDA / L1_REV), L1_CXR = Math.round(100 * L1_CAPEX / L1_REV);
  K.check(L1_REV === 1200 && L1_SH.join() === '52,20,23,5' && L1_EBITDA === 420 && L1_CASH === 240 && L1_EBM === 35 && L1_CXR === 15, 'tcm-business-lines');
  var L1_PX = 280 / 620, L1_Y = function (k) { return 92 + k * 54; };
  var L1_WF = [[0, L1_REV, 'blue'], [L1_EBITDA, L1_REV, 'red'], [0, L1_EBITDA, 'green'], [L1_CASH, L1_EBITDA, 'amber'], [0, L1_CASH, 'purple']];
  var L1_WFL = ['売上', '営業費用', 'EBITDA', '設備投資', '残る現金'];
  var L1_WPX = 220 / 1200, L1_B = 330;
  var p1 = 'tcm-c1-';
  S.push(K.scene({
    level: 'core', id: 'tcm-business-lines', title: '通信事業者の稼ぎ方', pillar: 'ビジネスモデル', file: 'business-lines.md',
    tag: '通信事業者は、作り続けるのにお金がかかるネットワークの上で<b>毎月の接続</b>を売ります。4つの事業が1つの高価な資産を共有しています。',
    p: p1, notes: N1,
    html: svg(
      wire(p1 + 'w0', 'M 200 111 L 300 178', {}) + wire(p1 + 'w1', 'M 200 201 L 300 196', {}) + wire(p1 + 'w2', 'M 200 291 L 300 214', {}) +
      wire(p1 + 'w3', 'M 490 195 L 590 195', {}) + wire(p1 + 'w4', 'M 190 145 L 300 145', {}) + wire(p1 + 'w5', 'M 490 145 L 590 145', {}) +
      wire(p1 + 'ax', 'M 24 ' + L1_B + ' L 466 ' + L1_B, { marker: 'none' })) +
      node(p1 + 'cons', 30, 80, 170, 62, '個人', 'スマホ、家庭のネット', 'blue') +
      node(p1 + 'biz', 30, 170, 170, 62, '法人', '回線、ネットワーク、クラウド', 'purple') +
      node(p1 + 'mvno', 30, 260, 170, 62, 'MVNOs', 'ネットワークの容量を借りる', 'amber') +
      node(p1 + 'op', 300, 150, 190, 90, 'Aozora Telecom', '架空の事業者', 'green') +
      node(p1 + 'net', 590, 150, 180, 90, '自社のネットワーク', '無線 · 光ファイバー · コア', 'gray') +
      I(p1 + 'cap', 20, 52, 'Aozora Telecom · 事業別売上（10億円、1年）', { w: 450, cls: 'tcm-cap hidden' }) +
      L1.map(function (r, k) {
        return I(p1 + 'l' + k, 20, L1_Y(k), r[0], { w: 150, h: 34, cls: 'tcm-blab hidden' }) +
          I(p1 + 'b' + k, 180, L1_Y(k), '', { w: 40, h: 34, cls: 'tcm-bar ' + r[2] + ' hidden' });
      }).join('') +
      I(p1 + 'tot', 20, 316, fm('合計 {0}（10億円）· どの事業も大半が月額料金', num(L1_REV)), { w: 450, cls: 'tcm-cap hidden' }) +
      node(p1 + 'cust', 30, 110, 160, 70, 'お客さま', '格安SIMを買う', 'blue') +
      node(p1 + 'mv', 300, 110, 190, 70, 'Tsubame SIM（MVNO）', 'ブランド · プラン · 請求 · サポート', 'amber') +
      node(p1 + 'host', 590, 110, 180, 70, 'Aozora のネットワーク', '無線 + コア', 'green') +
      I(p1 + 'mvn', 90, 220, K.hd('お金の流れ') +
        K.li('お客さまは <b>Tsubame</b> に安い月額料金を払います。顧客を持っているのは Tsubame です。') +
        K.li('Tsubame は <b>Aozora</b> に卸料金を払います。日本では、MVNOのデータ料金はふつう帯域で決まります（10 Mbps あたり月額）。') +
        K.li('Aozora は空いている容量を埋め、Tsubame はネットワークを作らずに済みます。価格が適正なら両者が得をします。'), { w: 620, cls: 'card amber hidden' }) +
      L1_WF.map(function (r, k) {
        return I(p1 + 'c' + k, 40 + k * 86, L1_B - 10, '<span></span>', { w: 62, h: 10, cls: 'tcm-col ' + r[2] + ' hidden' }) +
          I(p1 + 'x' + k, 30 + k * 86, L1_B + 8, L1_WFL[k], { w: 82, cls: 'tcm-clab hidden' });
      }).join('') +
      I(p1 + 'wcap', 20, 52, '売上から現金まで（10億円、1年）', { w: 450, cls: 'tcm-cap hidden' }) +
      K.side(p1 + 'side', 490, 52, 290) +
      K.moral(p1 + 'moral', '月額料金で、お金がかかり続けるネットワークを支えている'),
    draw: function (a, o) {
      L1.forEach(function (r, k) {
        K.width(a, p1 + 'b' + k, Math.max(r[1] * L1_PX, 30));
        a.text(p1 + 'b' + k, '<span>' + num(r[1]) + (o.share ? ' · ' + L1_SH[k] + '%' : '') + '</span>');
      });
      L1_WF.forEach(function (r, k) {
        K.col(a, p1 + 'c' + k, L1_B, r[0], r[1], L1_WPX);
        a.text(p1 + 'c' + k, '<span>' + num(r[1] - r[0]) + '</span>');
      });
    },
    steps: [
      { at: ['h', 'sub'], say: '（架空の）<b>Aozora Telecom</b> のような通信事業者は接続を売ります。個人、法人、さらに他のブランドまでが<b>毎月</b>料金を払います。',
        on: 'cons biz mvno op net', w: 'w0 w1 w2 w3', run: function (a) {
          a.send(p1 + 'cons', p1 + 'op', '¥');
          a.later(500, function () { a.send(p1 + 'biz', p1 + 'op', '¥'); });
          a.later(1000, function () { a.send(p1 + 'mvno', p1 + 'op', '¥'); });
        }, wait: 3800 },
      { at: ['h2', 'l1'], say: '最大の事業は<b>モバイル</b>です。音声とデータの月額プランに加えて端末も売りますが、端末は売上を増やしても利益はわずかです。',
        on: 'cap l0 b0', side: ['モバイル', '月額プラン: データ、音声、SMS。<b>通信サービス収入</b>として数える。', '端末販売は別で、利益が薄い。価格の大半はメーカーの取り分。'], run: function (a) { a.flash(p1 + 'b0'); } },
      { at: ['l2'], say: '<b>固定ブロードバンド</b>は家庭に光回線を届けます。お客さまはめったに乗り換えないので、売上は安定しています。',
        on: 'cap l0 b0 l1 b1', side: ['固定ブロードバンド', 'FTTH（光ファイバーを家庭まで）: 1世帯に1回線。', 'モバイルと<b>セット</b>で割引して売ることが多く、お客さまが離れにくくなる。'] },
      { at: ['l3'], say: '<b>法人</b>事業は、企業に電話回線、専用ネットワーク、クラウド接続、IoTを売ります。ふつうは複数年の契約です。',
        on: 'cap l0 b0 l1 b1 l2 b2', side: ['法人', '法人向けモバイル、専用線、VPN、データセンター、IoT SIM。', '顧客は少なく、契約は大きい。個別の条件やSLA（サービス品質保証）がある。'] },
      { at: ['l4'], say: '<b>卸</b>はMVNOなどにネットワークの容量を貸します。規模は小さいですが、空いている容量を埋めてくれます。',
        on: 'cap l0 b0 l1 b1 l2 b2 l3 b3', side: ['卸・MVNO', 'MVNO、他の事業者、ローミング相手に売る容量。', '店舗も広告もいらない。売上は小さいが、稼ぐコストも低い。'] },
      { at: ['h3', 'mv'], say: '<b>MVNO</b>は自社のブランド、プラン、請求を持ちますが、無線ネットワークは持ちません。ホスト事業者に<b>卸料金</b>を払います。',
        on: 'cust mv host mvn', w: 'w4 w5', run: function (a) {
          a.send(p1 + 'cust', p1 + 'mv', '¥');
          a.later(700, function () { a.send(p1 + 'mv', p1 + 'host', '卸料金 ¥'); });
        }, wait: 4200 },
      { at: ['l1', 'l2', 'l3', 'l4'], say: fm('合計で年 <b>¥{0}bn</b>（10億円単位）、半分以上がモバイルです。そのほとんどが毎月くり返し入ってきます。', num(L1_REV)),
        on: 'cap l0 b0 l1 b1 l2 b2 l3 b3 tot', share: 1, side: ['売上の内訳', fm('モバイル <b>{0}%</b>、法人 <b>{1}%</b>、固定ブロードバンド <b>{2}%</b>、卸 <b>{3}%</b>。', L1_SH[0], L1_SH[2], L1_SH[1], L1_SH[3]), '継続収入で通信事業者の業績は読みやすいが、誰もがスマホを持つと成長は遅くなる。'] },
      { at: ['h4', 'cx', 'eb'], say: fm('ネットワークの運営に ¥{0}bn かかり、EBITDAは ¥{1}bn（{2}%）残ります。そこから<b>設備投資</b> ¥{3}bn でネットワークを作り直します。', num(L1_OPEX), num(L1_EBITDA), L1_EBM, num(L1_CAPEX)),
        on: 'wcap c0 c1 c2 c3 c4 x0 x1 x2 x3 x4', w: 'ax', side: ['お金の行き先', '<b>営業費用</b>: 電力、人件費、基地局の賃料、保守、店舗、広告。', fm('<b>設備投資</b>: 新しい基地局、5G無線機、光ファイバー。ここでは毎年売上の {0}%。', L1_CXR), '<b>EBITDA</b> = 利払い・税金・減価償却前の利益。'], wait: 4600 },
      { at: ['h', 'h2'], say: '通信事業者は何百万回線から小さく安定した月額料金を得て、その大きな部分をネットワークに再投資し続けなければなりません。',
        on: 'cap l0 b0 l1 b1 l2 b2 l3 b3 tot moral', share: 1, side: ['まとめ', '4つの事業: モバイル、固定ブロードバンド、法人、卸。', '売上は毎月くり返し、ネットワークのコストは毎年くり返す。'] }
    ]
  }));

  /* ======================= 2. ARPU and churn: a worked example ======================= */
  var N2 = K.notes('tcm-arpu-churn', [
    ['h', '# ARPUと解約率: 1か月の計算例'],
    ['base', '月初: 1,000,000 契約'],
    ['add', '新規契約数: 今月の新しい回線'],
    ['ch', '解約: 今月やめた回線'],
    ['net', '純増数 = 新規契約数 − 解約数'],
    ['', ''],
    ['h2', '# 2つの重要な式'],
    ['f1', '解約率 = 解約数 ÷ 月初の回線数'],
    ['f2', 'ARPU = 通信サービス収入 ÷ 平均契約数'],
    ['', ''],
    ['h3', '# お客さま1人の価値'],
    ['life', '平均契約期間 ≈ 1 ÷ 月間解約率'],
    ['ltv', '顧客生涯価値 = ARPU × 利益率 ÷ 解約率'],
    ['sac', '顧客獲得コスト（SAC）と比べる'],
    ['', ''],
    ['h4', '# 日本語の用語'],
    ['j1', '解約率 kaiyakuritsu · churn rate'],
    ['j2', '純増数 junzōsū · net adds']
  ]);
  /* Kaze Mobile (fictional), one month */
  var C2 = { start: 1000000, adds: 14000, churn: 0.012, arpu: 4200, margin: 0.40, sac: 30000, churn2: 0.010 };
  var C2_LOST = Math.round(C2.start * C2.churn), C2_NET = C2.adds - C2_LOST, C2_END = C2.start + C2_NET;
  var C2_AVG = (C2.start + C2_END) / 2, C2_REV = C2_AVG * C2.arpu;
  var C2_YEAR = K.r1(100 * (1 - Math.pow(1 - C2.churn, 12)));
  var C2_LIFE = K.r1(1 / C2.churn), C2_LIFE2 = K.r1(1 / C2.churn2);
  var C2_CON = Math.round(C2.arpu * C2.margin), C2_LTV = Math.round(C2_CON / C2.churn), C2_LTV2 = Math.round(C2_CON / C2.churn2);
  var C2_PAY = K.r1(C2.sac / C2_CON);
  K.check(C2_LOST === 12000 && C2_NET === 2000 && C2_END === 1002000 && C2_AVG === 1001000 && C2_REV === 4204200000 &&
    C2_YEAR === 13.5 && C2_LIFE === 83.3 && C2_CON === 1680 && C2_LTV === 140000 && C2_LTV2 === 168000 && C2_PAY === 17.9 && C2_LIFE2 === 100, 'tcm-arpu-churn');
  var C2_PX = 280 / C2_LTV2, C2_X0 = 170;
  var p2 = 'tcm-c2-';
  S.push(K.scene({
    level: 'core', id: 'tcm-arpu-churn', title: 'ARPUと解約率: 計算例', pillar: 'KPIs', file: 'arpu-churn.md',
    tag: '通信事業者を動かす数字は2つです。<b>ARPU</b>（1回線が月に払う額）と<b>解約率</b>（回線が離れる速さ）。この2つでお客さまの価値が決まります。',
    p: p2, notes: N2,
    html: svg(wire(p2 + 'w0', 'M 210 84 L 210 124', { cls: 'tcm-wg tcm-thick' }) + wire(p2 + 'w1', 'M 210 312 L 210 350', { cls: 'tcm-wr tcm-thick' })) +
      tag(p2 + 'inf', 100, 48, 220, fm('新規 <b>+{0}</b>', num(C2.adds)), 'green') +
      I(p2 + 'tank', 100, 122, '', { w: 220, h: 190, cls: 'tcm-tank hidden' }) +
      tag(p2 + 'out', 100, 354, 220, fm('解約 <b>−{0}</b>（{1}%）', num(C2_LOST), num(C2.churn * 100, 1)), 'red') +
      tag(p2 + 'net', 334, 200, 140, fm('純増 <b>+{0}</b>', num(C2_NET)), 'blue') +
      I(p2 + 'lcap', 20, 92, 'お客さま1人あたりの生涯価値（円）', { w: 450, cls: 'tcm-cap hidden' }) +
      I(p2 + 'la', 20, 140, fm('解約率 {0}%', num(C2.churn * 100, 1)), { w: 140, h: 40, cls: 'tcm-blab hidden' }) +
      I(p2 + 'ba', C2_X0, 140, '<span>' + yen(C2_LTV) + '</span>', { w: Math.round(C2_LTV * C2_PX), h: 40, cls: 'tcm-bar tcm-r blue hidden' }) +
      I(p2 + 'lb', 20, 200, fm('解約率 {0}%', num(C2.churn2 * 100, 1)), { w: 140, h: 40, cls: 'tcm-blab hidden' }) +
      I(p2 + 'bb', C2_X0, 200, '<span>' + yen(C2_LTV2) + '</span>', { w: Math.round(C2_LTV2 * C2_PX), h: 40, cls: 'tcm-bar tcm-r green hidden' }) +
      I(p2 + 'sm', C2_X0 + Math.round(C2.sac * C2_PX), 124, '', { w: 3, h: 134, cls: 'tcm-axis hidden' }) +
      I(p2 + 'sl', C2_X0 + Math.round(C2.sac * C2_PX) - 60, 264, fm('SAC {0}', yen(C2.sac)), { w: 120, cls: 'tcm-cap tcm-c hidden' }) +
      K.side(p2 + 'side', 490, 52, 290) +
      K.moral(p2 + 'moral', '解約率が少し変わるだけで、お客さまの価値は大きく動く'),
    draw: function (a, o) {
      a.text(p2 + 'tank', '<b>' + num(o.end ? C2_END : C2.start) + '</b><small>' + (o.end ? '契約（月末）' : '契約（月初）') + '</small>');
    },
    steps: [
      { at: ['h', 'base'], say: '（架空の）<b>Kaze Mobile</b> を契約者のタンクとして考えましょう。月初には <b>1,000,000 回線</b>入っています。',
        on: 'tank', side: ['Kaze Mobile · 月初', fm('<b>{0}</b> 契約', num(C2.start)), 'ここでの<b>契約者</b>は、料金を払う1回線のこと。スマホ、タブレット、データSIM。1人で複数持つこともある。'] },
      { at: ['add'], say: fm('月の間に <b>{0} の新しい回線</b>が流れ込みます。新しいお客さまと、ライバルからの乗り換えです。これが<b>新規契約数</b>です。', num(C2.adds)),
        on: 'tank inf', w: 'w0', side: ['新規契約数', fm('今月 <b>+{0}</b> 回線', num(C2.adds)), '店舗、オンライン申込、他社からの番号ポータビリティ（MNP）から来る。'], run: function (a) { a.send(p2 + 'inf', p2 + 'tank', '+' + num(C2.adds)); } },
      { at: ['ch', 'f1'], say: fm('同時に <b>{0}</b> 回線が離れます。月初の回線数で割ると、月間<b>解約率は {1}%</b> です。', num(C2_LOST), num(C2.churn * 100, 1)),
        on: 'tank inf out', w: 'w0 w1', side: ['解約', fm('{0} ÷ {1} = 月 <b>{2}%</b>', num(C2_LOST), num(C2.start), num(C2.churn * 100, 1)), '止められない解約もある（引っ越し、死亡）。大半はお客さまがライバルを選んだもの。'], run: function (a) { a.send(p2 + 'tank', p2 + 'out', '−' + num(C2_LOST)); } },
      { at: ['net'], say: fm('純増はわずか <b>+{0}</b>。Kaze は現状維持のためだけに毎月 {1} 回線を獲得しなければなりません。', num(C2_NET), num(C2_LOST)),
        on: 'tank inf out net', w: 'w0 w1', end: 1, side: ['純増数', fm('{0} − {1} = <b>+{2}</b>', num(C2.adds), num(C2_LOST), num(C2_NET)), fm('月末: <b>{0}</b> 回線', num(C2_END))] },
      { at: ['h2', 'f2'], say: fm('<b>ARPU</b>は通信サービス収入を平均回線数で割ったものです。ここでは1回線あたり月 <b>{0}</b> です。', yen(C2.arpu)),
        on: 'tank net', end: 1, side: ['ARPU · 1契約あたり平均収入', fm('通信サービス収入: <b>¥{0}M</b>', num(C2_REV / 1e6, 1)), fm('平均回線数: ({0} + {1}) ÷ 2 = <b>{2}</b>', num(C2.start), num(C2_END), num(C2_AVG)), fm('ARPU = <b>{0}</b>。端末販売は含めない。', yen(C2.arpu))], wait: 4400 },
      { at: ['h3', 'life'], say: fm('月 {0}% は小さく見えますが、年にすると約 <b>{1}%</b> です。1回線は平均で約 <b>{2} か月</b>続きます。', num(C2.churn * 100, 1), num(C2_YEAR, 1), num(C2_LIFE, 1)),
        on: 'tank inf out net', w: 'w0 w1', end: 1, side: ['月間と年間', fm('1 − (1 − 0.012)<sup>12</sup> ≈ 年に回線の <b>{0}%</b> を失う', num(C2_YEAR, 1)), fm('平均契約期間 ≈ 1 ÷ 0.012 ≈ <b>{0} か月</b>', num(C2_LIFE, 1))], wait: 4200 },
      { at: ['ltv', 'sac'], say: fm('利益率 {0}% なら1回線は月 {1} を稼ぐので、<b>生涯価値</b>は約 <b>{2}</b>。獲得には {3} かかります。', Math.round(C2.margin * 100), yen(C2_CON), yen(C2_LTV), yen(C2.sac)),
        on: 'lcap la ba sm sl', side: ['生涯価値（LTV）', fm('{0} × {1}% = 月 <b>{2}</b>', yen(C2.arpu), Math.round(C2.margin * 100), yen(C2_CON)), fm('{0} ÷ 0.012 = <b>{1}</b>', yen(C2_CON), yen(C2_LTV)), fm('SACは約 <b>{0} か月</b>で回収できる。', num(C2_PAY, 1))], wait: 4400 },
      { at: ['ltv'], say: fm('解約率を {0}% から <b>{1}%</b> に下げると、1回線の価値は <b>{2}</b> になります。{3} の上乗せが100万回線ぶんです。', num(C2.churn * 100, 1), num(C2.churn2 * 100, 1), yen(C2_LTV2), yen(C2_LTV2 - C2_LTV)),
        on: 'lcap la ba lb bb sm sl', side: ['通信事業者が解約と戦う理由', fm('契約期間: {0} → <b>{1} か月</b>', num(C2_LIFE, 1), num(C2_LIFE2)), fm('1回線あたりの価値: +<b>{0}</b>', yen(C2_LTV2 - C2_LTV)), 'お客さまを維持するほうが、新しく獲得するよりふつうは安い。'], run: function (a) { a.flash(p2 + 'bb'); }, wait: 4200 },
      { at: ['f1', 'f2', 'ltv'], say: '<b>ARPU</b>と<b>解約率</b>は毎月追いましょう。一方は1回線がいくら払うか、もう一方はどれだけ長く払い続けるかを決めます。',
        on: 'lcap la ba lb bb sm sl moral', side: ['まとめ', '解約率 = 解約数 ÷ 月初の回線数。', 'ARPU = 通信サービス収入 ÷ 平均回線数。', 'LTV ≈ ARPU × 利益率 ÷ 解約率。'] }
    ]
  }));

  /* ======================= 3. The value chain and its terms ======================= */
  var N3 = K.notes('tcm-value-chain', [
    ['h', '# 通信のバリューチェーン'],
    ['cu', 'お客さま: 1回線ごとに月額料金を払う'],
    ['ch', '販売チャネル: 店舗、オンライン、代理店'],
    ['', ''],
    ['h2', '# 上流: 事業者が買うもの'],
    ['sp', '周波数: 国が免許する'],
    ['tw', '基地局と光ファイバー: 自社保有、賃借、共用'],
    ['vd', '設備: 無線、伝送、コア（設備投資）'],
    ['', ''],
    ['h3', '# 事業者のまわり'],
    ['op', '事業者は計画し、作り、運用し、売る'],
    ['hs', '端末メーカー: プラン付き、またはSIMフリーのスマホ'],
    ['ot', 'OTTアプリ: ネットワークの上で動くサービス'],
    ['', ''],
    ['h4', '# 覚えておく用語'],
    ['t1', 'MNO、MVNO、契約者、ARPU、解約率'],
    ['t2', '設備投資、営業費用、バックホール、ラストワンマイル、ローミング'],
    ['', ''],
    ['h5', '# 日本語の用語'],
    ['j1', '電波 denpa · radio spectrum'],
    ['j2', '基地局 kichikyoku · base station']
  ]);
  var p3 = 'tcm-c3-';
  var T3 = [
    ['MNO', '移動体通信事業者: 周波数と無線ネットワークを持つ。'],
    ['MVNO', '他の事業者のネットワークでモバイルサービスを売る。'],
    ['契約者（回線）', '料金を払う1つの接続: SIMまたは光回線。'],
    ['ARPU · 解約率', '1回線の月間収入 · 離れていく回線の割合。'],
    ['設備投資 · 営業費用', 'ネットワークを作るための支出 · 運営するためのコスト。'],
    ['バックホール', '基地局からコアネットワークまでの回線。'],
    ['ラストワンマイル', '家庭やスマホまでの最後の区間。最もコストがかかる部分。'],
    ['ローミング', '他の事業者のネットワークを使うこと。料金は事業者間で精算する。']
  ];
  K.check(T3.length === 8, 'tcm-value-chain');
  S.push(K.scene({
    level: 'core', id: 'tcm-value-chain', title: '通信のバリューチェーンと用語', pillar: 'バリューチェーン', file: 'value-chain.md',
    tag: '事業者は真ん中にいます。上流で<b>周波数、基地局、設備を買い</b>、下流で<b>接続を売り</b>ます。その回線の上でアプリが稼いでいます。',
    p: p3, notes: N3,
    html: svg(
      wire(p3 + 'w0', 'M 190 82 L 300 176', {}) + wire(p3 + 'w1', 'M 190 207 L 300 202', {}) + wire(p3 + 'w2', 'M 190 332 L 300 228', {}) +
      wire(p3 + 'w3', 'M 490 202 L 608 207', {}) + wire(p3 + 'w4', 'M 695 114 L 695 173', { cls: 'dashed', marker: 'none' }) + wire(p3 + 'w5', 'M 695 300 L 695 241', {})) +
      node(p3 + 'gov', 20, 50, 170, 64, '国', '周波数を免許', 'purple') +
      node(p3 + 'tow', 20, 175, 170, 64, '鉄塔・光ファイバー会社', '基地局と回線を貸す', 'amber') +
      node(p3 + 'ven', 20, 300, 170, 64, 'ネットワークベンダー', '無線、伝送、コア', 'gray') +
      node(p3 + 'op', 300, 160, 190, 84, '事業者（MNO）', '計画、構築、運用、販売', 'green') +
      node(p3 + 'ott', 610, 50, 170, 64, 'OTTアプリ', '動画、チャット、ゲーム', 'red') +
      node(p3 + 'cus', 610, 175, 170, 64, 'お客さま', '毎月払う', 'blue') +
      node(p3 + 'hnd', 610, 300, 170, 64, '端末メーカー', 'プラン付き、またはSIMフリーのスマホ', 'gray') +
      tag(p3 + 'chan', 494, 222, 112, '店舗 · オンライン', 'blue') +
      K.side(p3 + 'side', 254, 280, 330) +
      I(p3 + 'terms', 40, 40, K.hd('覚えておく用語') + '<div class="tcm-terms">' + T3.map(function (t) { return K.li('<b>' + t[0] + '</b>: ' + t[1]); }).join('') + '</div>', { w: 720, cls: 'card blue tcm-card hidden' }) +
      K.moral(p3 + 'moral', '周波数・基地局・設備を買い、接続を売る。その上で他社が稼ぐ'),
    steps: [
      { at: ['h', 'cu', 'ch'], say: 'チェーンの終わりから始めましょう。<b>お客さま</b>は店舗、オンライン、代理店を通じて事業者に月額料金を払います。',
        on: 'op cus chan', w: 'w3', side: ['下流', '売上 = 回線数 × 月額料金（ARPU）。', '店舗や代理店は新しい1回線ごとに<b>手数料</b>を得る。'], run: function (a) { a.send(p3 + 'cus', p3 + 'op', '毎月 ¥'); } },
      { at: ['h2', 'sp'], say: '上流では、事業者は<b>周波数</b>を必要とします。電波は公共の資源で、国が免許します。',
        on: 'op cus chan gov', w: 'w0 w3', side: ['周波数', '日本では総務省（MIC）が割り当てる。', '事業者は毎年電波利用料を払い、整備計画を守らなければならない。'], run: function (a) { a.send(p3 + 'op', p3 + 'gov', '利用料'); } },
      { at: ['tw'], say: 'アンテナには<b>基地局の場所</b>が必要です。鉄塔、屋上、電柱で、<b>光ファイバー</b>でつながっています。事業者は自社で持つか、借りるか、共用します。',
        on: 'op cus chan gov tow', w: 'w0 w1 w3', side: ['基地局と光ファイバー', '鉄塔会社は1本の鉄塔を複数の事業者に貸す。', '共用はコストを下げる。特に地方や地下鉄のトンネルで。'], run: function (a) { a.send(p3 + 'op', p3 + 'tow', '賃料'); } },
      { at: ['vd'], say: '無線機、ルーター、コアのソフトウェアは<b>ネットワークベンダー</b>から買います。これが大きな<b>設備投資</b>です。',
        on: 'op cus chan gov tow ven', w: 'w0 w1 w2 w3', side: ['ネットワークベンダー', '無線機器の大半は少数のグローバルベンダーが供給する。NECや富士通も5G無線機器を作っている。', '新しい世代（4G、5G）ごとに新しい設備投資の波が来る。'], run: function (a) { a.send(p3 + 'op', p3 + 'ven', '設備投資'); } },
      { at: ['h3', 'op'], say: '<b>事業者</b>はこれらを組み合わせてサービスにします。エリアを計画し、ネットワークを作って運用し、販売、請求、サポートをします。',
        on: 'op cus chan gov tow ven', w: 'w0 w1 w2 w3', side: ['事業者の仕事', 'エリアと容量を<b>計画</b> · 基地局を<b>構築</b> · ネットワークを24時間365日<b>運用</b>。', '何百万人ものお客さまに<b>販売</b>、<b>請求</b>、<b>サポート</b>。'], run: function (a) { a.add(p3 + 'op', 'tcm-hot'); } },
      { at: ['hs'], say: '<b>端末メーカー</b>は、事業者を通じて、またはSIMフリーとして直接スマホを売ります。お客さまにとってネットワークの顔はスマホです。',
        on: 'op cus chan gov tow ven hnd', w: 'w0 w1 w2 w3 w5', side: ['端末', 'プラン付き、分割払い、またはSIMフリーで売られる。', '新しいスマホを買うときは、お客さまが乗り換えやすいタイミング。'] },
      { at: ['ot'], say: '<b>OTTアプリ</b>（動画、チャット、ゲーム）はネットワークの上で動き、事業者を通さずに利用者や広告主から直接お金を得ます。',
        on: 'op cus chan gov tow ven hnd ott', w: 'w0 w1 w2 w3 w4 w5', side: ['「土管化」の心配', '事業者が運ぶトラフィックの大半はアプリが生む。', 'その収入は事業者を素通りするので、通信事業者は自社サービスを上に載せようとする。'], run: function (a) { a.send(p3 + 'cus', p3 + 'ott', '¥ / 広告'); } },
      { at: ['h4', 't1', 't2'], say: '通信のプロジェクトで毎日聞く8つの用語です。一度覚えれば、この後のすべてのレッスンで使います。',
        on: 'terms', wait: 5200 },
      { at: ['h', 'h2', 'h3'], say: '事業者は周波数、基地局、設備を買い、接続を売り、その上の価値をアプリと奪い合っています。',
        on: 'op cus chan gov tow ven hnd ott moral', w: 'w0 w1 w2 w3 w4 w5' }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'tcm-business-lines': {
      facts: [['通信サービス収入', '接続の継続的な料金。アナリストは総売上よりこちらを重視する'], ['端末収入', 'スマホの販売: 金額は大きいが利益は薄く、新機種の時期に偏る'], ['EBITDAマージン', 'EBITDA ÷ 売上。通信事業者は設備投資と合わせて評価される'], ['設備投資比率', '設備投資 ÷ 売上。新しいネットワークの展開中は上がる'], ['コンバージェンス', 'モバイルと固定ブロードバンドをセットで売ること。セット割が多い']],
      pitfalls: ['通信サービス収入と端末収入を分けずに総売上を読む。', '設備投資を無視する。EBITDAマージンが高くても、現金はあまり残らないことがある。', '卸を脅威としてだけ見る。空いた容量を利益に変えられる。'],
      uses: ['ITプロジェクトの開始前に、顧客の年次報告書を説明する。', '新しいシステム（たとえば請求の刷新）がどの事業に役立つかを見積もる。', '売上、EBITDA、設備投資を並べたビジネスケースを作る。'],
      interview: [{ q: '通信事業者がEBITDAと設備投資を並べて報告するのはなぜですか？', a: 'ネットワークには絶えず再投資が必要だからです。EBITDAは営業上の稼ぎを示しますが、現金は設備投資の後にしか残らないので、投資家はEBITDAから設備投資を引いた額を見ます。' }, { q: 'MVNOはネットワークなしでどう稼ぎますか？', a: '容量を卸で買い、自社のブランド、プラン、請求、サポートを加え、卸コストに利益を上乗せして売ります。ふつうは間接費が少なく、オンラインで販売します。' }]
    },
    'tcm-arpu-churn': {
      facts: [['ARPU', '通信サービス収入 ÷ 期間中の平均契約数'], ['解約率', '解約数 ÷ 期首の回線数（平均回線数を使う会社もある）'], ['新規契約数 · 純増数', '新しい回線 · 新しい回線から解約を引いた数'], ['LTV', 'ARPU × 利益率 ÷ 解約率: お客さまの価値の簡単な見積もり'], ['SAC', '顧客獲得コスト: 新しい1回線あたりの手数料、割引、広告費']],
      pitfalls: ['定義の違う事業者どうしでARPUを比べる（IoT回線や端末収入を含むかどうか）。', '月間解約率を年間のように言う。月1.2%は年約13.5%。', '大きな割引で新規契約を追い、すぐに解約するお客さまを集める。'],
      uses: ['通信事業者の経営陣向けの月次KPI資料。', '引き留めオファーにいくらまで使えるかを決める。', '安い新プランで回線は増えるが、ARPUが下がりすぎないかを確かめる。'],
      interview: [{ q: '解約率が月1.2%から1.0%に下がりました。なぜそれほど重要なのですか？', a: '契約期間は約 1 ÷ 解約率なので、約83か月から100か月に延びます。月の利益が¥1,680なら、1回線の価値は¥140,000から¥168,000に上がります。' }, { q: 'ARPUを平均契約数で計算するのはなぜですか？', a: '月の間に回線が増えたり減ったりするので、売上を生むのは月初ではなく平均の回線数だからです。' }]
    },
    'tcm-value-chain': {
      facts: [['周波数免許', 'ある地域で周波数帯を使う権利。ふつうは整備の条件が付く'], ['鉄塔会社', '鉄塔を持ち、複数の事業者に場所を貸す'], ['ネットワークベンダー', '無線、伝送、コアの機器とソフトウェアを供給する'], ['OTT', 'オーバー・ザ・トップ: 事業者とは別にインターネットで届くアプリ'], ['ローミング', 'ある事業者のお客さまが別の事業者のネットワークを使い、事業者間で精算すること']],
      pitfalls: ['基地局の賃料と電力を忘れる。大きく、くり返し発生する営業費用。', 'ネットワークを完成品と考える。トラフィックは毎年増えるので、容量も増やす必要がある。', '事業者が鉄塔を持っていると思い込む。多くは売却したり共用したりしている。'],
      uses: ['通信ITプロジェクトの前に関係者を整理する。', '周波数と基地局のコストがエリアの判断を左右する理由を説明する。', '提案書でベンダー、MVNO、鉄塔会社を正しく位置づける。'],
      interview: [{ q: '事業者にとって「土管化」とは何ですか？', a: '事業者はトラフィックを運ぶだけで、上の価値と収入はアプリが取ってしまうという心配です。事業者はセット割、自社サービス、法人ソリューションで対抗します。' }, { q: '携帯電話事業者の上流コストを3つ挙げてください。', a: '電波利用料、基地局と光ファイバーの賃料、ネットワーク機器（設備投資）。さらに基地局を動かす電力です。' }]
    }
  });
})();
