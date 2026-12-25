/* Sports & Fitness Business track: Foundations lessons (level 'core'): where a club's money comes from,
 * how a league shares its media money, and how a gym makes money. Also defines the small stage kit
 * (window.TSPORTSBUSI) that the other three level files reuse (core.js loads first).
 * Stage is 800 x 450 px. Notes panel (lang 'notes'): every notes line has a fixed key, and steps find
 * their lines by key with at(), so translations never break the lookup.
 * Every step paints its full end state (paint() shows exactly the listed items and draws exactly the
 * listed wires), so jumping lands on the same picture as playback. Every number on stage comes from the
 * fixed data below, with checks that throw if it drifts. Every class and id starts with tsportsbusi-.
 * People, clubs, leagues, companies and figures are fictional examples. */
(function () {
  'use strict';

  /* ---------------- kit (shared with intermediate.js, advanced.js, realworld.js) ---------------- */
  var TONES = 'gray blue green red amber purple';
  var group = function (n) { return String(Math.round(Math.abs(n))).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var K = {
    TONES: TONES,
    /* text with {0} {1} … holes, so a translation can move the numbers: f('Profit {0}', m(160)) */
    f: function (t) { var args = arguments; return String(t).replace(/\{(\d+)\}/g, function (_, i) { return args[+i + 1]; }); },
    n: function (n) { return (n < 0 ? '−' : '') + group(n); },
    yen: function (n) { return (n < 0 ? '−' : '') + '¥' + group(n); },
    /* millions of yen: 1200 -> ¥1,200M ; decimals allowed with d */
    m: function (n, d) { return (n < 0 ? '−' : '') + '¥' + (d ? Math.abs(n).toFixed(d) : group(n)) + 'M'; },
    pct: function (x, d) { return (x * 100).toFixed(d || 0) + '%'; },
    sum: function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); },
    range: function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; },
    keys: function (p, n) { var r = []; for (var k = 0; k < n; k++) r.push(p + k); return r.join(' '); },
    hd: function (t) { return '<div class="hd">' + t + '</div>'; },
    li: function (html, cls) { return '<div class="tsportsbusi-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; },
    jp: function (j, r, e) {
      return '<span class="tsportsbusi-jp">' + j + '</span> <span class="tsportsbusi-ro">' + r + '</span>' + (e ? ' <span class="tsportsbusi-en">· ' + e + '</span>' : '');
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
            if (i < 0 || !arguments[k]) throw new Error('sports-business ' + name + ': no notes line ' + arguments[k]);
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
          list(on).forEach(function (k) { if (items.indexOf(k) < 0 && wires.indexOf(k) < 0) throw new Error('sports-business ' + pre + ': unknown key ' + k); });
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
        },
        /* the right-hand explanation card (key 'side') */
        side: function (a, title, lines) {
          a.text(ids('side'), '<div class="hd">' + title + '</div>' + lines.map(function (l) { return K.li(l); }).join(''));
        }
      };
      return st;
    }
  };
  window.TSPORTSBUSI = K;

  var m = K.m, yen = K.yen, pct = K.pct, sum = K.sum, range = K.range, keys = K.keys, hd = K.hd, li = K.li;
  var S = [];

  /* ======================= 1. Where a club's money comes from ======================= */
  (function () {
    var st = K.stage('tsportsbusi-c1-');
    var I = st.I;
    var nt = K.notes('club-revenue', [
      ['h1', '# クラブのお金はどこから来るか'],
      ['four', '4つの大きな収入源、1シーズン (¥M = 百万円)'],
      ['', ''],
      ['h2', '# 4つの収入源'],
      ['media', '1. 放映権: リーグからの配分 + 自前のコンテンツ'],
      ['match', '2. 入場料・試合日収入: チケット、飲食、ホスピタリティ'],
      ['match2', '   ホーム試合数 × 観客数 × 平均チケット価格'],
      ['spon', '3. スポンサー: ユニフォーム、スタジアム、パートナー'],
      ['merch', '4. グッズ: ユニフォームや物販 (製造原価に注意!)'],
      ['', ''],
      ['h3', '# お金の行き先'],
      ['wages', '選手とスタッフの人件費: 最大の費用'],
      ['ratio', '人件費率 = 人件費 ÷ 収入'],
      ['profit', '利益 = 収入 − すべての費用'],
      ['', ''],
      ['h4', '# Kawasemi FC (架空)'],
      ['kfc', '収入 ¥4,000M · 人件費 ¥2,400M · 利益 ¥160M'],
      ['', ''],
      ['take', '→ 収入源のバランスを取り、人件費率を見る']
    ]);
    var at = nt.at;
    /* the four streams, ¥M: [name, value, tone] */
    var R = [['放映権', 1200, 'blue'], ['試合日収入', 1000, 'green'], ['スポンサー', 1400, 'purple'], ['グッズ', 400, 'amber']];
    var REV = sum(R.map(function (r) { return r[1]; }));
    /* matchday detail */
    var GAMES = 20, FANS = 12500, TICKET = 2800;
    var TICKETS_M = GAMES * FANS * TICKET / 1e6, FOOD_M = R[1][1] - TICKETS_M;
    /* costs, ¥M */
    var WAGES = 2400, OPS = 800, MERCH_COST = 240, ADMIN = 400;
    var OTHER = OPS + MERCH_COST + ADMIN, PROFIT = REV - WAGES - OTHER;
    /* what-if: +10% fans, food grows with fans too */
    var EXTRA = R[1][1] * 0.1, NEW_PROFIT = PROFIT + EXTRA;
    if (REV !== 4000 || TICKETS_M !== 700 || FOOD_M !== 300 || OTHER !== 1440 || PROFIT !== 160 ||
      WAGES / REV !== 0.6 || EXTRA !== 100 || NEW_PROFIT !== 260 || R[3][1] - MERCH_COST !== 160) throw new Error('club-revenue: data');
    var BX = 172, BY = 70, DY = 58, SC = 0.28;
    var labels = keys('l', 4), bars = keys('b', 4);
    var upto = function (n) { return labels + ' ' + range(n + 1).map(function (k) { return 'b' + k; }).join(' '); };
    /* 100% stack */
    var SW = 392, segX = [], acc = 0;
    R.forEach(function (r) { segX.push(BX + Math.round(acc * SW / REV)); acc += r[1]; });
    var segW = R.map(function (r, k) { return (k < 3 ? segX[k + 1] : BX + SW) - segX[k]; });
    var segs = keys('s', 4) + ' stl';
    var tiles = 't0 t1 t2';
    var tiles3 = function (a, profit, note) {
      st.text(a, 't2', K.tile('利益', m(profit), note));
    };
    S.push({
      level: 'core', id: 'club-revenue', title: 'クラブのお金はどこから来るか', pillar: 'ビジネス', file: 'club-revenue.md',
      tag: 'クラブは<b>放映権、試合日収入、スポンサー、グッズ</b>で稼ぎ、その大半を人件費に使います。',
      code: nt.code,
      html:
        I('cap', 24, 26, 'Kawasemi FC · 1シーズン (架空)', { w: 560, cls: 'tsportsbusi-cap' }) +
        R.map(function (r, k) {
          return I('l' + k, 24, BY + k * DY, r[0], { w: 140, h: 42, cls: 'tsportsbusi-blab' }) +
            I('b' + k, BX, BY + k * DY, K.f('<span>{0}</span>', m(r[1])), { w: Math.round(r[1] * SC), h: 42, cls: 'tsportsbusi-bar ' + r[2] });
        }).join('') +
        I('stl', 24, 310, K.node('収入', m(REV)), { w: 140, h: 48, cls: 'tsportsbusi-blab tsportsbusi-two' }) +
        R.map(function (r, k) {
          return I('s' + k, segX[k], 310, '<b>' + pct(r[1] / REV) + '</b>', { w: segW[k], h: 48, cls: 'tsportsbusi-seg ' + r[2] });
        }).join('') +
        I('t0', 24, 302, K.tile('人件費', m(WAGES), K.f('収入の {0}', pct(WAGES / REV))), { w: 176, cls: 'tsportsbusi-tile red' }) +
        I('t1', 212, 302, K.tile('その他の費用', m(OTHER), '試合運営、グッズ、事務所'), { w: 176, cls: 'tsportsbusi-tile amber' }) +
        I('t2', 400, 302, '', { w: 176, cls: 'tsportsbusi-tile green' }) +
        I('side', 606, 56, '', { w: 182, cls: 'card gray tsportsbusi-side' }) +
        I('moral', 0, 392, '<span>4つの収入と人件費: バランスと管理が利益を決める</span>', { w: 800, cls: 'moral tsportsbusi-moral' }),
      steps: [
        { line: at('h1', 'four'), say: 'プロクラブは<b>4つの大きな収入源</b>からお金を得ます。架空の中規模クラブ Kawasemi FC の1シーズンを追ってみましょう。', run: function (a) {
          st.side(a, '4つの収入源', ['放映権、試合日収入、スポンサー、グッズ。', '金額はすべて ¥M (百万円)。']);
          st.paint(a, 'cap side ' + labels);
        }, wait: 3600 },
        { line: at('media'), say: K.f('<b>放映権</b>: リーグがテレビと配信の権利を売り、お金を分配します。ここでは {0}。', m(R[0][1])), run: function (a) {
          st.side(a, '放映権', ['ほとんどはリーグ契約からの配分。', 'クラブが動かせる部分は小さい。']);
          st.paint(a, 'cap side ' + upto(0));
        }, wait: 3600 },
        { line: at('match', 'match2'), say: K.f('<b>試合日収入</b>: ホーム {0}試合 × {1}人 × {2} = チケットで {3}、さらに飲食とホスピタリティで {4}。', GAMES, K.n(FANS), yen(TICKET), m(TICKETS_M), m(FOOD_M)), run: function (a) {
          st.side(a, '試合日収入', [K.f('{0} × {1} × {2} = チケット {3}。', GAMES, K.n(FANS), yen(TICKET), m(TICKETS_M)), K.f('飲食とホスピタリティ席で {0}。', m(FOOD_M))]);
          st.paint(a, 'cap side ' + upto(1));
        }, wait: 4200 },
        { line: at('spon'), say: K.f('ここで最大の収入源は<b>スポンサー</b>です: ユニフォーム、スタジアム名、パートナー企業から {0}。', m(R[2][1])), run: function (a) {
          st.side(a, 'スポンサー', ['企業は露出とファンへの接点にお金を払う。', '日本では地元企業が主要パートナーになることが多い。']);
          st.paint(a, 'cap side ' + upto(2));
        }, wait: 3600 },
        { line: at('merch'), say: K.f('<b>グッズ</b>は {0} を生みますが、作るのにお金がかかります: 製造原価を引くと残るのは {1} だけです。', m(R[3][1]), m(R[3][1] - MERCH_COST)), run: function (a) {
          st.side(a, 'グッズ', ['ユニフォーム、マフラー、グッズ、ライセンス。', K.f('製造原価 {0}: 売上は利益ではない。', m(MERCH_COST))]);
          st.paint(a, 'cap side ' + upto(3));
        }, wait: 3800 },
        { line: at('four'), say: K.f('合計: <b>{0}</b>。どの収入源も {1} を超えず、健全なバランスです。', m(REV), pct(R[2][1] / REV)), run: function (a) {
          st.side(a, '収入構成', ['1つの収入源に頼りすぎるのはリスク。', 'スポンサーを失っても、放映権契約が悪くても、傷は小さい。']);
          st.paint(a, 'cap side ' + upto(3) + ' ' + segs);
        }, wait: 3800 },
        { line: at('h3', 'wages', 'ratio'), say: K.f('<b>人件費</b>は {0}: 人件費率は {1}。その他の費用は {2}。', m(WAGES), pct(WAGES / REV), m(OTHER)), run: function (a) {
          tiles3(a, PROFIT, pct(PROFIT / REV) + ' が収入に占める割合');
          st.side(a, '人件費率', ['人件費 ÷ 収入。', 'クラブは勝つために人件費を使う。約70%を超えると危険。']);
          st.paint(a, 'cap side ' + upto(3) + ' ' + tiles);
        }, wait: 4000 },
        { line: at('profit', 'h4', 'kfc'), say: K.f('残るのは <b>{0}</b> だけ: {1}。観客が10%増えると試合日収入が約 {2} 増え、利益は {3} になります。', m(PROFIT), pct(PROFIT / REV), m(EXTRA), m(NEW_PROFIT)), run: function (a) {
          tiles3(a, NEW_PROFIT, '観客 +10% の場合 (以前は ' + m(PROFIT) + ')');
          st.side(a, '小さなレバー', ['観客が増えても人件費は同じ。', 'だから増えた観客の分はほぼそのまま利益に。']);
          st.paint(a, 'cap side ' + upto(3) + ' ' + tiles);
          a.flash(st.id('t2'));
        }, wait: 4400 },
        { line: at('take'), say: 'クラブは<b>バランス</b>です: いくつもの収入が入り、大きな人件費が出て、その間に薄い利益が残ります。', run: function (a) {
          tiles3(a, PROFIT, pct(PROFIT / REV) + ' が収入に占める割合');
          st.side(a, 'まとめ', ['クラブが動かせる収入源を伸ばす。', '人件費を収入に見合う水準に保つ。']);
          st.paint(a, 'cap side ' + upto(3) + ' ' + tiles + ' moral');
        }, wait: 3800 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'club-revenue': {
        facts: [['放映権 (hōeiken)', 'テレビや配信パートナーからのお金。通常はリーグが売り、クラブに分配します。'],
          ['入場料収入 (Matchday revenue)', '試合日のチケット、飲食、ホスピタリティ席、駐車場。'],
          ['スポンサー収入 (Sponsorship)', 'ユニフォーム、スタジアム、パートナーの権利に対する企業からの支払い。'],
          ['人件費率', '選手とスタッフの人件費 ÷ 収入。クラブの費用で最も重要なシグナル。']],
        pitfalls: ['グッズの売上を利益と考えること: ユニフォームはデザインし、作り、発送しなければなりません。',
          '将来の放映権収入を今使うこと: 次の契約が下がったり降格したりすると大きく減ります。',
          '1社の大口スポンサーに頼ること: 撤退すると収入の大きな部分が一緒に消えます。'],
        uses: ['来シーズンのクラブ予算を作る。', 'スポンサーに、そのお金が何を支えているか説明する。',
          '収入構成と人件費率でクラブを比べる。'],
        interview: [{ q: 'クラブの収入は ¥4,000M、人件費は ¥2,400M です。健全ですか?',
          a: '人件費率60%なら、その他の費用と小さな利益の余地があります。収入構成 (1つの収入源が大きすぎないか) と、放映権収入のどれだけがリーグ残留に左右されるかも確認します。' }]
      }
    });
  })();

  /* ======================= 2. How a league shares the money ======================= */
  (function () {
    var st = K.stage('tsportsbusi-c2-');
    var I = st.I, W = st.W;
    var nt = K.notes('league-money', [
      ['h1', '# リーグはお金をどう分けるか'],
      ['chain', 'クラブ → リーグ → メディアパートナー → ファン'],
      ['spon', 'スポンサーはリーグとクラブの両方に払う'],
      ['', ''],
      ['h2', '# 一括販売'],
      ['central', 'リーグは全クラブの放映権を1つのパッケージとして売る'],
      ['deal', 'Hoshi League (架空): 1シーズン ¥10,000M'],
      ['cost', 'リーグが ¥1,200M を保持: 審判、育成、デジタル'],
      ['', ''],
      ['h3', '# 分配原資: 10クラブで ¥8,800M'],
      ['equal', '50% 均等配分: 各 ¥440M'],
      ['merit', '25% 成績配分: 最終順位による'],
      ['bcast', '25% 人気配分: 生中継の選出とファン数'],
      ['', ''],
      ['h4', '# なぜ分けるのか'],
      ['balance', '戦力均衡: 接戦は売れる'],
      ['', ''],
      ['take', '→ 首位クラブ ¥1,140M、最下位クラブ ¥600M']
    ]);
    var at = nt.at;
    var DEAL = 10000, LEAGUE_COST = 1200, POOL = DEAL - LEAGUE_COST, CLUBS = 10;
    var EQ = POOL * 0.5 / CLUBS, MERIT_POOL = POOL * 0.25, BC_POOL = POOL * 0.25;
    /* merit: weights 10..1 by final position */
    var WTS = range(CLUBS).map(function (k) { return CLUBS - k; });
    var PER_PT = MERIT_POOL / sum(WTS);
    var MERIT = WTS.map(function (w) { return w * PER_PT; });
    /* popularity share, by final position (the 9th-placed club is a big, popular club in a bad season) */
    var BC = [300, 280, 260, 240, 220, 200, 190, 180, 210, 120];
    var TOT = range(CLUBS).map(function (k) { return EQ + MERIT[k] + BC[k]; });
    if (POOL !== 8800 || EQ !== 440 || PER_PT !== 40 || sum(BC) !== BC_POOL || TOT[0] !== 1140 || TOT[9] !== 600 ||
      Math.round(TOT[0] / TOT[9] * 10) !== 19 || TOT[8] !== 730) throw new Error('league-money: data');
    /* value chain nodes */
    var N = [['クラブ', '選手、試合', 'green', 24, 70], ['リーグ', 'ルール、日程、権利', 'blue', 214, 70],
      ['メディア', 'テレビ、配信', 'purple', 404, 70], ['ファン', '観る、契約する', 'amber', 214, 222], ['スポンサー', 'ブランド、地元企業', 'gray', 404, 222]];
    var NW = 160, NH = 62;
    var cx = function (k) { return N[k][3] + NW / 2; };
    var nodes = keys('n', 5);
    var paths = [
      'M ' + (N[0][3] + NW) + ' 101 L ' + (N[1][3] - 4) + ' 101',            /* clubs -> league : rights */
      'M ' + (N[1][3] + NW) + ' 101 L ' + (N[2][3] - 4) + ' 101',            /* league -> media : package */
      'M ' + cx(2) + ' ' + (70 + NH) + ' L ' + (cx(3) + 40) + ' ' + (222 - 4), /* media -> fans */
      'M ' + (N[4][3]) + ' 240 L ' + (N[1][3] + NW - 20) + ' ' + (70 + NH + 4),  /* sponsors -> league */
      'M ' + (N[4][3]) + ' 262 C 150 300 80 220 ' + cx(0) + ' ' + (70 + NH + 4)  /* sponsors -> clubs */
    ];
    var wires = keys('w', 5);
    /* columns */
    var CX0 = 34, CDX = 56, CW = 40, BASE = 352, SC = 0.2;
    var colKeys = function (part) { return range(CLUBS).map(function (k) { return part + k; }).join(' '); };
    var EQK = colKeys('e'), MEK = colKeys('m'), BCK = colKeys('p'), POSK = colKeys('x'), TOTK = colKeys('v');
    var colHtml = range(CLUBS).map(function (k) {
      var x = CX0 + k * CDX, he = Math.round(EQ * SC), hm = Math.round(MERIT[k] * SC), hb = Math.round(BC[k] * SC);
      return I('e' + k, x, BASE - he, '', { w: CW, h: he, cls: 'tsportsbusi-col blue' }) +
        I('m' + k, x, BASE - he - hm, '', { w: CW, h: hm, cls: 'tsportsbusi-col green' }) +
        I('p' + k, x, BASE - he - hm - hb, '', { w: CW, h: hb, cls: 'tsportsbusi-col purple' }) +
        I('v' + k, x - 10, BASE - he - hm - hb - 20, K.n(TOT[k]), { w: CW + 20, cls: 'tsportsbusi-val' }) +
        I('x' + k, x - 6, BASE + 6, '#' + (k + 1), { w: CW + 12, cls: 'tsportsbusi-xl' });
    }).join('');
    var eqVal = range(CLUBS).map(function (k) {
      return I('q' + k, CX0 + k * CDX - 10, BASE - Math.round(EQ * SC) - 20, K.n(EQ), { w: CW + 20, cls: 'tsportsbusi-val' });
    }).join('');
    var EQV = colKeys('q');
    var mVal = range(CLUBS).map(function (k) {
      return I('r' + k, CX0 + k * CDX - 10, BASE - Math.round((EQ + MERIT[k]) * SC) - 20, K.n(EQ + MERIT[k]), { w: CW + 20, cls: 'tsportsbusi-val' });
    }).join('');
    var MV = colKeys('r');
    var legend = 'lg0 lg1 lg2';
    S.push({
      level: 'core', id: 'league-money', title: 'リーグはお金をどう分けるか', pillar: 'バリューチェーン', file: 'league-money.md',
      tag: 'リーグは放映権を<b>一括で</b>売り、お金を分配します。試合が接戦で、観る価値があり続けるためです。',
      code: nt.code,
      html:
        svg(paths.map(function (d, k) { return W('w' + k, d, { marker: 'm-arrow' }); }).join('')) +
        N.map(function (s, k) { return I('n' + k, s[3], s[4], K.node(s[0], s[1]), { w: NW, h: NH, cls: 'tsportsbusi-node ' + s[2] }); }).join('') +
        I('f0', 170, 58, '権利', { w: 80, cls: 'tsportsbusi-flow' }) +
        I('f1', 352, 58, '¥ 放映権料', { w: 112, cls: 'tsportsbusi-flow' }) +
        I('f2', 456, 160, '¥ 視聴料', { w: 130, cls: 'tsportsbusi-flow' }) +
        I('deal', 24, 316, K.tile('放映権契約 · 1シーズン', m(DEAL), K.f('リーグ運営に {0} を保持', m(LEAGUE_COST))), { w: 360, cls: 'tsportsbusi-tile blue' }) +
        I('cap', 24, 30, 'Hoshi League · クラブ別の放映権収入、¥M (架空)', { w: 560, cls: 'tsportsbusi-cap' }) +
        colHtml + eqVal + mVal +
        I('lg0', 24, 392, '<i class="blue"></i>均等', { w: 120, cls: 'tsportsbusi-lg' }) +
        I('lg1', 150, 392, '<i class="green"></i>成績', { w: 120, cls: 'tsportsbusi-lg' }) +
        I('lg2', 276, 392, '<i class="purple"></i>人気', { w: 160, cls: 'tsportsbusi-lg' }) +
        I('side', 606, 56, '', { w: 182, cls: 'card gray tsportsbusi-side' }) +
        I('moral', 0, 400, '<span>接戦を保つだけ分け、勝つ意欲を保つだけ報いる</span>', { w: 800, cls: 'moral tsportsbusi-moral' }),
      steps: [
        { line: at('h1', 'chain'), say: 'スポーツには<b>バリューチェーン</b>があります: クラブが試合を作り、リーグがまとめ、メディアパートナーがファンに届けます。', run: function (a) {
          st.side(a, 'バリューチェーン', ['クラブ: 選手と試合。', 'リーグ: ルール、日程、権利。', 'メディア: テレビと配信。']);
          st.paint(a, nodes + ' side w0 w1 w2');
        }, wait: 3800 },
        { line: at('spon'), say: 'お金は逆向きに流れます: ファンが視聴料を払い、メディアが<b>放映権料</b>を払い、スポンサーがリーグとクラブに払います。', run: function (a) {
          st.side(a, 'お金の流れ', ['ファン → メディア: 視聴料。', 'メディア → リーグ: 放映権料。', 'スポンサー → リーグとクラブ。']);
          st.paint(a, nodes + ' side ' + wires + ' f0 f1 f2');
        }, wait: 4000 },
        { line: at('h2', 'central', 'deal'), say: K.f('<b>一括販売</b>: リーグは全クラブの試合を1つのパッケージとして売ります。ここでは1シーズン {0}。', m(DEAL)), run: function (a) {
          st.side(a, '一括販売', ['全試合のパッケージは、10の小さな契約より価値がある。', '小さなクラブは単独では売れない。']);
          st.paint(a, nodes + ' side ' + wires + ' f0 f1 f2 deal');
          a.flash(st.id('n1'));
        }, wait: 4000 },
        { line: at('cost', 'h3'), say: K.f('リーグは運営のために {0} を保持します。残りの <b>{1}</b> が {2} クラブに配られます。', m(LEAGUE_COST), m(POOL), CLUBS), run: function (a) {
          st.side(a, 'リーグの運営', ['審判、育成プログラム、デジタル、マーケティング。', K.f('クラブへの原資: {0}。', m(POOL))]);
          st.paint(a, nodes + ' side ' + wires + ' f0 f1 f2 deal');
        }, wait: 3800 },
        { line: at('equal'), say: K.f('原資の半分は<b>均等配分</b>です: 優勝から最下位まで、全クラブに {0}。', m(EQ)), run: function (a) {
          st.side(a, '均等配分', ['原資の50%。', K.f('全クラブが {0}。', m(EQ))]);
          st.paint(a, 'cap side ' + EQK + ' ' + EQV + ' ' + POSK + ' lg0');
        }, wait: 3600 },
        { line: at('merit'), say: K.f('4分の1は最終順位による<b>成績配分</b>: 1ポイントあたり {0}、1位は {1}、10位は {2}。', m(PER_PT), m(MERIT[0]), m(MERIT[9])), run: function (a) {
          st.side(a, '成績', ['原資の25%。', K.f('1位: 10ポイント × {0}。10位: 1ポイント。', m(PER_PT))]);
          st.paint(a, 'cap side ' + EQK + ' ' + MEK + ' ' + MV + ' ' + POSK + ' lg0 lg1');
        }, wait: 4000 },
        { line: at('bcast'), say: K.f('残り4分の1は<b>人気</b>で決まります: 生中継の選出とファン数です。9位のクラブは大きく人気があるので {0} を得ます。', m(BC[8])), run: function (a) {
          st.side(a, '人気', ['原資の25%。', '視聴者を集めるクラブに報いる。', '9位: 不調のシーズンの大クラブ。']);
          st.paint(a, 'cap side ' + EQK + ' ' + MEK + ' ' + BCK + ' ' + TOTK + ' ' + POSK + ' ' + legend);
          a.flash(st.id('p8'));
        }, wait: 4200 },
        { line: at('h4', 'balance', 'take'), say: K.f('優勝は {0}、最下位は {1}: 差は約 <b>{2}×</b> だけです。分配がリーグの<b>競争力</b>を保ちます。', m(TOT[0]), m(TOT[9]), (TOT[0] / TOT[9]).toFixed(1)), run: function (a) {
          st.side(a, '戦力均衡', ['結果が読めないからファンは観る。', '均等すぎると勝つ意味がない。差が大きすぎると毎年同じ優勝。']);
          st.paint(a, 'cap side ' + EQK + ' ' + MEK + ' ' + BCK + ' ' + TOTK + ' ' + POSK + ' ' + legend);
          a.flash(st.ids('v0 v9'));
        }, wait: 4400 },
        { line: at('take'), say: 'リーグは<b>ライバル同士の協力関係</b>です: ピッチでは競い、ビジネスでは協力します。', run: function (a) {
          st.side(a, 'まとめ', ['分配の式は設計上の選択。', '小さなクラブがどこまで強くなれるかを左右する。']);
          st.paint(a, 'cap side ' + EQK + ' ' + MEK + ' ' + BCK + ' ' + TOTK + ' ' + POSK + ' moral');
        }, wait: 3800 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'league-money': {
        facts: [['一括販売', 'リーグが全クラブの放映権をまとめて売り、式に従ってお金を分けること。'],
          ['均等配分', '全クラブに同じ額。小さなクラブを守ります。'],
          ['成績配分', '最終順位によるお金。勝利に報います。'],
          ['戦力均衡', 'クラブの力がどれだけ拮抗しているか。結果が読めないことがファンを引きつけます。']],
        pitfalls: ['最大のクラブは単独で売れば稼げると考えること: ライバルがいなければ売る試合がありません。',
          '降格を無視すること: 下のリーグに落ちたクラブは、このお金の大半を一度に失います。',
          'シーズンが始まる前に、来季の成績配分をあてにすること。'],
        uses: ['分配の式を決めるリーグの理事会。', 'クラブ予算: 均等配分が安全な土台、成績配分は上積み。',
          '放送局との交渉: リーグは1シーズン分の全試合を売る。'],
        interview: [{ q: 'なぜ多くのリーグは放映権収入の半分を均等に配るのですか?',
          a: '戦力均衡を保つためです。お金が結果だけに従うと、最も裕福なクラブが最高の選手を買って毎年勝ち、裕福なクラブも含めて全員にとって商品の価値が下がります。' }]
      }
    });
    function svg(inner) { return LL.svg(inner); }
  })();

  /* ======================= 3. How a gym makes money ======================= */
  (function () {
    var st = K.stage('tsportsbusi-c3-');
    var I = st.I, W = st.W;
    var nt = K.notes('gym-model', [
      ['h1', '# ジムはどうやって稼ぐか'],
      ['model', '会員制モデル: 毎月決まった会費'],
      ['', ''],
      ['h2', '# 会員1人あたりの収入 (ARPU)'],
      ['fee', '月会費 ¥8,000 (例の価格)'],
      ['extra', '+ 追加収入 ¥1,000: パーソナルトレーニング、ドリンク、物販'],
      ['', ''],
      ['h3', '# 費用'],
      ['fixed', '固定費: 家賃、スタッフ、マシン、電気代: 月 ¥10.2M'],
      ['var', '変動費: 会員1人あたり ¥500 (タオル、カード手数料)'],
      ['', ''],
      ['h4', '# 損益分岐点'],
      ['be', '必要な会員数 = 固定費 ÷ (ARPU − 変動費)'],
      ['be2', '¥10.2M ÷ ¥8,500 = 1,200人'],
      ['', ''],
      ['h5', '# Kumo Fit (架空): 会員1,500人'],
      ['kumo', '利益は月 ¥2.55M。会員が1人増えるごとに +¥8,500'],
      ['', ''],
      ['take', '→ 固定費が高い: ジムを埋め、会員を引き留める']
    ]);
    var at = nt.at;
    var FEE = 8000, EXTRA = 1000, ARPU = FEE + EXTRA, VAR = 500, CONTRIB = ARPU - VAR;
    /* fixed costs, ¥ per month: [name, value, tone] */
    var FX = [['家賃', 3600000, 'amber'], ['スタッフ', 3000000, 'red'], ['マシン (リース)', 1400000, 'blue'], ['電気・水道', 1000000, 'gray'], ['広告、その他', 1200000, 'purple']];
    var FIXED = sum(FX.map(function (f) { return f[1]; }));
    var BE = FIXED / CONTRIB, MEMBERS = 1500;
    var REV = MEMBERS * ARPU, PROFIT = REV - MEMBERS * VAR - FIXED;
    if (FIXED !== 10200000 || CONTRIB !== 8500 || BE !== 1200 || REV !== 13500000 || PROFIT !== 2550000 || MEMBERS * FEE !== 12000000) throw new Error('gym-model: data');
    var mm = function (v) { return '¥' + (v / 1e6).toFixed(v % 100000 ? 2 : 1) + 'M'; };
    /* break-even chart: x = members 0..2000, y = ¥M 0..18 */
    var X0 = 64, Y0 = 340, XS = 0.25, YS = 14 / 1e6;
    var px = function (mem) { return X0 + mem * XS; }, py = function (v) { return Y0 - v * YS; };
    var cost = function (mem) { return FIXED + mem * VAR; };
    var P = function (x, y) { return x.toFixed(1) + ' ' + y.toFixed(1); };
    var paths = {
      ax: 'M ' + P(X0, py(18e6)) + ' L ' + P(X0, Y0) + ' L ' + P(px(2000) + 10, Y0),
      fix: 'M ' + P(px(0), py(FIXED)) + ' L ' + P(px(2000), py(FIXED)),
      tc: 'M ' + P(px(0), py(cost(0))) + ' L ' + P(px(2000), py(cost(2000))),
      rv: 'M ' + P(px(0), py(0)) + ' L ' + P(px(2000), py(2000 * ARPU)),
      be: 'M ' + P(px(BE), py(BE * ARPU)) + ' L ' + P(px(BE), Y0),
      now: 'M ' + P(px(MEMBERS), py(MEMBERS * ARPU)) + ' L ' + P(px(MEMBERS), py(cost(MEMBERS)))
    };
    var wire = function (k, cls) { return W(k, paths[k], { cls: cls, marker: 'none' }); };
    var bars = keys('fl', 5) + ' ' + keys('fb', 5);
    var BX = 196, BY = 76, BDY = 46, BSC = 100 / 1e6;
    var chart = 'ax fix tc rv xl0 xl1 xl2 yl ylr ylc ylf';
    S.push({
      level: 'core', id: 'gym-model', title: 'ジムはどうやって稼ぐか', pillar: 'フィットネス', file: 'gym-model.md',
      tag: 'ジムは<b>固定費が高く</b>、毎月安定した会費を得ます。だからすべては、何人の会員を引き留められるかにかかっています。',
      code: nt.code,
      html:
        LL.svg(wire('ax', 'tsportsbusi-axis-w') + wire('fix', 'tsportsbusi-w-amber dashed') + wire('tc', 'tsportsbusi-w-red') +
          wire('rv', 'tsportsbusi-w-green') + wire('be', 'tsportsbusi-w-gray dashed') + wire('now', 'tsportsbusi-w-purple')) +
        I('cap', 24, 26, 'Kumo Fit · 1店舗、1か月 (架空、例の価格)', { w: 570, cls: 'tsportsbusi-cap' }) +
        I('t0', 24, 70, K.tile('会員数', K.n(MEMBERS)), { w: 170, cls: 'tsportsbusi-tile gray' }) +
        I('t1', 210, 70, K.tile('月会費', yen(FEE), '例の価格'), { w: 170, cls: 'tsportsbusi-tile blue' }) +
        I('t2', 396, 70, K.tile('月の会費収入', mm(MEMBERS * FEE)), { w: 180, cls: 'tsportsbusi-tile green' }) +
        I('t3', 210, 176, K.tile('会員1人の追加収入', '+' + yen(EXTRA), 'トレーニング、ドリンク、物販'), { w: 170, cls: 'tsportsbusi-tile purple' }) +
        I('t4', 396, 176, K.tile('月の収入', mm(REV), K.f('ARPU {0}', yen(ARPU))), { w: 180, cls: 'tsportsbusi-tile green' }) +
        FX.map(function (f, k) {
          return I('fl' + k, 24, BY + k * BDY, f[0], { w: 164, h: 36, cls: 'tsportsbusi-blab' }) +
            I('fb' + k, BX, BY + k * BDY, K.f('<span>{0}</span>', mm(f[1])), { w: Math.round(f[1] * BSC), h: 36, cls: 'tsportsbusi-bar ' + f[2] });
        }).join('') +
        I('ft', 24, 318, K.tile('月の固定費', mm(FIXED), '誰も来なくても払う'), { w: 260, cls: 'tsportsbusi-tile amber' }) +
        I('vt', 300, 318, K.tile('変動費', K.f('{0} / 人', yen(VAR)), 'タオル、カード手数料、清掃'), { w: 276, cls: 'tsportsbusi-tile gray' }) +
        I('xl0', px(0) - 20, Y0 + 6, '0', { w: 40, cls: 'tsportsbusi-xl' }) +
        I('xl1', px(1000) - 30, Y0 + 6, '1,000', { w: 60, cls: 'tsportsbusi-xl' }) +
        I('xl2', px(2000) - 30, Y0 + 6, '2,000人', { w: 110, cls: 'tsportsbusi-xl' }) +
        I('yl', 4, py(18e6) - 8, '¥M', { w: 54, cls: 'tsportsbusi-xl' }) +
        I('ylr', px(2000) - 150, py(2000 * ARPU) + 4, '収入', { w: 120, cls: 'tsportsbusi-ln green' }) +
        I('ylc', px(2000) - 150, py(cost(2000)) - 22, '総費用', { w: 120, cls: 'tsportsbusi-ln red' }) +
        I('ylf', px(2000) - 150, py(FIXED) + 6, '固定費', { w: 120, cls: 'tsportsbusi-ln amber' }) +
        I('bel', px(BE) - 150, Y0 - 44, K.f('損益分岐 {0}', K.n(BE)), { w: 140, cls: 'tsportsbusi-tag gray' }) +
        I('nowl', px(MEMBERS) + 8, py(MEMBERS * ARPU) - 4, K.f('利益 {0}', mm(PROFIT)), { w: 130, cls: 'tsportsbusi-tag purple' }) +
        I('side', 606, 56, '', { w: 182, cls: 'card gray tsportsbusi-side' }) +
        I('moral', 0, 392, '<span>固定費は毎月来る: 会員がそれを支える</span>', { w: 800, cls: 'moral tsportsbusi-moral' }),
      steps: [
        { line: at('h1', 'model'), say: 'ジムは<b>会員権</b>を売ります: 会員が毎日来ても一度も来なくても、毎月決まった会費です。', run: function (a) {
          st.side(a, '会員制モデル', ['安定して予測しやすい収入。', 'あまり来ない会員も払い続ける。']);
          st.paint(a, 'cap side t0');
        }, wait: 3600 },
        { line: at('h2', 'fee'), say: K.f('{0}人 × {1} = 毎月 <b>{2}</b> の会費。', K.n(MEMBERS), yen(FEE), mm(MEMBERS * FEE)), run: function (a) {
          st.side(a, '会費', ['収入の中心。', 'ここでの価格は例です。']);
          st.paint(a, 'cap side t0 t1 t2');
        }, wait: 3600 },
        { line: at('extra'), say: K.f('追加収入は会員1人あたり {0}。会員1人あたりの収入 (<b>ARPU</b>) は {1} で、月 {2} になります。', yen(EXTRA), yen(ARPU), mm(REV)), run: function (a) {
          st.side(a, 'ARPU', ['1人あたり平均収入: 全収入 ÷ 会員数。', '一番大きな追加収入はパーソナルトレーニング。']);
          st.paint(a, 'cap side t0 t1 t2 t3 t4');
        }, wait: 3800 },
        { line: at('h3', 'fixed'), say: K.f('費用の大半は<b>固定費</b>です: 家賃、スタッフ、マシンのリース、電気代。合計で月 {0}。', mm(FIXED)), run: function (a) {
          st.side(a, '固定費', ['会員が減っても小さくならない。', '最大のものは家賃。']);
          st.paint(a, 'cap side ' + bars + ' ft');
        }, wait: 3800 },
        { line: at('var'), say: K.f('<b>変動費</b>はごく一部です: タオル、カード手数料、清掃で会員1人あたり約 {0}。', yen(VAR)), run: function (a) {
          st.side(a, '変動費', ['会員が増えるごとに増える。', K.f('会員1人で {0} − {1} = {2} の貢献。', yen(ARPU), yen(VAR), yen(CONTRIB))]);
          st.paint(a, 'cap side ' + bars + ' ft vt');
        }, wait: 3800 },
        { line: at('h4', 'be', 'be2'), say: K.f('会員1人の貢献は {0}。固定費をまかなうだけで <b>{1}人</b>の会員が必要です。', yen(CONTRIB), K.n(BE)), run: function (a) {
          st.side(a, '損益分岐点', [K.f('{0} ÷ {1} = {2}人。', mm(FIXED), yen(CONTRIB), K.n(BE)), 'これを下回ると毎月赤字。']);
          st.paint(a, 'cap side ' + chart + ' be bel');
        }, wait: 4200 },
        { line: at('h5', 'kumo'), say: K.f('会員 {0}人なら、利益は月 <b>{1}</b>。損益分岐を超える会員1人ごとに {2} 増えます。', K.n(MEMBERS), mm(PROFIT), yen(CONTRIB)), run: function (a) {
          st.side(a, '今の Kumo Fit', [K.f('損益分岐を {0}人上回る。', K.n(MEMBERS - BE)), K.n(MEMBERS - BE) + ' × ' + yen(CONTRIB) + ' = ' + mm(PROFIT) + '.']);
          st.paint(a, 'cap side ' + chart + ' be bel now nowl');
        }, wait: 4200 },
        { line: at('be'), say: '逆に言えば、<b>300人</b>を失うとジムの利益はゼロに戻ります。会員を引き留めることは、新しく獲得するのと同じくらい大切です。', run: function (a) {
          st.side(a, '営業レバレッジ', ['固定費が高いと利益は大きく振れる。', '次のレベル: 退会率、会員がやめる割合。']);
          st.paint(a, 'cap side ' + chart + ' be bel now nowl');
          a.flash(st.id('bel'));
        }, wait: 4200 },
        { line: at('take'), say: 'ジムは<b>固定費型のビジネス</b>です: 利益は損益分岐を超えた会員から生まれ、その会員を引き留めることで続きます。', run: function (a) {
          st.side(a, 'まとめ', ['損益分岐の会員数を知る。', '会員を獲得し、引き留める。']);
          st.paint(a, 'cap side ' + chart + ' be bel now nowl moral');
        }, wait: 3800 }
      ]
    });
    if (MEMBERS - BE !== 300) throw new Error('gym-model: margin of safety');
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'gym-model': {
        facts: [['会員制 (Membership)', '会員は利用のために決まった月会費 (tsuki kaihi) を払います。'],
          ['ARPU', '1人あたり平均収入: 会費と追加収入を、会員1人・1か月あたりで見たもの。'],
          ['会員1人あたりの貢献', 'ARPU から変動費を引いたもの。会員1人が固定費の回収にどれだけ貢献するか。'],
          ['損益分岐の会員数', '固定費 ÷ 会員1人あたりの貢献。']],
        pitfalls: ['満員を前提に費用を組んだのに、会員の集まりが遅いままオープンすること。',
          '入会金を安定収入と数えること: 入るのは一度だけです。',
          '新しい損益分岐を確かめずに、会員を増やすため値下げすること。'],
        uses: ['新店舗の場所選び: 家賃が損益分岐を決める。', '新しいプランの価格設定 (オフピーク、家族、学生)。',
          'エリアマネージャーとの月次の店舗損益レビュー。'],
        interview: [{ q: 'ジムの固定費は月 ¥10.2M、変動費を引いた会員1人あたりの貢献は ¥8,500 です。何人の会員が必要ですか?',
          a: '¥10.2M ÷ ¥8,500 = 1,200人で損益分岐です。次に、その店舗がそこに届くまでの期間と、会員がやめる速さを確認します。' }]
      }
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);
})();
