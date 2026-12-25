/* Hospitality & Hotels track: Foundations lessons (level 'core'): how a hotel makes money, owner /
 * operator / brand models, and the core KPIs (occupancy, ADR, RevPAR, GOPPAR). Also defines the small
 * stage kit (window.THOSP) that the other three level files reuse (core.js loads first).
 * Stage is 800 x 450 px. Notes panel (lang 'notes'): every notes line has a fixed key, and steps find
 * their lines by key with at(), so translations never break the lookup.
 * Every step paints its full end state (paint() shows exactly the listed items and draws exactly the
 * listed wires), so jumping lands on the same picture as playback. Every number on stage comes from the
 * fixed data below, with checks that throw if it drifts. Every class and id starts with thospitalit-.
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
    /* millions of yen with one decimal: 18600000 -> ¥18.6M */
    m: function (n) { return (n < 0 ? '−' : '') + '¥' + (Math.abs(n) / 1e6).toFixed(1) + 'M'; },
    pct: function (x, d) { return (x * 100).toFixed(d || 0) + '%'; },
    sum: function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); },
    range: function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; },
    hd: function (t) { return '<div class="hd">' + t + '</div>'; },
    li: function (html, cls) { return '<div class="thospitalit-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; },
    row: function (label, value, cls) { return '<div class="thospitalit-row' + (cls ? ' ' + cls : '') + '"><small>' + label + '</small><b>' + value + '</b></div>'; },
    jp: function (j, r, e) {
      return '<span class="thospitalit-jp">' + j + '</span> <span class="thospitalit-ro">' + r + '</span>' + (e ? ' <span class="thospitalit-en">· ' + e + '</span>' : '');
    },
    tile: function (label, value, note) { return '<small>' + label + '</small><b>' + value + '</b>' + (note ? '<i>' + note + '</i>' : ''); },
    node: function (title, sub) { return '<b>' + title + '</b>' + (sub ? '<small>' + sub + '</small>' : ''); },
    /* notes panel: pairs of [key, line]; at('key', ...) -> array of line indexes; throws on an unknown key */
    notes: function (name, pairs) {
      var keys = pairs.map(function (p) { return p[0]; });
      return {
        code: pairs.map(function (p) { return p[1]; }).join('\n'),
        at: function () {
          var out = [];
          for (var k = 0; k < arguments.length; k++) {
            var i = keys.indexOf(arguments[k]);
            if (i < 0 || !arguments[k]) throw new Error('hospitality ' + name + ': no notes line ' + arguments[k]);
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
          list(on).forEach(function (k) { if (items.indexOf(k) < 0 && wires.indexOf(k) < 0) throw new Error('hospitality ' + pre + ': unknown key ' + k); });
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
  window.THOSP = K;

  var yen = K.yen, m = K.m, pct = K.pct, sum = K.sum, range = K.range, hd = K.hd, li = K.li, row = K.row;
  var S = [];

  /* ======================= 1. How a hotel makes money ======================= */
  (function () {
    var st = K.stage('thospitalit-c1-');
    var I = st.I;
    var nt = K.notes('hotel-money', [
      ['h1', '# ホテルはどう稼ぐか'],
      ['product', '商品：ルームナイト（1 室を 1 泊）'],
      ['sold', '今夜のホテルソラ神田：120 室中 96 室が販売済み'],
      ['rev', '客室売上 = 販売客室数 × 平均客室単価'],
      ['', ''],
      ['h2', '# 3 つの部門'],
      ['depts', '客室 · 料飲（F&B） · その他（スパ、駐車場）'],
      ['margin', '客室は約 75% が利益、F&B は約 30%'],
      ['gop', 'GOP = 部門利益 − 非配賦費用'],
      ['', ''],
      ['h3', '# 腐る商品'],
      ['perish', '今夜の空室は二度と売れない'],
      ['extra', 'あと 1 室売ると：売上 +¥15,000、コストは ¥3,000 だけ'],
      ['', ''],
      ['h4', '# まとめ'],
      ['take', '固定費が高い：良い料金で客室を埋めることが利益を決める']
    ]);
    var at = nt.at;
    /* one night at Hotel Sora Kanda (fictional) */
    var ROOMS = 120, SOLD = 96, ADR = 15000, VAR_COST = 3000;
    /* departments: [name, revenue, department cost, tone] */
    var DEPT = [['客室', SOLD * ADR, 360000, 'blue'], ['料飲', 360000, 252000, 'amber'], ['その他', 100000, 50000, 'purple']];
    var UNDIST = 520000;
    var REV = sum(DEPT.map(function (d) { return d[1]; }));
    var DPROF = DEPT.map(function (d) { return d[1] - d[2]; });
    var GOP = sum(DPROF) - UNDIST;
    var LOST = (ROOMS - SOLD) * ADR, EXTRA = ADR - VAR_COST;
    if (DEPT[0][1] !== 1440000 || REV !== 1900000 || DPROF[0] !== 1080000 || DPROF[1] !== 108000 || GOP !== 718000 ||
      LOST !== 360000 || EXTRA !== 12000 || pct(SOLD / ROOMS) !== '80%') throw new Error('hotel-money: data');
    var cells = range(ROOMS).map(function (k) { return '<span' + (k < SOLD ? ' class="thospitalit-s"' : '') + '></span>'; }).join('');
    var note = function (a, html, cls) { st.text(a, 'note', li(html, cls)); };
    var grid = function (a, sold, lost) {
      a[sold ? 'add' : 'rm'](st.id('grid'), 'thospitalit-sold');
      a[lost ? 'add' : 'rm'](st.id('grid'), 'thospitalit-lost');
    };
    var depts = function (a, profit) {
      DEPT.forEach(function (d, k) {
        st.text(a, 'd' + k, profit ? K.tile(d[0] + 'の利益', yen(DPROF[k]), pct(DPROF[k] / d[1]) + ' （部門売上比）')
          : K.tile(d[0] + 'の売上', yen(d[1]), pct(d[1] / REV) + ' （全体比）'));
      });
    };
    var last = function (a, extra) {
      st.text(a, 'g2', extra ? K.tile('あと 1 室売ると', '+' + yen(EXTRA), yen(ADR) + ' の料金 − ' + yen(VAR_COST) + ' のコスト')
        : K.tile('今夜の空室', '−' + yen(LOST), (ROOMS - SOLD) + ' 室 × ' + yen(ADR)));
      st.tone(a, 'g2', extra ? 'green' : 'red');
    };
    S.push({
      level: 'core', id: 'hotel-money', title: 'ホテルはどう稼ぐか', pillar: 'ビジネス', file: 'hotel-money.md',
      tag: 'ホテルは<b>ルームナイト</b>を売ります。固定費が高く、売れなかった夜ごとに消えてしまう商品です。',
      code: nt.code,
      html:
        I('cap', 24, 44, 'ホテルソラ神田 · ' + ROOMS + ' 室', { w: 280, cls: 'thospitalit-cap' }) +
        I('grid', 24, 82, '<div class="thospitalit-grid">' + cells + '</div>', { w: 270 }) +
        I('t0', 312, 40, K.tile('販売客室数', SOLD + ' / ' + ROOMS, '稼働率 ' + pct(SOLD / ROOMS)), { w: 150, cls: 'thospitalit-tile blue' }) +
        I('t1', 472, 40, K.tile('平均客室単価（ADR）', yen(ADR), '販売 1 室あたり'), { w: 150, cls: 'thospitalit-tile gray' }) +
        I('t2', 632, 40, K.tile('客室売上', yen(DEPT[0][1]), SOLD + ' × ' + yen(ADR)), { w: 150, cls: 'thospitalit-tile blue' }) +
        DEPT.map(function (d, k) { return I('d' + k, 312 + k * 160, 128, '', { w: 150, cls: 'thospitalit-tile ' + d[3] }); }).join('') +
        I('g0', 312, 216, K.tile('非配賦費用', '−' + yen(UNDIST), '管理、販売、エネルギー'), { w: 150, cls: 'thospitalit-tile red' }) +
        I('g1', 472, 216, K.tile('GOP（営業総利益）', yen(GOP), pct(GOP / REV, 1) + ' / ' + yen(REV)), { w: 150, cls: 'thospitalit-tile green' }) +
        I('g2', 632, 216, '', { w: 150, cls: 'thospitalit-tile red' }) +
        I('note', 16, 318, '', { w: 768, cls: 'card gray thospitalit-card' }) +
        I('moral', 0, 392, '<span>固定費が高い：良い料金で 1 室多く売れば、そのほとんどが利益になる</span>', { w: 800, cls: 'moral thospitalit-moral' }),
      steps: [
        { line: at('h1', 'product'), say: 'ホテルの主な商品は<b>ルームナイト</b>、つまり 1 室を 1 泊売ることです。ホテルソラ神田には毎晩売る客室が ' + ROOMS + ' 室あります。', run: function (a) {
          note(a, '四角 1 つが 1 室です。建物、従業員、借入金のコストは、満室でもそうでなくてもかかります。');
          grid(a, false, false);
          st.paint(a, 'cap grid note');
        }, wait: 3600 },
        { line: at('sold'), say: '今夜は ' + SOLD + ' 室が売れました: <b>稼働率</b>は ' + pct(SOLD / ROOMS) + '.', run: function (a) {
          note(a, '稼働率 = 販売客室数 ÷ 販売可能客室数。数えるのは客室で、お金ではありません。');
          grid(a, true, false);
          st.paint(a, 'cap grid t0 note');
        }, wait: 3400 },
        { line: at('rev'), say: '客室売上は<b>販売客室数 × 平均客室単価</b>（ADR）です: ' + SOLD + ' × ' + yen(ADR) + ' = ' + yen(DEPT[0][1]) + '.', run: function (a) {
          note(a, '客ごとに払った料金は違います。ADR はその平均です。');
          grid(a, true, false);
          st.paint(a, 'cap grid t0 t1 t2 note');
        }, wait: 3600 },
        { line: at('h2', 'depts'), say: 'フルサービスのホテルには<b>3 つの部門</b>があります。客室の割合は ' + pct(DEPT[0][1] / REV) + ' で、今夜の売上は ' + yen(REV) + '.', run: function (a) {
          note(a, 'レストラン、バー、宴会が F&B、スパ、駐車場、ランドリーが「その他」です。多くのビジネスホテルは客室だけを売っています。');
          grid(a, true, false); depts(a, false);
          st.paint(a, 'cap grid t0 t1 t2 d0 d1 d2 note');
        }, wait: 3800 },
        { line: at('margin'), say: '自部門のコストを引くと、客室は売上の <b>' + pct(DPROF[0] / DEPT[0][1]) + '</b> が利益として残り、F&B はわずか ' + pct(DPROF[1] / DEPT[1][1]) + 'です: 食材と調理スタッフに多くのコストがかかります。', run: function (a) {
          note(a, '客室のコスト: 客室清掃、フロント、ランドリー、アメニティ、予約手数料。');
          grid(a, true, false); depts(a, true);
          st.paint(a, 'cap grid t0 t1 t2 d0 d1 d2 note');
          a.flash(st.id('d0'));
        }, wait: 3800 },
        { line: at('gop'), say: '次はどの部門にも属さない共通費用です。残りが<b>営業総利益</b>（GOP）です: ' + yen(GOP) + '.', run: function (a) {
          note(a, 'GOP は賃料、借入金、手数料、税金の前の利益で、ホテルの運営のうまさを示します。');
          grid(a, true, false); depts(a, true);
          st.paint(a, 'cap grid t0 t1 t2 d0 d1 d2 g0 g1 note');
        }, wait: 3800 },
        { line: at('h3', 'perish'), say: '空いている ' + (ROOMS - SOLD) + ' 室は<b>永久に失われます</b>: ホテルは今夜の客室を取っておいて明日売ることはできません。', run: function (a) {
          note(a, '飛行機の座席やコンサートのチケットと同じく、ルームナイトは<b>腐る</b>商品です。');
          grid(a, true, true); depts(a, true); last(a, false);
          st.paint(a, 'cap grid t0 t1 t2 d0 d1 d2 g0 g1 g2 note');
        }, wait: 3800 },
        { line: at('extra'), say: 'あと 1 室売るためのコストは約 ' + yen(VAR_COST) + ' （清掃、ランドリー、アメニティ）だけなので、利益は <b>' + yen(EXTRA) + '</b> 増えます。', run: function (a) {
          note(a, 'だからホテルは最後の数室を取りに行き、その価格設定がとても大事なのです。');
          grid(a, true, true); depts(a, true); last(a, true);
          st.paint(a, 'cap grid t0 t1 t2 d0 d1 d2 g0 g1 g2 note');
          a.flash(st.id('g2'));
        }, wait: 3800 },
        { line: at('h4', 'take'), say: 'ホテルは<b>固定費の高い</b>ビジネスです: 利益は、市場が払う最高の料金で客室を埋めることから生まれます。', run: function (a) {
          grid(a, true, true); depts(a, true); last(a, true);
          st.paint(a, 'cap grid t0 t1 t2 d0 d1 d2 g0 g1 g2 moral');
        }, wait: 3800 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'hotel-money': {
        facts: [['ルームナイト', '1 室を 1 泊販売すること。ホテルが数え、価格をつける単位です。'],
          ['部門', '客室、料飲（F&B）、その他の直営部門は、それぞれ売上とコストを持ちます。'],
          ['非配賦費用', '管理、販売・マーケティング、IT、エネルギー、保守: 1 つの部門に配賦しない共通費用。'],
          ['GOP', '営業総利益: 部門利益から非配賦費用を引いたもの。賃料、手数料、借入金、税金の前の利益です。']],
        pitfalls: ['稼働率だけでホテルを判断すること。安い料金で満室にしても、良い料金で少なめに売るより稼げないことがあります。',
          '空室でもほとんどのコストは残るので、弱い夜は売上以上に利益を傷つけることを忘れること。',
          '客室だけのビジネスホテルとフルサービスのホテルを、部門構成を見ずに総売上で比べること。'],
        uses: ['総支配人との部門別の月次損益レビュー。', 'レストランを続けるか、縮小するか、外部委託するかの判断。',
          '閑散日に受けてよい最低料金の設定。'],
        interview: [{ q: '閑散日に安い料金を受けても、なぜホテルは利益を出せるのですか？',
          a: 'ほとんどのコストは固定で、すでに払っているからです。変動費（清掃、ランドリー、アメニティ、手数料）より高く売れれば利益が増えます。ただし、その安い料金が、もっと払うはずだった客の代わりにならないことが条件です。' }]
      }
    });
  })();

  /* ======================= 2. Owner, operator, brand ======================= */
  (function () {
    var st = K.stage('thospitalit-c2-');
    var I = st.I;
    var nt = K.notes('hotel-models', [
      ['h1', '# オーナー、運営会社、ブランド'],
      ['roles', 'オーナー：建物 · 運営会社：日々の運営 · ブランド：名前、会員制度、予約システム'],
      ['', ''],
      ['h2', '# 役割の分け方は 4 通り'],
      ['own', '1. オーナー直営：1 社がすべて行う'],
      ['fr', '2. フランチャイズ：オーナーが運営し、客室売上の 8% をブランドに払う'],
      ['mc', '3. 運営委託（MC）：運営会社が売上の 3% + GOP の 10% で運営する'],
      ['ls', '4. リース：運営会社が固定賃料を払う（日本で多い）'],
      ['', ''],
      ['h3', '# リスクを負うのは誰？'],
      ['good', '好調な年：GOP ¥250M · 不調な年：GOP ¥150M'],
      ['bad', '手数料は GOP とともに減るが、固定賃料は減らない'],
      ['light', '大手ブランドは「アセットライト」：建物ではなく手数料で稼ぐ'],
      ['', ''],
      ['take', '→ 誰が稼ぎ、誰がリスクを負うかは契約を読めばわかる']
    ]);
    var at = nt.at;
    /* one hotel, two years (yen): [revenue, rooms revenue, GOP] */
    var GOOD = [700e6, 525e6, 250e6], BAD = [600e6, 450e6, 150e6];
    var FR_FEE = 0.08, MC_BASE = 0.03, MC_INC = 0.10, RENT = 180e6;
    var owner = function (y) {
      return [y[2], y[2] - FR_FEE * y[1], y[2] - MC_BASE * y[0] - MC_INC * y[2], RENT];
    };
    var OG = owner(GOOD), OB = owner(BAD);
    var LEASE_OP = [GOOD[2] - RENT, BAD[2] - RENT];
    if (OG.join() !== [250e6, 208e6, 204e6, 180e6].join() || OB.join() !== [150e6, 114e6, 117e6, 180e6].join() ||
      LEASE_OP.join() !== [70e6, -30e6].join()) throw new Error('hotel-models: data');
    var mm = function (v) { return '¥' + Math.round(v / 1e6) + 'M'; };
    /* roles: [title, what they bring, tone] */
    var ROLES = [['オーナー', '土地と建物を所有し、改装費を払う', 'purple'], ['運営会社', '従業員を雇い、毎日ホテルを運営する', 'blue'], ['ブランド', '名前、基準、会員制度、予約システム', 'green']];
    /* models: [name, who runs it, money line, tone] */
    var MODELS = [['オーナー直営', 'オーナーが自社の名前で運営', '手数料なし · 利益もリスクもすべて', 'gray'],
      ['フランチャイズ', 'オーナーがブランドの名前で運営', 'ブランド料： ' + pct(FR_FEE) + ' （客室売上比）', 'green'],
      ['運営委託', '運営会社がオーナーに代わって運営', pct(MC_BASE) + ' （売上）+ ' + pct(MC_INC) + ' （GOP）', 'blue'],
      ['リース', '運営会社が建物を借りる', '固定賃料 ' + mm(RENT) + ' / 年', 'amber']];
    var CX = function (k) { return 16 + k * 196; };
    var BASE = 300, SC = 0.4 / 1e6;
    var bars = function (which) {
      return range(4).map(function (k) { return which.map(function (w) { return 'b' + w + k + ' v' + w + k; }).join(' '); }).join(' ');
    };
    var cards = range(4).map(function (k) { return 'm' + k; });
    var note = function (a, html, cls) { st.text(a, 'note', li(html, cls)); };
    S.push({
      level: 'core', id: 'hotel-models', title: 'オーナー、運営会社、ブランド', pillar: 'ビジネス', file: 'hotel-models.md',
      tag: '目の前のホテルは、<b>所有</b>、<b>運営</b>、<b>ブランド</b>がそれぞれ別の会社かもしれません。',
      code: nt.code,
      html:
        ROLES.map(function (r, k) { return I('r' + k, 40 + k * 250, 70, hd(r[0]) + '<small>' + r[1] + '</small>', { w: 220, cls: 'card ' + r[2] + ' thospitalit-mcard' }); }).join('') +
        MODELS.map(function (md, k) {
          return I('m' + k, CX(k), 40, hd(md[0]) + '<small>' + md[1] + '</small><small><b>' + md[2] + '</b></small>', { w: 180, h: 122, cls: 'card ' + md[3] + ' thospitalit-mcard' });
        }).join('') +
        I('axis', 16, BASE, '', { w: 768, h: 2, cls: 'thospitalit-axis' }) +
        range(4).map(function (k) {
          return [['g', OG[k], 'green', 46], ['x', OB[k], 'red', 106]].map(function (b) {
            var h = Math.round(b[1] * SC), x = CX(k) + b[3];
            return I('b' + b[0] + k, x, BASE - h, '', { w: 32, h: h, cls: 'thospitalit-col ' + b[2] }) +
              I('v' + b[0] + k, x - 14, BASE - h - 18, mm(b[1]), { w: 60, cls: 'thospitalit-val' });
          }).join('');
        }).join('') +
        I('note', 16, 318, '', { w: 768, cls: 'card gray thospitalit-card' }) +
        I('moral', 0, 392, '<span>契約を読む：誰が手数料を得て、誰がリスクを負うかは契約で決まる</span>', { w: 800, cls: 'moral thospitalit-moral' }),
      steps: [
        { line: at('h1', 'roles'), say: 'どのホテルにも 3 つの役割があります: 建物の<b>オーナー</b>、運営する<b>運営会社</b>、看板の<b>ブランド</b>です。', run: function (a) {
          note(a, '小さな家族経営のホテルでは 1 人が 3 役をこなします。大手チェーンのホテルでは 3 社に分かれることがよくあります。');
          st.paint(a, 'r0 r1 r2 note');
        }, wait: 3800 },
        { line: at('h2', 'own'), say: '<b>オーナー直営</b>: オーナーが自社の名前で運営し、利益もリスクもすべて持ちます。', run: function (a) {
          note(a, '多くの旅館や独立系ホテルがこの形です。');
          st.paint(a, 'm0 note');
        }, wait: 3400 },
        { line: at('fr'), say: '<b>フランチャイズ</b>では、運営は引き続きオーナーですが、名前、基準、予約の対価として客室売上の約 ' + pct(FR_FEE) + ' をブランドに払います。', run: function (a) {
          note(a, '手数料には通常、ロイヤルティに加えて、マーケティング、予約システム、会員制度の費用が含まれます。');
          st.paint(a, 'm0 m1 note');
        }, wait: 3800 },
        { line: at('mc'), say: '<b>運営委託</b>では、運営会社がオーナーに代わってホテルを運営します: 売上に対する基本報酬に、利益に対する<b>インセンティブ報酬</b>が加わります。', run: function (a) {
          note(a, '損益は引き続きオーナーが負い、運営会社はうまく運営することで報酬を得ます。');
          st.paint(a, 'm0 m1 m2 note');
        }, wait: 3800 },
        { line: at('ls'), say: '<b>リース</b>では、運営会社が固定賃料で建物を借り、残りを受け取ります。日本ではリースが多く見られます。', run: function (a) {
          note(a, 'オーナーは安定した賃料を得て、運営会社が好不調の波を受けます。');
          st.paint(a, 'm0 m1 m2 m3 note');
        }, wait: 3800 },
        { line: at('h3', 'good'), say: '好調な年（GOP ' + mm(GOOD[2]) + '）、オーナーの手取りは <b>' + mm(OG[0]) + ', ' + mm(OG[1]) + ', ' + mm(OG[2]) + '、' + mm(OG[3]) + '</b> で、モデルによって変わります。', run: function (a) {
          note(a, '緑の棒：好調な年のオーナーの年間の手取り（賃料、借入金、税金の前）。');
          st.paint(a, 'm0 m1 m2 m3 axis ' + bars(['g']) + ' note');
        }, wait: 4000 },
        { line: at('bad'), say: '不調な年（GOP ' + mm(BAD[2]) + '）、手数料は利益とともに減りますが、賃料は変わりません: リースのオーナーは引き続き ' + mm(RENT) + ' を受け取り、運営会社は <b>損失 ' + mm(-LEASE_OP[1]) + '</b>.', run: function (a) {
          note(a, '赤の棒：不調な年。手数料型ではオーナーと運営会社が減少を分け合い、リースでは運営会社がかぶります。');
          st.paint(a, 'm0 m1 m2 m3 axis ' + bars(['g', 'x']) + ' note');
        }, wait: 4400 },
        { line: at('light'), say: '大手ブランドは、所有していない何千ものホテルから手数料を得ています。この<b>アセットライト</b>モデルは少ない資本で速く成長できます。', run: function (a) {
          note(a, 'オーナー（多くは不動産ファンドや開発会社）が建物と改装の費用を払います。');
          st.paint(a, 'm0 m1 m2 m3 axis ' + bars(['g', 'x']) + ' note');
          st.mark(a, cards, 'm1 m2', 'thospitalit-on');
        }, wait: 3800 },
        { line: at('take'), say: 'どのプロジェクトでも、まず<b>誰が所有し、誰が運営し、どのブランドか</b>を確認します。それぞれ払うものも、求める数字も違います。', run: function (a) {
          st.paint(a, 'm0 m1 m2 m3 axis ' + bars(['g', 'x']) + ' moral');
          st.mark(a, cards, '', 'thospitalit-on');
        }, wait: 3800 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'hotel-models': {
        facts: [['フランチャイズ料', 'ロイヤルティに、マーケティング、予約、会員制度の費用を加えたもの。通常は客室売上に対する割合です。'],
          ['基本報酬 / インセンティブ報酬', '運営委託での報酬: 売上の小さな割合に、合意した水準を超えた利益の一部が加わります。'],
          ['リース（賃貸借）', '運営会社がオーナーに賃料（固定、または固定 + 売上の一部）を払い、利益を受け取ります。'],
          ['アセットライト', '建物を所有せず、フランチャイズや運営委託の手数料で稼ぐブランド。']],
        pitfalls: ['看板のブランドを、ホテルを運営している会社だと思い込むこと。',
          '人件費、改装費、システム費を誰が払うかを比べずに手数料だけを比べること。',
          '不調な年を試算せずに、長期の固定リースを結ぶこと。'],
        uses: ['新しいホテルの形態を選ぶ投資家。', 'ブランドの提案を比べるオーナー（手数料と、ブランドがもたらす追加売上）。',
          'IT プロジェクト: ホテルがどちら（ブランドかオーナーか）のシステムを使う必要があるかを知る。'],
        interview: [{ q: 'オーナーが客室売上の 8% をブランドに払うことを受け入れるのはなぜですか？',
          a: 'ブランドの会員、予約システム、評判で売上が手数料以上に増えれば、オーナーの利益は増えます。オーナーは見込まれる RevPAR の増加と、すべての手数料やブランド基準のコストを比べるべきです。' }]
      }
    });
  })();

  /* ======================= 3. Occupancy, ADR, RevPAR, GOPPAR ======================= */
  (function () {
    var st = K.stage('thospitalit-c3-');
    var I = st.I;
    var nt = K.notes('hotel-kpis', [
      ['h1', '# どのホテルも見る 4 つの数字'],
      ['avail', '販売可能客室数 = 客室数 × 泊数（200 × 30 = 6,000）'],
      ['occ', '稼働率 = 販売客室数 ÷ 販売可能客室数'],
      ['adr', 'ADR = 客室売上 ÷ 販売客室数'],
      ['revpar', 'RevPAR = 客室売上 ÷ 販売可能客室数 = 稼働率 × ADR'],
      ['gop', 'GOPPAR = 営業総利益 ÷ 販売可能客室数'],
      ['', ''],
      ['h2', '# 市場と比べる'],
      ['rgi', 'RevPAR インデックス = 自館の RevPAR ÷ 競合の RevPAR × 100'],
      ['', ''],
      ['take', '→ 稼働率や料金だけでは誤解する。RevPAR と GOPPAR なら誤解しない']
    ]);
    var at = nt.at;
    /* one month, two fictional 200-room hotels: [name, rooms sold, rooms revenue] */
    var ROOMS = 200, NIGHTS = 30, VAR_COST = 3000, FIXED = 30e6, COMP_REVPAR = 10000;
    var H = [['ホテルあおい', 5400, 64.8e6], ['ホテルべに', 4500, 67.5e6]];
    var AV = ROOMS * NIGHTS;
    var K4 = H.map(function (h) {
      var gop = h[2] - h[1] * VAR_COST - FIXED;
      return { occ: h[1] / AV, adr: h[2] / h[1], revpar: h[2] / AV, gop: gop, goppar: gop / AV, rgi: Math.round(h[2] / AV / COMP_REVPAR * 100) };
    });
    if (AV !== 6000 || K4[0].adr !== 12000 || K4[1].adr !== 15000 || K4[0].revpar !== 10800 || K4[1].revpar !== 11250 ||
      K4[0].gop !== 18.6e6 || K4[1].gop !== 24e6 || K4[0].goppar !== 3100 || K4[1].goppar !== 4000 || K4[0].rgi !== 108 || K4[1].rgi !== 113) throw new Error('hotel-kpis: data');
    /* rows in order: [label, value(hotel index), better: 'hi' or ''] */
    var ROWS = [
      ['販売可能客室数', function () { return K.n(AV); }, ''],
      ['販売客室数', function (k) { return K.n(H[k][1]); }, ''],
      ['稼働率', function (k) { return pct(K4[k].occ); }, 'occ'],
      ['客室売上', function (k) { return m(H[k][2]); }, ''],
      ['ADR', function (k) { return yen(K4[k].adr); }, 'adr'],
      ['RevPAR', function (k) { return yen(K4[k].revpar); }, 'revpar'],
      ['GOP（コスト差し引き後）', function (k) { return m(K4[k].gop); }, ''],
      ['GOPPAR', function (k) { return yen(K4[k].goppar); }, 'goppar'],
      ['RevPAR インデックス', function (k) { return String(K4[k].rgi); }, 'rgi']
    ];
    /* card k with the first n rows; `win` = metric key whose winner is marked */
    var card = function (a, n, win) {
      range(2).forEach(function (k) {
        var html = hd(H[k][0]) + ROWS.slice(0, n).map(function (r) {
          var other = 1 - k, mine, theirs, good = false;
          if (r[2] && r[2] === win) {
            mine = r[2] === 'rgi' ? K4[k].rgi : K4[k][r[2]]; theirs = r[2] === 'rgi' ? K4[other].rgi : K4[other][r[2]];
            good = mine > theirs;
          }
          return row(r[0], r[1](k), good ? 'thospitalit-good-row' : '');
        }).join('');
        st.text(a, 'h' + k, html);
      });
    };
    var note = function (a, html, cls) { st.text(a, 'note', li(html, cls)); };
    S.push({
      level: 'core', id: 'hotel-kpis', title: '稼働率、ADR、RevPAR、GOPPAR', pillar: 'KPI', file: 'hotel-kpis.md',
      tag: '満室のホテルが良いホテルとは限りません。<b>RevPAR</b> と <b>GOPPAR</b> で、どちらが本当に良かったかがわかります。',
      code: nt.code,
      html:
        I('h0', 24, 40, '', { w: 360, cls: 'card blue thospitalit-card thospitalit-kcard' }) +
        I('h1', 416, 40, '', { w: 360, cls: 'card purple thospitalit-card thospitalit-kcard' }) +
        I('note', 16, 318, '', { w: 768, cls: 'card gray thospitalit-card' }) +
        I('moral', 0, 392, '<span>稼働率や料金だけでは誤解する：RevPAR を比べ、次に GOPPAR を比べる</span>', { w: 800, cls: 'moral thospitalit-moral' }),
      steps: [
        { line: at('h1', 'avail'), say: '架空のホテル 2 軒、各 ' + ROOMS + ' 室、1 か月 ' + NIGHTS + '泊。どちらにも <b>' + K.n(AV) + ' ルームナイト</b>の販売枠があります。', run: function (a) {
          note(a, '販売可能客室数 = 客室数 × 泊数。修理で閉めた客室は通常除きます。');
          card(a, 1, ''); st.paint(a, 'h0 h1 note');
        }, wait: 3600 },
        { line: at('occ'), say: '<b>稼働率</b>: ' + H[0][0] + ' は客室の ' + pct(K4[0].occ) + ' を販売、 ' + H[1][0] + ' はわずか ' + pct(K4[1].occ) + '.', run: function (a) {
          note(a, '稼働率 = 販売客室数 ÷ 販売可能客室数。この数字だけなら、あおいのほうが良く見えます。');
          card(a, 3, 'occ'); st.paint(a, 'h0 h1 note');
        }, wait: 3600 },
        { line: at('adr'), say: '<b>ADR</b>（平均客室単価）は客室売上 ÷ 販売客室数です: ' + yen(K4[0].adr) + ' 対 ' + yen(K4[1].adr) + '.', run: function (a) {
          note(a, 'べには高く売り、販売客室は少なめです。どちらの戦略が良いでしょうか？');
          card(a, 5, 'adr'); st.paint(a, 'h0 h1 note');
        }, wait: 3600 },
        { line: at('revpar'), say: '<b>RevPAR</b>（販売可能客室 1 室あたり売上）は両方を合わせたもの: 稼働率 × ADR。べにの勝ちです、 ' + yen(K4[1].revpar) + ' 対 ' + yen(K4[0].revpar) + '.', run: function (a) {
          note(a, 'RevPAR = 客室売上 ÷ 販売可能客室数 = ' + pct(K4[1].occ) + ' × ' + yen(K4[1].adr) + ' （べに）。');
          card(a, 6, 'revpar'); st.paint(a, 'h0 h1 note');
          a.flash(st.id('h1'));
        }, wait: 4000 },
        { line: at('gop'), say: '稼働中の客室 1 室ごとに、清掃と備品で約 ' + yen(VAR_COST) + ' かかるので、あおいの追加の客室はコストも増やします。どちらも固定費 ' + m(FIXED) + ' を払います。', run: function (a) {
          note(a, 'GOP = 客室売上 − ' + yen(VAR_COST) + ' × 販売客室数 − ' + m(FIXED) + ' （この例では客室部門のみ）。');
          card(a, 7, ''); st.paint(a, 'h0 h1 note');
        }, wait: 4000 },
        { line: at('gop'), say: '<b>GOPPAR</b>（販売可能客室 1 室あたり GOP）は売上だけでなく利益を示します: べには ' + yen(K4[1].goppar) + ' 、あおいは ' + yen(K4[0].goppar) + ' です。', run: function (a) {
          note(a, 'オーナーや投資家が GOPPAR を見るのは、ホテルが 1 室あたり本当にいくら稼ぐかがわかるからです。');
          card(a, 8, 'goppar'); st.paint(a, 'h0 h1 note');
        }, wait: 4000 },
        { line: at('h2', 'rgi'), say: 'ホテルは近くの<b>競合セット</b>とも比べます。市場の RevPAR が ' + yen(COMP_REVPAR) + 'のとき、あおいの RevPAR インデックスは ' + K4[0].rgi + ' 、べには ' + K4[1].rgi + '.', run: function (a) {
          note(a, '100 を超える = 市場の売上の公平な取り分以上を得ている。データはベンチマークサービスから得ます。');
          card(a, 9, 'rgi'); st.paint(a, 'h0 h1 note');
        }, wait: 4000 },
        { line: at('occ', 'adr'), say: '落とし穴に注意: 安い料金で稼働率を追うと満室になっても <b>RevPAR が下がる</b>ことがあり、料金を追うとホテルが空になることがあります。', run: function (a) {
          note(a, '良いレベニューマネージャーは、毎晩、2 つのレバーを一緒に動かします。');
          card(a, 9, 'revpar'); st.paint(a, 'h0 h1 note');
        }, wait: 3800 },
        { line: at('take'), say: '<b>稼働率と ADR を一緒に</b>読み、RevPAR で判断し、GOPPAR で利益を確かめます。', run: function (a) {
          card(a, 9, 'goppar'); st.paint(a, 'h0 h1 moral');
        }, wait: 3600 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'hotel-kpis': {
        facts: [['稼働率（Occupancy）', '販売客室数 ÷ 販売可能客室数。1 泊、1 か月、1 年で計算します。'],
          ['ADR（客室単価）', '平均客室単価: 客室売上 ÷ 販売客室数。通常は税と、プランに含まれる食事を除きます。'],
          ['RevPAR', '販売可能客室 1 室あたり売上: 客室売上 ÷ 販売可能客室数、または稼働率 × ADR。'],
          ['GOPPAR / TRevPAR', '販売可能客室 1 室あたり GOP。TRevPAR は総売上（客室、F&B、その他）を販売可能客室数で割ったもの。'],
          ['RevPAR インデックス（RGI）', '自館の RevPAR ÷ 競合セットの RevPAR × 100。100 = 公平な取り分。']],
        pitfalls: ['大幅な値引きで達成した稼働率 95% を祝うこと。',
          '朝食や税の数え方が違うホテル同士で ADR を比べること。',
          '無料客室や従業員用客室を忘れること。販売に含めるかを決めて文書化しましょう。'],
        uses: ['総支配人への日次速報。', 'オーナー向け報告と予算（RevPAR と GOPPAR の目標）。',
          '競合セットとの比較による価格の判断。'],
        interview: [{ q: 'ホテル A は稼働率 90%、ADR ¥12,000。ホテル B は 75%、¥15,000。どちらが良かったですか？',
          a: '売上では B です: RevPAR は ¥11,250 対 ¥10,800。しかも B は販売客室が少ないので清掃や備品のコストも少なく、GOPPAR ではさらに B が有利でしょう。' }]
      }
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);
})();
