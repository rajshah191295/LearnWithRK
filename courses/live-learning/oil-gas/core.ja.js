/* Oil & Gas track: Foundations lessons (level 'core'): the value chain and who earns what, price benchmarks,
 * midstream (pipelines, LNG, storage) and downstream (refining, the crack spread, distribution).
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; each note line has a fixed key, and steps
 * point at lines by key (so the Japanese copy stays aligned).
 * Every step paints its full end state: lesson() works out, for every step, the complete state of every
 * item it ever changes (text, tone, CSS) and the exact set of visible items and drawn wires, so a deep
 * link or a jump lands on the same picture as playback.
 * Every number on stage comes from the fixed data below, with checks that throw if they drift.
 * Text with numbers is built with F('... {0} ...', n), so a translation can move the numbers.
 * People, companies and figures are fictional examples; prices are example prices.
 * Every class and id starts with toilgas- (CSS: core.css holds the shared classes used by all four levels). */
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

  /* ======================= 1. The value chain: who earns what on one barrel ======================= */
  /* [name, small text, segment] of each link in the chain */
  var VC = [['貯留層', '岩石中の石油とガス', 0], ['坑井', '掘削と生産', 0], ['パイプライン', '運ぶ', 1],
    ['タンカーとタンク', '輸送と貯蔵', 1], ['製油所', '燃料を作る', 2], ['給油所', '燃料を売る', 2]];
  /* one barrel, example prices in $/bbl: crude price, lifting cost, transport fee, product value, refining cost */
  var CR1 = 75, CR2 = 55, LIFT = 15, FEE = 4, PV1 = 90, PV2 = 70, RC = 6;
  var UP1 = CR1 - LIFT, UP2 = CR2 - LIFT, DN1 = PV1 - CR1 - FEE - RC, DN2 = PV2 - CR2 - FEE - RC;
  var VC_SC = 7, VC_BX = 245;
  if (UP1 !== 60 || UP2 !== 40 || DN1 !== 5 || DN2 !== 5 || Math.round(100 * (UP1 - UP2) / UP1) !== 33) throw new Error('og-value-chain: data drifted');
  var vcW = function (v) { return (v * VC_SC) + 'px'; };
  var VC_ITEMS = VC.map(function (v, k) { return ['n' + k, 14 + k * 131, 40, 118, 58, 'toilgas-node gray', v[0] + '<small>' + v[1] + '</small>']; });
  var VC_WIRES = VC.slice(0, 5).map(function (v, k) { var x = 14 + k * 131 + 118; return ['w' + k, 'M ' + x + ' 69 L ' + (x + 12) + ' 69', '']; });
  var CHAIN = 'n0 n1 n2 n3 n4 n5 bu bm bd', CW = 'w0 w1 w2 w3 w4';
  var rowLab = function (name, f) { return hd(name) + '<small>' + f + '</small>'; };
  var FUP1 = F('原油${0} − 生産コスト${1}', CR1, LIFT), FUP2 = F('原油${0} − 生産コスト${1}', CR2, LIFT);
  var FDN1 = F('${0} − ${1} − ${2} − ${3}', PV1, CR1, FEE, RC), FDN2 = F('${0} − ${1} − ${2} − ${3}', PV2, CR2, FEE, RC);
  S.push(lesson({
    level: 'core', id: 'og-value-chain', pre: 'c1', title: '貯留層から給油所まで：誰がいくら稼ぐか', pillar: 'ビジネス', file: 'value-chain.md',
    tag: '石油とガスは<b>上流</b>、<b>中流</b>、<b>下流</b>の会社を通り、それぞれ違う方法で稼ぎます。',
    notes: [
      ['h1', '# 石油・ガスのバリューチェーン'],
      ['v1', '上流：原油とガスを探して生産する'],
      ['v2', '中流：運んで貯蔵する（パイプライン、船、タンク）'],
      ['v3', '下流：精製して製品を売る'],
      ['b1', ''],
      ['h2', '# 毎日耳にする単位'],
      ['u1', '1バレル（bbl）= 原油159リットル'],
      ['u2', 'ガスはエネルギー量で売る：MMBtuあたり$'],
      ['u3', 'boe = 原油換算バレル'],
      ['b2', ''],
      ['h3', '# 1バレルで誰がいくら稼ぐか'],
      ['e1', '生産者：原油価格 − 生産コスト'],
      ['e2', 'パイプラインと海運：運んだバレルごとの料金'],
      ['e3', '精製会社：製品価値 − 原油 − 料金 − 精製コスト'],
      ['b3', ''],
      ['h4', '# 原油価格が下がると'],
      ['p1', '生産者のマージンも一緒に下がる'],
      ['p2', '料金は変わらない。精製会社が見るのは価格ではなくスプレッド'],
      ['b4', ''],
      ['h5', '# まとめ'],
      ['t1', '上流は価格に乗り、中流は料金を稼ぎ、下流はスプレッドを稼ぐ']
    ],
    items: [
      ['bu', 6, 12, 263, 96, 'toilgas-region gray', '<span>上流</span>'],
      ['bm', 268, 12, 264, 96, 'toilgas-region gray', '<span>中流</span>'],
      ['bd', 530, 12, 264, 96, 'toilgas-region gray', '<span>下流</span>']
    ].concat(VC_ITEMS).concat([
      ['info', 40, 130, 720, 0, 'card blue toilgas-box', ''],
      ['u0', 30, 130, 236, 0, 'card amber toilgas-box', hd('バレル（bbl）') + '<div class="toilgas-big">159 L</div>' + li('原油はバレルで数えます。1バレル約<b>159リットル</b>です。')],
      ['u1', 282, 130, 236, 0, 'card blue toilgas-box', hd('MMBtu') + '<div class="toilgas-big">$ / MMBtu</div>' + li('ガスは<b>エネルギー量</b>で値付けされます。100万英国熱量単位です。')],
      ['u2', 534, 130, 236, 0, 'card purple toilgas-box', hd('boe') + '<div class="toilgas-big">≈ 5.8 MMBtu</div>' + li('<b>原油換算バレル</b>：ガスを原油とみなして数えたもの。')],
      ['head', 30, 128, 740, 0, 'toilgas-cap', ''],
      ['l0', 30, 158, 200, 52, 'card green toilgas-row', rowLab('生産者', FUP1)],
      ['l1', 30, 220, 200, 52, 'card blue toilgas-row', rowLab('パイプラインと船', F('1バレルあたり料金${0}', FEE))],
      ['l2', 30, 282, 200, 52, 'card purple toilgas-row', rowLab('精製会社', FDN1)],
      ['r0', VC_BX, 169, 0, 30, 'toilgas-bar green', ''],
      ['r1', VC_BX, 231, 0, 30, 'toilgas-bar blue', ''],
      ['r2', VC_BX, 293, 0, 30, 'toilgas-bar purple', ''],
      ['v0', 680, 172, 110, 0, 'toilgas-cap', F('<b>${0}</b> / bbl', UP1)],
      ['v1', 680, 234, 110, 0, 'toilgas-cap', F('<b>${0}</b> / bbl', FEE)],
      ['v2', 680, 296, 110, 0, 'toilgas-cap', F('<b>${0}</b> / bbl', DN1)],
      ['moral', 0, 395, 800, 0, 'moral toilgas-moral', '<span>上流は価格に乗り · 中流は料金を稼ぎ · 下流はスプレッドを稼ぐ</span>']
    ]),
    wires: VC_WIRES,
    css0: { r0: { width: '0px' }, r1: { width: '0px' }, r2: { width: '0px' } },
    steps: [
      { k: ['h1'], say: '石油とガスは、坑井、パイプライン、船とタンク、製油所、給油所という会社の連鎖を通って<b>岩石から顧客へ</b>届きます。',
        on: CHAIN + ' info', w: CW,
        set: { info: hd('1バレル、多くの持ち主') + li('各リンクは別の仕事で、多くは別の会社です。') + li('大手の<b>統合型</b>企業はチェーン全体を持ちますが、多くの会社は1つか2つのリンクだけを持ちます。') } },
      { k: 'v1', say: '<b>上流</b>（探鉱・生産）は岩石中の石油とガスを見つけて地上に取り出し、原油を市場価格で売ります。',
        on: CHAIN + ' info', w: CW, tone: { bu: 'green', n0: 'green', n1: 'green' }, flash: 'n0 n1',
        set: { info: hd('上流 · E&amp;P') + li('<b>探鉱</b>：地下や海底で石油とガスを探します。') + li('<b>掘削と生産</b>：坑井を作り、10〜30年操業します。') } },
      { k: 'v2', say: '<b>中流</b>は運んで貯蔵します。パイプライン、タンカー、LNG船、貯蔵タンクです。原油を所有するのではなく、<b>運ぶ</b>ことで対価を得ます。',
        on: CHAIN + ' info', w: CW, tone: { bu: 'green', n0: 'green', n1: 'green', bm: 'blue', n2: 'blue', n3: 'blue' }, flash: 'n2 n3',
        set: { info: hd('中流') + li('<b>パイプライン</b>と<b>船</b>が原油やガスを、しばしば国境を越えて運びます。') + li('<b>タンク</b>や地下空洞が、買い手が必要とするまで貯蔵します。') } },
      { k: 'v3', say: '<b>下流</b>は<b>製油所</b>で原油をガソリン、軽油、ジェット燃料などに変え、油槽所や給油所を通じて売ります。',
        on: CHAIN + ' info', w: CW, tone: { bu: 'green', n0: 'green', n1: 'green', bm: 'blue', n2: 'blue', n3: 'blue', bd: 'purple', n4: 'purple', n5: 'purple' }, flash: 'n4 n5',
        set: { info: hd('下流') + li('<b>精製</b>：原油を分けて燃料に高度化します。') + li('<b>販売</b>：ドライバー、航空会社、船、工場に燃料を売ります。') } },
      { k: ['h2', 'u1', 'u2', 'u3'], say: '毎日出てくる単位は3つです。原油は<b>バレル</b>、ガスはエネルギー量あたりの<b>$/MMBtu</b>、両方を合わせると<b>boe</b>です。',
        on: CHAIN + ' u0 u1 u2', w: CW },
      { k: ['h3', 'e1'], say: F('<b>${0}</b>の1バレルを追ってみましょう。生産者は取り出すのに${1}かかったので、<b>1バレルあたり${2}</b>が残ります（税金とロイヤルティ前）。', CR1, LIFT, UP1),
        on: CHAIN + ' head l0 r0 v0', w: CW, css: { r0: { width: vcW(UP1) } },
        set: { head: F('1バレルあたりマージン · 原油<b>${0}</b>', CR1) } },
      { k: ['e2', 'e3'], say: F('パイプラインと船は<b>${0}の料金</b>を取ります。精製会社はそのバレルを${1}分の製品に変え、プラント運転に${2}払い、<b>${3}</b>が残ります。', FEE, PV1, RC, DN1),
        on: CHAIN + ' head l0 l1 l2 r0 r1 r2 v0 v1 v2', w: CW, css: { r0: { width: vcW(UP1) }, r1: { width: vcW(FEE) }, r2: { width: vcW(DN1) } } },
      { k: ['h4', 'p1', 'p2'], say: F('原油が<b>${0}</b>に下がりました。生産者のマージンは${1}から<b>${2}</b>に下がります。料金は変わらず、製品価格も下がるので、精製会社には今も約<b>${3}</b>が残ります。', CR2, UP1, UP2, DN2),
        on: CHAIN + ' head l0 l1 l2 r0 r1 r2 v0 v1 v2', w: CW, css: { r0: { width: vcW(UP2) }, r1: { width: vcW(FEE) }, r2: { width: vcW(DN2) } },
        tone: { r0: 'red', l0: 'red' }, flash: 'r0',
        set: { head: F('1バレルあたりマージン · 原油<b>${0}</b>（以前は${1}）', CR2, CR1), l0: rowLab('生産者', FUP2), l2: rowLab('精製会社', FDN2),
          v0: F('<b>${0}</b> / bbl', UP2), v2: F('<b>${0}</b> / bbl', DN2) }, wait: 4400 },
      { k: ['h5', 't1'], say: 'だから3つの事業は手触りがまったく違います。<b>上流</b>は原油価格に乗り、<b>中流</b>は安定した料金を稼ぎ、<b>下流</b>はスプレッドで生きています。',
        on: CHAIN + ' head l0 l1 l2 r0 r1 r2 v0 v1 v2 moral', w: CW, css: { r0: { width: vcW(UP2) }, r1: { width: vcW(FEE) }, r2: { width: vcW(DN2) } },
        tone: { r0: 'red', l0: 'red' }, wait: 4400 }
    ]
  }));

  /* ======================= 2. Price benchmarks ======================= */
  /* crude markers, example prices $/bbl: [name, where, price, small note] */
  var MK = [['Brent', '北海', 78, '世界の主要指標'], ['WTI', '米国クッシング', 74, '米国の軽質原油'], ['ドバイ / オマーン', '中東', 76, 'アジア向けのサワー原油']];
  /* fictional grades: [name, API gravity, sulfur %] */
  var GR = [['Aoba Light', 42, 0.2], ['Sora Medium', 34, 1.1], ['Kirin Blend', 31, 2.0], ['Hayate Heavy', 22, 3.1]];
  var KIRIN = 2, DIFF = -1.2, CARGO = 2000000;
  var KPRICE = MK[2][2] + DIFF, KVAL = Math.round(KPRICE * CARGO);
  /* gas markers $/MMBtu (example), and Brent converted with 5.8 MMBtu per barrel */
  var GAS = [['ヘンリーハブ（米国）', 3.5, 'green'], ['TTF（欧州）', 11, 'blue'], ['JKM（アジアLNG）', 12.5, 'purple']];
  var BBL_MMBTU = 5.8, BRENT_GAS = MK[0][2] / BBL_MMBTU;
  if (Math.abs(KPRICE - 74.8) > 1e-9 || KVAL !== 149600000 || BRENT_GAS.toFixed(1) !== '13.4') throw new Error('og-benchmarks: data drifted');
  /* scatter: API 15..45 -> x 90..450, sulfur 0..3.5 -> y 380..140 */
  var gx = function (api) { return Math.round(90 + (api - 15) * 12); };
  var gy = function (s) { return Math.round(380 - s * (240 / 3.5)); };
  var G_SC = 28, G_X = 200;
  var GR_ITEMS = [];
  GR.forEach(function (g, k) {
    GR_ITEMS.push(['d' + k, gx(g[1]) - 7, gy(g[2]) - 7, 0, 0, 'toilgas-dot ' + (k === 0 ? 'green' : k === 3 ? 'red' : 'amber'), '']);
    GR_ITEMS.push(['dl' + k, gx(g[1]) + 12, gy(g[2]) - 14, 120, 0, 'toilgas-axl toilgas-left', '<b>' + g[0] + '</b><br>API ' + g[1] + ' · S ' + g[2] + '%']);
  });
  var CHIPS = ['Aoba Light', 'Sora Medium', 'Kirin Blend', 'Hayate Heavy', '油種E', '油種F', '油種G', '油種H'];
  var CH_ITEMS = CHIPS.map(function (c, k) { return ['g' + k, 40 + (k % 2) * 160 + (k % 4 === 1 ? 20 : 0), 140 + Math.floor(k / 2) * 52, 130, 0, 'toilgas-tag gray', c]; });
  var CH_IDS = CH_ITEMS.map(function (c) { return c[0]; }).join(' ');
  var mkCard = function (k, x) { return ['m' + k, x, 30, 236, 0, 'card gray toilgas-box', hd(MK[k][0]) + '<div class="toilgas-big">$' + MK[k][2] + '</div>' + li(MK[k][1] + ' · ' + MK[k][3])]; };
  var SCAT = 'ax ay axt ayt ' + GR_ITEMS.map(function (g) { return g[0]; }).join(' ');
  var GAS_ITEMS = [];
  GAS.forEach(function (g, k) {
    GAS_ITEMS.push(['gl' + k, 30, 150 + k * 60, 160, 0, 'toilgas-cap', '<b>' + g[0] + '</b>']);
    GAS_ITEMS.push(['gb' + k, G_X, 144 + k * 60, Math.round(g[1] * G_SC), 30, 'toilgas-bar ' + g[2], '$' + g[1]]);
  });
  var GASB = GAS_ITEMS.map(function (g) { return g[0]; }).join(' ') + ' bline gaxis';
  S.push(lesson({
    level: 'core', id: 'og-benchmarks', pre: 'c2', title: '価格指標：ブレント、WTI、ドバイ、ガス指標', pillar: '市場', file: 'benchmarks.md',
    tag: '数百種類の原油は<b>少数の指標</b>に、品質と場所による<b>格差</b>を加えて値付けされます。ガスには独自の指標があります。',
    notes: [
      ['h1', '# 指標がある理由'],
      ['w1', '原油の油種は数百あるが、価格指標は少ない'],
      ['w2', 'カーゴ価格 = 指標 ± 格差'],
      ['b1', ''],
      ['h2', '# 3つの原油指標'],
      ['k1', 'ブレント：北海原油、世界の主要指標'],
      ['k2', 'WTI：米国の軽質原油、オクラホマ州クッシングで値決め'],
      ['k3', 'ドバイ / オマーン：中東のサワー原油、アジアの指標'],
      ['b2', ''],
      ['h3', '# 品質が格差を決める'],
      ['q1', '軽質（API比重が高い）でスイート（低硫黄）ほど価値が高い'],
      ['q2', '重質でサワーな原油は安いが、複雑な製油所が必要'],
      ['b3', ''],
      ['h4', '# ガス指標（MMBtuあたり$）'],
      ['g1', 'ヘンリーハブ（米国） · TTF（欧州） · JKM（アジアLNGスポット）'],
      ['g2', '日本のLNGの多くは原油輸入平均価格JCCに連動'],
      ['b4', ''],
      ['h5', '# まとめ'],
      ['t1', 'まず指標を知り、次に格差を見る']
    ],
    items: CH_ITEMS.concat([
      ['hub', 470, 150, 290, 0, 'card blue toilgas-box', hd('少数の指標') + li('トレーダーは<b>ブレント</b>、<b>WTI</b>、<b>ドバイ</b>を刻々と提示します。') + li('他の油種はすべて、どれかに<b>対して</b>値付けされます。')],
      ['form', 470, 150, 290, 0, 'card amber toilgas-box', hd('価格の式') + '<div class="toilgas-big">指標 ± 格差</div>' + li('<b>格差</b>：品質が良いか港が近ければプラス、悪ければマイナス。')],
      mkCard(0, 30), mkCard(1, 282), mkCard(2, 534),
      ['minfo', 30, 200, 740, 0, 'card gray toilgas-box', ''],
      ['ax', 86, 380, 370, 2, 'toilgas-axis', ''],
      ['ay', 86, 130, 2, 252, 'toilgas-axis', ''],
      ['axt', 90, 388, 370, 0, 'toilgas-axl', 'API比重 → 軽い'],
      ['ayt', 6, 120, 76, 0, 'toilgas-axl', '硫黄% ↑ よりサワー'],
      ['qinfo', 490, 130, 280, 0, 'card green toilgas-box', hd('品質') + li('<b>軽質</b>原油はガソリンと軽油が多く取れます。') + li('<b>スイート</b>原油は脱硫が少なくて済みます。') + li('重質でサワーな原油は<b>割安</b>で売られます。')],
      ['kcard', 490, 130, 280, 0, 'card amber toilgas-box', '']
    ]).concat(GR_ITEMS).concat(GAS_ITEMS).concat([
      ['gaxis', G_X - 2, 136, 2, 186, 'toilgas-axis', ''],
      ['bline', G_X + Math.round(BRENT_GAS * G_SC), 136, 3, 186, 'toilgas-vline amber', F('<span>ブレントをガス換算 ≈ ${0}</span>', BRENT_GAS.toFixed(1))],
      ['ginfo', 30, 330, 740, 0, 'card purple toilgas-box', hd('ガスは原油より地域性が強い') + li('ガスはパイプラインか高コストのLNGで運ぶため、地域で価格が違います。日本の多くの契約はLNGを、日本の原油輸入平均価格である<b>JCC</b>に連動させています。')],
      ['moral', 0, 395, 800, 0, 'moral toilgas-moral', '<span>まず指標を知り、次に格差を見る</span>']
    ]),
    steps: [
      { k: ['h1', 'w1'], say: '世界では<b>数百種類の原油</b>が生産され、少しずつ性質が違います。1つずつ取引するのは無理なので、市場は少数の<b>指標</b>を使います。',
        on: CH_IDS + ' hub', flash: 'hub' },
      { k: 'w2', say: 'カーゴは<b>指標 ± 格差</b>で値付けされます。格差は品質の良し悪しと買い手までの距離を反映します。',
        on: CH_IDS + ' form', tone: { g2: 'amber' } },
      { k: ['h2', 'k1'], say: F('<b>ブレント</b>は北海の原油で、世界で最も使われる指標です。例：1バレル<b>${0}</b>。', MK[0][2]),
        on: 'm0 minfo', tone: { m0: 'blue' },
        set: { minfo: hd('Brent') + li('欧州、アフリカ、世界の多くの原油に使われます。') + li('取引所で先物として取引され、価格は一日中更新されます。') } },
      { k: 'k2', say: F('<b>WTI</b>（ウェスト・テキサス・インターミディエイト）は米国の指標で、パイプラインが集まる<b>オクラホマ州クッシング</b>で値決めされます。例：<b>${0}</b>。', MK[1][2]),
        on: 'm0 m1 minfo', tone: { m0: 'blue', m1: 'green' },
        set: { minfo: hd('WTI') + li('軽質でスイートな米国原油。') + li('価格は世界の需要に加え、米国のパイプラインと貯蔵の余力にも左右されます。') } },
      { k: 'k3', say: F('<b>ドバイとオマーン</b>は、より重く<b>サワー</b>（硫黄が多い）な中東原油の指標です。日本を含むアジアで最も重要です。例：<b>${0}</b>。', MK[2][2]),
        on: 'm0 m1 m2 minfo', tone: { m0: 'blue', m1: 'green', m2: 'amber' }, flash: 'm2',
        set: { minfo: hd('ドバイ / オマーン') + li('中東からアジアへ運ばれる原油の大半は、この指標で値付けされます。') + li('日本は原油の大半を中東から買うので、注目すべきはこの指標です。') } },
      { k: ['h3', 'q1', 'q2'], say: '<b>品質</b>が格差を決めます。<b>軽質</b>原油（API比重が高い）は燃料が多く取れ、<b>スイート</b>原油（低硫黄）は精製が安く済みます。重質でサワーな原油は割安です。',
        on: SCAT + ' qinfo' },
      { k: 'q2', say: F('例：<b>Kirin Blend</b>は中質でサワーなので、ドバイ<b>${0}</b>で売られます。200万バレルのタンカー1隻で約<b>${1}百万</b>です。', DIFF.toFixed(2), (KVAL / 1e6).toFixed(1)),
        on: SCAT + ' kcard', flash: 'd' + KIRIN,
        set: { kcard: hd('1カーゴの値付け') + li(F('ドバイ${0} − ${1} = <b>${2} / bbl</b>', MK[2][2], (-DIFF).toFixed(2), KPRICE.toFixed(2))) + li(F('× {0} bbl = <b>${1}</b>', fmt(CARGO), fmt(KVAL))) } },
      { k: ['h4', 'g1', 'g2'], say: F('ガスには<b>$/MMBtu</b>建ての独自指標があります：ヘンリーハブ${0}、TTF ${1}、JKM ${2}。ブレントは同じエネルギー基準で約<b>${3}</b>です。', GAS[0][1], GAS[1][1], GAS[2][1], BRENT_GAS.toFixed(1)),
        on: GASB + ' ginfo', wait: 4600 },
      { k: ['h5', 't1'], say: '価格を見たら2つ問いましょう。<b>どの指標</b>に連動しているか、<b>どんな格差</b>がつくか、です。',
        on: 'm0 m1 m2 moral', tone: { m0: 'blue', m1: 'green', m2: 'amber' } }
    ]
  }));

  /* ======================= 3. Midstream: pipelines, LNG and storage ======================= */
  var TARIFF = 1.5, FLOW = 300000, DAY_REV = TARIFF * FLOW, YEAR_REV = DAY_REV * 365;
  var OIL1 = 75, OIL2 = 55;
  /* LNG: gas box 240 x 150 = 36,000 px²; liquid box 10 x 6 = 60 px² (1/600) */
  var GAS_W = 240, GAS_H = 150, LNG_W = 10, LNG_H = 6, LNG_T = -162;
  /* storage: spot, 6-month future, cost to store and finance (all $/bbl), tank size */
  var SPOT = 70, FUT = 73.5, STORE = 2, TANK = 1000000;
  var CONT = FUT - SPOT - STORE, CONT_USD = CONT * TANK;
  if (DAY_REV !== 450000 || YEAR_REV !== 164250000 || (GAS_W * GAS_H) / (LNG_W * LNG_H) !== 600 || CONT !== 1.5 || CONT_USD !== 1500000) throw new Error('og-midstream: data drifted');
  var LN = [['ガス田', '海上の坑井'], ['液化', F('{0} °Cに冷却', LNG_T)], ['LNG船', '海上で2〜3週間'], ['受入基地', 'タンクと再ガス化'], ['需要家', '電力と都市ガス']];
  var LN_ITEMS = LN.map(function (v, k) { return ['q' + k, 14 + k * 157, 30, 142, 58, 'toilgas-node gray', v[0] + '<small>' + v[1] + '</small>']; });
  var LN_WIRES = LN.slice(0, 4).map(function (v, k) { var x = 14 + k * 157 + 142; return ['lw' + k, 'M ' + x + ' 59 L ' + (x + 15) + ' 59', 'toilgas-gas']; });
  var LNG = 'q0 q1 q2 q3 q4', LNW = 'lw0 lw1 lw2 lw3';
  var PIPE = 'pipe p0 p1 p2 p3';
  S.push(lesson({
    level: 'core', id: 'og-midstream', pre: 'c3', title: '中流：パイプライン、LNG、貯蔵', pillar: '中流', file: 'midstream.md',
    tag: '中流は料金を得て石油とガスを<b>運び、貯蔵</b>します。稼ぎを決めるのは価格ではなく<b>量と信頼性</b>です。',
    notes: [
      ['h1', '# パイプライン'],
      ['l1', 'ポンプ（原油）やコンプレッサー（ガス）が流れを保つ'],
      ['l2', '所有者は運んだバレルごとに輸送料金を得る'],
      ['l3', '収入は原油価格ではなく量に連動する'],
      ['b1', ''],
      ['h2', '# LNGチェーン'],
      ['n1', 'ガスを約−162 °Cに冷やすと液体になる'],
      ['n2', '液体は約1/600の体積になる'],
      ['n3', '液化 → LNG船 → 受入基地 → 再ガス化'],
      ['b2', ''],
      ['h3', '# 貯蔵'],
      ['s1', 'タンクや地下空洞が需給のバランスを取る'],
      ['s2', 'コンタンゴ：先物価格が現在より高いとき、貯蔵で稼げる'],
      ['b3', ''],
      ['h4', '# まとめ'],
      ['t1', '中流は価格ではなく、量と信頼性で稼ぐ']
    ],
    items: [
      ['pipe', 40, 92, 720, 18, 'toilgas-pipe amber', ''],
      ['p0', 20, 30, 130, 50, 'toilgas-node green', '油田<small>起点</small>'],
      ['p1', 240, 30, 140, 50, 'toilgas-node blue', 'ポンプ場1<small>昇圧</small>'],
      ['p2', 440, 30, 140, 50, 'toilgas-node blue', 'ポンプ場2<small>昇圧</small>'],
      ['p3', 650, 30, 130, 50, 'toilgas-node purple', 'ターミナル<small>終点</small>'],
      ['tar', 40, 140, 380, 0, 'card green toilgas-box', hd('輸送料金収入') + li(F('日量{0} bbl × ${1} = <b>1日${2}</b>', fmt(FLOW), TARIFF.toFixed(2), fmt(DAY_REV))) + li(F('≈ <b>年${0}百万</b>', (YEAR_REV / 1e6).toFixed(1)))],
      ['oil', 450, 140, 310, 0, 'card amber toilgas-box', ''],
      ['gasbox', 120, 150, GAS_W, GAS_H, 'toilgas-shape toilgas-region blue', '<span>ガス · 600</span>'],
      ['lngbox', 520, 222, LNG_W, LNG_H, 'toilgas-shape toilgas-region purple', ''],
      ['lnglab', 450, 250, 150, 0, 'toilgas-axl', '<b>LNG · 1</b>'],
      ['cold', 450, 130, 320, 0, 'card blue toilgas-box', hd('液化') + '<div class="toilgas-big">' + LNG_T + ' °C</div>' + li('ガスを<b>液体</b>になるまで冷やすと、船で運べます。')],
      ['jp', 40, 150, 720, 0, 'card purple toilgas-box', hd('日本にとって重要な理由') + li('日本には外国からの<b>ガスパイプラインがありません</b>。輸入ガスはすべて<b>LNG</b>として船で届きます。') + li('だからLNG基地、タンク、船は日本のエネルギー安全保障の一部です。')],
      ['tank', 90, 160, 140, 190, 'toilgas-tank amber', '<span>原油タンク</span>'],
      ['sinfo', 290, 150, 470, 0, 'card amber toilgas-box', ''],
      ['moral', 0, 395, 800, 0, 'moral toilgas-moral', '<span>中流は価格ではなく、量と信頼性で稼ぐ</span>']
    ].concat(LN_ITEMS),
    wires: LN_WIRES,
    css0: { tank: { '--lvl': '0.35' } },
    steps: [
      { k: ['h1', 'l1'], say: '<b>パイプライン</b>は陸上で石油やガスを運ぶ最も安い方法です。途中の<b>ポンプ場</b>（ガスならコンプレッサー）が圧力を加えます。',
        on: PIPE, send: [['p0', 'p1', '原油'], ['p1', 'p2', '原油']] },
      { k: 'l2', say: F('所有者は1バレルごとに<b>輸送料金</b>を得ます。日量{0}バレル、1バレル${1}なら<b>毎日${2}</b>です。', fmt(FLOW), TARIFF.toFixed(2), fmt(DAY_REV)),
        on: PIPE + ' tar', send: [['p2', 'p3', '原油']], flash: 'tar' },
      { k: 'l3', say: F('原油が${0}から${1}に下がったら？輸送料金収入は<b>変わりません</b>。パイプラインに痛いのは<b>流量の減少</b>、つまり油田の停止やポンプの故障です。', OIL1, OIL2),
        on: PIPE + ' tar oil', tone: { oil: 'red' },
        set: { oil: hd('原油価格') + '<div class="toilgas-big">$' + OIL1 + ' → $' + OIL2 + '</div>' + li('輸送料金収入：<b>変わらない</b>。') + li('ポンプ停止で流量が10%減れば、収入も10%減ります。') } },
      { k: ['h2', 'n1'], say: F('海を越えるとき、ガスは<b>LNG</b>として運ばれます。液化プラントで約<b>{0} °C</b>まで冷やすと液体になります。', LNG_T),
        on: LNG + ' cold', w: LNW, tone: { q1: 'blue' }, flash: 'q1' },
      { k: 'n2', say: '液体にすると、同じガスが約<b>1/600</b>の体積になります。だから船で運ぶ意味があるのです。',
        on: LNG + ' gasbox lngbox lnglab', w: LNW, tone: { q1: 'blue' }, flash: 'lngbox' },
      { k: 'n3', say: 'チェーンは、ガス田 → <b>液化</b> → LNG船 → <b>受入基地</b>です。基地で貯蔵し、温めてガスに戻し（再ガス化）、発電所や都市ガスに送ります。',
        on: LNG + ' jp', w: LNW, tone: { q0: 'green', q1: 'blue', q2: 'blue', q3: 'purple', q4: 'purple' }, send: [['q1', 'q2', 'LNG'], ['q2', 'q3', 'LNG']] },
      { k: ['h3', 's1'], say: '<b>貯蔵</b>は流れを平準化します。供給が需要を上回るとタンクが満ち、下回ると空きます。',
        on: 'tank sinfo', css: { tank: { '--lvl': '0.8' } },
        set: { sinfo: hd('なぜ貯蔵するのか') + li('船はまとまった量で届き、製油所や発電所は<b>一定の流れ</b>で使います。') + li('各国は供給ショックに備えて<b>緊急備蓄</b>も持っています。') } },
      { k: 's2', say: F('先物価格が現在より<b>高い</b>（コンタンゴ）とき、貯蔵で稼げます。${0}で買い、6か月先に${1}で売り、貯蔵と金利に${2}払うと、利益は<b>1バレル${3}</b>です。', SPOT, FUT, STORE, CONT),
        on: 'tank sinfo', css: { tank: { '--lvl': '0.8' } }, tone: { sinfo: 'green' },
        set: { sinfo: hd('コンタンゴ取引（例）') + li(F('${0} − ${1} − ${2} = <b>${3} / bbl</b>', FUT, SPOT, STORE, CONT)) + li(F('× タンク{0} bbl = <b>${1}</b>', fmt(TANK), fmt(CONT_USD))) + li('価格差が縮まれば、この取引は儲からなくなります。') } },
      { k: ['h4', 't1'], say: 'パイプライン、LNG、貯蔵は<b>インフラ事業</b>です。長期契約と料金で、量と安定操業に対して支払われます。',
        on: PIPE + ' tar moral' }
    ]
  }));

  /* ======================= 4. Downstream: refining, the crack spread, distribution ======================= */
  /* distillation cuts: [name, yield % of crude, tone] (example light-to-heavy split) */
  var CUT = [['LPG', 3, 'blue'], ['ナフサ / ガソリン', 17, 'green'], ['灯油とジェット燃料', 15, 'green'], ['軽油', 25, 'amber'], ['残渣油', 40, 'red']];
  var CUT_SUM = sum(CUT.map(function (c) { return c[1]; }));
  var RES0 = CUT[4][1], RES1 = 15, LIGHT0 = CUT_SUM - RES0, LIGHT1 = CUT_SUM - RES1;
  var S_IN = 1.5, S_OUT = 10; /* sulfur: % in feed, ppm in road fuel */
  /* 3-2-1 crack spread, example prices $/bbl */
  var CRUDE = 75, GASO = 93, DSL1 = 102, DSL2 = 90, RUN = 100000;
  var CS1 = (2 * GASO + DSL1 - 3 * CRUDE) / 3, CS2 = (2 * GASO + DSL2 - 3 * CRUDE) / 3;
  if (CUT_SUM !== 100 || LIGHT0 !== 60 || LIGHT1 !== 85 || CS1 !== 21 || CS2 !== 17 || CS1 * RUN !== 2100000 || CS2 * RUN !== 1700000) throw new Error('og-refining: data drifted');
  var CUT_ITEMS = CUT.map(function (c, k) { return ['cut' + k, 250, 56 + k * 62, 220, 0, 'toilgas-tag ' + c[2], c[0] + ' · <b>' + c[1] + '%</b>']; });
  var CUT_WIRES = CUT.map(function (c, k) { return ['cw' + k, 'M 210 ' + (70 + k * 62) + ' L 248 ' + (70 + k * 62), 'toilgas-oil toilgas-thin']; });
  var CUTS = CUT_ITEMS.map(function (c) { return c[0]; }).join(' '), CUTW = CUT_WIRES.map(function (c) { return c[0]; }).join(' ');
  var DIST = [['製油所', 'タンク'], ['油槽所', '貯蔵'], ['タンクローリー', 'または鉄道・船'], ['給油所', 'ドライバー'], ['空港と港', 'ジェット燃料と船舶燃料']];
  var DI_ITEMS = DIST.map(function (v, k) { return ['x' + k, 14 + k * 157, 160, 142, 62, 'toilgas-node gray', v[0] + '<small>' + v[1] + '</small>']; });
  var DI_WIRES = DIST.slice(0, 3).map(function (v, k) { var x = 14 + k * 157 + 142; return ['xw' + k, 'M ' + x + ' 191 L ' + (x + 15) + ' 191', 'toilgas-prod']; })
    .concat([['xw3', 'M 399 222 L 399 250 L 713 250 L 713 222', 'toilgas-prod']]);
  var TOWER = 'tower feed ' + CUTS;
  S.push(lesson({
    level: 'core', id: 'og-refining', pre: 'c4', title: '下流：精製とクラックスプレッド', pillar: '下流', file: 'refining.md',
    tag: '製油所は原油を分けて高度化し、燃料にします。マージンは製品価格と原油価格の差、<b>クラックスプレッド</b>です。',
    notes: [
      ['h1', '# 蒸留'],
      ['d1', '原油を加熱し、高い塔で沸点ごとに分ける'],
      ['d2', '軽い製品は上へ、重い残渣油は底に残る'],
      ['b1', ''],
      ['h2', '# 高度化'],
      ['g1', '分解装置は重い残渣油を、より軽く価値の高い燃料に変える'],
      ['g2', '水素化処理装置は硫黄を除き、燃料規格を満たす'],
      ['b2', ''],
      ['h3', '# クラックスプレッド'],
      ['c1', '3-2-1：原油3 bbl → ガソリン2 bbl + 軽油1 bbl'],
      ['c2', 'スプレッド = （2 × ガソリン + 1 × 軽油 − 3 × 原油）÷ 3'],
      ['c3', '操業コスト前の、手早い粗利の目安'],
      ['b3', ''],
      ['h4', '# 物流'],
      ['x1', '油槽所 → タンクローリー → 給油所'],
      ['b4', ''],
      ['h5', '# まとめ'],
      ['t1', '精製会社が稼ぐのは価格ではなく、製品と原油のスプレッド']
    ],
    items: [
      ['tower', 120, 40, 90, 330, 'toilgas-column', ''],
      ['feed', 14, 310, 90, 50, 'toilgas-node amber', '原油<small>加熱済み</small>']
    ].concat(CUT_ITEMS).concat([
      ['dinfo', 500, 50, 280, 0, 'card amber toilgas-box', hd('蒸留') + li('加熱炉で原油を約350 °Cに加熱します。') + li('蒸気は上昇して冷え、各製品がそれぞれの高さで<b>凝縮</b>します。')],
      ['crk', 500, 250, 280, 0, 'card purple toilgas-box', ''],
      ['hdt', 500, 50, 280, 0, 'card blue toilgas-box', hd('水素化処理装置') + '<div class="toilgas-big">' + S_IN + '% → ' + S_OUT + ' ppm</div>' + li('水素で<b>硫黄</b>を除きます。日本の自動車燃料は10 ppm以下でなければなりません。')],
      ['b0', 40, 60, 90, 44, 'toilgas-tag amber', '3 × 原油'],
      ['b1', 40, 120, 90, 44, 'toilgas-tag green', '2 × ガソリン'],
      ['b2', 40, 180, 90, 44, 'toilgas-tag amber', '1 × 軽油'],
      ['spread', 160, 50, 330, 0, 'card green toilgas-box', ''],
      ['scen', 510, 50, 260, 0, 'card red toilgas-box', '']
    ]).concat(DI_ITEMS).concat([
      ['dnote', 40, 290, 720, 0, 'card purple toilgas-box', hd('物流') + li('パイプラインや船が燃料を<b>油槽所</b>へ運び、タンクローリーが<b>給油所</b>へ届けます。') + li('日本では燃料需要の縮小とともに、給油所の数が数十年にわたり減っています。')],
      ['moral', 0, 395, 800, 0, 'moral toilgas-moral', '<span>精製会社が稼ぐのは価格ではなくスプレッド</span>']
    ]),
    wires: CUT_WIRES.concat(DI_WIRES),
    steps: [
      { k: ['h1', 'd1'], say: '製油所はまず<b>原油を加熱</b>し、高い<b>蒸留塔</b>に送り込みます。成分ごとに沸点が違います。',
        on: 'tower feed dinfo', send: [['feed', 'tower', '原油']] },
      { k: 'd2', say: 'LPGやナフサなど軽い製品は<b>上部</b>へ、軽油はその下から、重い<b>残渣油</b>は底に残ります。この原油では残渣油が40%です。',
        on: TOWER + ' dinfo', w: CUTW },
      { k: ['h2', 'g1'], say: F('残渣油は原油より安い製品です。<b>分解装置</b>がそれを軽い燃料に変えます。残渣油は{0}%から<b>{1}%</b>に減り、軽質製品は{2}%から<b>{3}%</b>に増えます。', RES0, RES1, LIGHT0, LIGHT1),
        on: TOWER + ' crk', w: CUTW, flash: 'cut4',
        set: { crk: hd('分解装置（高度化）') + li(F('残渣油 <b>{0}% → {1}%</b>', RES0, RES1)) + li(F('軽質製品 <b>{0}% → {1}%</b>', LIGHT0, LIGHT1)) + li('<b>高度化</b>された製油所は分解装置が多く、安い重質原油を買えます。') },
        send: [['cut4', 'crk', '残渣油']] },
      { k: 'g2', say: '<b>水素化処理装置</b>は水素で硫黄を取り除き、燃料が大気の規制を満たすようにします。',
        on: TOWER + ' crk hdt', w: CUTW, tone: { cut1: 'green', cut3: 'green' } },
      { k: ['h3', 'c1'], say: 'マージンを手早く追うため、トレーダーは<b>3-2-1クラックスプレッド</b>を使います。原油3バレルからおよそガソリン2バレルと軽油1バレルができます。',
        on: 'b0 b1 b2 spread',
        set: { spread: hd('3-2-1クラックスプレッド') + li(F('原油<b>${0}</b> · ガソリン<b>${1}</b> · 軽油<b>${2}</b>', CRUDE, GASO, DSL1)) } },
      { k: 'c2', say: F('スプレッド =（2 × {0} + {1} − 3 × {2}）÷ 3 = <b>1バレル${3}</b>。これが原油1バレルごとの粗利です。', GASO, DSL1, CRUDE, CS1),
        on: 'b0 b1 b2 spread', flash: 'spread',
        set: { spread: hd('3-2-1クラックスプレッド') + li(F('原油<b>${0}</b> · ガソリン<b>${1}</b> · 軽油<b>${2}</b>', CRUDE, GASO, DSL1)) +
          li(F('(2 × {0} + {1} − 3 × {2}) ÷ 3', GASO, DSL1, CRUDE)) + '<div class="toilgas-big">$' + CS1 + ' / bbl</div>' + li(F('× 日量{0} bbl = <b>1日${1}M</b>', fmt(RUN), (CS1 * RUN / 1e6).toFixed(1))) } },
      { k: 'c3', say: F('原油はそのままで軽油が${0}に下がると、スプレッドは<b>${1}</b>に縮み、操業コスト前で1日${2}Mです。原油価格だけではほとんど何もわかりません。', DSL2, CS2, (CS2 * RUN / 1e6).toFixed(1)),
        on: 'b0 b1 b2 spread scen', tone: { b2: 'red' },
        set: { scen: hd('軽油が弱含む') + li(F('軽油 <b>${0} → ${1}</b>', DSL1, DSL2)) + li(F('スプレッド <b>${0} → ${1}</b>', CS1, CS2)) + li(F('1日<b>${0}M → ${1}M</b>', (CS1 * RUN / 1e6).toFixed(1), (CS2 * RUN / 1e6).toFixed(1))) } },
      { k: ['h4', 'x1'], say: '燃料はその後、パイプラインや船で<b>油槽所</b>へ、タンクローリーで<b>給油所</b>、空港、港へ運ばれます。',
        on: DI_ITEMS.map(function (d) { return d[0]; }).join(' ') + ' dnote', w: DI_WIRES.map(function (d) { return d[0]; }).join(' '),
        tone: { x0: 'purple', x1: 'blue', x2: 'blue', x3: 'green', x4: 'green' }, send: [['x0', 'x1', '燃料'], ['x1', 'x2', '燃料'], ['x2', 'x3', '燃料']] },
      { k: ['h5', 't1'], say: '製品価格が同じだけ上がれば、原油高は精製会社を苦しめません。大事なのは<b>スプレッド</b>と、プラントの稼働率と高度化の度合いです。',
        on: 'b0 b1 b2 spread moral' }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'og-value-chain': {
      facts: [['上流（E&amp;P）', '探鉱・生産：石油とガスを見つけ、坑井を操業すること'], ['中流', 'ガス田・油田と製油所や都市の間にあるパイプライン、船、ターミナル、貯蔵'],
        ['下流', '原油を燃料や化学原料に精製し、販売すること'], ['生産コスト（リフティングコスト）', '既存の坑井から1バレルを生産するコスト（探すコストは含まない）'],
        ['統合型企業', 'チェーンの複数のリンクを持つため、ある部分の価格低迷を別の部分で補える']],
      pitfalls: ['どの石油会社も「上流」と呼ぶ。精製会社とパイプライン会社では価格への反応がまったく違います。', '量と流量を混同する。日量バレルは流量で、バレルは量です。',
        'ロイヤルティと税金を忘れる。生産者は価格と生産コストの差をすべて手にするわけではありません。'],
      uses: ['投資家は会社の業績をセグメント別に分け、どこが稼いでいるかを見ます。', 'コンサルタントは、システムやAIの話をする前に顧客をチェーン上に位置づけます。'],
      interview: [{ q: '統合型企業はなぜ存在するのですか？', a: 'チェーンの各部分は稼ぐ時期が違います。原油が安いときは精製マージンが助けになり、原油が高いときは上流が多く稼ぎます。複数のリンクを持てば業績が平準化し、供給も確保できます。' },
        { q: '原油価格の影響を最も受けるセグメントはどこですか？', a: '上流です。収入は原油価格そのもので、コストの大半は固定だからです。中流は量に応じた料金を、下流はスプレッドを稼ぎます。' }]
    },
    'og-benchmarks': {
      facts: [['Brent', '北海原油に基づく指標。世界の取引で最も広く使われる'], ['WTI', 'ウェスト・テキサス・インターミディエイト。米国の指標で、オクラホマ州クッシングで値決め'],
        ['ドバイ / オマーン', 'アジアに売られる中東サワー原油の指標'], ['API比重', '密度の尺度。数値が高いほど軽い原油'],
        ['JKM / JCC', 'JKM：北東アジアのスポットLNG価格。JCC：日本の原油輸入平均価格で、多くのLNG契約に使われる']],
      pitfalls: ['$/bblの原油価格と$/MMBtuのガス価格を、エネルギー換算せずに比べる。', 'どの原油もブレント価格で売れると思い込む。数ドルの格差は普通です。',
        'タイミングを無視する。多くの契約は1日の価格ではなく、月平均価格を使います。'],
      uses: ['トレーダーは現物カーゴを指標の先物でヘッジします。', '日本の電力会社はJCCとJKMのカーブからLNGコストを予測します。'],
      interview: [{ q: 'アジアがWTIよりドバイを重視するのはなぜですか？', a: 'アジアへ運ばれる原油の大半は中東産で、ドバイやオマーンで値付けされるため、アジアの精製会社のコストはその指標に連動するからです。' },
        { q: '原油の価値を高めるものは何ですか？', a: '軽質でスイートな原油は高価値の燃料が多く取れ、処理も少なくて済むので割高で売れます。重質でサワーな原油は割安で、複雑な製油所が必要です。' }]
    },
    'og-midstream': {
      facts: [['輸送料金（タリフ）', 'パイプラインやターミナルを通した単位量あたりの料金'], ['コンプレッサー場', 'パイプライン途中でガスを昇圧する。液体ではポンプが同じ役割'],
        ['LNG', '液化天然ガス。約−162 °Cに冷やし、体積はガスの約1/600'], ['再ガス化', '受入基地でLNGを温めてガスに戻すこと'],
        ['コンタンゴ / バックワーデーション', '先物価格が現在より高い / 低い状態。コンタンゴは貯蔵に有利']],
      pitfalls: ['価格が上がるとパイプライン所有者が得をすると考える。収入は量に連動します。', 'ボイルオフを忘れる。LNGはタンクや船の中で毎日少しずつ気化します。',
        '貯蔵をタダだと考える。タンク賃料と金利は毎月かかります。'],
      uses: ['日本の電力会社は沿岸に大型タンクを備えたLNG受入基地を運営しています。', 'トレーダーは貯蔵を使ってコンタンゴから利益を得ます。'],
      interview: [{ q: 'LNGの輸送がパイプラインガスより高いのはなぜですか？', a: 'ガスを高価なプラントで約−162 °Cまで冷やし、専用船で運び、到着地で再び温める必要があるからです。どの段階にもお金とエネルギーがかかります。' },
        { q: 'パイプライン事業の主なリスクは何ですか？', a: '量の減少です。油田の減退、顧客の撤退、長期の停止などです。シップ・オア・ペイなどの契約がこのリスクを減らします。' }]
    },
    'og-refining': {
      facts: [['蒸留塔', '加熱した原油を沸点ごとの留分に分ける'], ['分解装置（FCC、水素化分解）', '重い分子を軽い燃料に分解する'],
        ['水素化処理装置', '水素で硫黄を取り除く'], ['クラックスプレッド', '1バレルあたりの製品価値から原油コストを引いたもの'],
        ['高度化の度合い（コンプレキシティ）', '製油所が持つ高度化装置の多さ。高度な製油所ほど安く重い原油を処理できる']],
      pitfalls: ['クラックスプレッドを利益とみなす。エネルギー、人件費、保守、触媒の費用はそこから払います。', 'どの製油所にも同じスプレッドを使う。製品構成も原油の組み合わせも違います。',
        '稼働率の重要さを忘れる。能力以下で運転すると、固定費が少ないバレルに乗ります。'],
      uses: ['製油所の計画担当者は線形計画（LP）モデルで原油を選びます。', 'アナリストは地域ごとのクラックスプレッドを追い、毎週の精製マージンを判断します。'],
      interview: [{ q: '原油価格が高いときでも精製会社が好調でいられるのはなぜですか？', a: 'マージンは製品と原油の差だからです。製品価格が原油と同じ速さで上がれば、スプレッド、つまりマージンは保たれます。' },
        { q: '分解装置は何をもたらしますか？', a: '価値の低い重い残渣油をガソリンや軽油に変え、1バレルから取れる高価値製品の割合を高めます。' }]
    }
  });
})();
