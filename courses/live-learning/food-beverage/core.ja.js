/* Food & Beverage track: Foundations lessons (level 'core'): how a restaurant makes money, seats, turns
 * and average check, formats and franchising, and the food value chain. Also defines the small stage kit
 * (window.TFOODBEV) that the other three level files reuse (core.js loads first).
 * Stage is 800 x 450 px. Notes panel (lang 'notes'): every notes line has a fixed key, and steps find
 * their lines by key with at(), so translations never break the lookup.
 * Every step paints its full end state (paint() shows exactly the listed items and draws exactly the
 * listed wires), so jumping lands on the same picture as playback. Every number on stage comes from the
 * fixed data below, with checks that throw if it drifts. Every class and id starts with tfoodbevera-.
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
    li: function (html, cls) { return '<div class="tfoodbevera-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; },
    field: function (label, value) { return '<div class="field"><i>' + label + '</i><b>' + value + '</b></div>'; },
    jp: function (j, r, e) {
      return '<span class="tfoodbevera-jp">' + j + '</span> <span class="tfoodbevera-ro">' + r + '</span>' + (e ? ' <span class="tfoodbevera-en">· ' + e + '</span>' : '');
    },
    tile: function (label, value, note) { return '<small>' + label + '</small><b>' + value + '</b>' + (note ? '<i>' + note + '</i>' : ''); },
    node: function (title, sub) { return '<b>' + title + '</b>' + (sub ? '<small>' + sub + '</small>' : ''); },
    /* rows: array of arrays (cells); head: array; hi: index of a highlighted row (or -1) */
    table: function (head, rows, hi) {
      return '<table class="tfoodbevera-tbl"><tr>' + head.map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr>' +
        rows.map(function (r, k) { return '<tr' + (k === hi ? ' class="tfoodbevera-hi"' : '') + '>' + r.map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</table>';
    },
    /* notes panel: pairs of [key, line]; at('key', ...) -> array of line indexes; throws on an unknown key */
    notes: function (name, pairs) {
      var keys = pairs.map(function (p) { return p[0]; });
      return {
        code: pairs.map(function (p) { return p[1]; }).join('\n'),
        at: function () {
          var out = [];
          for (var k = 0; k < arguments.length; k++) {
            var i = keys.indexOf(arguments[k]);
            if (i < 0 || !arguments[k]) throw new Error('food-beverage ' + name + ': no notes line ' + arguments[k]);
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
          list(on).forEach(function (k) { if (items.indexOf(k) < 0 && wires.indexOf(k) < 0) throw new Error('food-beverage ' + pre + ': unknown key ' + k); });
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
  window.TFOODBEV = K;

  var yen = K.yen, pct = K.pct, sum = K.sum, range = K.range, hd = K.hd, li = K.li, field = K.field;
  var S = [];

  /* ======================= 1. How a restaurant makes money ======================= */
  (function () {
    var st = K.stage('tfoodbevera-c1-');
    var I = st.I;
    var nt = K.notes('restaurant-pl', [
      ['h1', '# 飲食店はどうやって利益を出すか'],
      ['sales', '売上: お客様が払う料理と飲み物の代金'],
      ['food', '食材費（F）: 仕入れた食材と飲み物'],
      ['labour', '人件費（L）: 給与、アルバイト、福利厚生'],
      ['prime', 'プライムコスト = F + L（FLコスト）· 目安は約60%'],
      ['rent', '家賃（R）· F + L + R（FLR）は約70%以下'],
      ['other', 'その他: 水道光熱費、カード・アプリ手数料、消耗品、修繕'],
      ['op', '営業利益 = 売上 − 上記すべて'],
      ['', ''],
      ['h2', '# 居酒屋つばめのひと月（架空、40席）'],
      ['month', '売上¥8.0M · プライムコスト¥4.8M · 利益¥0.64M'],
      ['lever', '食材費 +2ポイント（ロス）→ 利益 −25%'],
      ['', ''],
      ['h3', '# まとめ'],
      ['take', 'プライムコストを毎週見る: 利益を決めるのはこれ']
    ]);
    var at = nt.at;
    /* every ¥1,000 of sales: [label, amount (negative = cost), tone] */
    var WF = [['売上', 1000, 'blue'], ['料理と飲み物', -300, 'red'], ['人件費', -300, 'amber'],
      ['家賃', -100, 'purple'], ['その他の費用', -220, 'gray'], ['利益', 0, 'green']];
    var PRIME = -(WF[1][1] + WF[2][1]);
    var FLR = PRIME - WF[3][1];
    var PROFIT = 1000 + sum(WF.slice(1, 5).map(function (w) { return w[1]; }));
    /* one month, in yen */
    var M_SALES = 8000000, M_PRIME = M_SALES * PRIME / 1000, M_OP = M_SALES * PROFIT / 1000;
    var LEV_FOOD = M_SALES * 0.02, M_OP2 = M_OP - LEV_FOOD;
    var EXTRA = 5 * 25 * 1200; /* one more part-timer: 5 h a day, 25 days, ¥1,200 an hour */
    if (PRIME !== 600 || FLR !== 700 || PROFIT !== 80 || M_PRIME !== 4800000 || M_OP !== 640000 ||
      LEV_FOOD !== 160000 || M_OP2 !== 480000 || LEV_FOOD / M_OP !== 0.25 || EXTRA !== 150000) throw new Error('restaurant-pl: data');
    /* waterfall geometry: column k spans [lo, hi] yen */
    var SPAN = [], run = 1000;
    WF.forEach(function (w, k) {
      if (k === 0) SPAN.push([0, 1000]);
      else if (k === 5) SPAN.push([0, PROFIT]);
      else { SPAN.push([run + w[1], run]); run += w[1]; }
    });
    if (SPAN[4][0] !== PROFIT) throw new Error('restaurant-pl: waterfall');
    var BASE = 340, SC = 0.25, X0 = 30, DX = 94, CW = 64;
    var VAL = [1000, WF[1][1], WF[2][1], WF[3][1], WF[4][1], PROFIT];
    var cols = range(6).map(function (k) { return 'col' + k + ' val' + k + ' xl' + k; });
    var upto = function (n) { return cols.slice(0, n + 1).join(' ') + ' axis'; };
    var side = function (a, title, lines) { st.text(a, 'side', hd(title) + lines.map(function (l) { return li(l); }).join('')); };
    var top = function (k) { return Math.round(BASE - SPAN[k][1] * SC); };
    S.push({
      level: 'core', id: 'restaurant-pl', title: '飲食店はどうやって利益を出すか', pillar: 'ビジネス', file: 'restaurant-pl.md',
      tag: 'お客様が払う¥1,000のうち、健全な飲食店に残るのは<b>¥100未満</b>。それを決めるのは2つの費用です。',
      code: nt.code,
      html:
        I('axis', X0 - 8, BASE, '', { w: 6 * DX - 10, h: 2, cls: 'tfoodbevera-axis' }) +
        WF.map(function (w, k) {
          var lo = SPAN[k][0], hi = SPAN[k][1], x = X0 + k * DX;
          return I('col' + k, x, top(k), '', { w: CW, h: Math.max(4, Math.round((hi - lo) * SC)), cls: 'tfoodbevera-col ' + w[2] }) +
            I('val' + k, x - 14, top(k) - 21, yen(VAL[k]), { w: CW + 28, cls: 'tfoodbevera-val' }) +
            I('xl' + k, x - 14, BASE + 8, w[0], { w: CW + 28, cls: 'tfoodbevera-xl' });
        }).join('') +
        I('ptag', X0 + DX - 10, 16, 'プライムコスト ' + yen(PRIME) + ' · ' + pct(PRIME / 1000), { w: 2 * DX + 6, cls: 'tfoodbevera-tag red' }) +
        I('rtag', X0 + 3 * DX - 30, top(3) - 62, 'FLR ' + pct(FLR / 1000), { w: CW + 60, cls: 'tfoodbevera-tag purple' }) +
        I('side', 600, 56, '', { w: 188, cls: 'card gray tfoodbevera-side' }) +
        I('t0', 24, 70, K.tile('売上 · ひと月', yen(M_SALES)), { w: 172, cls: 'tfoodbevera-tile blue' }) +
        I('t1', 210, 70, K.tile('プライムコスト', yen(M_PRIME), pct(M_PRIME / M_SALES) + ' （売上比）'), { w: 172, cls: 'tfoodbevera-tile red' }) +
        I('t2', 396, 70, K.tile('営業利益', yen(M_OP), pct(M_OP / M_SALES) + ' （売上比）'), { w: 190, cls: 'tfoodbevera-tile green' }) +
        I('l0', 24, 200, K.tile('食材費 +2ポイント', '−' + yen(LEV_FOOD), '利益 ' + yen(M_OP) + ' → ' + yen(M_OP2)), { w: 270, cls: 'tfoodbevera-tile red' }) +
        I('l1', 316, 200, K.tile('アルバイト1人追加、1日5時間', '−' + yen(EXTRA), '人件費 30% → ' + pct((M_SALES * 0.3 + EXTRA) / M_SALES, 1)), { w: 270, cls: 'tfoodbevera-tile amber' }) +
        I('moral', 0, 392, '<span>プライムコスト（食材費 + 人件費）が、飲食店が儲かるかを決める</span>', { w: 800, cls: 'moral tfoodbevera-moral' }),
      steps: [
        { line: at('h1', 'sales'), say: '居酒屋つばめでお客様が払う¥1,000はすべて<b>売上</b>、料理と飲み物の代金です。その大半は、もう使い道が決まっています。', run: function (a) {
          side(a, '売上', ['お客様が料理と飲み物に払う金額。', 'この例では売上¥1,000あたりで見ます。']);
          st.paint(a, upto(0) + ' side');
        }, wait: 3400 },
        { line: at('food'), say: '<b>食材費</b>（F）: ' + yen(-WF[1][1]) + ' が食材と飲み物の仕入れに消え、売上の ' + pct(-WF[1][1] / 1000) + ' を占めます。', run: function (a) {
          side(a, '食材費（F）', ['買った量ではなく、使った量。', 'ロスや盛りすぎで上がる。']);
          st.paint(a, upto(1) + ' side');
        }, wait: 3400 },
        { line: at('labour'), say: '<b>人件費</b>（L）: さらに ' + yen(-WF[2][1]) + ' が、アルバイトを含む厨房とホールのスタッフに。', run: function (a) {
          side(a, '人件費（L）', ['給与、アルバイト、社会保険。', '飲食店はピーク時に多くの人手が必要。']);
          st.paint(a, upto(2) + ' side');
        }, wait: 3400 },
        { line: at('prime'), say: '食材費と人件費を合わせて<b>プライムコスト</b>（日本ではFLコスト）: 売上の ' + pct(PRIME / 1000) + ' 。多くの経営者は60%前後に抑えることを目指します。', run: function (a) {
          side(a, 'プライムコスト', ['F + L: 店長が毎週変えられる2つの費用。', '65%を超えると利益は出にくい。']);
          st.paint(a, upto(2) + ' ptag side');
          a.flash(st.ids('col1 col2'));
        }, wait: 3800 },
        { line: at('rent'), say: '<b>家賃</b>（R）は ' + yen(-WF[3][1]) + '。食材費、人件費、家賃の合計（<b>FLR</b>）は ' + pct(FLR / 1000) + '.', run: function (a) {
          side(a, '家賃（R）', ['固定費: 暇な月でも減らない。', '目安: FLRは約70%以下。']);
          st.paint(a, upto(3) + ' ptag rtag side');
        }, wait: 3600 },
        { line: at('other'), say: '水道光熱費、カード・デリバリーアプリの手数料、消耗品、修繕で、さらに ' + yen(-WF[4][1]) + ' かかります。', run: function (a) {
          side(a, 'その他の費用', ['厨房のガスと電気。', 'カード、QR、デリバリーアプリの手数料はキャッシュレス売上とともに増える。']);
          st.paint(a, upto(4) + ' ptag rtag side');
        }, wait: 3600 },
        { line: at('op'), say: '営業利益として残るのは<b>' + yen(PROFIT) + '</b>だけ: 売上の ' + pct(PROFIT / 1000) + ' で、飲食店としては良い結果です。', run: function (a) {
          side(a, '営業利益', ['すべての費用を払った後に残るもの。', 'これより少ない店も多く、赤字の店もある。']);
          st.paint(a, upto(5) + ' ptag rtag side');
          a.flash(st.id('col5'));
        }, wait: 3600 },
        { line: at('h2', 'month'), say: 'ひと月では、売上 ' + yen(M_SALES) + ' が利益<b>' + yen(M_OP) + '</b>になり、プライムコストは ' + yen(M_PRIME) + '.', run: function (a) {
          side(a, 'ひと月', ['売上は大きく、利益は小さい。', 'プライムコストは利益の6倍。']);
          st.paint(a, 't0 t1 t2 side');
        }, wait: 3600 },
        { line: at('lever'), say: 'だから小さなほころびが効きます。ロスで食材費が<b>2ポイント</b>上がると利益は4分の1減り、アルバイトを1人増やす費用は ' + yen(EXTRA) + ' （月額）。', run: function (a) {
          side(a, '小さな変化、大きな影響', ['ロス、盛りすぎ、余分なシフト。', 'どれもそのまま利益から出ていく。']);
          st.paint(a, 't0 t1 t2 l0 l1 side');
        }, wait: 4200 },
        { line: at('h3', 'take'), say: '飲食店は薄い利益で成り立っています。店長は年に一度ではなく、毎週<b>プライムコスト</b>を見ます。', run: function (a) {
          side(a, 'まとめ', ['F、L、FLRを毎週追う。', '次のレッスンで、それぞれがどこから来るかを見る。']);
          st.paint(a, 't0 t1 t2 l0 l1 side moral');
        }, wait: 3800 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'restaurant-pl': {
        facts: [['原価率（食材費率）', '使った料理と飲み物の原価 ÷ 料理と飲み物の売上。'],
          ['人件費率', 'すべてのスタッフ費用（給与、アルバイト、福利厚生）÷ 売上。'],
          ['プライムコスト（FLコスト）', '食材費 + 人件費。多くの経営者は売上の約60%を目指す。'],
          ['FLR', '食材費 + 人件費 + 家賃。よく使われる目安は売上の約70%以下。'],
          ['営業利益', 'すべての運営費を払った後、利息と税金の前に残るもの。']],
        pitfalls: ['在庫を数えずに仕入れだけで食材費を測る: 数字が上下に跳ねる。',
          '人件費を削りすぎてサービスが遅くなり、お客様が戻らなくなる。',
          '損益計算書を月に一度しか見ず、先月を直すには遅すぎる。'],
        uses: ['店長による店舗ごとのF、L、FLRの週次レビュー。', '契約前に、新しい物件で家賃を払えるか確かめる。',
          'チェーン内の店舗を同じ費用項目で比べる。'],
        interview: [{ q: 'ある飲食店の売上は¥8M、食材費¥2.4M、人件費¥2.4Mです。プライムコスト率はいくつで、健全ですか？',
          a: 'プライムコスト = ¥4.8M ÷ ¥8M = 60%。一般的な目標前後です。健全かどうかは家賃やその他の費用にもよります。' }]
      }
    });
  })();

  /* ======================= 2. Seats, turns and average check ======================= */
  (function () {
    var st = K.stage('tfoodbevera-c2-');
    var I = st.I;
    var nt = K.notes('seats-turns', [
      ['h1', '# 飲食店の売上はどこから来るか'],
      ['f1', '売上 = 客数 × 客単価'],
      ['f2', '客数 = 席数 × 回転数（各席が何回使われたか）'],
      ['', ''],
      ['h2', '# 居酒屋つばめ（架空）、40席'],
      ['lunch', 'ランチ: 2.0回転 × 客単価¥1,000'],
      ['dinner', 'ディナー: 1.5回転 × 客単価¥4,000'],
      ['day', '1日¥320,000 · 25日 → 月¥8.0M'],
      ['revpash', 'RevPASH = 売上 ÷（席数 × 営業時間）'],
      ['', ''],
      ['h3', '# 2つのレバー'],
      ['turns', '- 回転を上げる: 速い提供、テーブルの有効活用'],
      ['check', '- 客単価を上げる: もう1杯、デザート、セット'],
      ['', ''],
      ['take', '→ どのレバーを引くのか、そのコストも知っておく']
    ]);
    var at = nt.at;
    var SEATS = 40, DAYS = 25;
    /* meal periods: [name, turns, average check, open hours] */
    var MEAL = [['ランチ', 2.0, 1000, 2], ['ディナー', 1.5, 4000, 5]];
    var COV = MEAL.map(function (m) { return SEATS * m[1]; });
    var SALES = MEAL.map(function (m, k) { return COV[k] * m[2]; });
    var DAY = sum(SALES), MONTH = DAY * DAYS;
    var RP = MEAL.map(function (m, k) { return SALES[k] / (SEATS * m[3]); });
    var T_UP = 0.25, T_COV = SEATS * T_UP, T_DAY = T_COV * MEAL[1][2], T_MONTH = T_DAY * DAYS;
    var C_UP = 300, C_DAY = COV[1] * C_UP, C_MONTH = C_DAY * DAYS;
    if (COV[0] !== 80 || COV[1] !== 60 || SALES[0] !== 80000 || SALES[1] !== 240000 || DAY !== 320000 || MONTH !== 8000000 ||
      RP[0] !== 1000 || RP[1] !== 1200 || T_COV !== 10 || T_MONTH !== 1000000 || C_DAY !== 18000 || C_MONTH !== 450000) throw new Error('seats-turns: data');
    var seats = function (n, cls) {
      return '<div class="tfoodbevera-seats">' + range(SEATS).map(function (k) { return '<span' + (k < n ? ' class="' + cls + '"' : '') + '></span>'; }).join('') + '</div>';
    };
    var grid = function (a, title, n, cls) { st.text(a, 'grid', hd(title) + seats(n, cls)); };
    var PX = 4, BX = 300; /* bar: 4 px per cover */
    var bar = function (a, k, covers) {
      a.css(st.id('bar' + k), 'width', Math.max(8, covers * PX) + 'px');
      st.text(a, 'bar' + k, '<span>' + covers + '</span>');
    };
    var note = function (a, html) { st.text(a, 'note', li(html)); };
    var BARS = 'lab0 bar0 lab1 bar1 tk0 tk1 tk2';
    S.push({
      level: 'core', id: 'seats-turns', title: '席数、回転数、客単価', pillar: 'ビジネス', file: 'seats-turns.md',
      tag: '飲食店の売上は<b>客数 × 客単価</b>。そして客数は席数 × 回転数です。',
      code: nt.code,
      html:
        I('grid', 24, 56, '', { w: 244, cls: 'card gray tfoodbevera-card' }) +
        I('form', BX, 52, '<b>売上</b> = 客数 × 客単価 · 客数 = 席数 × 回転数', { w: 476, cls: 'tfoodbevera-tag blue' }) +
        I('lab0', BX, 98, 'ランチ客数 · ' + MEAL[0][1].toFixed(1) + ' 回転', { w: 300, h: 22, cls: 'tfoodbevera-blab' }) +
        I('bar0', BX, 122, '', { w: 8, h: 28, cls: 'tfoodbevera-bar blue' }) +
        I('lab1', BX, 160, 'ディナー客数 · ' + MEAL[1][1].toFixed(1) + ' 回転', { w: 300, h: 22, cls: 'tfoodbevera-blab' }) +
        I('bar1', BX, 184, '', { w: 8, h: 28, cls: 'tfoodbevera-bar amber' }) +
        range(3).map(function (k) { return I('tk' + k, BX + (k + 1) * SEATS * PX, 118, '', { w: 2, h: 100, cls: 'tfoodbevera-tick' }); }).join('') +
        I('t0', 24, 252, K.tile('ランチ', yen(SALES[0]), COV[0] + ' × ' + yen(MEAL[0][2])), { w: 178, cls: 'tfoodbevera-tile blue' }) +
        I('t1', 214, 252, K.tile('ディナー', yen(SALES[1]), COV[1] + ' × ' + yen(MEAL[1][2])), { w: 178, cls: 'tfoodbevera-tile amber' }) +
        I('t2', 404, 252, K.tile('1日', yen(DAY), (COV[0] + COV[1]) + ' 人'), { w: 178, cls: 'tfoodbevera-tile purple' }) +
        I('t3', 594, 252, K.tile('ひと月', yen(MONTH), DAYS + ' 日営業'), { w: 182, cls: 'tfoodbevera-tile green' }) +
        I('r0', 24, 252, K.tile('RevPASH · ランチ', yen(RP[0]), yen(SALES[0]) + ' ÷ (' + SEATS + ' × ' + MEAL[0][3] + ' h)'), { w: 240, cls: 'tfoodbevera-tile blue' }) +
        I('r1', 280, 252, K.tile('RevPASH · ディナー', yen(RP[1]), yen(SALES[1]) + ' ÷ (' + SEATS + ' × ' + MEAL[1][3] + ' h)'), { w: 240, cls: 'tfoodbevera-tile amber' }) +
        I('v0', 24, 252, K.tile('+' + T_UP + ' ディナー回転', '+' + yen(T_MONTH), '+' + T_COV + ' 人/日 · 月額'), { w: 300, cls: 'tfoodbevera-tile green' }) +
        I('v1', 340, 252, K.tile('+' + yen(C_UP) + ' ディナー客単価', '+' + yen(C_MONTH), COV[1] + ' 人 × ' + yen(C_UP) + ' · 月額'), { w: 300, cls: 'tfoodbevera-tile purple' }) +
        I('note', 24, 330, '', { w: 752, cls: 'card gray tfoodbevera-card' }) +
        I('moral', 0, 392, '<span>売上 = 席数 × 回転数 × 客単価: 業態に合ったレバーを引く</span>', { w: 800, cls: 'moral tfoodbevera-moral' }),
      steps: [
        { line: at('h1', 'f1', 'f2'), say: '飲食店の売上の形はシンプルです: <b>客数</b>（来店したお客様）×<b>客単価</b>（1人あたりの支払い）。客数は席数 × 回転数から生まれます。', run: function (a) {
          grid(a, '客席 · ' + SEATS + ' 席', 0, '');
          note(a, '<b>1回転</b>とは、席が一通り使われること。2回転 = すべての席が2回使われた。');
          st.paint(a, 'grid form note');
        }, wait: 3800 },
        { line: at('h2', 'lunch'), say: '11:30、ランチ客が ' + SEATS + ' 席すべてを埋めます。これで<b>1回転</b>、 ' + SEATS + ' 人です。', run: function (a) {
          grid(a, 'ランチ · 1巡目', SEATS, 'tfoodbevera-l');
          bar(a, 0, SEATS); bar(a, 1, 0);
          note(a, 'ランチ客は食べるのが速い: 定食、短い滞在、低い客単価。');
          st.paint(a, 'grid form lab0 bar0 tk0 tk1 tk2 note');
        }, wait: 3600 },
        { line: at('lunch'), say: '席がもう一度埋まります: <b>' + MEAL[0][1].toFixed(1) + ' 回転</b>、 ' + COV[0] + ' 人 × ' + yen(MEAL[0][2]) + ' = ' + yen(SALES[0]) + '.', run: function (a) {
          grid(a, 'ランチ · 2巡目', SEATS, 'tfoodbevera-l');
          bar(a, 0, COV[0]); bar(a, 1, 0);
          note(a, '2回転目を可能にするのは、速いランチの提供。');
          st.paint(a, 'grid form lab0 bar0 tk0 tk1 tk2 t0 note');
        }, wait: 3600 },
        { line: at('dinner'), say: 'ディナーは<b>' + MEAL[1][1].toFixed(1) + ' 回転</b>だけ: お客様の滞在が長いからです。でも1人 ' + yen(MEAL[1][2]) + '使うので、ディナーの売上は ' + yen(SALES[1]) + '.', run: function (a) {
          grid(a, 'ディナー · 長い滞在', SEATS, 'tfoodbevera-d');
          bar(a, 0, COV[0]); bar(a, 1, COV[1]);
          note(a, '居酒屋のディナー客単価を押し上げるのは飲み物。');
          st.paint(a, 'grid form ' + BARS + ' t0 t1 note');
        }, wait: 3800 },
        { line: at('day'), say: '1日: ' + yen(DAY) + '。営業日 ' + DAYS + ' 日で<b>' + yen(MONTH) + '</b>、前のレッスンの売上です。', run: function (a) {
          grid(a, 'ディナー · 長い滞在', SEATS, 'tfoodbevera-d');
          bar(a, 0, COV[0]); bar(a, 1, COV[1]);
          note(a, 'ディナーは客数が少ないが、売上はランチの3倍。');
          st.paint(a, 'grid form ' + BARS + ' t0 t1 t2 t3 note');
        }, wait: 3800 },
        { line: at('revpash'), say: '<b>RevPASH</b>（1席1時間あたりの売上）なら時間帯を公平に比べられます: ' + yen(RP[0]) + ' （ランチ）、 ' + yen(RP[1]) + ' （ディナー）。', run: function (a) {
          bar(a, 0, COV[0]); bar(a, 1, COV[1]);
          note(a, '1席が営業1時間でいくら稼ぐか、に答える指標。営業時間を決めるときに役立つ。');
          st.paint(a, 'grid form ' + BARS + ' r0 r1 note');
        }, wait: 4000 },
        { line: at('h3', 'turns'), say: 'レバー1: <b>回転数</b>。ディナーを ' + T_UP + ' 回転増やすと1日' + T_COV + ' 人増え、月におよそ<b>+' + yen(T_MONTH) + '</b>です。', run: function (a) {
          bar(a, 0, COV[0]); bar(a, 1, COV[1] + T_COV);
          note(a, '注文、片付け、会計が速いと早く席が空く。ただし待っているお客様がいる場合に限る。');
          st.paint(a, 'grid form ' + BARS + ' v0 note');
        }, wait: 4000 },
        { line: at('check'), say: 'レバー2: <b>客単価</b>。ディナー客1人あたり ' + yen(C_UP) + ' 増やすと、月<b>+' + yen(C_MONTH) + '</b>。席を増やす必要はありません。', run: function (a) {
          bar(a, 0, COV[0]); bar(a, 1, COV[1]);
          note(a, '2杯目、デザート、セットメニュー。スタッフのおすすめとメニューの作りの両方が効く。');
          st.paint(a, 'grid form ' + BARS + ' v0 v1 note');
        }, wait: 4000 },
        { line: at('take'), say: '2つのレバーは引っ張り合います。お客様を急かすと客単価が下がることも。<b>業態</b>に合ったレバーを選びます。', run: function (a) {
          bar(a, 0, COV[0]); bar(a, 1, COV[1]);
          note(a, 'ラーメン店は回転で、居酒屋は客単価で稼ぐ。');
          st.paint(a, 'grid form ' + BARS + ' v0 v1 note moral');
        }, wait: 3800 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'seats-turns': {
        facts: [['客数（カバー）', '来店したお客様1人（1人分の席）。'],
          ['客単価', '一定期間の売上 ÷ 客数。お客様1人あたりの支払い。'],
          ['回転数', '客数 ÷ 席数。各席が何回使われたか。'],
          ['RevPASH', '1席1時間あたりの売上: 売上 ÷（席数 × 営業時間）。'],
          ['席稼働率', '着席したお客様 ÷ 席数。4人席に2人組なら2席が空く。']],
        pitfalls: ['回転数はテーブル単位、売上は席単位で数える: 混ぜると意味のない数字になる。',
          '待ち客がいないのに回転を急ぐ: お客様は急かされたと感じ、何も得られない。',
          '値上げだけで客単価を上げ、客数を減らしてしまう。'],
        uses: ['時間帯ごとのRevPASHで営業時間を決める。', '新店の席構成（2人席と4人席）を計画する。',
          'ディナーの飲み物のおすすめにスタッフ目標を設ける。'],
        interview: [{ q: '50席の店がディナーで120人、客単価¥3,500です。回転数とディナー売上はいくつですか？',
          a: '回転数 = 120 ÷ 50 = 2.4。売上 = 120 × ¥3,500 = ¥420,000。' }]
      }
    });
  })();

  /* ======================= 3. Formats and franchising ======================= */
  (function () {
    var st = K.stage('tfoodbevera-c3-');
    var I = st.I;
    var nt = K.notes('formats-franchise', [
      ['h1', '# 3つの飲食店業態'],
      ['fsr', 'フルサービス: テーブルサービス、幅広いメニュー'],
      ['qsr', 'クイックサービス: カウンターや券売機で注文、品数は少なめ'],
      ['izk', '居酒屋: 飲み物中心、長い滞在、小皿がたくさん'],
      ['cmp', '同じ論理で、客単価、客数、F、Lの組み合わせが違う'],
      ['', ''],
      ['h2', '# 店のオーナーは誰？'],
      ['own', '直営: チェーンが費用を払い、すべてを得る'],
      ['fc', 'フランチャイズ（FC）: オーナーがブランドの下で運営する'],
      ['fee', '加盟店はロイヤリティ5% + 広告分担金2%を売上から払う'],
      ['hq', '本部は100店舗から手数料を得る'],
      ['', ''],
      ['take', '→ 業態が収益構造を決め、所有形態が誰がリスクを負うかを決める']
    ]);
    var at = nt.at;
    /* formats: [key, name, example, average check, covers a day, food %, labour %, tone] */
    var F = [['f0', 'フルサービス', 'ファミリーレストラン', 2500, 150, 0.30, 0.32, 'blue'],
      ['f1', 'クイックサービス', '牛丼、ラーメン、ハンバーガー', 750, 600, 0.34, 0.24, 'red'],
      ['f2', '居酒屋', '飲み物中心の居酒屋', 3800, 80, 0.28, 0.31, 'amber']];
    var DAYS = F.map(function (f) { return f[3] * f[4]; });
    var PR = F.map(function (f) { return Math.round((f[5] + f[6]) * 100); });
    if (DAYS[0] !== 375000 || DAYS[1] !== 450000 || DAYS[2] !== 304000 || PR[0] !== 62 || PR[1] !== 58 || PR[2] !== 59) throw new Error('formats-franchise: data');
    /* franchise store, one month */
    var FS = 5000000, PRE = 0.10, ROY = 0.05, AD = 0.02, NSTORE = 100;
    var PRE_Y = FS * PRE, ROY_Y = FS * ROY, AD_Y = FS * AD, KEEP = PRE_Y - ROY_Y - AD_Y, HQ = ROY_Y * NSTORE;
    if (PRE_Y !== 500000 || ROY_Y !== 250000 || AD_Y !== 100000 || KEEP !== 150000 || HQ !== 25000000) throw new Error('formats-franchise: fc');
    var card = function (k, n) {
      var f = F[k];
      var rows = [field('客単価', yen(f[3])), field('1日の客数', String(f[4])), field('1日の売上', yen(DAYS[k])),
        field('食材費', pct(f[5])), field('人件費', pct(f[6])), field('プライムコスト', PR[k] + '%')];
      return hd(f[1]) + '<div class="tfoodbevera-cap">' + f[2] + '</div>' + rows.slice(0, n).join('');
    };
    var cards = function (a, n) { range(3).forEach(function (k) { st.text(a, F[k][0], card(k, n)); }); };
    var CARDS = 'f0 f1 f2';
    var note = function (a, html) { st.text(a, 'note', li(html)); };
    /* franchise view */
    var FCX = 24, FCW = 230;
    var BX0 = 266, w = function (y) { return Math.round(y / PRE_Y * 236); }; /* ¥500,000 -> 236 px */
    S.push({
      level: 'core', id: 'formats-franchise', title: '業態とフランチャイズ', pillar: 'ビジネス', file: 'formats-franchise.md',
      tag: 'フルサービス、クイックサービス、居酒屋は<b>違うやり方</b>で稼ぎ、フランチャイズは利益を本部と分け合います。',
      code: nt.code,
      html:
        LL.svg(st.W('w0', 'M 254 112 L 386 112', {}) + st.W('w1', 'M 386 152 L 254 152', {})) +
        F.map(function (f, k) { return I(f[0], 24 + k * 256, 44, '', { w: 240, cls: 'card ' + f[7] + ' tfoodbevera-card' }); }).join('') +
        I('hq', FCX, 84, K.node('フランチャイザー（本部）', 'ブランド · レシピ · システム · 物流'), { w: FCW, h: 96, cls: 'tfoodbevera-node purple' }) +
        I('own', 386, 84, K.node('フランチャイジー（加盟店）', '独立したオーナーが店を運営'), { w: FCW, h: 96, cls: 'tfoodbevera-node green' }) +
        I('dn', 262, 82, 'ノウハウ →', { w: 118, cls: 'tfoodbevera-cap' }) +
        I('up', 262, 158, '← 手数料', { w: 118, cls: 'tfoodbevera-cap' }) +
        I('p0', FCX, 194, '手数料前の利益 <b>' + yen(PRE_Y) + '</b>', { w: 236, h: 26, cls: 'tfoodbevera-blab' }) +
        I('b0', BX0, 194, '', { w: w(PRE_Y), h: 26, cls: 'tfoodbevera-bar green' }) +
        I('p1', FCX, 226, 'ロイヤリティ ' + pct(ROY) + ' <b>−' + yen(ROY_Y) + '</b>', { w: 236, h: 26, cls: 'tfoodbevera-blab' }) +
        I('b1', BX0, 226, '', { w: w(ROY_Y), h: 26, cls: 'tfoodbevera-bar purple' }) +
        I('p2', FCX, 258, '広告分担金 ' + pct(AD) + ' <b>−' + yen(AD_Y) + '</b>', { w: 236, h: 26, cls: 'tfoodbevera-blab' }) +
        I('b2', BX0 + w(ROY_Y), 258, '', { w: w(AD_Y), h: 26, cls: 'tfoodbevera-bar gray' }) +
        I('p3', FCX, 290, 'オーナーの手元 <b>' + yen(KEEP) + '</b>', { w: 236, h: 26, cls: 'tfoodbevera-blab' }) +
        I('b3', BX0 + w(ROY_Y + AD_Y), 290, '', { w: w(KEEP), h: 26, cls: 'tfoodbevera-bar green' }) +
        I('st', 520, 188, K.tile('FC店の売上', yen(FS), 'ひと月'), { w: 256, cls: 'tfoodbevera-tile blue' }) +
        I('hqt', 520, 260, K.tile('本部のロイヤリティ · ' + NSTORE + ' 店舗', yen(HQ), '月額。店の家賃もスタッフも負担なし'), { w: 256, cls: 'tfoodbevera-tile purple' }) +
        I('note', 24, 338, '', { w: 752, cls: 'card gray tfoodbevera-card' }) +
        I('moral', 0, 392, '<span>業態が収益構造を決め、所有形態が誰がリスクを負うかを決める</span>', { w: 800, cls: 'moral tfoodbevera-moral' }),
      steps: [
        { line: at('h1', 'fsr', 'qsr', 'izk'), say: 'よくある3つの業態: <b>フルサービス</b>、<b>クイックサービス</b>、<b>居酒屋</b>。それぞれ違うお金の稼ぎ方をします。', run: function (a) {
          cards(a, 0);
          note(a, 'フルサービスは料理を席まで運ぶ。クイックサービスのお客様はカウンター、タブレット、券売機で注文する。');
          st.paint(a, CARDS + ' note');
        }, wait: 3800 },
        { line: at('fsr', 'qsr'), say: 'クイックサービスは<b>安い客単価を大量に</b>売ります: ' + F[1][4] + ' 人 × ' + yen(F[1][3]) + '。フルサービスは少ない客数で高い客単価です。', run: function (a) {
          cards(a, 3);
          note(a, 'クイックサービス: 1日 ' + yen(DAYS[1]) + ' を、少ないメニューと速い提供で稼ぐ。');
          st.paint(a, CARDS + ' note');
        }, wait: 3800 },
        { line: at('izk'), say: '居酒屋は客単価が最も高く（' + yen(F[2][3]) + '）、客数は最も少ない: お客様は何時間も滞在し、<b>飲み物を注文</b>します。', run: function (a) {
          cards(a, 3);
          note(a, 'ビールやハイボールなどの飲み物は料理より原価が低いことが多く、原価率を下げる。');
          st.paint(a, CARDS + ' note');
          a.flash(st.id('f2'));
        }, wait: 3800 },
        { line: at('cmp'), say: '費用の組み合わせも違います。クイックサービスはシンプルなメニューで<b>人件費</b>を抑え、居酒屋は飲み物で<b>食材費</b>を抑えます。', run: function (a) {
          cards(a, 6);
          note(a, '3つとも違う道筋でプライムコスト60%前後に落ち着く: ' + PR[0] + '%, ' + PR[1] + '%, ' + PR[2] + '%.');
          st.paint(a, CARDS + ' note');
        }, wait: 4000 },
        { line: at('h2', 'own', 'fc'), say: '次の問い: 店のオーナーは誰？ <b>直営</b>店は利益もリスクもすべてチェーンのもの。<b>フランチャイズ</b>では、地域のオーナーがブランドの下で店を運営します。', run: function (a) {
          note(a, '本部はブランド、レシピ、システム、物流を提供し、加盟店は手数料を払う。');
          st.paint(a, 'hq own w0 w1 dn up note');
        }, wait: 4200 },
        { line: at('fee'), say: 'FC店の売上は月 ' + yen(FS) + ' で、手数料前の利益は ' + yen(PRE_Y) + ' 。ロイヤリティ<b>' + pct(ROY) + '</b>と広告分担金 ' + pct(AD) + ' は、利益ではなく<b>売上</b>にかかります。', run: function (a) {
          note(a, '売上にかかる手数料は、利益がない月でも払う。');
          st.paint(a, 'hq own w0 w1 dn up p0 b0 p1 b1 p2 b2 st note');
        }, wait: 4200 },
        { line: at('fee'), say: 'オーナーの手元に残るのは<b>' + yen(KEEP) + '</b>, ' + pct(KEEP / FS) + ' （売上比）。その代わり、知られたブランドと実証済みの仕組みを得ます。', run: function (a) {
          note(a, '契約前に、オーナーは最良のケースではなく現実的な損益で手数料を確かめる。');
          st.paint(a, 'hq own w0 w1 dn up p0 b0 p1 b1 p2 b2 p3 b3 st note');
          a.flash(st.id('b3'));
        }, wait: 4000 },
        { line: at('hq'), say: '本部は1店舗から ' + yen(ROY_Y) + ' を得るので、 ' + NSTORE + '店舗で<b>' + yen(HQ) + '</b>を毎月得ます。各店の家賃も人件費も払わずに。', run: function (a) {
          note(a, 'フランチャイズは他人の資金でブランドを速く広げられるが、本部の各店へのコントロールは弱くなる。');
          st.paint(a, 'hq own w0 w1 dn up p0 b0 p1 b1 p2 b2 p3 b3 st hqt note');
        }, wait: 4000 },
        { line: at('take'), say: '<b>業態</b>が客単価、客数、費用の組み合わせを決め、<b>所有形態</b>が誰がリスクを負い、誰が利益を分け合うかを決めます。', run: function (a) {
          note(a, '1つの悪いFC店がブランド全体を傷つけうるので、本部は品質と衛生を監査する。');
          st.paint(a, 'hq own w0 w1 dn up p0 b0 p1 b1 p2 b2 p3 b3 st hqt note moral');
        }, wait: 3800 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'formats-franchise': {
        facts: [['フルサービスレストラン（FSR）', 'テーブルサービス: スタッフが注文を取り料理を運ぶ。ファミリーレストラン、ディナーレストランなど。'],
          ['クイックサービスレストラン（QSR）', 'カウンター、キオスク、券売機で先に注文・会計する。品数が少なく速い。'],
          ['直営', 'チェーンが店を所有・運営する。利益もリスクもすべて負う。'],
          ['フランチャイズ（FC）', '独立したオーナーがブランドの下で店を運営し、手数料を払う。'],
          ['ロイヤリティ', 'ブランドと支援の対価として加盟店が本部に払う手数料。多くは売上の%。']],
        pitfalls: ['クイックサービスの原価率をフルサービスと同じビジネスのように比べる。',
          '加盟店が最良の売上で計画する: 売上にかかる手数料は悪い月でも変わらない。',
          '本部がオーナーの研修や監査が追いつかない速さで店舗を増やす。'],
        uses: ['人通り、家賃、労働市場から新しい物件の業態を選ぶ。', 'FCの条件を現実的な損益で確かめる。',
          'どの店を直営にし、どの店をFCにするか決める。'],
        interview: [{ q: 'あるFC店の売上は月¥5Mで、手数料前の利益は10%。ロイヤリティは売上の5%、広告分担金は2%です。オーナーの手元にはいくら残りますか？売上が20%落ち、手数料前の利益が6%になったら？',
          a: '通常は¥500,000 − ¥250,000 − ¥100,000 = ¥150,000。売上¥4Mでは¥240,000 − ¥200,000 − ¥80,000 = −¥40,000で赤字。手数料は売上に連動するからです。' }]
      }
    });
  })();

  /* ======================= 4. The food value chain ======================= */
  (function () {
    var st = K.stage('tfoodbevera-c4-');
    var I = st.I;
    var nt = K.notes('food-value-chain', [
      ['h1', '# 産地から食卓まで'],
      ['farm', '1. 農場と漁業が育て、獲る'],
      ['maker', '2. 食品メーカーが加工: カット、調理、冷凍、包装'],
      ['whole', '3. 卸と市場がまとめて配送'],
      ['ck', '4. セントラルキッチン: チェーンが全店分を一度に仕込む'],
      ['rest', '5. 店が調理して提供'],
      ['guest', '6. お客様: 店内飲食、持ち帰り、デリバリー'],
      ['flows', 'モノは下流へ、お金と注文は上流へ'],
      ['', ''],
      ['h2', '# ¥1,000の注文1件、2つのチャネル'],
      ['din', '店内飲食: 食材費の後に¥700が残る'],
      ['del', 'デリバリーアプリ: 手数料35% + 容器 → ¥300が残る'],
      ['', ''],
      ['take', '→ どの段階もコストとリスクを加える。管理できる段階を管理する']
    ]);
    var at = nt.at;
    /* chain: [key, name, sub, tone] */
    var CH = [['n0', '農場 · 漁業', '育てる、獲る', 'green'], ['n1', '食品メーカー', '加工、包装', 'blue'],
      ['n2', '卸', 'まとめる、配送', 'gray'], ['n3', 'セントラルキッチン', '全店分を仕込む', 'purple'],
      ['n4', '飲食店', '調理、提供', 'amber'], ['n5', 'お客様', '店内 · 持ち帰り', 'red']];
    var NX = function (k) { return 14 + k * 132; }, NW = 116, NY = 58, NH = 66;
    var nodes = CH.map(function (c) { return c[0]; });
    var upto = function (n) {
      var out = nodes.slice(0, n + 1);
      for (var k = 0; k < n; k++) out.push('w' + k);
      return out.join(' ');
    };
    /* one ¥1,000 order: [label, yen, tone] */
    var PRICE = 1000;
    var DIN = [['食材', 300, 'red'], ['人件費、家賃、利益に残る分', 700, 'green']];
    var DEL = [['アプリ手数料35%', 350, 'purple'], ['食材', 300, 'red'], ['容器', 50, 'gray'], ['残り', 300, 'green']];
    if (sum(DIN.map(function (d) { return d[1]; })) !== PRICE || sum(DEL.map(function (d) { return d[1]; })) !== PRICE ||
      DEL[0][1] !== PRICE * 0.35 || DIN[1][1] !== 700 || DEL[3][1] !== 300) throw new Error('food-value-chain: data');
    var SX = 180, SPX = 0.56; /* ¥1 = 0.56 px -> ¥1,000 = 560 px */
    var segs = function (pre, arr, y) {
      var x = SX;
      return arr.map(function (d, k) {
        var wpx = Math.round(d[1] * SPX), h = I(pre + k, x, y, '<b>' + yen(d[1]) + '</b><small>' + d[0] + '</small>', { w: wpx, h: 46, cls: 'tfoodbevera-seg ' + d[2] });
        x += wpx; return h;
      }).join('');
    };
    var SEGD = 'dl d0 d1', SEGV = 'vl e0 e1 e2 e3';
    var note = function (a, html) { st.text(a, 'note', li(html)); };
    var pk = function (a, from, to, label, d) { a.later(d || 0, function () { a.send(st.id(from), st.id(to), label); }); };
    S.push({
      level: 'core', id: 'food-value-chain', title: 'フードバリューチェーン', pillar: 'バリューチェーン', file: 'food-value-chain.md',
      tag: '食品は食卓に届くまでに<b>多くの手</b>を通り、それぞれが取り分を持っていきます。',
      code: nt.code,
      html:
        LL.svg(range(5).map(function (k) { return st.W('w' + k, 'M ' + (NX(k) + NW + 2) + ' ' + (NY + NH / 2) + ' L ' + (NX(k + 1) - 3) + ' ' + (NY + NH / 2), {}); }).join('')) +
        CH.map(function (c, k) { return I(c[0], NX(k), NY, K.node(c[1], c[2]), { w: NW, h: NH, cls: 'tfoodbevera-node ' + c[3] }); }).join('') +
        I('g0', 14, 140, 'モノ ↓ · お金と注文 ↑', { w: 380, cls: 'tfoodbevera-cap' }) +
        I('dl', 24, 186, '店内飲食', { w: 150, h: 46, cls: 'tfoodbevera-blab' }) +
        segs('d', DIN, 186) +
        I('vl', 24, 246, 'デリバリーアプリ', { w: 150, h: 46, cls: 'tfoodbevera-blab' }) +
        segs('e', DEL, 246) +
        I('note', 24, 316, '', { w: 752, cls: 'card gray tfoodbevera-card' }) +
        I('moral', 0, 392, '<span>どの段階もコストとリスクを加える: 管理できる段階を管理する</span>', { w: 800, cls: 'moral tfoodbevera-moral' }),
      steps: [
        { line: at('h1', 'farm'), say: '始まりは<b>農場と漁業</b>です。価格は天候、季節、漁獲量で動き、飲食店もその影響を受けます。', run: function (a) {
          note(a, 'キャベツの不作や不漁で、数週間のうちに飲食店の食材費が上がることがある。');
          st.paint(a, upto(0) + ' note');
          st.mark(a, nodes, 'n0', 'tfoodbevera-on');
        }, wait: 3600 },
        { line: at('maker'), say: '<b>食品メーカー</b>は生の食材をすぐ使える商品にします: カット野菜、ソース、冷凍餃子、麺。', run: function (a) {
          note(a, '飲食店向けの商品は業務用と呼ばれる: 大容量で品質が安定。');
          st.paint(a, upto(1) + ' note');
          st.mark(a, nodes, 'n1', 'tfoodbevera-on');
        }, wait: 3600 },
        { line: at('whole'), say: '<b>卸と市場</b>は多くの仕入先を一つの配送にまとめ、多くは毎日届けます。', run: function (a) {
          note(a, '小さな店は魚を地元の市場で、乾物を一つの卸から買うことがある。');
          st.paint(a, upto(2) + ' note');
          st.mark(a, nodes, 'n2', 'tfoodbevera-on');
        }, wait: 3600 },
        { line: at('ck'), say: 'チェーンは<b>セントラルキッチン</b>（CK）を持ちます。ソース、カット、調理を一度に行い、チルドの料理を全店に送ります。', run: function (a) {
          note(a, 'どの店でも同じ味、各厨房に必要な技術とスペースが少なくて済む。ただし一つのミスが全店に届く。');
          st.paint(a, upto(3) + ' note');
          st.mark(a, nodes, 'n3', 'tfoodbevera-on');
        }, wait: 3800 },
        { line: at('rest', 'guest'), say: '<b>飲食店</b>は仕上げ、調理し、提供します。お客様は店内で食べるか、持ち帰るか、<b>デリバリーアプリ</b>で注文します。', run: function (a) {
          note(a, 'チャネルごとに容器、タイミング、価格設定が違う。');
          st.paint(a, upto(5) + ' note');
          st.mark(a, nodes, 'n4 n5', 'tfoodbevera-on');
        }, wait: 3600 },
        { line: at('flows'), say: '<b>モノ</b>はチェーンを下り、<b>お金</b>と<b>注文</b>は上っていきます。各段階が利幅を取ります。', run: function (a) {
          note(a, '各段階が利幅、配送、そして遅れ、ロス、汚染の可能性を加える。');
          st.paint(a, upto(5) + ' g0 note');
          st.mark(a, nodes, '', 'tfoodbevera-on');
          pk(a, 'n0', 'n4', 'モノ'); pk(a, 'n5', 'n4', '¥', 500); pk(a, 'n4', 'n2', '注文', 900);
        }, wait: 4000 },
        { line: at('h2', 'din'), say: '次に¥1,000の注文1件。<b>店内</b>で食べると、食材費の後に ' + yen(DIN[1][1]) + ' が残り、スタッフ、家賃、利益に回ります。', run: function (a) {
          note(a, 'これは最初のレッスンの食材費30%。');
          st.paint(a, upto(5) + ' g0 ' + SEGD + ' note');
        }, wait: 3800 },
        { line: at('del'), say: '<b>デリバリーアプリ</b>経由では、アプリが手数料（ここでは ' + pct(DEL[0][1] / PRICE) + '）を取り、容器代が ' + yen(DEL[2][1]) + 'かかります: 残るのは<b>' + yen(DEL[3][1]) + '</b>だけです。', run: function (a) {
          note(a, 'だから多くの店はデリバリーメニューの価格を高くしたり、自社の持ち帰り注文を勧めたりする。');
          st.paint(a, upto(5) + ' g0 ' + SEGD + ' ' + SEGV + ' note');
          a.flash(st.id('e0'));
        }, wait: 4200 },
        { line: at('take'), say: 'どの段階も<b>コストとリスク</b>を加えます。チェーンは管理できるものを管理します: セントラルキッチン、直接仕入れ、自社の注文チャネル。', run: function (a) {
          note(a, '後のレッスンで、同じチェーンに沿って食品安全とトレーサビリティを追う。');
          st.paint(a, upto(5) + ' g0 ' + SEGD + ' ' + SEGV + ' note moral');
        }, wait: 3800 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'food-value-chain': {
        facts: [['業務用', '飲食店や給食向けに作られた商品: 大容量、安定した規格。'],
          ['卸と市場', '多くの仕入先をまとめて飲食店に届ける。多くは毎日。'],
          ['セントラルキッチン（CK）', '多くの店舗の仕込みを行う、チェーン自前の食品工場。'],
          ['デリバリープラットフォーム', '多くの飲食店を掲載して注文を受け、多くは配達員も手配するアプリ。注文ごとに手数料を取る。'],
          ['食品ロス', '食べられたのに捨てられた食品。チェーンのどの段階でも起きる。']],
        pitfalls: ['アプリ手数料と容器代を数えずに、デリバリーを店内と同じ価格にする。',
          '主要な食材を予備のない一つの仕入先に頼る。',
          'セントラルキッチンをタダだと考える: 独自のスタッフ、家賃、トラック、ロスがある。'],
        uses: ['CKで作るものと店で調理するものを決める。', 'デリバリーメニューの価格と量を決める。',
          '主要な食材の予備の仕入先を計画する。'],
        interview: [{ q: '¥1,000のデリバリー注文で、アプリ手数料35%、食材費¥300、容器¥50がかかります。手数料と食材費がどちらも価格に比例するとき、これらの後に¥700を残す価格はいくらですか？',
          a: '残り = 価格 × (1 − 0.35 − 0.30) − 50 = 0.35 × 価格 − 50。¥700なら価格 = 750 ÷ 0.35 ≈ ¥2,143。価格だけでは解決できないので、チェーンは量を減らしたり自社の持ち帰りを勧めたりもする。' }]
      }
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);
})();
