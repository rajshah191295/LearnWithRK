/* Retail track: Foundations lessons (level 'core'): how a store makes money, the value chain,
 * store formats and margin maths. Also defines the small stage kit (window.TRETAIL) that the other
 * three level files reuse (core.js loads first).
 * Stage is 800 x 450 px. Notes panel (lang 'notes'): every notes line has a fixed key, and steps find
 * their lines by key with at(), so translations never break the lookup.
 * Every step paints its full end state (paint() shows exactly the listed items and draws exactly the
 * listed wires), so jumping lands on the same picture as playback. Every number on stage comes from the
 * fixed data below, with checks that throw if it drifts. Every class and id starts with tretail-.
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';

  /* ---------------- kit (shared with intermediate.js, advanced.js, realworld.js) ---------------- */
  var TONES = 'gray blue green red amber purple';
  var group = function (n) { return String(Math.round(Math.abs(n))).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var K = {
    TONES: TONES,
    n: function (n) { return (n < 0 ? '−' : '') + group(n); },
    yen: function (n) { return (n < 0 ? '−' : '') + '¥' + group(n); },
    pct: function (x, d) { return (x * 100).toFixed(d || 0) + '%'; },
    sum: function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); },
    range: function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; },
    hd: function (t) { return '<div class="hd">' + t + '</div>'; },
    li: function (html, cls) { return '<div class="tretail-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; },
    jp: function (j, r, e) {
      return '<span class="tretail-jp">' + j + '</span> <span class="tretail-ro">' + r + '</span>' + (e ? ' <span class="tretail-en">· ' + e + '</span>' : '');
    },
    tile: function (label, value, note) { return '<small>' + label + '</small><b>' + value + '</b>' + (note ? '<i>' + note + '</i>' : ''); },
    node: function (title, sub) { return '<b>' + title + '</b>' + (sub ? '<small>' + sub + '</small>' : ''); },
    /* notes panel: pairs of [key, line]; at('key', ...) -> line index (or array); throws on an unknown key */
    notes: function (name, pairs) {
      var keys = pairs.map(function (p) { return p[0]; });
      return {
        code: pairs.map(function (p) { return p[1]; }).join('\n'),
        at: function () {
          var out = [];
          for (var k = 0; k < arguments.length; k++) {
            var i = keys.indexOf(arguments[k]);
            if (i < 0 || !arguments[k]) throw new Error('retail ' + name + ': no notes line ' + arguments[k]);
            out.push(i);
          }
          return out;
        }
      };
    },
    /* a lesson stage: items and wires get the prefix; paint(a, 'k1 k2 w1') shows / draws exactly those keys */
    stage: function (pre) {
      var items = [], wires = [];
      var id = function (k) { return pre + k; };
      var list = function (ks) { return (typeof ks === 'string' ? ks.split(/\s+/) : ks).filter(Boolean); };
      var ids = function (ks) { return list(ks).map(id).join(' '); };
      var st = {
        id: id, ids: ids,
        I: function (k, x, y, html, o) {
          o = o || {};
          items.push(k);
          return LL.item(pre + k, x, y, html, { w: o.w, h: o.h, style: o.style, cls: (o.cls || '') + ' hidden' });
        },
        W: function (k, d, o) { wires.push(k); return LL.wire(pre + k, d, o || {}); },
        paint: function (a, on) {
          var keep = {};
          list(on).forEach(function (k) { keep[k] = 1; });
          list(on).forEach(function (k) { if (items.indexOf(k) < 0 && wires.indexOf(k) < 0) throw new Error('retail ' + pre + ': unknown key ' + k); });
          var off = items.filter(function (k) { return !keep[k]; });
          var show = items.filter(function (k) { return keep[k]; });
          if (off.length) a.hide(ids(off));
          if (show.length) a.show(ids(show));
          wires.forEach(function (k) { if (keep[k]) a.draw(pre + k); else a.rm(pre + k, 'drawn'); });
        },
        text: function (a, k, html) { a.text(ids(k), html); },
        tone: function (a, ks, t) { a.rm(ids(ks), TONES); if (t) a.add(ids(ks), t); },
        /* add class c to exactly the keys in `on` among `all` */
        mark: function (a, all, on, c) {
          var keep = {};
          list(on).forEach(function (k) { keep[k] = 1; });
          list(all).forEach(function (k) { if (keep[k]) a.add(id(k), c); else a.rm(id(k), c); });
        }
      };
      return st;
    }
  };
  window.TRETAIL = K;

  var yen = K.yen, pct = K.pct, sum = K.sum, range = K.range, hd = K.hd, li = K.li, jp = K.jp;
  var S = [];

  /* ======================= 1. How a store makes money ======================= */
  (function () {
    var st = K.stage('tretail-c1-');
    var I = st.I;
    var nt = K.notes('store-money', [
      ['h1', '# 店はどうやって利益を出すか'],
      ['sales', '売上: 客がレジで支払う金額'],
      ['cogs', '売上原価 (COGS): 仕入先に支払った金額'],
      ['gm', '粗利益 = 売上 − 売上原価  (粗利 arari)'],
      ['', ''],
      ['h2', '# 運営費（営業費用）'],
      ['staff', '- 人件費: 通常は最大の費用'],
      ['rent', '- 店舗の家賃'],
      ['other', '- 光熱費、カード手数料、包装、その他'],
      ['op', '営業利益 = 粗利益 − 運営費'],
      ['', ''],
      ['h3', '# Hikari Mart の1か月（架空）'],
      ['month', '売上 ¥30.0M · 粗利益 ¥9.0M · 利益 ¥0.9M'],
      ['lever', '粗利率 +1ポイント → 利益 +33%'],
      ['drop', '売上 −10%、費用は固定 → 利益 0'],
      ['', ''],
      ['h4', '# まとめ'],
      ['take', '薄利: 小さな漏れが利益を左右']
    ]);
    var at = nt.at;
    /* one ¥1,000 basket: [label, amount (negative = cost), tone] */
    var WF = [['売上', 1000, 'blue'], ['原価', -700, 'red'], ['粗利益', 0, 'green'],
      ['人件費', -140, 'amber'], ['家賃', -80, 'amber'], ['その他費用', -50, 'amber'], ['利益', 0, 'purple']];
    var GM = WF[0][1] + WF[1][1];
    var OPEX = -(WF[3][1] + WF[4][1] + WF[5][1]);
    var PROFIT = GM - OPEX;
    /* one month, in yen */
    var M_SALES = 30000000, M_GM = M_SALES * GM / 1000, M_OPEX = M_SALES * OPEX / 1000, M_OP = M_GM - M_OPEX;
    var LEVER = M_SALES * 0.01, LEVER_PCT = LEVER / M_OP;
    var DROP_GM = M_GM * 0.9, DROP_OP = DROP_GM - M_OPEX;
    if (GM !== 300 || OPEX !== 270 || PROFIT !== 30 || M_GM !== 9000000 || M_OPEX !== 8100000 || M_OP !== 900000 ||
      LEVER !== 300000 || Math.round(LEVER_PCT * 100) !== 33 || DROP_OP !== 0) throw new Error('store-money: data');
    /* waterfall geometry: column k spans [lo, hi] yen */
    var SPAN = [], run = 0;
    WF.forEach(function (w, k) {
      if (k === 0) { SPAN.push([0, w[1]]); run = w[1]; }
      else if (k === 2) SPAN.push([0, GM]);
      else if (k === 6) SPAN.push([0, PROFIT]);
      else { SPAN.push([run + w[1], run]); run += w[1]; }
      if (k === 2) run = GM;
    });
    if (SPAN[5][0] !== PROFIT) throw new Error('store-money: waterfall');
    var BASE = 330, SC = 0.25, X0 = 24, DX = 82, CW = 60;
    var VAL = [WF[0][1], WF[1][1], GM, WF[3][1], WF[4][1], WF[5][1], PROFIT];
    var cols = range(7).map(function (k) { return 'col' + k + ' val' + k + ' xl' + k; });
    var upto = function (n) { return cols.slice(0, n + 1).join(' ') + ' axis'; };
    var side = function (a, title, lines) { st.text(a, 'side', hd(title) + lines.map(function (l) { return li(l); }).join('')); };
    S.push({
      level: 'core', id: 'store-money', title: '店はどうやって利益を出すか', pillar: 'ビジネス', file: 'store-money.md',
      tag: '客が支払う ¥1,000 のうち、一般的な店が利益として残せるのはわずか<b>数%</b>です。',
      code: nt.code,
      html:
        I('axis', X0 - 8, BASE, '', { w: 7 * DX - 6, h: 2, cls: 'tretail-axis' }) +
        WF.map(function (w, k) {
          var lo = SPAN[k][0], hi = SPAN[k][1], x = X0 + k * DX;
          return I('col' + k, x, Math.round(BASE - hi * SC), '', { w: CW, h: Math.max(4, Math.round((hi - lo) * SC)), cls: 'tretail-col ' + w[2] }) +
            I('val' + k, x - 12, Math.round(BASE - hi * SC) - 21, yen(VAL[k]), { w: CW + 24, cls: 'tretail-val' }) +
            I('xl' + k, x - 10, BASE + 8, w[0], { w: CW + 20, cls: 'tretail-xl' });
        }).join('') +
        I('side', 606, 56, '', { w: 182, cls: 'card gray tretail-side' }) +
        I('cap', 24, 40, 'Hikari Mart での ¥1,000 の買い物', { w: 560, cls: 'tretail-cap' }) +
        I('t0', 24, 96, K.tile('売上 · 1か月', yen(M_SALES)), { w: 136, cls: 'tretail-tile blue' }) +
        I('t1', 170, 96, K.tile('粗利益', yen(M_GM), pct(M_GM / M_SALES)), { w: 136, cls: 'tretail-tile green' }) +
        I('t2', 316, 96, K.tile('運営費', yen(M_OPEX)), { w: 136, cls: 'tretail-tile amber' }) +
        I('t3', 462, 96, K.tile('営業利益', yen(M_OP), pct(M_OP / M_SALES)), { w: 136, cls: 'tretail-tile purple' }) +
        I('l0', 24, 230, K.tile('粗利率 +1ポイント', '+' + yen(LEVER), '利益 +' + pct(LEVER_PCT)), { w: 270, cls: 'tretail-tile green' }) +
        I('l1', 316, 230, K.tile('売上 −10%、費用は固定', '利益 ' + yen(DROP_OP), '粗利 ' + yen(DROP_GM) + ' = 費用'), { w: 282, cls: 'tretail-tile red' }) +
        I('moral', 0, 392, '<span>薄利: 利益は小さな漏れと打ち手に隠れている</span>', { w: 800, cls: 'moral tretail-moral' }),
      steps: [
        { line: at('h1', 'sales'), say: '客が Hikari Mart で支払う ¥1,000 は<b>売上</b>（収益）ですが、その大半は店の手元には残りません。', run: function (a) {
          side(a, '売上', ['費用を引く前に、客がレジで支払う金額。', '例: ¥1,000 の買い物1回。']);
          st.paint(a, upto(0) + ' side cap');
        }, wait: 3400 },
        { line: at('cogs'), say: '<b>売上原価</b>: ' + yen(-WF[1][1]) + ' は商品を作って届けた仕入先への支払いです。', run: function (a) {
          side(a, '売上原価', ['売れた商品に店が支払った金額。', yen(-WF[1][1]) + ' / ' + yen(1000) + ' 分が仕入先へ戻ります。']);
          st.paint(a, upto(1) + ' side cap');
        }, wait: 3400 },
        { line: at('gm'), say: '残るのが<b>粗利益</b>（粗利, arari）: ' + yen(GM) + '、売上の ' + pct(GM / 1000) + ' です。', run: function (a) {
          side(a, '粗利益', ['売上から原価を引いたもの。', 'バイヤーは1ポイントでも上げようと奮闘します。']);
          st.paint(a, upto(2) + ' side cap');
          a.flash(st.id('col2'));
        }, wait: 3400 },
        { line: at('h2', 'staff'), say: '次は運営費。<b>人件費</b>が ' + yen(-WF[3][1]) + 'で、通常は店で最大の費用です。', run: function (a) {
          side(a, '運営費', ['毎日店を開けるための費用。', '人件費: シフト、パート・アルバイト、店長。']);
          st.paint(a, upto(3) + ' side cap');
        }, wait: 3400 },
        { line: at('rent', 'other'), say: '<b>家賃</b>が ' + yen(-WF[4][1]) + ' 、光熱費やカード手数料などがさらに ' + yen(-WF[5][1]) + '。', run: function (a) {
          side(a, '家賃とその他', ['家賃は固定。売れない月も減りません。', 'キャッシュレス化でカード手数料は増加。']);
          st.paint(a, upto(5) + ' side cap');
        }, wait: 3400 },
        { line: at('op'), say: '残るのはわずか <b>' + yen(PROFIT) + '</b> の営業利益。売上の ' + pct(PROFIT / 1000) + ' です。', run: function (a) {
          side(a, '営業利益', ['粗利益から運営費を引いたもの。', '食品小売では数%が普通です。']);
          st.paint(a, upto(6) + ' side cap');
          a.flash(st.id('col6'));
        }, wait: 3600 },
        { line: at('h3', 'month'), say: '1か月では売上 ' + yen(M_SALES) + ' ですが、利益はわずか <b>' + yen(M_OP) + '</b> です。', run: function (a) {
          side(a, '1か月', ['大きな売上、小さな利益。', 'どの項目も確認する価値あり。']);
          st.paint(a, 't0 t1 t2 t3 side');
        }, wait: 3600 },
        { line: at('lever', 'drop'), say: '利幅が薄いので、小さな変化の影響は大きい。粗利率<b>+1ポイント</b>で利益は3分の1増え、<b>売上10%減</b>で消えてしまいます。', run: function (a) {
          side(a, '打ち手', ['仕入れの改善、値下げと廃棄の削減。', '売上が落ちても家賃と人件費は残る。']);
          st.paint(a, 't0 t1 t2 t3 l0 l1 side');
        }, wait: 4200 },
        { line: at('h4', 'take'), say: '小売は<b>薄利多売</b>のビジネスです。利益は、よく管理された多くの小さな積み重ねから生まれます。', run: function (a) {
          side(a, 'まとめ', ['粗利、廃棄、ロス、労働時間に注目。', 'それぞれの中身は、次のレッスンから見ていきます。']);
          st.paint(a, 't0 t1 t2 t3 l0 l1 side moral');
        }, wait: 3800 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'store-money': {
        facts: [['粗利 (Gross margin)', '売上から売上原価を引いたもの。店の運営費はここから払います。'],
          ['営業費用', '人件費、家賃、光熱費、カード手数料、物流費、販促費。'],
          ['営業利益', '粗利から営業費用を引いたもの。食品小売では売上のわずか数%であることが多いです。'],
          ['固定費と変動費', '家賃は売上に連動しませんが、カード手数料や一部の人件費は連動します。']],
        pitfalls: ['売上が大きい＝成功と考えること。売上が伸びても赤字になる店はあります。',
          '売上が落ちても固定費は残ることを忘れること。利益は売上よりずっと速く減ります。',
          '粗利 (原価控除後) と利益 (全コスト控除後) を混同すること。'],
        uses: ['エリアマネージャーとの毎月の店舗損益レビュー。', '新規出店や改装が投資回収できるかの判断。',
          '粗利を守る価格・販促ルールの設定。'],
        interview: [{ q: '粗利率 30%、運営コスト 27% の店で、売上が 10% 落ちました。利益はどうなりますか？',
          a: '粗利は 10% 減ります (旧売上比で 30 から 27 ポイントへ)。しかし運営コストの大半は固定費なので、利益はほぼゼロになります。薄利の商売は販売量の変化にとても敏感です。' }]
      }
    });
  })();

  /* ======================= 2. The retail value chain ======================= */
  (function () {
    var st = K.stage('tretail-c2-');
    var I = st.I;
    var nt = K.notes('value-chain', [
      ['h1', '# 小売のバリューチェーン'],
      ['links', 'メーカー → 卸 → 物流センター → 店舗 → お客様'],
      ['', ''],
      ['h2', '# 3つの流れ'],
      ['goods', '- モノはお客様へ流れる'],
      ['money', '- お金はメーカーへさかのぼる'],
      ['data', '- データ (POS 売上) もさかのぼる'],
      ['', ''],
      ['h3', '# ¥1,000 の取り分'],
      ['split', '製造原価 ¥450 · メーカー ¥150 · 卸 ¥100 · 店舗 ¥300'],
      ['', ''],
      ['h4', '# 物流センター (DC)'],
      ['dc', '多数の仕入先から入荷し、店舗ごとに少数のまとめ便で出荷'],
      ['', ''],
      ['h5', '# 日本では'],
      ['jp1', '卸 oroshi / 問屋 ton’ya · 日本では卸が強い存在'],
      ['jp2', '温度帯別の毎日配送'],
      ['', ''],
      ['take', '→ 店舗はモノ・お金・データが出会う場所']
    ]);
    var at = nt.at;
    /* [name, japanese, tone] */
    var N = [['メーカー', 'メーカー', 'purple'], ['卸', '卸 · 問屋', 'blue'], ['物流センター', '物流センター', 'gray'],
      ['店舗', '店舗', 'green'], ['客', 'お客様', 'amber']];
    /* price ladder of one item: maker cost, maker price, wholesale price, shelf price */
    var COST = 450, MAKER_P = 600, WHOLE_P = 700, SHELF = 1000;
    var SPLIT = [['製造原価', COST, 'gray'], ['メーカー', MAKER_P - COST, 'purple'], ['卸', WHOLE_P - MAKER_P, 'blue'], ['店舗', SHELF - WHOLE_P, 'green']];
    if (sum(SPLIT.map(function (s) { return s[1]; })) !== SHELF || SPLIT[3][1] !== 300) throw new Error('value-chain: data');
    var SUPPLIERS = 40, ZONES = 3;
    var NX = function (k) { return 16 + k * 156; }, NY = 66, NW = 132;
    var nodes = range(5).map(function (k) { return 'n' + k; }).join(' ');
    var arrows = range(4).map(function (k) { return 'w' + k; }).join(' ');
    var prices = range(5).map(function (k) { return 'p' + k; }).join(' ');
    var segs = range(4).map(function (k) { return 's' + k; }).join(' ');
    var BX = 50, BS = 0.7;
    var segX = [], acc = 0;
    SPLIT.forEach(function (s) { segX.push(BX + Math.round(acc * BS)); acc += s[1]; });
    var PCHIP = ['原価 ' + yen(COST) + ' · 販売 ' + yen(MAKER_P), '売値 ' + yen(WHOLE_P), 'コストは価格に含まれる', '店頭価格 ' + yen(SHELF), '支払い ' + yen(SHELF)];
    var note = function (a, html) { st.text(a, 'note', html); };
    var chain = nodes + ' ' + arrows;
    var sendRow = function (a, from, to, label, cls) {
      var step = from < to ? 1 : -1, n = 0;
      for (var k = from; k !== to; k += step) {
        (function (p, q, d) { a.later(d, function () { a.send(st.id('n' + p), st.id('n' + q), label, cls); }); })(k, k + step, n * 420);
        n++;
      }
    };
    S.push({
      level: 'core', id: 'value-chain', title: '小売のバリューチェーン', pillar: 'バリューチェーン', file: 'value-chain.md',
      tag: 'モノはお客様へ<b>下り</b>、お金と販売データは<b>さかのぼります</b>。',
      code: nt.code,
      html:
        LL.svg(range(4).map(function (k) { return st.W('w' + k, 'M ' + (NX(k) + NW + 2) + ' 100 L ' + (NX(k + 1) - 4) + ' 100', {}); }).join('')) +
        N.map(function (n, k) {
          return I('n' + k, NX(k), NY, K.node(n[0], n[1]), { w: NW, h: 68, cls: 'tretail-node ' + n[2] }) +
            I('p' + k, NX(k), 148, PCHIP[k], { w: NW, cls: 'tretail-tag ' + n[2] });
        }).join('') +
        I('bcap', BX, 222, '¥1,000 の商品1個の取り分', { w: 700, cls: 'tretail-cap' }) +
        SPLIT.map(function (s, k) {
          return I('s' + k, segX[k], 248, '<b>' + yen(s[1]) + '</b><small>' + s[0] + '</small>', { w: Math.round(s[1] * BS) - 2, h: 54, cls: 'tretail-seg ' + s[2] });
        }).join('') +
        I('d0', 60, 222, K.tile('仕入先ごとに配送', SUPPLIERS + ' 台', '1店舗・1日あたり'), { w: 300, cls: 'tretail-tile red' }) +
        I('d1', 440, 222, K.tile('DC 経由', ZONES + ' 台', '常温 · チルド · 冷凍'), { w: 300, cls: 'tretail-tile green' }) +
        I('note', 16, 322, '', { w: 768, cls: 'card gray tretail-card' }) +
        I('moral', 0, 392, '<span>店舗はモノ・お金・データが出会う場所</span>', { w: 800, cls: 'moral tretail-moral' }),
      steps: [
        { line: at('h1', 'links'), say: '商品はお客様の手に渡るまでに、いくつもの<b>段階</b>を通ります。', run: function (a) {
          note(a, li('各段階が、製造・大量仕入・仕分け・販売といった機能を担います。'));
          st.paint(a, chain + ' note');
          st.mark(a, nodes, '', 'tretail-on');
        }, wait: 3400 },
        { line: at('h2', 'goods'), say: '<b>モノは下流へ</b>: メーカーの工場から卸と DC を経て、売場とお客様へ届きます。', run: function (a) {
          note(a, li('各段階は、想定外に備える緩衝として<b>在庫</b>を持ちます。'));
          st.paint(a, chain + ' note');
          st.mark(a, nodes, '', 'tretail-on');
          sendRow(a, 0, 4, '▪ モノ');
        }, wait: 3800 },
        { line: at('split'), say: '各段階は安く仕入れて高く売ります。この商品の製造原価は ' + yen(COST) + ' で、店頭では ' + yen(SHELF) + ' で売られます。', run: function (a) {
          note(a, li('DC は独自の価格を上乗せしません。そのコストは各社の利幅に含まれる手数料で賄われます。'));
          st.paint(a, chain + ' ' + prices + ' note');
          st.mark(a, nodes, '', 'tretail-on');
        }, wait: 3800 },
        { line: at('h3', 'split'), say: '売価 ' + yen(SHELF) + 'のうち、店舗の取り分は ' + yen(SPLIT[3][1]) + '。前回学んだ<b>粗利</b>です。', run: function (a) {
          note(a, li('取り分はメーカー ' + yen(SPLIT[1][1]) + '、卸 ' + yen(SPLIT[2][1]) + '、店舗 ' + yen(SPLIT[3][1]) + '。各社はそこから自社のコストを払います。'));
          st.paint(a, chain + ' ' + prices + ' bcap ' + segs + ' note');
          st.mark(a, nodes, 'n3', 'tretail-on');
        }, wait: 4000 },
        { line: at('money'), say: '<b>お金は上流へ</b>: お客様が店舗に、店舗が卸に、卸がメーカーに支払います。', run: function (a) {
          note(a, li('支払条件は重要です。仕入代金の支払前に売れれば、店舗はその現金を運転資金にできます。'));
          st.paint(a, chain + ' bcap ' + segs + ' note');
          st.mark(a, nodes, '', 'tretail-on');
          sendRow(a, 4, 0, '¥', 'tretail-pk');
        }, wait: 3800 },
        { line: at('data'), say: '<b>データも上流へ</b>: POS 販売データが、店舗別・日別に本当に売れている商品をバイヤーとメーカーに伝えます。', run: function (a) {
          note(a, li('販売データを仕入先と共有すれば、生産計画が立てやすくなり、廃棄も欠品も防げます。'));
          st.paint(a, chain + ' note');
          st.mark(a, nodes, 'n3', 'tretail-on');
          sendRow(a, 3, 0, 'POS データ');
        }, wait: 3800 },
        { line: at('h4', 'dc'), say: '<b>物流センター</b>は ' + SUPPLIERS + ' 社の仕入先から商品を集め、各店舗へはわずか ' + ZONES + ' 台のまとめ便で届けます。', run: function (a) {
          note(a, li('搬入トラックが減れば、店舗の検品作業も輸送コストも減ります。'));
          st.paint(a, chain + ' d0 d1 note');
          st.mark(a, nodes, 'n2', 'tretail-on');
        }, wait: 3800 },
        { line: at('h5', 'jp1', 'jp2'), say: '日本では<b>卸</b> (卸, 問屋) が強い存在で、店舗には温度帯別に1日数回配送されることもよくあります。', run: function (a) {
          note(a, li(jp('卸', 'oroshi', 'wholesale') + ' · ' + jp('問屋', 'ton’ya', 'wholesaler') + ' · ' + jp('物流センター', 'butsuryū sentā', 'DC')));
          st.paint(a, chain + ' note');
          st.mark(a, nodes, 'n1', 'tretail-on');
        }, wait: 3800 },
        { line: at('take'), say: '店舗は<b>モノ・お金・データ</b>がすべて出会う唯一の場所です。だからこそ店舗システムがとても重要なのです。', run: function (a) {
          st.paint(a, chain + ' ' + prices + ' bcap ' + segs + ' moral');
          st.mark(a, nodes, 'n3', 'tretail-on');
        }, wait: 3600 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'value-chain': {
        facts: [['メーカー (Maker)', '商品を製造する企業。製造業者やブランドオーナーとも呼ばれます。'],
          ['卸・問屋 (Wholesaler)', '多数のメーカーから仕入れて多数の店舗に販売し、与信・仕分け・配送を担います。'],
          ['物流センター (DC)', '商品を受け入れて保管またはクロスドックし、店舗ごとに1便にまとめて配送します。'],
          ['クロスドッキング', '商品を保管せず、当日中に DC を通過させる方式です。']],
        pitfalls: ['仕入価格が最安なら総コストも最安と考えること。配送、最低発注量、返品も効いてきます。',
          '1つの段階だけを最適化し (例: 満載トラック)、店舗で欠品を招くこと。',
          'POS データを店舗内にとどめ、仕入先が手探りで予測することになること。'],
        uses: ['仕入先との条件交渉 (価格、納品日、支払条件)。', 'DC の配送ルートとスケジュールの設計。',
          '主要仕入先と販売データを共有した共同計画。'],
        interview: [{ q: '小売業がコストをかけて自前の物流センターを運営するのはなぜですか？',
          a: '多数の仕入先の納品を少数の店舗便にまとめ、店舗の検品作業と輸送コストを減らし、多頻度配送で棚を充実させ、在庫とデータを自社で管理するためです。' }]
      }
    });
  })();

  /* ======================= 3. Store formats and margin maths ======================= */
  (function () {
    var st = K.stage('tretail-c3-');
    var I = st.I;
    var nt = K.notes('store-formats', [
      ['h1', '# 店舗業態'],
      ['cvs', 'コンビニ: 小型、約 3,000 品目、近所'],
      ['sm', 'スーパー: 食品中心、品揃え豊富、週単位のまとめ買い'],
      ['dept', '百貨店: ブランド、接客、ギフト'],
      ['ec', 'EC: 無限の品揃え、配送'],
      ['', ''],
      ['h2', '# 基本用語'],
      ['sku', 'SKU: 販売単位の1バリエーション (色 × サイズ)'],
      ['jan', 'JAN コード: POS が読み取る 13 桁のバーコード'],
      ['', ''],
      ['h3', '# 粗利の計算'],
      ['margin', '粗利率 % = (売価 − 原価) ÷ 売価'],
      ['markup', '値入率 (対原価) % = (売価 − 原価) ÷ 原価'],
      ['markdown', '値下げ: 粗利を急速に削る'],
      ['', ''],
      ['take', '→ 業態を知り、SKU で数え、粗利で考える']
    ]);
    var at = nt.at;
    /* [name, floor, items, visit, tone, japanese] (typical, rounded) */
    var F = [['コンビニ', '~100–200 m²', '~3,000', '毎日・数分', 'green', 'コンビニ'],
      ['スーパー', '~1,000–3,000 m²', '~10,000+', '週のまとめ買い', 'blue', 'スーパー'],
      ['百貨店', '複数フロア', 'ブランド売場', 'ギフト・ファッション', 'purple', '百貨店'],
      ['EC', '棚なし', '品揃え無限', 'いつでも', 'amber', 'EC · ネット通販']];
    var COLORS = ['navy', 'red', 'green'], SIZES = ['S', 'M', 'L', 'XL'], SKUS = COLORS.length * SIZES.length;
    var COST = 700, PRICE = 1000, MD_PRICE = 800;
    var MARGIN = (PRICE - COST) / PRICE, MARKUP = (PRICE - COST) / COST, MD_MARGIN = (MD_PRICE - COST) / MD_PRICE;
    var UNITS = (PRICE - COST) / (MD_PRICE - COST);
    if (SKUS !== 12 || pct(MARGIN) !== '30%' || pct(MARKUP, 1) !== '42.9%' || pct(MD_MARGIN, 1) !== '12.5%' || UNITS !== 3) throw new Error('store-formats: data');
    var cards = range(4).map(function (k) { return 'f' + k; }).join(' ');
    var BS = 0.6, BX = 40;
    var note = function (a, html) { st.text(a, 'note', html); };
    S.push({
      level: 'core', id: 'store-formats', title: '店舗業態と粗利の計算', pillar: '基礎', file: 'formats.md',
      tag: '<b>業態</b>ごとに得意な買い物の場面が違い、どの業態も<b>粗利の計算</b>で成り立っています。',
      code: nt.code,
      html:
        F.map(function (f, k) {
          return I('f' + k, 16 + k * 194, 50, hd(f[0]) + '<div class="tretail-en">' + f[5] + '</div>' +
            li('<b>売場</b> ' + f[1]) + li('<b>品目</b> ' + f[2]) + li('<b>来店</b> ' + f[3]), { w: 180, cls: 'card tretail-card ' + f[4] });
        }).join('') +
        I('sku', 40, 56, hd('Tシャツ1種: ' + SKUS + ' SKU') +
          '<div class="tretail-sku">' + COLORS.map(function (c, i) {
            return SIZES.map(function (s) { return '<span class="s' + i + '">' + s + '</span>'; }).join('');
          }).join('') + '</div>' +
          li(COLORS.length + ' 色 × ' + SIZES.length + ' サイズ = <b>' + SKUS + '</b> 品目を数え、発注し、値付け'), { w: 320, cls: 'card blue tretail-card' }) +
        I('jan', 400, 56, hd('JAN コード') + '<div class="tretail-stripes"></div><div class="tretail-code" style="text-align:center">4 912345 678904</div>' +
          li('SKU ごとに1コード。POS はこれで品名と価格を引きます。'), { w: 340, cls: 'card purple tretail-card' }) +
        I('bcap', BX, 46, '1品: 原価 ' + yen(COST) + '、売価 ' + yen(PRICE), { w: 700, cls: 'tretail-cap' }) +
        I('b0', BX, 72, '<b>' + yen(COST) + '</b><small>原価</small>', { w: Math.round(COST * BS) - 2, h: 50, cls: 'tretail-seg gray' }) +
        I('b1', BX + Math.round(COST * BS), 72, '<b>' + yen(PRICE - COST) + '</b><small>粗利</small>', { w: Math.round((PRICE - COST) * BS) - 2, h: 50, cls: 'tretail-seg green' }) +
        I('m0', BX, 140, K.tile('粗利率 · 売価基準', pct(MARGIN), yen(PRICE - COST) + ' ÷ ' + yen(PRICE)), { w: 250, cls: 'tretail-tile green' }) +
        I('m1', BX + 270, 140, K.tile('値入率 · 原価基準', pct(MARKUP, 1), yen(PRICE - COST) + ' ÷ ' + yen(COST)), { w: 250, cls: 'tretail-tile blue' }) +
        I('dcap', BX, 232, '値下げ後 ' + yen(MD_PRICE), { w: 700, cls: 'tretail-cap' }) +
        I('d0', BX, 256, '<b>' + yen(COST) + '</b><small>原価</small>', { w: Math.round(COST * BS) - 2, h: 50, cls: 'tretail-seg gray' }) +
        I('d1', BX + Math.round(COST * BS), 256, '<b>' + yen(MD_PRICE - COST) + '</b>', { w: Math.round((MD_PRICE - COST) * BS) - 2, h: 50, cls: 'tretail-seg red' }) +
        I('m2', BX + 540, 140, K.tile('値下げ後の粗利率', pct(MD_MARGIN, 1), yen(MD_PRICE - COST) + ' ÷ ' + yen(MD_PRICE)), { w: 180, cls: 'tretail-tile red' }) +
        I('m3', BX + 540, 240, K.tile('必要販売数 · 利益 ' + yen(PRICE - COST), '×' + UNITS, '×1 ではなく'), { w: 180, cls: 'tretail-tile amber' }) +
        I('note', 16, 332, '', { w: 768, cls: 'card gray tretail-card' }) +
        I('moral', 0, 392, '<span>業態を知り、SKU で数え、粗利で考える</span>', { w: 800, cls: 'moral tretail-moral' }),
      steps: [
        { line: at('h1'), say: '小売にはさまざまな<b>業態</b>があり、それぞれ異なる買い物の場面に合わせて作られています。', run: function (a) {
          note(a, li('数値は代表的な概数です。実際の店舗では大きく異なります。'));
          st.paint(a, cards + ' note');
          st.mark(a, cards, '', 'tretail-dim');
        }, wait: 3400 },
        { line: at('cvs', 'sm'), say: '<b>コンビニ</b>は家の近くの小さな店に約 3,000 品目を詰め込み、<b>スーパー</b>は週単位のまとめ買い向けにはるかに多くの品目を扱います。', run: function (a) {
          note(a, li('棚が小さいので、どの商品も場所に見合う売上が必要です。だからコンビニは売れない商品をすぐ入れ替えます。'));
          st.paint(a, cards + ' note');
          st.mark(a, cards, 'f2 f3', 'tretail-dim');
        }, wait: 3800 },
        { line: at('dept', 'ec'), say: '<b>百貨店</b>はブランド・接客・ギフトを売り、<b>EC</b> は品揃えが無限な代わりに配送コストがかかります。', run: function (a) {
          note(a, li('日本の百貨店の多くは ' + jp('消化仕入', 'shōka shiire', '消化仕入') + '(消化仕入) を採用しています。商品が売れた時点で初めて仕入を計上するため、在庫リスクはブランド側が負います。'));
          st.paint(a, cards + ' note');
          st.mark(a, cards, 'f0 f1', 'tretail-dim');
        }, wait: 4200 },
        { line: at('h2', 'sku'), say: '小売業は <b>SKU</b> (在庫管理単位) で数えます。Tシャツ1種が ' + COLORS.length + ' 色 × ' + SIZES.length + ' サイズなら ' + SKUS + ' SKU です。', run: function (a) {
          note(a, li('SKU ごとに在庫・売上・価格があります。スーパーは1店舗で数千 SKU を管理します。'));
          st.paint(a, 'sku note');
        }, wait: 3800 },
        { line: at('jan'), say: '各 SKU には <b>JAN コード</b> (13 桁の EAN バーコードの日本での呼び名) が付いています。POS はこれを読み取り、品名と価格を見つけます。', run: function (a) {
          note(a, li('同じ商品はどの店でも同じコード。だからチェーン全体で販売データを集計できるのです。'));
          st.paint(a, 'sku jan note');
        }, wait: 3800 },
        { line: at('h3', 'margin'), say: '<b>粗利率</b>は利益を<b>売価</b>で割ったもの: ' + yen(PRICE - COST) + ' ÷ ' + yen(PRICE) + ' = ' + pct(MARGIN) + '。', run: function (a) {
          note(a, li('レジが記録するのは売上なので、小売業は粗利率で計画し報告します。'));
          st.paint(a, 'bcap b0 b1 m0 note');
        }, wait: 3600 },
        { line: at('markup'), say: '<b>値入率 (マークアップ)</b> は同じ ' + yen(PRICE - COST) + ' を<b>原価</b>で割ったもの: ' + pct(MARKUP, 1) + '。この2つの混同は典型的な誤りです。', run: function (a) {
          note(a, li('原価に「30% 上乗せ」しても粗利率はわずか ' + pct(0.3 / 1.3, 1) + ' で、30% にはなりません。'));
          st.paint(a, 'bcap b0 b1 m0 m1 note');
        }, wait: 3800 },
        { line: at('markdown'), say: '<b>値下げ</b>で ' + yen(MD_PRICE) + ' にすると粗利は ' + yen(MD_PRICE - COST) + 'のみ。粗利率は ' + pct(MD_MARGIN, 1) + 'に下がり、以前の1個分を稼ぐには ' + UNITS + ' 個売る必要があります。', run: function (a) {
          note(a, li('だから仕入と需要予測が重要です。売れ残った商品は、値下げされるか廃棄されるかです。'));
          st.paint(a, 'bcap b0 b1 m0 m1 dcap d0 d1 m2 m3 note');
        }, wait: 4200 },
        { line: at('take'), say: '<b>業態</b>を知り、<b>SKU</b> で数え、<b>粗利</b>で考える。このコースの残りはすべてこの3つの上に成り立ちます。', run: function (a) {
          st.paint(a, 'bcap b0 b1 m0 m1 dcap d0 d1 m2 m3 moral');
        }, wait: 3600 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'store-formats': {
        facts: [['SKU', '在庫管理単位。在庫数を個別に持つ、販売可能な1バリエーションです。'],
          ['JAN コード', 'Japanese Article Number。EAN-13 バーコードの日本での呼び名です (8 桁の短縮版もあります)。'],
          ['粗利率と値入率', '粗利率は売価で、値入率 (マークアップ) は原価で割ります。粗利率 30% = 値入率 42.9%。'],
          ['消化仕入 (consignment buying)', '百貨店は商品が売れた時点で初めて仕入を計上します。']],
        pitfalls: ['計画が粗利率を求めているのに値入率で答え、利益を過大に見せること。',
          'SKU を増やすだけで減らさないこと。在庫・スペース・作業が売上より速く膨らみます。',
          '値下げをタダの販促と考えること。値下げのたびに粗利は大きく削られます。'],
        uses: ['原価と目標粗利率からの新商品の値付け。', '売れ行きの悪い SKU を棚から外す品揃え見直し。',
          '新規出店地の業態選び (通行量、広さ、地域の客層)。'],
        interview: [{ q: '原価 ¥700 の商品で粗利率 30% にするには売価はいくら？そのときの値入率は？',
          a: '売価 = 原価 ÷ (1 − 粗利率) = 700 ÷ 0.7 = ¥1,000。値入率 = 300 ÷ 700 ≈ 42.9%。' }]
      }
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);
})();
