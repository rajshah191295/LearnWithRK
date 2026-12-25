/* Oil & Gas track: Intermediate lessons (level 'mid'): the upstream life cycle, production operations and KPIs, and systems and data (the track's sample architecture diagram).
 * Same conventions as core.js: notes lines found by key, every step paints its full end state (lesson() works
 * out the complete state of every item for every step), numbers from fixed data with checks that throw, and
 * sentences with numbers built with F(...). People, companies and figures are fictional examples.
 * Every class and id starts with toilgas- (shared classes in core.css). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'toilgas-', TONES = 'gray blue green red amber purple';
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (t) { return '<div class="toilgas-li">' + t + '</div>'; };
  var fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var F = function (s) { var a = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return a[+k + 1]; }); };

  /* lesson(o): o.pre (id prefix), o.notes [[key, line]], o.items [[id, x, y, w, h, cls, html]],
   * o.wires [[id, d, cls]], o.css0 { id: { prop: value } } (start values of any CSS a step changes),
   * o.steps [{ k: key | [keys], say, on: 'visible ids', w: 'drawn wires', set: { id: html },
   * tone: { id: tone }, css: { id: { prop: value } }, send: [[from, to, label]], flash: 'ids', wait }] */
  function lesson(o) {
    var pre = P + o.pre + '-';
    var keys = o.notes.map(function (n) { return n[0]; });
    var at = function (k) { var i = keys.indexOf(k); if (i < 0) throw new Error('oil-gas ' + o.id + ': no note line ' + k); return i; };
    var base = {}, tone0 = {}, all = [];
    var html = o.items.map(function (it) {
      if (base[it[0]] !== undefined) throw new Error('oil-gas ' + o.id + ': duplicate item ' + it[0]);
      base[it[0]] = it[6]; all.push(pre + it[0]);
      var m = (' ' + it[5] + ' ').match(/ (gray|blue|green|red|amber|purple) /);
      tone0[it[0]] = m ? m[1] : '';
      return I(pre + it[0], it[1], it[2], it[6], { w: it[3] || undefined, h: it[4] || undefined, cls: it[5] + ' hidden' });
    }).join('');
    var wids = (o.wires || []).map(function (w) { return w[0]; });
    if (wids.length) html = svg(o.wires.map(function (w) { return wire(pre + w[0], w[1], { cls: w[2] || '' }); }).join('')) + html;
    var need = function (k, pool, what) { if (pool.indexOf(k) < 0) throw new Error('oil-gas ' + o.id + ': unknown ' + what + ' ' + k); };
    var list = function (s, pool, what) { return (s || '').split(/\s+/).filter(Boolean).map(function (k) { need(k, pool, what); return pre + k; }); };
    var names = Object.keys(base);
    var st = {};
    o.steps.forEach(function (s) {
      Object.keys(s.set || {}).forEach(function (k) { need(k, names, 'item'); (st[k] = st[k] || {}).html = base[k]; });
      Object.keys(s.tone || {}).forEach(function (k) { need(k, names, 'item'); (st[k] = st[k] || {}).tone = tone0[k]; });
      Object.keys(s.css || {}).forEach(function (k) {
        need(k, names, 'item'); st[k] = st[k] || {}; st[k].css = st[k].css || {};
        Object.keys(s.css[k]).forEach(function (p) {
          if (!o.css0 || !o.css0[k] || o.css0[k][p] === undefined) throw new Error('oil-gas ' + o.id + ': no start value for ' + k + ' ' + p);
          st[k].css[p] = o.css0[k][p];
        });
      });
    });
    var steps = o.steps.map(function (s) {
      Object.keys(s.set || {}).forEach(function (k) { st[k].html = s.set[k]; });
      Object.keys(s.tone || {}).forEach(function (k) { st[k].tone = s.tone[k]; });
      Object.keys(s.css || {}).forEach(function (k) { Object.keys(s.css[k]).forEach(function (p) { st[k].css[p] = s.css[k][p]; }); });
      var snap = JSON.parse(JSON.stringify(st)), changed = s.set || {};
      var on = list(s.on, names, 'item'), won = list(s.w, wids, 'wire'), fl = list(s.flash, names, 'item');
      var off = all.filter(function (id) { return on.indexOf(id) < 0; });
      (s.send || []).forEach(function (x) { need(x[0], names, 'item'); need(x[1], names, 'item'); });
      return {
        line: [].concat(s.k).map(at), say: s.say, wait: s.wait || 3800,
        run: function (a) {
          Object.keys(snap).forEach(function (k) {
            var v = snap[k], id = pre + k;
            if (v.html !== undefined) { if (changed[k] !== undefined && !a.instant) a.set(id, v.html); else a.text(id, v.html); }
            if (v.tone !== undefined) { a.rm(id, TONES); if (v.tone) a.add(id, v.tone); }
            if (v.css) Object.keys(v.css).forEach(function (p) { a.css(id, p, v.css[p]); });
          });
          if (off.length) a.hide(off);
          if (on.length) a.show(on);
          wids.forEach(function (w) { if (won.indexOf(pre + w) >= 0) a.draw(pre + w); else a.rm(pre + w, 'drawn'); });
          if (fl.length) a.flash(fl);
          (s.send || []).forEach(function (x) { a.send(pre + x[0], pre + x[1], x[2]); });
        }
      };
    });
    return { level: o.level, id: o.id, title: o.title, pillar: o.pillar, file: o.file, tag: o.tag,
      code: o.notes.map(function (n) { return n[1]; }).join('\n'), html: html, steps: steps };
  }

  var S = [];

  /* ======================= 1. Upstream: from prospect to plug and abandon ======================= */
  /* fictional Hikari field: oil in place (million bbl), recovery factor, plateau rate (bbl/day), decline per year */
  var OIP = 600, RF = 0.3, REC = OIP * RF, PLAT = 40000, PLAT_Y = PLAT * 365 / 1e6, DECL = 0.12;
  /* life of a field: [phase, start year, years, tone] */
  var PH = [['探鉱', 0, 3, 'blue'], ['評価', 3, 2, 'purple'], ['開発', 5, 4, 'amber'], ['生産', 9, 25, 'green'], ['廃坑・撤去', 34, 2, 'red']];
  /* first 10 production years (million bbl): build-up year, 3 plateau years, then 12% decline a year */
  var PR = [6, PLAT_Y, PLAT_Y, PLAT_Y];
  for (var y = 1; y <= 6; y++) PR.push(Math.round(PLAT_Y * Math.pow(1 - DECL, y) * 10) / 10);
  var PR_SUM = Math.round(sum(PR) * 10) / 10;
  PH.forEach(function (p, k) { if (k && p[1] !== PH[k - 1][1] + PH[k - 1][2]) throw new Error('og-upstream: phases not contiguous'); });
  if (Math.abs(REC - 180) > 1e-9 || Math.abs(PLAT_Y - 14.6) > 1e-9 || PH[4][1] + PH[4][2] !== 36 || PR.length !== 10 ||
    PR[4] !== 12.8 || PR[9] !== 6.8 || PR_SUM !== 107.1) throw new Error('og-upstream: data drifted');
  var GX = 170, GSC = 7.5;
  var PH_ITEMS = [];
  PH.forEach(function (p, k) {
    var y0 = 62 + k * 52;
    PH_ITEMS.push(['pl' + k, 14, y0 + 2, 150, 0, 'toilgas-axl toilgas-left', F('<b>{0}</b><br>{1}年', p[0], p[2])]);
    PH_ITEMS.push(['pb' + k, GX + p[1] * GSC, y0, p[2] * GSC, 26, 'toilgas-bar ' + p[3], '']);
  });
  var PHASES = PH_ITEMS.map(function (p) { return p[0]; }).join(' ') + ' fo';
  var PSC = 13.7, PBASE = 350;
  var PC_ITEMS = [];
  PR.forEach(function (v, k) {
    var h = Math.round(v * PSC);
    PC_ITEMS.push(['pc' + k, 40 + k * 40, PBASE - h, 28, h, 'toilgas-col ' + (k === 0 ? 'blue' : k < 4 ? 'green' : 'amber'), '']);
    PC_ITEMS.push(['px' + k, 34 + k * 40, PBASE + 6, 40, 0, 'toilgas-axl', 'Y' + (k + 1)]);
  });
  var PCOLS = PC_ITEMS.map(function (p) { return p[0]; }).join(' ') + ' pax';
  var GEO = 'g0 g1 g2 g3 surf trap';
  S.push(lesson({
    level: 'mid', id: 'og-upstream', pre: 'm1', title: '上流：探鉱有望地から廃坑まで', pillar: '上流', file: 'upstream.md',
    tag: '油田の寿命は<b>30年以上</b>です。何年もの探鉱と建設が<b>最初の1バレルより前</b>にあり、最後には坑井を封じなければなりません。',
    notes: [
      ['h1', '# 石油とガスのありか'],
      ['r1', '根源岩が生み、貯留岩がため、帽岩が閉じ込める'],
      ['b1', ''],
      ['h2', '# 探鉱と評価'],
      ['e1', '地震探査は音波で地下の岩石を描く'],
      ['e2', '探鉱井で仮説を試す。多くは何も見つからない'],
      ['e3', '埋蔵量 = 原始埋蔵量 × 回収率'],
      ['b2', ''],
      ['h3', '# 開発と生産'],
      ['d1', '最終投資決定（FID）、その後何年もの建設'],
      ['d2', '生産は立ち上がり、プラトーを保ち、やがて減退する'],
      ['d3', '改修作業と新しい坑井が減退を遅らせる'],
      ['b3', ''],
      ['h4', '# 油田の終わり'],
      ['a1', '廃坑：坑井をセメントで封じ、設備を撤去する'],
      ['b4', ''],
      ['h5', '# まとめ'],
      ['t1', '何年もの支出が最初の1バレルより前にある']
    ],
    items: [
      ['surf', 14, 98, 200, 0, 'toilgas-axl toilgas-left', '地表'],
      ['g0', 10, 120, 430, 62, 'toilgas-layer gray', '<span>頁岩と砂岩</span>'],
      ['g1', 10, 182, 430, 48, 'toilgas-layer purple', '<span>帽岩</span>'],
      ['g2', 10, 230, 430, 70, 'toilgas-layer amber', '<span>貯留岩</span>'],
      ['g3', 10, 300, 430, 70, 'toilgas-layer gray', '<span>根源岩</span>'],
      ['trap', 120, 196, 200, 60, 'toilgas-trap amber', ''],
      ['ship', 30, 70, 130, 0, 'toilgas-tag blue', '地震探査'],
      ['rig', 196, 62, 48, 58, 'toilgas-rig', '<i></i>リグ'],
      ['shaft', 218, 120, 5, 102, 'toilgas-shaft', ''],
      ['plug', 208, 150, 24, 24, 'toilgas-tag gray', ''],
      ['info', 460, 20, 320, 0, 'card blue toilgas-box', ''],
      ['res', 460, 20, 320, 0, 'card green toilgas-box', hd('評価：どれくらい大きいか') + li(F('原始埋蔵量：<b>{0}百万bbl</b>', OIP)) +
        li(F('回収率：<b>{0}%</b>が生産可能', RF * 100)) + '<div class="toilgas-big">' + F('{0}百万bbl', REC) + '</div>' + li('これが<b>埋蔵量</b>です。')],
      ['fo', GX + PH[3][1] * GSC, 40, 3, 290, 'toilgas-vline green', '<span>first oil</span>'],
      ['tinfo', 460, 20, 320, 0, 'card amber toilgas-box', hd('最終投資決定（FID）') + li('評価の後、出資者は坑井、プラットフォーム、パイプラインに<b>数十億ドルを投じる</b>ことを決めます。') +
        li(F('この例では、探鉱開始から<b>{0}年</b>後に初出油します。', PH[3][1]))],
      ['pax', 30, PBASE, 410, 2, 'toilgas-axis', ''],
      ['pinfo', 460, 20, 320, 0, 'card green toilgas-box', hd('生産プロファイル') + li(F('プラトー：<b>日量{0} bbl</b> = 年{1}百万bbl', fmt(PLAT), PLAT_Y)) +
        li(F('その後、圧力が下がり水が増えるにつれ、年約<b>{0}%</b>ずつ減ります。', DECL * 100)) + li(F('最初の10年：埋蔵量{1}百万のうち<b>{0}百万bbl</b>。', PR_SUM, REC))],
      ['winfo', 460, 20, 320, 0, 'card amber toilgas-box', hd('減退との戦い') + li('<b>改修作業（ワークオーバー）</b>で古い坑井を修理・清掃します。') + li('<b>インフィル井</b>で最初の坑井が取り残した原油を狙います。') + li('<b>水やガスの圧入</b>で貯留層の圧力を保ちます。')],
      ['dinfo', 460, 20, 320, 0, 'card red toilgas-box', hd('廃坑・撤去') + li('各坑井は<b>セメントで封じ</b>、後で石油やガスが漏れないようにします。') + li('プラットフォームや配管は撤去するか安全な状態にします。費用は何年も前に<b>引当金</b>として積み立てます。')],
      ['moral', 0, 395, 800, 0, 'moral toilgas-moral', '<span>何年もの支出が最初の1バレルより前にある</span>']
    ].concat(PH_ITEMS).concat(PC_ITEMS),
    steps: [
      { k: ['h1', 'r1'], say: '石油は<b>根源岩</b>で生まれ、すき間の多い<b>貯留岩</b>へ移動し、上に緻密な<b>帽岩</b>があってトラップになる場合だけそこにとどまります。',
        on: GEO + ' info', flash: 'trap',
        set: { info: hd('トラップ') + li('<b>根源岩</b>：太古の動植物を多く含み、数百万年かけて熟成した岩。') + li('<b>貯留岩</b>：微細なすき間のある砂岩や石灰岩。') + li('<b>帽岩</b>：頁岩や岩塩のような緻密な岩。') } },
      { k: ['h2', 'e1'], say: '<b>地震探査</b>は地下に音を送り、反射を聞き取ります。地質技術者がそれを岩石の3D画像にします。',
        on: GEO + ' ship info', send: [['ship', 'trap', '音波']],
        set: { info: hd('地震探査') + li('各地層からの反射で、トラップが<b>ありそうな</b>場所がわかります。') + li('地図はまだ推測です。石油があると証明できるのは坑井だけです。') } },
      { k: 'e2', say: '<b>探鉱井</b>で仮説を試します。海上では1本で数千万ドルかかることもあり、多くは石油がまったく見つかりません。<b>空井戸</b>です。',
        on: GEO + ' rig shaft info', flash: 'rig',
        set: { info: hd('探鉱井') + li('成功：坑井がトラップ内の石油やガスを見つける。') + li('失敗：<b>空井戸</b>。費用は使われ、損失処理されます。') } },
      { k: 'e3', say: F('<b>評価井</b>で発見の規模を測ります。原始埋蔵量は{0}百万バレルですが、生産できるのは約{1}%なので、埋蔵量は<b>{2}百万バレル</b>です。', OIP, RF * 100, REC),
        on: GEO + ' rig shaft res', tone: { trap: 'green' } },
      { k: ['h3', 'd1'], say: F('規模がわかると、出資者は<b>最終投資決定</b>をし、何年もかけて建設します。この例では<b>{0}</b>年目に初出油します。', PH[3][1]),
        on: PHASES + ' tinfo', flash: 'pb2' },
      { k: 'd2', say: F('生産は<b>立ち上がり</b>、日量{0}バレルの<b>プラトー</b>を保った後、年約{1}%ずつ<b>減退</b>します。', fmt(PLAT), DECL * 100),
        on: PCOLS + ' pinfo', wait: 4400 },
      { k: 'd3', say: 'エンジニアは<b>改修作業</b>、新しい<b>インフィル井</b>、水やガスの<b>圧入</b>で減退と戦います。増やした1バレルは、支払い済みの設備を使います。',
        on: PCOLS + ' winfo', tone: { pc4: 'red', pc5: 'red', pc6: 'red', pc7: 'red', pc8: 'red', pc9: 'red' } },
      { k: ['h4', 'a1'], say: '最後に、すべての坑井をセメントで<b>封じて廃坑</b>にし、設備を撤去します。その請求は油田が何も稼がなくなった時に来ます。',
        on: GEO + ' shaft plug dinfo', tone: { trap: 'gray' }, flash: 'plug' },
      { k: ['h5', 't1'], say: F('上流は<b>長期で、リスクが高く、資本集約的</b>です。最初の1バレルまで{0}年の支出があり、最後の1バレルの後には後始末の費用があります。', PH[3][1]),
        on: PHASES + ' moral' }
    ]
  }));

  /* ======================= 2. Production operations and KPIs ======================= */
  /* fictional Minato platform, boe/day */
  var POT = 50000, LOSS = [['計画', 2500, 'amber'], ['計画外', 3000, 'red'], ['坑井', 1000, 'purple']];
  var ACT = POT - sum(LOSS.map(function (l) { return l[1]; })), PE = Math.round(100 * ACT / POT);
  /* unplanned losses by cause, boe/day */
  var CAUSE = [['ガスコンプレッサー', 1800], ['電源', 700], ['計装', 500]];
  var OPEX = 120e6, BOE_Y = ACT * 365, LC = OPEX / BOE_Y;
  var ACT2 = ACT + LOSS[1][1] / 2, LC2 = OPEX / (ACT2 * 365);
  var ADDED = 18.0, RRR = Math.round(100 * ADDED / (BOE_Y / 1e6));
  if (ACT !== 43500 || PE !== 87 || sum(CAUSE.map(function (c) { return c[1]; })) !== LOSS[1][1] || BOE_Y !== 15877500 ||
    LC.toFixed(2) !== '7.56' || ACT2 !== 45000 || LC2.toFixed(2) !== '7.31' || RRR !== 113) throw new Error('og-ops-kpis: data drifted');
  /* waterfall: y axis from 40,000 (base y 340) at 0.025 px per boe/d */
  var WB = 340, WS = 0.025, wy = function (v) { return Math.round(WB - (v - 40000) * WS); };
  var WX = [30, 130, 230, 330, 430];
  var wcol = function (id, k, top, bot, t) { return [id, WX[k], wy(top), 80, wy(bot) - wy(top), 'toilgas-col ' + t, '']; };
  var lev = [POT, POT - LOSS[0][1], POT - LOSS[0][1] - LOSS[1][1], ACT];
  var lev2 = [POT, POT - LOSS[0][1], POT - LOSS[0][1] - LOSS[1][1] / 2, ACT2];
  var wlab = function (id, k, top, html) { return [id, WX[k] - 10, wy(top) - 22, 100, 0, 'toilgas-axl', html]; };
  var wlab2 = function (id, k, bot, html) { return [id, WX[k] - 10, wy(bot) + 4, 100, 0, 'toilgas-axl', html]; };
  /* positions of the moving columns and their value labels for one set of levels (loss labels sit under their bar) */
  var wpos = function (L, act) {
    return { c2: { top: wy(L[1]) + 'px', height: (wy(L[2]) - wy(L[1])) + 'px' }, c3: { top: wy(L[2]) + 'px' }, c4: { top: wy(act) + 'px', height: (WB - wy(act)) + 'px' },
      v2: { top: (wy(L[2]) + 4) + 'px' }, v3: { top: (wy(L[3]) + 4) + 'px' }, v4: { top: (wy(act) - 22) + 'px' } };
  };
  var WCSS0 = wpos(lev, ACT), WCSS2 = wpos(lev2, ACT2);
  var WSET0 = { v2: '<b>−' + fmt(LOSS[1][1]) + '</b>', v4: '<b>' + fmt(ACT) + '</b>' };
  var withBase = function (o) { Object.keys(WSET0).forEach(function (k) { o[k] = WSET0[k]; }); return o; };
  var WATER0 = 'wax c0 x0 v0', WLOSS = 'c1 c2 c3 x1 x2 x3 v1 v2 v3', WACT = 'c4 x4 v4';
  S.push(lesson({
    level: 'mid', id: 'og-ops-kpis', pre: 'm2', title: '生産操業とKPI', pillar: '操業', file: 'operations.md',
    tag: '操業チームは<b>ポテンシャル</b>のうちどれだけを生産できたか、失った1バレルがいくらか、<b>埋蔵量</b>が追いついているかを追います。',
    notes: [
      ['h1', '# ポテンシャルから実生産へ'],
      ['c1', 'ポテンシャル：坑井とプラントが出せる量'],
      ['c2', 'ロス：計画保守、計画外トリップ、坑井と貯留層'],
      ['c3', '生産効率 = 実績 ÷ ポテンシャル'],
      ['b1', ''],
      ['h2', '# まず最大のロスを攻める'],
      ['u1', '計画外ロスを原因別に並べる（パレート図）'],
      ['b2', ''],
      ['h3', '# 単位コスト'],
      ['l1', '生産コスト = 操業費 ÷ 生産バレル'],
      ['l2', 'コストの大半は固定なので、稼働率が上がるほど単位コストは下がる'],
      ['b3', ''],
      ['h4', '# 埋蔵量'],
      ['r1', '埋蔵量置換率 = 追加した埋蔵量 ÷ 生産量'],
      ['b4', ''],
      ['h5', '# 朝会'],
      ['m1', 'まず安全、次に計画対比の生産、ロス、保守の積み残し'],
      ['b5', ''],
      ['h6', '# まとめ'],
      ['t1', '失った1バレルも固定費の負担分を背負っている']
    ],
    items: [
      ['wax', 20, WB, 500, 2, 'toilgas-axis', ''],
      wcol('c0', 0, POT, 40000, 'blue'), wcol('c1', 1, lev[0], lev[1], 'amber'), wcol('c2', 2, lev[1], lev[2], 'red'),
      wcol('c3', 3, lev[2], lev[3], 'purple'), wcol('c4', 4, ACT, 40000, 'green'),
      ['x0', WX[0] - 10, WB + 6, 100, 0, 'toilgas-axl', 'ポテンシャル'],
      ['x1', WX[1] - 10, WB + 6, 100, 0, 'toilgas-axl', '計画'],
      ['x2', WX[2] - 10, WB + 6, 100, 0, 'toilgas-axl', '計画外'],
      ['x3', WX[3] - 10, WB + 6, 100, 0, 'toilgas-axl', '坑井'],
      ['x4', WX[4] - 10, WB + 6, 100, 0, 'toilgas-axl', '実績'],
      wlab('v0', 0, POT, '<b>' + fmt(POT) + '</b>'), wlab2('v1', 1, lev[1], '<b>−' + fmt(LOSS[0][1]) + '</b>'),
      wlab2('v2', 2, lev[2], '<b>−' + fmt(LOSS[1][1]) + '</b>'), wlab2('v3', 3, lev[3], '<b>−' + fmt(LOSS[2][1]) + '</b>'), wlab('v4', 4, ACT, '<b>' + fmt(ACT) + '</b>'),
      ['ynote', 20, 20, 500, 0, 'toilgas-axl toilgas-left', 'boe/日 · 軸は40,000から'],
      ['info', 540, 40, 240, 0, 'card blue toilgas-box', ''],
      ['dash', 540, 40, 240, 0, 'card purple toilgas-box', hd('朝会') + li('<b>安全</b>：事故、作業許可、バリア') + li(F('<b>生産</b>：{0}（計画{1}）', fmt(ACT), fmt(44000))) +
        li('<b>ロス</b>：主な原因と担当者') + li('<b>積み残し</b>：期限切れの保守')],
      ['moral', 0, 395, 800, 0, 'moral toilgas-moral', '<span>失った1バレルも固定費の負担分を背負っている</span>']
    ],
    css0: WCSS0,
    steps: [
      { k: ['h1', 'c1'], say: F('まず<b>ポテンシャル</b>から。何も止まらなければ坑井とプラントが出せる量で、ここでは<b>日量{0} boe</b>です。', fmt(POT)),
        on: WATER0 + ' ynote info',
        set: { info: hd('ポテンシャル') + '<div class="toilgas-big">' + fmt(POT) + '</div>' + li('坑井と、プラントで最も小さい設備で決まります。') } },
      { k: 'c2', say: F('そこから<b>ロス</b>を引きます。計画保守で{0}、計画外トリップで{1}、坑井と貯留層で{2}です。', fmt(LOSS[0][1]), fmt(LOSS[1][1]), fmt(LOSS[2][1])),
        on: WATER0 + ' ' + WLOSS + ' ynote info',
        set: { info: hd('ロス（生産繰延）') + li('<b>計画</b>：保守、検査') + li('<b>計画外</b>：トリップと故障') + li('<b>坑井</b>：出砂、水、低圧') } },
      { k: 'c3', say: F('残りが<b>実績</b>で、日量{0} boeです。生産効率は{0} ÷ {1} = <b>{2}%</b>です。', fmt(ACT), fmt(POT), PE),
        on: WATER0 + ' ' + WLOSS + ' ' + WACT + ' ynote info', flash: 'c4',
        set: { info: hd('生産効率') + '<div class="toilgas-big">' + PE + '%</div>' + li(F('{0} ÷ {1}', fmt(ACT), fmt(POT))) } },
      { k: ['h2', 'u1'], say: F('攻めるべきは計画外ロスです。原因別に並べると、<b>ガスコンプレッサー</b>だけで日量{1} boeのうち{0}を失っています。', fmt(CAUSE[0][1]), fmt(LOSS[1][1])),
        on: WATER0 + ' ' + WLOSS + ' ' + WACT + ' ynote info', flash: 'c2', tone: { info: 'red' },
        set: { info: hd('原因別の計画外ロス') + CAUSE.map(function (c) { return li(F('{0}: <b>{1}</b> ({2}%)', c[0], fmt(c[1]), Math.round(100 * c[1] / LOSS[1][1]))); }).join('') } },
      { k: ['h3', 'l1'], say: F('<b>生産コスト</b>は1バレルあたりの操業費です：年${0}百万 ÷ {1} boe = <b>${2}/boe</b>。', OPEX / 1e6, fmt(BOE_Y), LC.toFixed(2)),
        on: WATER0 + ' ' + WLOSS + ' ' + WACT + ' ynote info', tone: { info: 'amber' },
        set: { info: hd('生産コスト（リフティングコスト）') + li(F('操業費 年<b>${0}M</b>', OPEX / 1e6)) + li(F('÷ {0} boe', fmt(BOE_Y))) + '<div class="toilgas-big">$' + LC.toFixed(2) + ' / boe</div>' } },
      { k: 'l2', say: F('計画外ロスを半分にすると、生産は{0}に増えます。操業費はほとんど変わらないので、生産コストは<b>${1}</b>に下がります。', fmt(ACT2), LC2.toFixed(2)),
        on: WATER0 + ' ' + WLOSS + ' ' + WACT + ' ynote info', tone: { info: 'green', c2: 'amber' }, flash: 'c4',
        css: WCSS2,
        set: { v2: '<b>−' + fmt(LOSS[1][1] / 2) + '</b>', v4: '<b>' + fmt(ACT2) + '</b>',
          info: hd('トリップを減らす') + li(F('生産 <b>{0} → {1}</b>', fmt(ACT), fmt(ACT2))) + li(F('生産コスト <b>${0} → ${1}</b>', LC.toFixed(2), LC2.toFixed(2))) + li('同じ人員、同じプラットフォームで、より多くのバレル。') } },
      { k: ['h4', 'r1'], say: F('生産した1バレルごとに埋蔵量は減ります。今年は{0}百万boeを生産し、{1}百万を追加したので、埋蔵量置換率は<b>{2}%</b>です。', (BOE_Y / 1e6).toFixed(1), ADDED.toFixed(1), RRR),
        on: WATER0 + ' ' + WLOSS + ' ' + WACT + ' ynote info', tone: { info: 'purple', c2: 'red' }, css: WCSS0,
        set: withBase({ info: hd('埋蔵量の置換') + li(F('生産：<b>{0}M boe</b>', (BOE_Y / 1e6).toFixed(1))) + li(F('追加：<b>{0}M boe</b>', ADDED.toFixed(1))) + '<div class="toilgas-big">' + RRR + '%</div>' + li('100%を超えれば、会社は縮んでいません。') }) },
      { k: ['h5', 'm1'], say: '毎朝チームは数分間集まります。<b>まず安全</b>、次に計画対比の生産、最大のロス、保守の積み残しです。',
        on: WATER0 + ' ' + WLOSS + ' ' + WACT + ' ynote dash', tone: { c2: 'red' }, css: WCSS0, set: withBase({}) },
      { k: ['h6', 't1'], say: '人員、プラットフォーム、契約のコストは、プラントが動いていてもいなくてもほぼ同じです。稼働率こそ最も安い1バレルです。',
        on: WATER0 + ' ' + WLOSS + ' ' + WACT + ' ynote dash moral', tone: { c2: 'red' }, css: WCSS0, set: withBase({}) }
    ]
  }));

  /* ======================= 3. Systems and data: a sample architecture ======================= */
  var TAGS = 20000, PTS = TAGS * 86400;
  /* allocation: export meter vs well tests (boe/day) */
  var EXPORT = 43500, WT = [['坑井A', 15000], ['坑井B', 18000], ['坑井C', 12000]];
  var WT_SUM = sum(WT.map(function (w) { return w[1]; })), AF = EXPORT / WT_SUM;
  var ALLOC = WT.map(function (w) { return Math.round(w[1] * AF); });
  if (PTS !== 1728000000 || WT_SUM !== 45000 || sum(ALLOC) !== EXPORT || ALLOC[0] !== 14500 || AF.toFixed(3) !== '0.967') throw new Error('og-systems: data drifted');
  var nd = function (id, x, y, name, sub) { return [id, x, y, 116, 56, 'toilgas-node gray', name + '<small>' + sub + '</small>']; };
  S.push(lesson({
    level: 'mid', id: 'og-systems', pre: 'm3', title: 'システムとデータ：センサーからダッシュボードまで', pillar: 'システム', file: 'systems.md',
    tag: 'プラントのデータは<b>センサー</b>から制御システムと<b>ヒストリアン</b>を通り、守られたOT/IT境界を越えて、ERP、生産会計、分析へ流れます。',
    notes: [
      ['h1', '# 制御技術（OT）'],
      ['o1', 'センサーが圧力、温度、流量、振動を測る'],
      ['o2', 'DCS / SCADA：運転員がプラントを監視・制御する'],
      ['o3', '独立した安全システム（SIS）がプラントを停止できる'],
      ['o4', 'ヒストリアンがすべての測定値を時系列で保存する'],
      ['b1', ''],
      ['h2', '# OT / IT境界'],
      ['i1', '守られたゾーン（DMZ）がデータを外に出し、中への道は開けない'],
      ['b2', ''],
      ['h3', '# 情報技術（IT）'],
      ['i2', 'ERP：保守の作業指示、購買、財務'],
      ['i3', '生産会計は計量した合計を各坑井に配分し直す'],
      ['i4', 'データ基盤がすべてを結合し、ダッシュボードとAIに使う'],
      ['b3', ''],
      ['h4', '# よく出会うデータの問題'],
      ['q1', 'タグ名の不統一、欠損、単位、弱い設備階層'],
      ['b4', ''],
      ['h5', '# まとめ'],
      ['t1', '価値はOTとITのデータを安全に結びつけることから生まれる']
    ],
    items: [
      ['ot', 6, 10, 390, 220, 'toilgas-region amber', '<span>OT · プラント</span>'],
      ['it', 404, 10, 390, 220, 'toilgas-region blue', '<span>IT · ビジネス</span>'],
      nd('sen', 16, 50, 'センサー', '現場'),
      nd('ctl', 142, 50, 'DCS / SCADA', '制御室'),
      nd('sis', 142, 150, '安全システム', 'SIS'),
      nd('his', 270, 50, 'ヒストリアン', '時系列'),
      nd('dp', 418, 95, 'データ基盤', 'レイク / ウェアハウス'),
      nd('ana', 546, 40, 'ダッシュボードとAI', '洞察'),
      nd('pa', 546, 160, '生産会計', '配分'),
      nd('erp', 674, 95, 'ERP', '保守、財務'),
      ['fw', 399, 30, 3, 190, 'toilgas-vline red', ''],
      ['fwl', 330, 202, 140, 0, 'toilgas-axl toilgas-fw', 'ファイアウォール · DMZ'],
      ['info', 30, 245, 740, 0, 'card blue toilgas-box', ''],
      ['moral', 0, 395, 800, 0, 'moral toilgas-moral', '<span>価値はOTとITのデータを安全に結びつけることから生まれる</span>']
    ],
    wires: [['w0', 'M 132 78 L 142 78', 'toilgas-oil'], ['w1', 'M 258 78 L 270 78', 'toilgas-oil'], ['w2', 'M 74 106 L 74 178 L 142 178', 'toilgas-hot'],
      ['w3', 'M 386 78 L 394 78 L 394 123 L 418 123', 'toilgas-oil'], ['w4', 'M 534 112 L 546 76', 'toilgas-gas'], ['w5', 'M 534 134 L 546 180', 'toilgas-gas'],
      ['w6', 'M 674 123 L 534 123', 'toilgas-gas']],
    steps: [
      { k: ['h1', 'o1'], say: '始まりは現場です。何千もの<b>センサー</b>が圧力、温度、流量、振動を1分に何度も測ります。',
        on: 'ot sen info', tone: { sen: 'amber' },
        set: { info: hd('センサーと計器') + li('各信号には、あるポンプの圧力のような<b>タグ</b>名がついています。') + li(F('1つのプラットフォームには約<b>{0}</b>のタグがあります。', fmt(TAGS))) } },
      { k: 'o2', say: '<b>DCS</b>（パイプラインのような広域の設備ならSCADA）は制御室の運転員にプラントを表示し、バルブやポンプに指令を送ります。',
        on: 'ot sen ctl info', w: 'w0', tone: { sen: 'amber', ctl: 'amber' }, send: [['sen', 'ctl', 'データ']],
        set: { info: hd('DCS / SCADA') + li('運転員はリアルタイムの値、警報、トレンドを見ます。') + li('制御ループが液位や圧力を秒単位で目標に保ちます。') } },
      { k: 'o3', say: '独立した<b>安全計装システム</b>が重要な値を監視し、範囲を外れると自動でプラントを停止します。',
        on: 'ot sen ctl sis info', w: 'w0 w2', tone: { sen: 'amber', ctl: 'amber', sis: 'red' }, flash: 'sis',
        set: { info: hd('安全計装システム（SIS）') + li('通常の制御から独立しているので、1つの故障で両方が働かなくなることはありません。') + li('変更には厳しい審査と試験が必要です。') } },
      { k: 'o4', say: F('<b>ヒストリアン</b>はすべての測定値を保存します。{0}個のタグを毎秒読むと、1日<b>{1}</b>個の値になります。', fmt(TAGS), fmt(PTS)),
        on: 'ot sen ctl sis his info', w: 'w0 w1 w2', tone: { sen: 'amber', ctl: 'amber', sis: 'red', his: 'amber' }, send: [['ctl', 'his', 'データ']],
        set: { info: hd('ヒストリアン') + li(F('{0} × 86,400秒 = 1日<b>{1}</b>個の値', fmt(TAGS), fmt(PTS))) + li('エンジニアはトリップ、トレンド、性能の分析に使います。') } },
      { k: ['h2', 'i1'], say: 'プラントのネットワークは、事務所やインターネットから到達できてはいけません。守られたゾーンである<b>DMZ</b>は、データをITへ流しつつ、戻る道を開けません。',
        on: 'ot it sen ctl sis his fw fwl dp info', w: 'w0 w1 w2 w3', tone: { sen: 'amber', ctl: 'amber', sis: 'red', his: 'amber', dp: 'blue' }, send: [['his', 'dp', '複製']],
        set: { info: hd('OT / IT境界') + li('層の間にはファイアウォールや、ときに一方向の<b>データダイオード</b>が置かれます。') + li('OTへのサイバー攻撃は生産を止め、人を傷つけうるので、この境界が重要です。') } },
      { k: ['h3', 'i2'], say: '<b>ERP</b>はビジネス側を動かします。保守の作業指示、予備品、購買、財務です。',
        on: 'ot it sen ctl sis his fw fwl dp erp info', w: 'w0 w1 w2 w3 w6', tone: { sen: 'amber', ctl: 'amber', sis: 'red', his: 'amber', dp: 'blue', erp: 'blue' },
        set: { info: hd('ERPと保守') + li('故障したポンプは、部品、工数、費用を伴う<b>作業指示</b>になります。') + li('<b>設備階層</b>（サイト → ユニット → 機器）が各作業指示をタグに結びつけます。') } },
      { k: 'i3', say: F('<b>生産会計</b>は出荷メーターの計量値を各坑井に配分し直します。坑井テストの合計は{0}、メーターは{1}なので、各テスト値に<b>{2}</b>を掛けます。', fmt(WT_SUM), fmt(EXPORT), AF.toFixed(3)),
        on: 'ot it sen ctl sis his fw fwl dp erp pa info', w: 'w0 w1 w2 w3 w5 w6', tone: { sen: 'amber', ctl: 'amber', sis: 'red', his: 'amber', dp: 'blue', erp: 'blue', pa: 'purple' }, flash: 'pa',
        set: { info: hd('配分（アロケーション）') + li(F('メーター{0} ÷ 坑井テスト{1} = <b>{2}</b>', fmt(EXPORT), fmt(WT_SUM), AF.toFixed(3))) +
          li(WT.map(function (w, k) { return F('{0}: {1} → <b>{2}</b>', w[0], fmt(w[1]), fmt(ALLOC[k])); }).join(' · ')) + li('パートナーや政府への支払いはこの数字から決まります。') }, wait: 4600 },
      { k: 'i4', say: '<b>データ基盤</b>はヒストリアン、ERP、生産会計のデータを結合し、ダッシュボードやAIモデルが全体像を見られるようにします。',
        on: 'ot it sen ctl sis his fw fwl dp erp pa ana info', w: 'w0 w1 w2 w3 w4 w5 w6', tone: { sen: 'amber', ctl: 'amber', sis: 'red', his: 'amber', dp: 'blue', erp: 'blue', pa: 'purple', ana: 'green' },
        set: { info: hd('データ基盤') + li('質問の例：どのポンプが最も故障し、失ったバレルでいくらの損失か？') + li('それには<b>センサー</b>データと<b>作業指示</b>データが1か所に必要です。') } },
      { k: ['h4', 'q1'], say: '難しいのはツールではなくデータです。現場ごとに違うタグ名、欠損、混在する単位、合わない設備階層です。',
        on: 'ot it sen ctl sis his fw fwl dp erp pa ana info', w: 'w0 w1 w2 w3 w4 w5 w6', tone: { sen: 'amber', ctl: 'amber', sis: 'red', his: 'amber', dp: 'red', erp: 'blue', pa: 'purple', ana: 'green', info: 'red' },
        set: { info: hd('よくあるデータの問題') + li('<b>タグ</b>：同じ圧力でも現場ごとに名前が違う。') + li('<b>品質</b>：固まった値、欠損、kPaとbarの混在。') + li('<b>マスターデータ</b>：ERPの機器がヒストリアンのタグと一致しない。') } },
      { k: ['h5', 't1'], say: 'どんなデジタル案件の前にも、この地図を覚えましょう。データがどこで生まれ、どこに保存され、どの境界を越えるのかです。',
        on: 'ot it sen ctl sis his fw fwl dp erp pa ana moral', w: 'w0 w1 w2 w3 w4 w5 w6', tone: { sen: 'amber', ctl: 'amber', sis: 'red', his: 'amber', dp: 'blue', erp: 'blue', pa: 'purple', ana: 'green' } }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'og-upstream': {
      facts: [['有望地（プロスペクト）', '石油やガスがあるかもしれない、まだ掘っていない地図上のトラップ'], ['空井戸', '生産に値する石油もガスも見つからなかった探鉱井'],
        ['回収率', '原始埋蔵量のうち生産できる割合。半分を大きく下回ることが多い'], ['FID', '最終投資決定：出資者が建設を確約する時点'],
        ['P&amp;A', '廃坑（P&amp;A）：寿命を終えた坑井を恒久的に封じること']],
      pitfalls: ['原始埋蔵量と埋蔵量を混同する。埋蔵量に数えるのは回収できる部分だけです。', 'プラトーが続くと思い込む。減退は計画の期待より早く始まります。',
        '古い油田を評価するときに撤去費用を忘れる。'],
      uses: ['計画担当者は生産プロファイルで収入を予測し、設備の規模を決めます。', '投資家は会社が何年分の埋蔵量を持つかで評価します。'],
      interview: [{ q: '上流プロジェクトのリスクが大きいのはなぜですか？', a: '初出油まで何年も支出が続き、貯留層は完全にはわからず、生産する時の原油価格も不確かだからです。' },
        { q: '油田の減退はどう遅らせますか？', a: '改修作業、インフィル井、水やガスの圧入による圧力維持、そしてトリップを減らして設備を動かし続けることです。' }]
    },
    'og-ops-kpis': {
      facts: [['生産効率', '実生産量 ÷ ポテンシャル生産量'], ['生産繰延（ディファーメント）', '計画・計画外の事象で失われたり遅れたりした生産'],
        ['生産コスト（リフティングコスト）', '生産した1バレル（またはboe）あたりの操業費'], ['埋蔵量置換率', '1年間に追加した埋蔵量 ÷ その年の生産量'],
        ['パレート図', '原因を大きい順に並べ、チームが最大のものから直せるようにした図']],
      pitfalls: ['会計ルールの違う油田同士で生産コストを比べる。', '計画ロスをタダと考える。長い停止は多くのトリップより高くつくことがあります。',
        '保守の積み残しが増えるなか、生産量だけを追う。'],
      uses: ['どの資産でも日次の生産報告と朝会があります。', '資産管理者は効率と生産コストの年間目標を設定します。'],
      interview: [{ q: '稼働率が上がると生産コストが下がるのはなぜですか？', a: '操業費の大半は固定費（人員、リース、契約）だからです。同じコストをより多くのバレルで分ければ、1バレルあたりのコストは下がります。' },
        { q: '埋蔵量置換率が100%未満とはどういう意味ですか？', a: '追加より生産が多く、埋蔵量が縮んでいるということです。新たに見つけるか買わない限り、いずれ生産は減ります。' }]
    },
    'og-systems': {
      facts: [['DCS / SCADA', 'プラント（DCS）やパイプラインなど広域の設備（SCADA）の制御システム'], ['SIS', '安全計装システム：独立した自動停止の仕組み'],
        ['ヒストリアン', 'プラントの時系列測定値を保存するデータベース'], ['DMZ', 'OTとITの間にある守られたネットワークゾーン'],
        ['配分（アロケーション）', '計量した合計を坑井や権益者に配分し直すこと']],
      pitfalls: ['手早くダッシュボードを作るため、OTを直接インターネットにつなぐ。', 'タグ名と設備階層を決める前に分析を作る。',
        '配分ルールを無視する。それがパートナーや政府への支払いを決めます。'],
      uses: ['遠隔操業センターは1つの部屋から多くの現場を見守ります。', '保守チームはヒストリアンとERPのデータを結合し、問題機器を順位付けします。'],
      interview: [{ q: 'OTとITのネットワークを分けるのはなぜですか？', a: 'OTへの攻撃やミスは生産を止め、人を傷つけうるからです。DMZで分けることで、制御システムに届くものを制限します。' },
        { q: 'ヒストリアンは何に使いますか？', a: 'プラントのすべての測定値を時系列で保存し、エンジニアがトリップ、トレンド、性能を分析したり、分析基盤にデータを渡したりするのに使います。' }]
    }
  });
})();
