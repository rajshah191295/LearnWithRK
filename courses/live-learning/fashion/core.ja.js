/* Fashion & Apparel track: Foundations lessons (level 'core'): how a garment makes money, the season
 * calendar and lead times, and the four business models (wholesale brand, SPA, fast fashion, luxury).
 * Also defines the small stage kit (window.TFASHION) that the other three level files reuse (core.js loads first).
 * Stage is 800 x 450 px. Notes panel (lang 'notes'): every notes line has a fixed key, and steps find
 * their lines by key with at(), so translations never break the lookup.
 * Every step paints its full end state (paint() shows exactly the listed items and draws exactly the
 * listed wires), so jumping lands on the same picture as playback. Every number on stage comes from the
 * fixed data below, with checks that throw if it drifts. Every class and id starts with tfashion-.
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
    /* millions of yen, e.g. ¥6.96M */
    ym: function (n, d) { return (n < 0 ? '−' : '') + '¥' + (Math.abs(n) / 1e6).toFixed(d === undefined ? 2 : d) + 'M'; },
    pct: function (x, d) { return (x * 100).toFixed(d || 0) + '%'; },
    sum: function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); },
    range: function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; },
    keys: function (p, n) { var r = []; for (var k = 0; k < n; k++) r.push(p + k); return r.join(' '); },
    /* fmt('Sold {0} of {1}', a, b): one translatable sentence with numbered holes */
    fmt: function (s) { var args = arguments; return s.replace(/\{(\d+)\}/g, function (m, i) { return args[+i + 1]; }); },
    hd: function (t) { return '<div class="hd">' + t + '</div>'; },
    li: function (html, cls) { return '<div class="tfashion-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; },
    jp: function (j, r, e) {
      return '<span class="tfashion-jp">' + j + '</span> <span class="tfashion-ro">' + r + '</span>' + (e ? ' <span class="tfashion-en">· ' + e + '</span>' : '');
    },
    tile: function (label, value, note) { return '<small>' + label + '</small><b>' + value + '</b>' + (note ? '<i>' + note + '</i>' : ''); },
    node: function (title, sub) { return '<b>' + title + '</b>' + (sub ? '<small>' + sub + '</small>' : ''); },
    /* notes panel: pairs of [key, line]; at('key', ...) -> line indexes; throws on an unknown key */
    notes: function (name, pairs) {
      var keys = pairs.map(function (p) { return p[0]; });
      return {
        code: pairs.map(function (p) { return p[1]; }).join('\n'),
        at: function () {
          var out = [];
          for (var k = 0; k < arguments.length; k++) {
            var i = keys.indexOf(arguments[k]);
            if (i < 0 || !arguments[k]) throw new Error('fashion ' + name + ': no notes line ' + arguments[k]);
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
      return {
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
          list(on).forEach(function (k) { if (items.indexOf(k) < 0 && wires.indexOf(k) < 0) throw new Error('fashion ' + pre + ': unknown key ' + k); });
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
    }
  };
  window.TFASHION = K;

  var yen = K.yen, pct = K.pct, sum = K.sum, range = K.range, hd = K.hd, li = K.li, jp = K.jp, F = K.fmt;
  var S = [];

  /* ======================= 1. How a garment makes money ======================= */
  (function () {
    var st = K.stage('tfashion-c1-');
    var I = st.I;
    var nt = K.notes('garment-money', [
      ['h1', '# ジャケット1着、工場からレジまで'],
      ['fob', '工場価格（FOB）：生地 + 付属 + 縫製 + 工場の利益'],
      ['landed', '輸入原価：+ 運賃、保険、関税、諸掛'],
      ['whole', '卸価格：ブランドが店に請求する額'],
      ['ticket', '上代（定価）：お客様がタグで見る価格'],
      ['', ''],
      ['h2', '# そしてシーズンが始まる'],
      ['md', 'すべてが定価で売れるわけではない：値下げ'],
      ['real', '実現粗利率 < 計画粗利率（IMU）'],
      ['', ''],
      ['h3', '# Kumo Apparel のジャケット（架空）'],
      ['num', 'FOB ¥2,000 · 輸入原価 ¥2,400 · 卸 ¥4,800 · 上代 ¥12,000'],
      ['mult', '上代 ÷ FOB = 6倍：この倍率がリスクの費用を払う'],
      ['', ''],
      ['h4', '# まとめ'],
      ['take', 'ファッションは定価での消化で稼ぐ']
    ]);
    var at = nt.at;
    /* factory price parts (yen per jacket) */
    var FOB_PARTS = [['生地', 900], ['付属（ボタン、ファスナー、ラベル）', 200], ['裁断・縫製・仕上げ（縫製）', 600], ['工場の経費と利益', 300]];
    var FOB = sum(FOB_PARTS.map(function (p) { return p[1]; }));
    var LAND_PARTS = [['運賃と保険', 150], ['関税（例：10%）', 200], ['港湾・荷役', 50]];
    var LANDED = FOB + sum(LAND_PARTS.map(function (p) { return p[1]; }));
    var WHOLE = LANDED * 2, TICKET = WHOLE * 2.5;
    var BRAND_GM = (WHOLE - LANDED) / WHOLE, IMU = (TICKET - WHOLE) / TICKET;
    /* the season: 100 jackets bought by the store */
    var UNITS = 100, FULL = 60, MD_OFF = 0.5, MD_PRICE = TICKET * (1 - MD_OFF);
    var PLAN_REV = UNITS * TICKET, REV = FULL * TICKET + (UNITS - FULL) * MD_PRICE, AVG = REV / UNITS;
    var COST = UNITS * WHOLE, REAL = (REV - COST) / REV, MULT = TICKET / FOB;
    if (FOB !== 2000 || LANDED !== 2400 || WHOLE !== 4800 || TICKET !== 12000 || BRAND_GM !== 0.5 || IMU !== 0.6 ||
      REV !== 960000 || AVG !== 9600 || REAL !== 0.5 || MULT !== 6 || PLAN_REV !== 1200000) throw new Error('garment-money: data');
    var COLS = [['工場価格（FOB）', FOB, 'gray'], ['輸入原価', LANDED, 'blue'], ['卸価格', WHOLE, 'purple'], ['上代（定価）', TICKET, 'green']];
    var BASE = 330, SC = 0.02, X0 = 40, DX = 136, CW = 84;
    var col = function (k) { return 'col' + k + ' val' + k + ' xl' + k; };
    var upto = function (n) { return range(n + 1).map(col).join(' ') + ' axis cap'; };
    var side = function (a, title, lines) { st.text(a, 'side', hd(title) + lines.map(function (l) { return li(l); }).join('')); };
    var SEGW = 520;
    S.push({
      level: 'core', id: 'garment-money', title: '服はどうやって利益を生むか', pillar: 'ビジネス', file: 'garment-money.md',
      tag: 'ジャケットの上代は工場価格の<b>6倍</b>。そのうちどれだけが本物になるかは値下げが決めます。',
      code: nt.code,
      html:
        I('axis', X0 - 10, BASE, '', { w: 4 * DX - 30, h: 2, cls: 'tfashion-axis' }) +
        COLS.map(function (c, k) {
          var x = X0 + k * DX, h = Math.round(c[1] * SC);
          return I('col' + k, x, BASE - h, '', { w: CW, h: h, cls: 'tfashion-col ' + c[2] }) +
            I('val' + k, x - 16, BASE - h - 22, yen(c[1]), { w: CW + 32, cls: 'tfashion-val' }) +
            I('xl' + k, x - 18, BASE + 8, c[0], { w: CW + 36, cls: 'tfashion-xl' });
        }).join('') +
        I('r0', X0 + CW - 2, 196, '×1.2', { w: 56, cls: 'tfashion-tag gray' }) +
        I('r1', X0 + DX + CW - 2, 160, '×2', { w: 56, cls: 'tfashion-tag purple' }) +
        I('r2', X0 + 2 * DX + CW - 2, 120, '×2.5', { w: 56, cls: 'tfashion-tag green' }) +
        I('cap', 24, 40, 'Kumo Apparel のジャケット1着（架空）', { w: 560, cls: 'tfashion-cap' }) +
        I('side', 600, 56, '', { w: 188, cls: 'card gray tfashion-side' }) +
        /* the season */
        I('bcap', 24, 70, F('店はジャケットを1着{1}で{0}着仕入れた', UNITS, yen(WHOLE)), { w: 560, cls: 'tfashion-cap' }) +
        I('b0', 30, 100, '<span>' + F('{0}着を定価で', FULL) + '</span>', { w: Math.round(SEGW * FULL / UNITS), h: 46, cls: 'tfashion-seg blue' }) +
        I('b1', 30 + Math.round(SEGW * FULL / UNITS), 100, '<span>' + F('{0}着を50%オフで', UNITS - FULL) + '</span>', { w: Math.round(SEGW * (UNITS - FULL) / UNITS), h: 46, cls: 'tfashion-seg amber' }) +
        I('t0', 30, 176, K.tile('計画売上', yen(PLAN_REV), F('{0} × {1}', UNITS, yen(TICKET))), { w: 164, cls: 'tfashion-tile gray' }) +
        I('t1', 208, 176, K.tile('実際の売上', yen(REV), F('平均{0}', yen(AVG))), { w: 164, cls: 'tfashion-tile amber' }) +
        I('t2', 386, 176, K.tile('ジャケット100着の原価', yen(COST)), { w: 164, cls: 'tfashion-tile purple' }) +
        I('t3', 30, 276, K.tile('計画粗利率（IMU）', pct(IMU)), { w: 250, cls: 'tfashion-tile gray' }) +
        I('t4', 300, 276, K.tile('実現粗利率', pct(REAL), F('値下げで{0}ポイント減', Math.round((IMU - REAL) * 100))), { w: 250, cls: 'tfashion-tile red' }) +
        I('moral', 0, 392, '<span>ファッションは定価での消化で稼ぐ</span>', { w: 800, cls: 'moral tfashion-moral' }),
      steps: [
        { line: at('h1', 'ticket'), say: '店に<b>' + yen(TICKET) + '</b>のタグがついたジャケットがあります。そのお金はどこへ行くのでしょう？工場からレジまで追いかけます。', run: function (a) {
          side(a, '価格のはしご', ['工場 → 輸入者 → ブランド → 店。', '各段階でコスト、利益、リスクが加わる。']);
          st.paint(a, col(3) + ' axis cap side');
        }, wait: 3600 },
        { line: at('fob'), say: F('工場はジャケットを<b>{0}</b>の「FOB」（本船渡し）で売ります。船に積まれ、輸出の準備ができた状態です。', yen(FOB)), run: function (a) {
          side(a, '工場価格 · FOB', FOB_PARTS.map(function (p) { return p[0] + ' <b>' + yen(p[1]) + '</b>'; }));
          st.paint(a, upto(0) + ' side');
          a.flash(st.id('col0'));
        }, wait: 3800 },
        { line: at('landed'), say: F('運賃、保険、関税、諸掛が加わり、倉庫での<b>輸入原価</b>は{0}になります。', yen(LANDED)), run: function (a) {
          side(a, '輸入原価', LAND_PARTS.map(function (p) { return p[0] + ' <b>+' + yen(p[1]) + '</b>'; }));
          st.paint(a, upto(1) + ' r0 side');
        }, wait: 3800 },
        { line: at('whole'), say: F('ブランドは輸入原価の2倍の<b>{0}</b>で店に売ります。粗利率{1}で、デザイン、サンプル、営業チームの費用を払います。', yen(WHOLE), pct(BRAND_GM)), run: function (a) {
          side(a, '卸価格', ['ブランドの利益で、デザイナー、サンプル、ショールーム、売れ残りの返品を払う。']);
          st.paint(a, upto(2) + ' r0 r1 side');
        }, wait: 4000 },
        { line: at('ticket'), say: F('店は卸価格の2.5倍、<b>{0}</b>の値をつけます。計画粗利率、つまり<b>値入率（IMU）</b>は{1}です。', yen(TICKET), pct(IMU)), run: function (a) {
          side(a, '上代（定価）', ['IMU =（上代 − 原価）÷ 上代。', '人件費、家賃、これからの値下げを払う必要がある。']);
          st.paint(a, upto(3) + ' r0 r1 r2 side');
          a.flash(st.id('col3'));
        }, wait: 4000 },
        { line: at('h2', 'md'), say: F('そしてシーズンが始まります。{0}着のうち定価で売れるのは<b>{1}着</b>だけ。残りの{2}着は50%オフで売れます。', UNITS, FULL, UNITS - FULL), run: function (a) {
          side(a, '値下げ', ['値下げは恒久的な価格の引き下げ。', '天気、トレンド、サイズが買う人を決める。']);
          st.paint(a, 'bcap b0 b1 side');
        }, wait: 3800 },
        { line: at('real'), say: F('売上は{1}ではなく<b>{0}</b>。平均価格は{2}に下がりました。', yen(REV), yen(PLAN_REV), yen(AVG)), run: function (a) {
          side(a, '入るお金', ['計画売上は全点が上代で売れる前提。', 'それはほとんど起きない。']);
          st.paint(a, 'bcap b0 b1 t0 t1 t2 side');
        }, wait: 3800 },
        { line: at('real'), say: F('計画の粗利率{0}は<b>実現{1}</b>になります。10ポイントの粗利が値下げに消えました。', pct(IMU), pct(REAL)), run: function (a) {
          side(a, '実現粗利率', ['（売上 − 原価）÷ 売上、値下げ後。', 'バイヤーはこの数字で評価される。']);
          st.paint(a, 'bcap b0 b1 t0 t1 t2 t3 t4 side');
        }, wait: 3800 },
        { line: at('h3', 'num', 'mult'), say: F('上代 ÷ 工場価格 = <b>{0}倍</b>。この倍率は欲ではありません。何か月も先の需要を予測する費用と、売れない商品の費用を払うものです。', MULT), run: function (a) {
          side(a, 'なぜ6倍？', ['売れ残り、値下げ、サンプル、店舗、スタッフ。', 'リスクが低いほど倍率も低い。']);
          st.paint(a, upto(3) + ' r0 r1 r2 side');
        }, wait: 4200 },
        { line: at('h4', 'take'), say: '<b>定価</b>で1着多く売れるたびに、実現粗利率は計画に近づきます。このトラックの残りは、その方法についてです。', run: function (a) {
          side(a, 'まとめ', ['定価消化率と値下げを見る。', '次は：なぜそんなに早く賭けるのか。']);
          st.paint(a, 'bcap b0 b1 t0 t1 t2 t3 t4 side moral');
        }, wait: 3800 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'garment-money': {
        facts: [['FOB（本船渡し）', 'インコタームズの規則の一つ。売り手の価格は船に積んだ商品までを含み、そこからの運賃は買い手が払う。'],
          ['輸入原価', 'FOB + 運賃 + 保険 + 関税 + 諸掛：倉庫での本当の原価。'],
          ['IMU（値入率）', '（上代 − 原価）÷ 上代：値下げ前に計画する粗利率。'],
          ['実現粗利率', '値下げ、値引き、ロスの後の粗利率。実際に支払いを賄うもの。'],
          ['CMT', '裁断・縫製・仕上げ：工場価格のうち縫製の部分。']],
        pitfalls: ['運賃と関税を足さずに工場の見積を比べる。安いFOBが高い輸入原価になることもある。',
          'IMUを実際に稼げる粗利率のように報告する。',
          '10ポイントの値下げ問題を無視して、工場価格を¥100下げる。'],
        uses: ['仕入れの承認前に新しい商品の原価を計算する。', '2つの工場や2つの生産国から選ぶ。',
          '上代が原価の何倍にもなる理由を経理に説明する。'],
        interview: [{ q: '値入率60%のジャケットで、40%が半額で売れました。実現粗利率はいくつですか？',
          a: '上代¥12,000、原価¥4,800で100着とすると、売上 = 60 × 12,000 + 40 × 6,000 = ¥960,000、原価¥480,000、実現粗利率 = 50%。値下げで10ポイント失いました。' }]
      }
    });
  })();

  /* ======================= 2. The season calendar and lead times ======================= */
  (function () {
    var st = K.stage('tfashion-c2-');
    var I = st.I;
    var nt = K.notes('season-calendar', [
      ['h1', '# 2つの主なシーズン'],
      ['ssaw', 'SS = 春夏 · AW = 秋冬'],
      ['', ''],
      ['h2', '# AW 2027、2026年9月から計画'],
      ['p0', 'トレンドとコンセプト：2026年9〜10月'],
      ['p1', 'デザインと品揃え計画：11〜1月'],
      ['p2', 'サンプルと原価計算：1〜3月'],
      ['p3', '仕入れ：2027年3月に発注'],
      ['p4', '生地と生産：4〜6月'],
      ['p5', '輸送と通関：7月'],
      ['p6', '店頭で定価販売：8〜11月'],
      ['p7', '値下げとセール：12月〜2028年1月'],
      ['', ''],
      ['h3', '# 何を意味するか'],
      ['lead', '最初の販売の5か月前にお金が確定する'],
      ['now', '今日（2026年12月）：3つのシーズンが同時に動いている'],
      ['chase', '追加発注：確保済みの生地から約6週'],
      ['', ''],
      ['take', '→ 長いリードタイム = 分からない需要への大きな賭け']
    ]);
    var at = nt.at;
    /* months from Sep 2026 (index 0) to Jan 2028 (index 16) */
    var NM = 17, X0 = 152, MW = 35, Y0 = 76, RH = 24;
    var month = function (i) { return (8 + i) % 12 + 1; };
    /* phases of AW27: [name, start, end (exclusive), tone] */
    var PH = [['トレンドとコンセプト', 0, 2, 'gray'], ['デザインと品揃え計画', 2, 5, 'purple'], ['サンプルと原価計算', 4, 7, 'blue'],
      ['仕入れ（発注）', 6, 7, 'red'], ['生地と生産', 7, 10, 'amber'], ['輸送と通関', 10, 11, 'gray'],
      ['店頭、定価', 11, 15, 'green'], ['値下げとセール', 15, 17, 'red']];
    var BUY = PH[3][1], FIRST_SALE = PH[6][1], LEAD = FIRST_SALE - BUY, CONCEPT_TO_SHELF = FIRST_SALE - PH[0][1];
    var TODAY = 3 + 23 / 31; /* 24 December 2026 */
    var CHASE_WEEKS = 6, CHASE_START = 12, CHASE_END = CHASE_START + CHASE_WEEKS * 7 / 30.4;
    if (LEAD !== 5 || CONCEPT_TO_SHELF !== 11 || month(0) !== 9 || month(4) !== 1 || month(16) !== 1 || PH[7][2] !== NM) throw new Error('season-calendar: data');
    var mx = function (m) { return Math.round(X0 + m * MW); };
    var bars = function (n) { return range(n).map(function (k) { return 'pl' + k + ' pb' + k; }).join(' '); };
    var axis = 'yr0 yr1 yr2 ' + K.keys('m', NM);
    var note = function (a, html) { st.text(a, 'note', html); };
    S.push({
      level: 'core', id: 'season-calendar', title: 'シーズンの暦とリードタイム', pillar: '暦', file: 'season-calendar.md',
      tag: '秋のコートは店に並ぶほぼ1年前にデザインされ、最初の販売の<b>5か月</b>前に支払いが確定します。',
      code: nt.code,
      html:
        I('yr0', mx(0), 34, '2026', { w: 4 * MW, cls: 'tfashion-yr' }) +
        I('yr1', mx(4), 34, '2027', { w: 12 * MW, cls: 'tfashion-yr' }) +
        I('yr2', mx(16), 34, '2028', { w: MW + 10, cls: 'tfashion-yr' }) +
        range(NM).map(function (i) { return I('m' + i, mx(i), 54, String(month(i)), { w: MW, cls: 'tfashion-mon' + (month(i) === 1 ? ' tfashion-jan' : '') }); }).join('') +
        PH.map(function (p, k) {
          return I('pl' + k, 16, Y0 + k * RH, p[0], { w: 132, h: RH - 4, cls: 'tfashion-plab' }) +
            I('pb' + k, mx(p[1]) + 1, Y0 + k * RH, '', { w: (p[2] - p[1]) * MW - 2, h: RH - 6, cls: 'tfashion-gbar ' + p[3] });
        }).join('') +
        I('buyline', mx(BUY), Y0 - 4, '', { w: 2, h: 8 * RH + 4, cls: 'tfashion-vline red' }) +
        I('gap', mx(BUY) + 4, Y0 + 6 * RH + 22, F('{0}か月：支払い済み、まだ売れない', LEAD), { w: LEAD * MW - 8, cls: 'tfashion-tag red' }) +
        I('today', Math.round(X0 + TODAY * MW), 30, '', { w: 2, h: 8 * RH + 104, cls: 'tfashion-vline purple' }) +
        I('todayl', Math.round(X0 + TODAY * MW) + 6, 32, '今日 · 2026年12月24日', { w: 140, cls: 'tfashion-flag purple' }) +
        I('o0l', 16, Y0 + 8 * RH + 6, 'AW 2026 シーズン', { w: 132, h: RH - 4, cls: 'tfashion-plab' }) +
        I('o0', mx(0) + 1, Y0 + 8 * RH + 6, '<span>定価 → セール</span>', { w: 5 * MW - 2, h: RH - 6, cls: 'tfashion-gbar tfashion-glab green' }) +
        I('o1l', 16, Y0 + 9 * RH + 6, 'SS 2027 シーズン', { w: 132, h: RH - 4, cls: 'tfashion-plab' }) +
        I('o1', mx(1) + 1, Y0 + 9 * RH + 6, '<span>生産 → 輸送</span>', { w: 4 * MW - 2, h: RH - 6, cls: 'tfashion-gbar tfashion-glab amber' }) +
        I('chase', mx(CHASE_START), Y0 + 6 * RH + 4, '', { w: Math.round((CHASE_END - CHASE_START) * MW), h: 10, cls: 'tfashion-gbar tfashion-chase purple' }) +
        I('chasel', mx(10), Y0 + 7 * RH + 3, F('追加発注：{0}週', CHASE_WEEKS), { w: 130, cls: 'tfashion-flag purple' }) +
        I('note', 16, 330, '', { w: 768, cls: 'card gray tfashion-card' }) +
        I('moral', 0, 392, '<span>長いリードタイムは、分からない需要への大きな賭け</span>', { w: 800, cls: 'moral tfashion-moral' }),
      steps: [
        { line: at('h1', 'ssaw'), say: 'ファッションは<b>シーズン</b>で動きます。SS（春夏）とAW（秋冬）で、さらに小さな投入に分かれることも多いです。', run: function (a) {
          note(a, li('1つのシーズン、<b>AW 2027</b>を追います。2027年8月に店に届く秋冬の服です。'));
          st.paint(a, axis + ' note');
        }, wait: 3400 },
        { line: at('h2', 'p0', 'p1'), say: '仕事は<b>2026年9月</b>に始まります。トレンド調査とコンセプト、次にデザインと<b>品揃え計画</b>（何型を、どの価格で）です。', run: function (a) {
          note(a, li('品揃え計画の例：ニット30型、4つの価格帯、3つのカラーストーリー。'));
          st.paint(a, axis + ' ' + bars(2) + ' note');
        }, wait: 3800 },
        { line: at('p2'), say: '<b>サンプルと原価計算</b>はデザインと重なります。工場がサンプルを作り、バイヤーが試して価格を決めます。', run: function (a) {
          note(a, li('サンプルは毎回デザイン室と工場を行き来するので、何週間もかかる。'));
          st.paint(a, axis + ' ' + bars(3) + ' note');
        }, wait: 3600 },
        { line: at('p3'), say: '<b>2027年3月</b>にバイヤーが発注します。シーズンのお金の大半がここで確定します。', run: function (a) {
          note(a, li('これ以降、数量の変更は遅く高くつく。生地は確保され、生産ラインも計画済み。'));
          st.paint(a, axis + ' ' + bars(4) + ' buyline note');
          a.flash(st.id('pb3'));
        }, wait: 3800 },
        { line: at('p4', 'p5'), say: '生地が織られて染められ、服が縫われ、輸送されて<b>通関</b>します。', run: function (a) {
          note(a, li('生地がたいてい最も時間がかかる。アジアからの船便でさらに数週間。'));
          st.paint(a, axis + ' ' + bars(6) + ' buyline note');
        }, wait: 3600 },
        { line: at('p6', 'p7'), say: 'コートは8月から11月まで<b>定価</b>で売れ、12月と1月に<b>セール</b>になります。', run: function (a) {
          note(a, li('日本の冬のセールは年明けごろ、夏のセールは7月に始まる。'));
          st.paint(a, axis + ' ' + bars(8) + ' buyline note');
        }, wait: 3600 },
        { line: at('h3', 'lead'), say: F('仕入れから最初の販売まで<b>{0}か月</b>。コンセプトから店頭までは{1}か月です。', LEAD, CONCEPT_TO_SHELF), run: function (a) {
          note(a, li('バイヤーは、まだ始まっていない冬の色・サイズ・数量を予測しなければならない。'));
          st.paint(a, axis + ' ' + bars(8) + ' buyline gap note');
        }, wait: 4000 },
        { line: at('now'), say: '今日<b>2026年12月24日</b>、3つのシーズンが同時に動いています。AW26はセール中、SS27は輸送中、AW27はデザイン中です。', run: function (a) {
          note(a, li('MDは毎週3つのシーズンを同時に扱う。計画システムはそのすべてを持つ必要がある。'));
          st.paint(a, axis + ' ' + bars(8) + ' today todayl o0 o0l o1 o1l note');
        }, wait: 4200 },
        { line: at('chase'), say: F('シーズン中に対応するため、ブランドは生地を早めに確保し、売れ筋を<b>追加発注</b>します。約{0}週で再入荷します。', CHASE_WEEKS), run: function (a) {
          note(a, li('多くの日本の小売業は、2つのシーズンだけでなく<b>52週</b>（' + jp('52週MD', 'gojūni-shū MD') + '）で計画し、毎週調整します。'));
          st.paint(a, axis + ' ' + bars(8) + ' buyline chase chasel note');
        }, wait: 4000 },
        { line: at('take'), say: 'リードタイムが長いほど、分からない需要への賭けは大きくなります。短いリードタイムと追加発注が<b>リスクを減らします</b>。', run: function (a) {
          note(a, li('次は：4つのビジネスモデル、この賭けへの4つの対応。'));
          st.paint(a, axis + ' ' + bars(8) + ' buyline gap chase chasel note moral');
        }, wait: 3600 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'season-calendar': {
        facts: [['SS / AW', '春夏と秋冬：2つの主なシーズン。投入回や月に分かれることも多い。'],
          ['品揃え計画', 'シーズンの計画：型数、価格帯、色、深さ。'],
          ['リードタイム', '発注から倉庫入荷までの時間。コンセプトから店頭まではもっと長い。'],
          ['追加発注（チェイス）', '売れ筋のシーズン中の再発注。事前に確保した生地から作ることが多い。'],
          ['52週MD', '2つの大きなシーズンではなく、多くの日本の小売業が使う週単位のMD計画。']],
        pitfalls: ['仕入れで予算を100%使い、売れ筋の追加発注の余地を残さない。',
          '3つが同時に動いているのに、1シーズンずつしか計画しない。',
          '入荷の遅れで失った定価販売の週は二度と戻らないことを忘れる。'],
        uses: ['新シーズンのクリティカルパスの暦を作る。', '仕入れのうち、どれだけを追加発注用に残すかを決める。',
          '計画データが18か月にわたる理由を、新しいITチームに説明する。'],
        interview: [{ q: 'ファッションのバイヤーが、シーズンの初めに予算の一部を残しておくのはなぜですか？',
          a: '何か月も前に発注する時点では需要が分からないからです。予算（OTB）を残しておけば、最初の予測に縛られず、シーズン中に短いリードタイムで売れ筋を追加発注できます。' }]
      }
    });
  })();

  /* ======================= 3. Business models ======================= */
  (function () {
    var st = K.stage('tfashion-c3-');
    var I = st.I;
    var nt = K.notes('business-models', [
      ['h1', '# ファッション事業の4つのやり方'],
      ['', ''],
      ['whole', '卸売ブランド：企画・調達し、店が売る'],
      ['spa', 'SPA：企画から自社店舗まで1社で'],
      ['ff', 'ファストファッション：多くの型、小ロット、数週で対応'],
      ['lux', 'ラグジュアリー：少ない数、高い価格、ブランドを守る'],
      ['', ''],
      ['h2', '# 同じ量、正反対の戦略'],
      ['iso', 'SPA 300型 × 50,000 = ファストファッション 5,000 × 3,000'],
      ['', ''],
      ['h3', '# 比較（例示の数字）'],
      ['cmp', 'リードタイム · 定価消化率 · 粗利率'],
      ['jp', '日本：SPAが強く、百貨店はブランドを入れる'],
      ['', ''],
      ['take', '→ どのモデルも答えている：どれだけを、いつ確定するか？']
    ]);
    var at = nt.at;
    /* [key, model, fictional company, styles per season, units per style, lead weeks, full-price sell-through, gross margin, tone] */
    var M = [['w', '卸売ブランド', 'Ren Brand', 400, 1500, 36, 0.55, 0.48, 'blue'],
      ['s', 'SPA', 'Sora Basics', 300, 50000, 26, 0.70, 0.50, 'green'],
      ['f', 'ファストファッション', 'Kaze Mode', 5000, 3000, 4, 0.75, 0.55, 'amber'],
      ['l', 'ラグジュアリー', 'Atelier Hoshi', 600, 300, 40, 0.85, 0.70, 'purple']];
    var TOT = M.map(function (m) { return m[3] * m[4]; });
    if (TOT[0] !== 600000 || TOT[1] !== 15000000 || TOT[2] !== 15000000 || TOT[3] !== 180000) throw new Error('business-models: data');
    var lg = Math.log10;
    var PX = function (styles) { return 70 + (lg(styles) - 2) / 2 * 380; };
    var PY = function (units) { return 320 - (lg(units) - 2) / 3 * 240; };
    var R = function (k) { return Math.max(12, Math.round(30 * Math.sqrt(TOT[k] / 15000000))); };
    var ISO = 15000000;
    var isoA = [150, ISO / 150], isoB = [10000, ISO / 10000];
    if (Math.round(isoA[1]) !== 100000) throw new Error('business-models: iso');
    var side = function (a, title, lines) { st.text(a, 'side', hd(title) + lines.map(function (l) { return li(l); }).join('')); };
    var plot = 'ax ay xl yl x0 x1 x2 y0 y1 y2 y3';
    var bub = function (ks) { return ks.split('').map(function (k) { return 'b' + k + ' n' + k; }).join(' '); };
    S.push({
      level: 'core', id: 'business-models', title: '卸売、SPA、ファストファッション、ラグジュアリー', pillar: 'モデル', file: 'business-models.md',
      tag: 'SPAとファストファッションは、正反対の戦略で<b>同じ数の服</b>を売れます。少ない型を深く、または多くの型を浅く。',
      code: nt.code,
      html:
        LL.svg(st.W('iso', 'M ' + PX(isoA[0]).toFixed(1) + ' ' + PY(isoA[1]).toFixed(1) + ' L ' + PX(isoB[0]).toFixed(1) + ' ' + PY(isoB[1]).toFixed(1), { cls: 'dashed', marker: 'none' })) +
        I('ax', 70, 320, '', { w: 380, h: 2, cls: 'tfashion-axis' }) +
        I('ay', 69, 80, '', { w: 2, h: 240, cls: 'tfashion-axisv' }) +
        I('xl', 120, 352, 'シーズンの型数（対数目盛）→', { w: 300, cls: 'tfashion-xl' }) +
        I('yl', 8, 46, '↑ 1型あたりの数量', { w: 200, cls: 'tfashion-cap' }) +
        [100, 1000, 10000].map(function (v, k) { return I('x' + k, PX(v) - 30, 326, K.n(v), { w: 60, cls: 'tfashion-tick' }); }).join('') +
        [100, 1000, 10000, 100000].map(function (v, k) { return I('y' + k, 8, PY(v) - 8, K.n(v), { w: 56, cls: 'tfashion-tick tfashion-r' }); }).join('') +
        M.map(function (m, k) {
          var r = R(k), x = PX(m[3]), y = PY(m[4]);
          return I('b' + m[0], Math.round(x - r), Math.round(y - r), '', { w: 2 * r, h: 2 * r, cls: 'tfashion-dot ' + m[8] }) +
            I('n' + m[0], Math.round(x + r + 6), Math.round(y - 18), '<b>' + m[1] + '</b><small>' + m[2] + '</small>', { w: 130, cls: 'tfashion-blab ' + m[8] });
        }).join('') +
        I('isol', 300, 70, F('1シーズン{0}点', K.n(ISO)), { w: 170, cls: 'tfashion-tag gray' }) +
        I('side', 600, 56, '', { w: 188, cls: 'card gray tfashion-side' }) +
        I('tbl', 16, 60, '<table class="tfashion-tbl"><tr><th></th>' + M.map(function (m) { return '<th class="' + m[8] + '">' + m[1] + '</th>'; }).join('') + '</tr>' +
          '<tr><td>リードタイム</td>' + M.map(function (m) { return '<td>' + F('{0}週', m[5]) + '</td>'; }).join('') + '</tr>' +
          '<tr><td>定価消化率</td>' + M.map(function (m) { return '<td>' + pct(m[6]) + '</td>'; }).join('') + '</tr>' +
          '<tr><td>粗利率</td>' + M.map(function (m) { return '<td>' + pct(m[7]) + '</td>'; }).join('') + '</tr>' +
          '<tr><td>売れ残りを持つのは</td><td>店、または返品でブランド</td><td>自社店舗</td><td>自社店舗</td><td>自社ブティック</td></tr></table>',
        { w: 568, cls: 'card gray tfashion-card' }) +
        I('jpn', 16, 286, li(F('日本ではカジュアル衣料で<b>SPA</b>モデルが強く、多くの<b>百貨店ブランド</b>は{0}で販売しています（「実践」レベルを参照）。', jp('消化仕入', 'shōka shiire', '売上仕入'))), { w: 568, cls: 'card green tfashion-card' }) +
        I('moral', 0, 392, '<span>どのモデルも1つの問いに答えている：どれだけを、いつ確定するか？</span>', { w: 800, cls: 'moral tfashion-moral' }),
      steps: [
        { line: at('h1'), say: 'ファッション企業を、<b>何型</b>作るかと<b>1型を何点</b>作るかで並べます。4つのモデルはまったく違う場所に来ます。', run: function (a) {
          side(a, '地図', ['横：品揃えの幅。', '縦：1型あたりの仕入れの深さ。']);
          st.paint(a, plot + ' side');
        }, wait: 3400 },
        { line: at('whole'), say: '<b>卸売ブランド</b>：企画・調達し、百貨店や専門店に売ります。売り場に何を並べるかは店が決めます。', run: function (a) {
          side(a, '卸売ブランド', ['年2回、コレクションを店に売る。', 'リードタイムが長く、実際の販売が見えにくい。']);
          st.paint(a, plot + ' ' + bub('w') + ' side');
        }, wait: 3800 },
        { line: at('spa'), say: '<b>SPA</b>（製造小売）：1社が企画、調達、自社店舗を持ちます。少ない型を、とても深く仕入れます。', run: function (a) {
          side(a, 'SPA', ['多くの色とサイズのベーシック。', '1型あたりの大量生産で工場価格が下がる。', '自社のPOSですべての販売が見える。']);
          st.paint(a, plot + ' ' + bub('ws') + ' side');
        }, wait: 4000 },
        { line: at('ff'), say: '<b>ファストファッション</b>：何千もの型を小ロットで。試して、売れたものを<b>数週</b>で再発注します。近くの工場からが多いです。', run: function (a) {
          side(a, 'ファストファッション', ['最初の仕入れが小さいので、予測が外れたときの損が小さい。', 'スピードが予測精度に勝つ。']);
          st.paint(a, plot + ' ' + bub('wsf') + ' side');
        }, wait: 3800 },
        { line: at('h2', 'iso'), say: F('SPAもファストファッションも1シーズン<b>{0}</b>点を作ります。300 × 50,000、または5,000 × 3,000。同じ需要への正反対の答えです。', K.n(ISO)), run: function (a) {
          side(a, '深くか、広くか', ['SPA：実績あるベーシックに大きく賭ける。', 'ファストファッション：小さな賭けを多くし、当たりを倍にする。']);
          st.paint(a, plot + ' ' + bub('wsf') + ' iso isol side');
        }, wait: 4200 },
        { line: at('lux'), say: '<b>ラグジュアリー</b>：1型あたりの数は少なく、価格はとても高く、自社ブティックで売ります。希少さと定価がブランドを守ります。', run: function (a) {
          side(a, 'ラグジュアリー', ['値下げを避ける：値引きはブランドを傷つける。', '売れ残りはファミリーセールやアウトレットへ。']);
          st.paint(a, plot + ' ' + bub('wsfl') + ' iso isol side');
        }, wait: 3800 },
        { line: at('h3', 'cmp'), say: '<b>リードタイム</b>、<b>定価消化率</b>、<b>粗利率</b>で比べます（架空の4社の例示の数字）。', run: function (a) {
          side(a, '表の読み方', ['短いリードタイム → 高い定価消化率。', '店を持つ → 売れ残りも持つ。']);
          st.paint(a, 'tbl side');
        }, wait: 4400 },
        { line: at('jp'), say: '日本ではカジュアル衣料で<b>SPA</b>モデルが強く、百貨店は多くのブランドを<b>消化仕入</b>の条件で入れています。', run: function (a) {
          side(a, '日本', ['SPAチェーン：自社店舗、自社の工場ネットワーク。', '百貨店：ブランドの販売員がいるブランドの売り場。']);
          st.paint(a, 'tbl jpn side');
        }, wait: 4000 },
        { line: at('take'), say: 'どのモデルも1つの問いへの答えです。<b>どれだけを、いつ確定するか</b>。このトラックの残りは、その賭けを扱います。', run: function (a) {
          side(a, 'まとめ', ['遅く小さく確定するか、早く大きく確定するか。', 'システムとデータはその選択に従う。']);
          st.paint(a, plot + ' ' + bub('wsfl') + ' iso isol side moral');
        }, wait: 3600 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'business-models': {
        facts: [['SPA', '製造小売：企画から自社店舗まで1社で行う。'],
          ['卸売モデル', 'ブランドが小売にコレクションを売り、小売が売り場と、多くは売れ残りのリスクを持つ。'],
          ['ファストファッション', '幅広く浅い品揃え、とても短いリードタイム、売れ筋の素早い再発注。'],
          ['垂直統合', 'チェーンのより多くの段階を持つか管理すること：企画、調達、生産、店舗。'],
          ['定価消化率', '仕入れた数のうち、値下げ前に売れた割合。']],
        pitfalls: ['近くの工場や確保した生地なしにファストファッションのスピードをまねる。コストだけが増え、スピードは得られない。',
          'SPAを「安い」と思い込む。SPAはチェーン全体を管理することを意味する。',
          'ラグジュアリーを量販のように扱って値引きし、ブランドを傷つける。'],
        uses: ['新しいブランドの運営モデルを選ぶ。', '卸売ブランドとSPAでシステムが違う理由を説明する。',
          '地図上の位置から、サプライヤーや顧客のリスクを判断する。'],
        interview: [{ q: 'SPAとファストファッションの小売業が、違う戦略で同じ量を売れるのはなぜですか？',
          a: 'SPAは少ない型を作り、それぞれをとても深く仕入れ（例：300 × 50,000）、実績あるベーシックに賭けます。ファストファッションは多くの型を小ロットで作り（5,000 × 3,000）、売れ筋を素早く再発注します。合計は同じで、リスクが違います。' }]
      }
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);
})();
