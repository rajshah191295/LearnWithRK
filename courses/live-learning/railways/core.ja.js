/* Transportation & Railways track: Foundations lessons (level 'core'): how a railway makes money (fares plus
 * real estate and retail), the value chain from track to ticket, and ridership, peaks and crowding.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; steps find their note lines by fixed keys
 * (notes().at), so the Japanese copy stays aligned. Every step paints its full end state (kit().paint shows
 * exactly the listed items), so a deep link lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples. CSS: core.css (every class and id starts with trailways-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var sum = function (r) { return r.reduce(function (s, v) { return s + v; }, 0); };
  var num = function (n) { return Math.round(n).toLocaleString('en-US'); };
  var bn = function (n) { return '¥' + n + 'bn'; };
  var pct = function (a, b) { return Math.round(100 * a / b); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h) { return '<div class="trailways-li">' + h + '</div>'; };
  /* notes panel: rows are [key, text]; at('key', ...) -> 0-indexed line numbers, found by fixed key (survives translation) */
  var notes = function (name, rows) {
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var hit = -1;
          for (var j = 0; j < rows.length; j++) if (rows[j][0] === arguments[k]) { hit = j; break; }
          if (hit < 0) throw new Error(name + ': no note line ' + arguments[k]);
          out.push(hit);
        }
        return out;
      }
    };
  };
  /* one lesson's stage kit: every id is trailways-<key>-<k>; paint() shows exactly the listed keys, wires() draws exactly the listed wires */
  var kit = function (key) {
    var all = [], wl = [];
    var id = function (k) { return 'trailways-' + key + '-' + k; };
    var ids = function (on) { return on.split(/\s+/).filter(Boolean).map(id); };
    return {
      id: id,
      box: function (k, x, y, html, o) {
        o = o || {}; all.push(id(k));
        return I(id(k), x, y, html, { w: o.w, h: o.h, style: o.style, cls: (o.cls || '') + ' hidden' });
      },
      wire: function (k, d, o) { wl.push(id(k)); return wire(id(k), d, o || {}); },
      moral: function (text, y) { all.push(id('moral')); return I(id('moral'), 0, y || 400, '<span>' + text + '</span>', { w: 800, cls: 'moral trailways-moral hidden' }); },
      paint: function (a, on) {
        var keep = {}; ids(on).forEach(function (x) { keep[x] = 1; });
        var off = all.filter(function (x) { return !keep[x]; }), sh = all.filter(function (x) { return keep[x]; });
        if (off.length) a.hide(off);
        if (sh.length) a.show(sh);
      },
      wires: function (a, on) {
        var keep = {}; ids(on).forEach(function (x) { keep[x] = 1; });
        wl.forEach(function (x) { if (keep[x]) a.draw(x); else a.rm(x, 'drawn'); });
      },
      tone: function (a, k, t) { a.rm(id(k), TONES); if (t) a.add(id(k), t); },
      mark: function (a, keys, on, c) {
        var keep = {}; ids(on).forEach(function (x) { keep[x] = 1; });
        ids(keys).forEach(function (x) { if (keep[x]) a.add(x, c); else a.rm(x, c); });
      }
    };
  };
  var S = [];

  /* ======================= 1. How a railway makes money ======================= */
  var N1 = notes('rw-money', [
    ['h', '# 星野鉄道：都心へ向かう私鉄'],
    ['fare', '運賃：定期券 + 普通乗車券'],
    ['homes', '不動産：自社の沿線で住宅を建てて販売'],
    ['store', '流通：ターミナルの百貨店と商業施設'],
    ['b1', ''],
    ['h2', '# 好循環'],
    ['loop', '新線 → 住宅が売れる → 住民が毎日乗る → 店と地価が上がる'],
    ['b2', ''],
    ['h3', '# 1年間（¥十億、例の数字）'],
    ['rev', '営業収益 125：運賃 60、不動産 25、流通 30、その他 10'],
    ['profit', '営業利益 17：鉄道 9、不動産 6、流通 1.5、その他 0.5'],
    ['b3', ''],
    ['h4', '# 上りも下りも埋める'],
    ['counter', '郊外の終点側にキャンパスと公園を置き、逆方向の列車を埋めます']
  ]);
  /* Hoshino Railway, one year, ¥bn: [label, revenue, tone]; profit per segment */
  var M_REV = [['定期', 24, 'blue'], ['普通券', 36, 'blue'], ['不動産', 25, 'green'], ['流通', 30, 'purple'], ['その他', 10, 'gray']];
  var M_PRO = [['鉄道', 9, 'blue'], ['不動産', 6, 'green'], ['流通', 1.5, 'purple'], ['', 0.5, 'gray']];
  var M_RT = sum(M_REV.map(function (r) { return r[1]; })), M_FARE = M_REV[0][1] + M_REV[1][1];
  var M_PT = sum(M_PRO.map(function (r) { return r[1]; }));
  var M_STN = [['中央', 'ターミナル'], ['北', ''], ['緑', ''], ['丘', ''], ['桜', ''], ['星野の森', '終点側']];
  var M_SX = [70, 202, 334, 466, 598, 730];
  var M_OUT = [30, 70];                      /* outbound morning load, % of capacity, before / after the campus */
  if (M_RT !== 125 || M_FARE !== 60 || M_PT !== 17 || pct(M_FARE, M_RT) !== 48 || pct(9, M_PT) !== 53 ||
      pct(25, M_RT) !== 20 || pct(6, M_PT) !== 35) throw new Error('rw-money: data drifted');
  var km = kit('money');
  var mBar = function (pre, rows, y, scale, fmt) {
    var x = 20, out = '';
    rows.forEach(function (r, k) {
      var w = Math.round(r[1] * scale);
      out += km.box(pre + k, x, y, w >= 56 && r[0] ? r[0] + '<br>' + fmt(r[1]) : '', { w: w, h: 46, cls: 'trailways-seg ' + r[2] });
      x += w;
    });
    return out;
  };
  var M_MAP = 'track s0 s1 s2 s3 s4 s5 l0 l1 l2 l3 l4 l5';
  var M_REVB = 'rl r0 r1 r2 r3 r4', M_PROB = 'pl p0 p1 p2 p3';
  var M_LOOP = 'c0 c1 c2 c3';
  S.push({
    level: 'core', id: 'rw-money', title: '鉄道会社の稼ぎ方', pillar: 'ビジネス', file: 'money.md',
    tag: '鉄道は<b>移動</b>を売りますが、多くの私鉄は列車が生み出す<b>土地と店</b>からも稼ぎます。',
    code: N1.code,
    html: svg(km.wire('track', 'M 70 92 L 730 92', { cls: 'trailways-track', marker: 'none' }) +
        km.wire('a0', 'M 196 228 L 214 228', {}) + km.wire('a1', 'M 391 228 L 409 228', {}) + km.wire('a2', 'M 586 228 L 604 228', {}) +
        km.wire('a3', 'M 692 266 C 692 330 108 330 108 270', { cls: 'trailways-dash' })) +
      M_SX.map(function (x, k) {
        return km.box('s' + k, x - 9, 83, '', { w: 18, h: 18, cls: 'trailways-dot blue' }) +
          km.box('l' + k, x - 60, 108, M_STN[k][0] + (M_STN[k][1] ? '<small>' + M_STN[k][1] + '</small>' : ''), { w: 120, cls: 'trailways-stn' });
      }).join('') +
      [1, 2, 3, 4].map(function (k) { return km.box('h' + k, M_SX[k] - 40, 44, '🏠🏠', { w: 80, cls: 'trailways-home' }); }).join('') +
      km.box('store', 10, 16, '<span class="trailways-ico">🏬</span><b>ターミナル百貨店</b>', { w: 120, h: 58, cls: 'trailways-node purple' }) +
      km.box('dest', 640, 16, '<span class="trailways-ico">🎓 🎡</span><b>キャンパス + 公園</b>', { w: 150, h: 58, cls: 'trailways-node amber' }) +
      km.box('htag', 210, 6, '鉄道会社が建てて売る住宅', { w: 380, cls: 'trailways-tag green' }) +
      km.box('c0', 20, 192, '<b>新線開業</b><small>都心まで速い</small>', { w: 176, h: 72, cls: 'trailways-node blue' }) +
      km.box('c1', 215, 192, '<b>住宅が売れる</b><small>駅に近い土地</small>', { w: 176, h: 72, cls: 'trailways-node green' }) +
      km.box('c2', 410, 192, '<b>住民が乗る</b><small>毎日の通勤</small>', { w: 176, h: 72, cls: 'trailways-node blue' }) +
      km.box('c3', 605, 192, '<b>店と地価が上がる</b><small>人通り、価値の上昇</small>', { w: 176, h: 72, cls: 'trailways-node purple' }) +
      km.box('ctag', 230, 338, 'それぞれが次を支える', { w: 340, cls: 'trailways-tag gray' }) +
      km.box('rl', 20, 168, '営業収益 <b>' + bn(M_RT) + '</b> · 運賃 ' + bn(M_FARE) + ' = ' + pct(M_FARE, M_RT) + '%', { w: 600, cls: 'trailways-cap' }) +
      mBar('r', M_REV, 192, 6, bn) +
      km.box('pl', 20, 262, '営業利益 <b>' + bn(M_PT) + '</b>', { w: 600, cls: 'trailways-cap' }) +
      mBar('p', M_PRO, 286, 44, bn) +
      km.box('ptag', 110, 346, '不動産：収益の <b>' + pct(25, M_RT) + '%</b>、しかし利益の <b>' + pct(6, M_PT) + '%</b>', { w: 580, cls: 'trailways-tag green' }) +
      km.box('in', 120, 176, hd('朝、都心へ') + li('上り列車は満員：通勤客がオフィスや学校へ向かいます。'), { w: 270, cls: 'card blue trailways-card' }) +
      km.box('out', 410, 176, hd('朝、郊外へ') + li('キャンパスなし 乗車率 <b>' + M_OUT[0] + '%</b> → あり <b>' + M_OUT[1] + '%</b>'), { w: 270, cls: 'card amber trailways-card' }) +
      km.moral('運賃で列車を埋め、周りの土地と店でも稼ぐ'),
    steps: [
      { line: N1.at('h'), say: '<b>星野鉄道</b>（架空）は、郊外から都心のターミナル<b>中央</b>まで1路線を運行しています。', run: function (a) {
        km.paint(a, M_MAP); km.wires(a, 'track'); km.mark(a, 's0 s1 s2 s3 s4 s5', '', 'trailways-on');
      }, wait: 3400 },
      { line: N1.at('fare'), say: '中心となる収入は<b>運賃</b>です。毎日乗る人向けの割引された<b>定期券</b>と、それ以外の普通乗車券です。', run: function (a) {
        km.paint(a, M_MAP + ' rl r0 r1'); km.wires(a, 'track'); km.mark(a, 's0 s1 s2 s3 s4 s5', 's0 s1 s2 s3 s4 s5', 'trailways-on');
      }, wait: 3600 },
      { line: N1.at('homes'), say: '日本の多くの私鉄は自社の沿線で<b>住宅開発</b>も行ってきました。新しい家が1軒増えるごとに、何十年も乗客が増えます。', run: function (a) {
        km.paint(a, M_MAP + ' h1 h2 h3 h4 htag'); km.wires(a, 'track'); km.mark(a, 's0 s1 s2 s3 s4 s5', 's1 s2 s3 s4', 'trailways-on');
      }, wait: 3800 },
      { line: N1.at('store'), say: '乗客が集まる<b>ターミナル</b>では、鉄道会社が百貨店や駅の商業施設を運営します。', run: function (a) {
        km.paint(a, M_MAP + ' h1 h2 h3 h4 store'); km.wires(a, 'track'); km.mark(a, 's0 s1 s2 s3 s4 s5', 's0', 'trailways-on'); a.flash(km.id('store'));
      }, wait: 3600 },
      { line: N1.at('h2', 'loop'), say: 'これらは<b>好循環</b>をつくります。路線が住宅を売り、住民が乗り、乗客が買い物客になります。', run: function (a) {
        km.paint(a, M_MAP + ' h1 h2 h3 h4 store ' + M_LOOP + ' ctag'); km.wires(a, 'track a0 a1 a2 a3'); km.mark(a, 's0 s1 s2 s3 s4 s5', '', 'trailways-on');
      }, wait: 4000 },
      { line: N1.at('h3', 'rev'), say: '1年間の営業収益は<b>' + bn(M_RT) + '</b>です。運賃は<b>' + pct(M_FARE, M_RT) + '%</b>で、残りは不動産、流通、その他の事業です。', run: function (a) {
        km.paint(a, M_MAP + ' h1 h2 h3 h4 store ' + M_REVB); km.wires(a, 'track'); km.mark(a, 's0 s1 s2 s3 s4 s5', '', 'trailways-on');
      }, wait: 4000 },
      { line: N1.at('profit'), say: '利益で見ると話は変わります。不動産は利益の <b>' + pct(6, M_PT) + '%</b>を、わずか <b>' + pct(25, M_RT) + '%</b>の収益で稼いでいます。', run: function (a) {
        km.paint(a, M_MAP + ' h1 h2 h3 h4 store ' + M_REVB + ' ' + M_PROB + ' ptag'); km.wires(a, 'track'); km.mark(a, 's0 s1 s2 s3 s4 s5', '', 'trailways-on');
      }, wait: 4200 },
      { line: N1.at('h4', 'counter'), say: '朝の列車は都心<b>へ向かう</b>方向が満員で、郊外へは空いています。終点側のキャンパスと公園が<b>郊外へ向かう</b>列車も埋めます。', run: function (a) {
        km.paint(a, M_MAP + ' dest in out'); km.wires(a, 'track'); km.mark(a, 's0 s1 s2 s3 s4 s5', 's0 s5', 'trailways-on');
        a.send(km.id('s4'), km.id('s0'), '都心へ'); a.later(900, function () { a.send(km.id('s1'), km.id('s5'), 'キャンパスへ'); });
      }, wait: 4200 },
      { line: N1.at('h2', 'loop', 'profit'), say: '列車は人を運び、行き先の<b>土地と店</b>がその人たちを第二の収入に変えます。', run: function (a) {
        km.paint(a, M_MAP + ' h1 h2 h3 h4 store dest ' + M_PROB + ' moral'); km.wires(a, 'track'); km.mark(a, 's0 s1 s2 s3 s4 s5', 's0 s1 s2 s3 s4 s5', 'trailways-on');
      }, wait: 4200 }
    ]
  });

  /* ======================= 2. From track to ticket ======================= */
  var N2 = notes('rw-chain', [
    ['h', '# 線路から乗車券まで、5つの層'],
    ['infra', '1 インフラ：線路、駅、電力、信号（何十年も使う）'],
    ['stock', '2 車両：列車（これも何十年も使う）'],
    ['ops', '3 運行：ダイヤ、乗務員、指令所'],
    ['sales', '4 販売とサービス：乗車券、IC カード、駅係員'],
    ['pax', '5 乗客'],
    ['b1', ''],
    ['h2', '# 誰が何を持つか'],
    ['vi', '一体型：1社が線路を持ち、列車も走らせる（日本で一般的）'],
    ['sep', '分離型：インフラ管理者が列車運行会社から線路使用料を受け取る'],
    ['b2', ''],
    ['h3', '# 星野鉄道のコスト（鉄道のみ、¥十億）'],
    ['固定費', '線路と駅 14、減価償却 12、人件費 16、管理費 4：固定費'],
    ['var', '電力 5：列車キロに応じて増える'],
    ['margin', '走っている列車に乗客が1人増えても、コストはほぼゼロ']
  ]);
  var C_LAY = [['インフラ', '線路・駅・電力・信号', 'gray'], ['車両', '列車', 'blue'],
    ['運行', 'ダイヤ・乗務員・指令', 'amber'], ['販売とサービス', '乗車券・IC カード・係員', 'purple'], ['乗客', '運賃を払う', 'green']];
  var C_COST = [['線路と駅', 14, 'gray'], ['減価償却', 12, 'gray'], ['人件費', 16, 'gray'], ['管理費', 4, 'gray'], ['電力', 5, 'amber']];
  var C_CT = sum(C_COST.map(function (r) { return r[1]; })), C_FIX = C_CT - C_COST[4][1], C_REV = 60;
  var C_FARE = 230;                                    /* example fare of one extra rider, ¥ */
  if (C_CT !== 51 || C_FIX !== 46 || pct(C_FIX, C_CT) !== 90 || C_REV - C_CT !== 9) throw new Error('rw-chain: data drifted');
  var kc = kit('chain');
  var cLay = C_LAY.map(function (r, k) {
    return kc.box('y' + k, 40, 30 + k * 66, hd(r[0]) + '<div class="trailways-cap">' + r[1] + '</div>', { w: 330, h: 58, cls: 'card ' + r[2] + ' trailways-card' });
  }).join('');
  var C_ALL = 'y0 y1 y2 y3 y4';
  var cCost = kc.box('kl', 410, 30, hd('鉄道のコスト <b>' + bn(C_CT) + '</b> · 運賃 ' + bn(C_REV)) +
    C_COST.map(function (r, k) {
      return '<div class="field"' + (k === 4 ? ' id="' + kc.id('pw') + '" style="--c: var(--amber)"' : '') + '><i>' + r[0] + '</i><b>' + bn(r[1]) + ' · ' + (k === 4 ? '変動費' : '固定費') + '</b></div>';
    }).join(''), { w: 370, cls: 'card gray trailways-card' });
  var C_COSTS = 'kl kf';
  S.push({
    level: 'core', id: 'rw-chain', title: '線路から乗車券まで：鉄道のバリューチェーン', pillar: 'バリューチェーン', file: 'chain.md',
    tag: '鉄道は線路から乗客まで<b>5つの層</b>でできていて、コストの大部分は<b>固定費</b>です。',
    code: N2.code,
    html: cLay +
      kc.box('br', 380, 30, '<b>1社</b><small>線路を持ち、列車も走らせる</small>', { w: 160, h: 322, cls: 'trailways-node blue' }) +
      kc.box('im', 410, 30, hd('インフラ管理者') + li('線路、駅、信号を所有し保守します。'), { w: 360, cls: 'card gray trailways-card' }) +
      kc.box('op', 410, 186, hd('列車運行会社 A と B') + li('その線路で列車を走らせ、乗車券を売ります。'), { w: 360, cls: 'card blue trailways-card' }) +
      kc.box('fee', 470, 138, '線路使用料 ↑', { w: 240, cls: 'trailways-tag amber' }) +
      cCost +
      kc.box('kf', 410, 300, '固定費：<b>' + bn(C_FIX) + ' = ' + pct(C_FIX, C_CT) + '%</b>', { w: 340, cls: 'trailways-tag gray' }) +
      kc.box('m1', 410, 40, hd('走っている列車に +1 人') + li('収入 <b>+¥' + C_FARE + '</b> · コストは約 <b>¥0</b>'), { w: 370, cls: 'card green trailways-card' }) +
      kc.box('m2', 410, 120, hd('列車を +1 本') + li('電力、乗務員、線路と車両の摩耗：実際にコストがかかります。'), { w: 370, cls: 'card red trailways-card' }) +
      kc.moral('コストの大半は固定費：いま走らせている列車を埋める'),
    steps: [
      { line: N2.at('h', 'infra'), say: '一番下の層は<b>インフラ</b>です。線路、駅、電力設備、信号で、最もお金がかかり、何十年も使います。', run: function (a) {
        kc.paint(a, 'y0'); kc.mark(a, C_ALL, 'y0', 'trailways-on');
      }, wait: 3800 },
      { line: N2.at('stock'), say: 'その上を<b>車両</b>が走ります。何十年も使う前提で買うので、保有編成数は長期の賭けです。', run: function (a) {
        kc.paint(a, 'y0 y1'); kc.mark(a, C_ALL, 'y1', 'trailways-on');
      }, wait: 3600 },
      { line: N2.at('ops'), say: '<b>運行</b>は線路と車両をサービスに変えます。ダイヤ、運転士と車掌、そして指令所です。', run: function (a) {
        kc.paint(a, 'y0 y1 y2'); kc.mark(a, C_ALL, 'y2', 'trailways-on');
      }, wait: 3600 },
      { line: N2.at('sales', 'pax'), say: '<b>販売とサービス</b>が顧客と接します。運賃、IC カード、改札、駅係員です。お金が入るのはここだけです。', run: function (a) {
        kc.paint(a, C_ALL); kc.mark(a, C_ALL, 'y3 y4', 'trailways-on');
      }, wait: 3800 },
      { line: N2.at('h2', 'vi'), say: '日本の大手鉄道の多くは<b>一体型</b>です。1社が線路を持ち列車も走らせるので、すべての層をまとめて計画できます。', run: function (a) {
        kc.paint(a, C_ALL + ' br'); kc.mark(a, C_ALL, '', 'trailways-on'); kc.mark(a, 'br', 'br', 'trailways-on');
      }, wait: 4000 },
      { line: N2.at('sep'), say: '<b>分離型</b>（EU で一般的）では、インフラ管理者が線路を持ち、運行会社は<b>線路使用料</b>を払って使います。', run: function (a) {
        kc.paint(a, C_ALL + ' im op fee'); kc.mark(a, C_ALL, 'y0', 'trailways-on'); kc.mark(a, 'br', '', 'trailways-on');
      }, wait: 4200 },
      { line: N2.at('h3', '固定費'), say: '星野鉄道の鉄道事業のコストは年間<b>' + bn(C_CT) + '</b>です。線路、減価償却、人件費、管理費は乗客数が変わっても変わりません。', run: function (a) {
        kc.paint(a, C_ALL + ' ' + C_COSTS); kc.mark(a, C_ALL, '', 'trailways-on'); kc.mark(a, 'br', '', 'trailways-on');
      }, wait: 4000 },
      { line: N2.at('var'), say: '列車キロに比例して増えるのは<b>電力</b>だけです。つまりコストの<b>' + pct(C_FIX, C_CT) + '%</b>が固定費で、運賃収入 ' + bn(C_REV) + ' から残るのは ' + bn(C_REV - C_CT) + '.', run: function (a) {
        kc.paint(a, C_ALL + ' ' + C_COSTS); kc.mark(a, C_ALL, '', 'trailways-on'); a.flash(kc.id('pw'));
      }, wait: 4000 },
      { line: N2.at('margin'), say: 'つまり走っている列車に乗客が1人増えるのはほぼ<b>まるごと利益</b>ですが、列車を1本増やすと実際にコストがかかります。まず列車を埋めることです。', run: function (a) {
        kc.paint(a, C_ALL + ' m1 m2 moral'); kc.mark(a, C_ALL, 'y4', 'trailways-on');
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. Ridership, peaks and crowding ======================= */
  var N3 = notes('rw-peaks', [
    ['h', '# 最混雑区間の1時間あたり乗客数（上り）'],
    ['peak', '朝のピーク：1日で最も多くの乗客を運ぶ1時間'],
    ['b1', ''],
    ['h2', '# 混雑率'],
    ['rate', '混雑率 = 乗客数 ÷ 輸送力 × 100%'],
    ['cap', 'ピーク：24 本 × 10 両 × 1両 140 人 = 33,600'],
    ['mid', '日中：1時間 8 本、輸送力 11,200'],
    ['fleet', 'ピークが必要な列車と乗務員の数を決めます'],
    ['b2', ''],
    ['h3', '# そのほかの用語'],
    ['pass', '定期券：利用回数の 60%、運賃収入の 40%'],
    ['pkm', '人キロ = 乗客数 × 1人ひとりの乗車距離'],
    ['shift', 'オフピーク定期やポイントで一部の乗客をピークから移します']
  ]);
  var P_HR = [1200, 9000, 30000, 50400, 26000, 10800, 9000, 8500, 8200, 8400, 9000, 10500, 13000, 15000, 12000, 9000, 6500, 4200, 1800];
  var P_START = 5;                                       /* first bar = 05:00–06:00 */
  var P_PEAK = 3, P_MID = 8;                             /* 08:00 and 13:00 */
  var P_TPH = [24, 8], P_CARS = 10, P_PER = 140;
  var P_CAP = P_TPH[0] * P_CARS * P_PER, P_CAPM = P_TPH[1] * P_CARS * P_PER;
  var P_RATE = pct(P_HR[P_PEAK], P_CAP), P_RATEM = pct(P_HR[P_MID], P_CAPM);
  var P_SHIFT = 0.10, P_RATE2 = pct(P_HR[P_PEAK] * (1 - P_SHIFT), P_CAP);
  var P_TRIPS = [10, 25, 5], P_PKM = sum(P_TRIPS);
  var P_DAY = sum(P_HR);
  if (P_CAP !== 33600 || P_CAPM !== 11200 || P_RATE !== 150 || P_RATEM !== 73 || P_RATE2 !== 135 || P_PKM !== 40 ||
      P_DAY !== 242500 || pct(24, 60) !== 40) throw new Error('rw-peaks: data drifted');
  var kp = kit('peaks');
  var G_X = 70, G_Y = 340, G_W = 34, G_SC = 270 / 54000;     /* bar width, px per rider */
  var pY = function (v) { return Math.round(G_Y - v * G_SC); };
  var pBars = P_HR.map(function (v, k) {
    var h = Math.round(v * G_SC), t = k === P_PEAK ? 'red' : k === P_MID ? 'green' : 'blue';
    return kp.box('b' + k, G_X + k * G_W + 3, G_Y - h, '', { w: G_W - 6, h: h, cls: 'trailways-bar ' + t });
  }).join('');
  var pAx = [0, 4, 8, 12, 16].map(function (k) {
    var h = P_START + k;
    return kp.box('x' + k, G_X + k * G_W - 6, G_Y + 6, (h < 10 ? '0' : '') + h + ':00', { w: 48, cls: 'trailways-ax' });
  }).join('');
  var P_BARS = P_HR.map(function (v, k) { return 'b' + k; }).join(' ') + ' x0 x4 x8 x12 x16 grid ylab';
  S.push({
    level: 'core', id: 'rw-peaks', title: '乗客数、ピーク、混雑', pillar: '用語', file: 'peaks.md',
    tag: '朝の1時間が鉄道の規模を決めます。<b>ピーク</b>が車両数、乗務員、混雑を決めます。',
    code: N3.code,
    html: kp.box('grid', G_X, 60, '', { w: P_HR.length * G_W, h: G_Y - 60, cls: 'trailways-grid' }) +
      kp.box('ylab', 14, 26, '1時間あたり乗客数、上り、最混雑区間 · 星野線', { w: 700, cls: 'trailways-cap' }) +
      pBars + pAx +
      kp.box('capl', G_X, pY(P_CAP), '', { w: P_HR.length * G_W, cls: 'trailways-line red' }) +
      kp.box('capt', 300, pY(P_CAP) - 24, 'ピーク輸送力 ' + num(P_CAP), { w: 250, cls: 'trailways-cap trailways-r' }) +
      kp.box('capm', G_X + 5 * G_W, pY(P_CAPM), '', { w: 7 * G_W, cls: 'trailways-line green' }) +
      kp.box('capmt', G_X + 3 * G_W, pY(P_CAPM) - 24, '日中輸送力 ' + num(P_CAPM), { w: 11 * G_W, cls: 'trailways-cap trailways-c' }) +
      kp.box('pk', 40, 50, 'ピーク時 <b>' + num(P_HR[P_PEAK]) + '</b> 人', { w: 240, cls: 'trailways-tag red' }) +
      kp.box('rt', 300, 50, '混雑率 <b>' + P_RATE + '%</b>', { w: 210, cls: 'trailways-tag red' }) +
      kp.box('rtm', 530, 50, '日中 <b>' + P_RATEM + '%</b>', { w: 210, cls: 'trailways-tag green' }) +
      kp.box('fl', 420, 100, hd('1時間あたりの本数') + '<div class="field"><i>ピーク</i><b>' + P_TPH[0] + '</b></div><div class="field"><i>日中</i><b>' + P_TPH[1] + '</b></div>' +
        li('ピーク時の列車の3本に2本は、日中は車両基地で待機します。'), { w: 330, cls: 'card amber trailways-card' }) +
      kp.box('ps', 420, 100, hd('定期券') + '<div class="field"><i>利用回数の割合</i><b>60%</b></div><div class="field"><i>運賃収入の割合</i><b>' + pct(24, 60) + '%</b></div>' +
        li('定期券は毎日乗る人への大きな割引です。'), { w: 340, cls: 'card blue trailways-card' }) +
      kp.box('pk2', 420, 100, hd('人キロ') + P_TRIPS.map(function (d, k) { return '<div class="field"><i>乗客 ' + (k + 1) + '</i><b>' + d + ' km</b></div>'; }).join('') +
        '<div class="field"><i>合計</i><b>' + P_PKM + ' 人キロ</b></div>', { w: 340, cls: 'card purple trailways-card' }) +
      kp.box('sh', 300, 50, 'ピーク外へ ' + Math.round(P_SHIFT * 100) + '% 移す → <b>' + P_RATE2 + '%</b>', { w: 330, cls: 'trailways-tag green' }) +
      kp.moral('ピークが鉄道の規模を決める'),
    steps: [
      { line: N3.at('h'), say: '路線の最混雑地点で、都心へ向かう乗客を<b>1時間ごと</b>に数えます。1日の形はとても不均一です。', run: function (a) {
        kp.paint(a, P_BARS);
      }, wait: 3600 },
      { line: N3.at('peak'), say: '<b>朝のピーク</b>の1時間は<b>' + num(P_HR[P_PEAK]) + '</b>人を運び、日中の約6倍です。', run: function (a) {
        kp.paint(a, P_BARS + ' pk'); a.flash(kp.id('b' + P_PEAK));
      }, wait: 3600 },
      { line: N3.at('h2', 'rate', 'cap'), say: 'ピーク時の輸送力： ' + P_TPH[0] + ' 本 × ' + P_CARS + ' 両 × ' + P_PER + ' 人 = <b>' + num(P_CAP) + '</b>。乗客数 ÷ 輸送力で<b>混雑率</b>は ' + P_RATE + '%.', run: function (a) {
        kp.paint(a, P_BARS + ' pk capl capt rt');
      }, wait: 4400 },
      { line: N3.at('mid'), say: '日中は1時間に<b>' + P_TPH[1] + ' 本</b>です。乗客 ' + num(P_HR[P_MID]) + ' 人では輸送力の <b>' + P_RATEM + '%</b>しか埋まりません。', run: function (a) {
        kp.paint(a, P_BARS + ' capl capt rt capm capmt rtm'); a.flash(kp.id('b' + P_MID));
      }, wait: 4000 },
      { line: N3.at('fleet'), say: '車両、車両基地、乗務員は<b>ピーク</b>に合わせる必要があります。それ以外の時間、その大半は待機しています。', run: function (a) {
        kp.paint(a, P_BARS + ' fl');
      }, wait: 3800 },
      { line: N3.at('h3', 'pass'), say: '<b>定期券</b>は割引されていて、ここでは利用回数の 60% を占めても運賃収入は<b>' + pct(24, 60) + '%</b>だけです。通勤費は通常、勤務先が負担します。', run: function (a) {
        kp.paint(a, P_BARS + ' ps');
      }, wait: 4000 },
      { line: N3.at('pkm'), say: '<b>人キロ</b>は各乗車を距離で重み付けします。10 km、25 km、5 km 乗る3人で<b>' + P_PKM + ' 人キロ</b>です。', run: function (a) {
        kp.paint(a, P_BARS + ' pk2');
      }, wait: 3800 },
      { line: N3.at('shift'), say: '東京の一部の鉄道は<b>オフピーク定期券</b>を販売しています。ピークの乗客の ' + Math.round(P_SHIFT * 100) + '% が移れば、混雑率は ' + P_RATE + '% から <b>' + P_RATE2 + '%</b>.', run: function (a) {
        kp.paint(a, P_BARS + ' capl capt sh');
      }, wait: 4200 },
      { line: N3.at('fleet', 'shift'), say: '鉄道の大きな判断はすべて<b>ピーク</b>から始まります。買う列車、雇う乗務員、乗客が感じる混雑です。', run: function (a) {
        kp.paint(a, P_BARS + ' capl capt rt moral');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'rw-money': {
      facts: [
        ['運輸収入', '定期券と普通乗車券からの収入。どの鉄道にとっても基盤です。'],
        ['定期券', '決まった区間と期間の割引乗車券。日本では通勤費は通常、勤務先が負担します。'],
        ['鉄道以外の事業', '鉄道グループが営む不動産、流通、ホテル、バス、レジャー。'],
        ['私鉄のビジネスモデル', '路線を敷き、沿線に住宅を開発し、ターミナルに百貨店、終点側に行楽地を置く。'],
        ['営業利益', '営業収益から営業費用を引いたもの（セグメント別）。グループが本当に稼いでいる場所がわかります。']
      ],
      pitfalls: [
        '鉄道グループを運輸収入だけで判断する：鉄道以外の事業が利益の大きな割合を稼ぐことがあります。',
        '不動産が路線に依存していることを忘れる：サービスが悪くなれば沿線の地価も下がります。',
        '上り方向の需要だけで計画する：逆方向に人を呼ぶものがなければ、列車は空で戻ります。'
      ],
      uses: [
        '鉄道グループは駅、住宅、商業施設の場所をまとめて決めます。',
        'コンサルタントはセグメント情報を読み、乗客減少にどれだけ影響を受けるかを見ます。',
        '自治体は鉄道会社と組んで駅周辺の開発（公共交通指向型開発）を進めます。'
      ],
      interview: [
        { q: '日本の私鉄が百貨店や住宅を持つのはなぜですか？', a: '路線が土地と買い物の需要を生み、住民と買い物客が乗客を生みます。両方を持てば、路線が生んだ価値を取り込めます。' },
        { q: '営業収益 ¥1,250億、運賃 ¥600億。これは鉄道会社ですか？', a: '鉄道グループです。運賃は収益の 48% ですが、利益では不動産と流通が重要なので、収益だけでなくセグメント利益を見ます。' }
      ]
    },
    'rw-chain': {
      facts: [
        ['インフラ', '線路、駅、電力設備、信号。長く使い、固定費が大きい。'],
        ['車両', '列車と車両。何十年も使う前提で購入。'],
        ['上下一体', '1社が線路を持ち列車も走らせる。日本の鉄道で一般的。'],
        ['上下分離（欧州型）', 'インフラ管理者が線路を持ち、運行会社が線路使用料を払う（EU モデル）。'],
        ['上下分離', '日本では、地方路線の線路を公的機関が持ち、事業者が列車を走らせる形。']
      ],
      pitfalls: [
        '乗客1人が安いから列車1本も安いと考える：列車には電力、乗務員、保守が必要です。',
        '固定費を減らすために保守を削る：後で徐行、故障、遅延としてコストが戻ってきます。',
        '減価償却を無視する：新しい車両や信号は購入後も何年もコストがかかります。'
      ],
      uses: [
        '新駅や新車両の事業計画では、コストを固定費と変動費に分けます。',
        '複数の事業者が同じ線路を使う場合、線路使用料を交渉します。',
        '地方路線を残すため、自治体が線路を引き取ります。'
      ],
      interview: [
        { q: '乗客が多いと鉄道が儲かり、少ないと苦しいのはなぜですか？', a: 'コストの大半が固定費（線路、人件費、減価償却）だからです。乗客が多ければ多くの運賃で分担でき、少なければ同じコストを少ない運賃で負担します。' },
        { q: '線路使用料は何の費用をまかないますか？', a: '運行会社が使う線路、信号、駅をインフラ管理者が保守・運営する費用です。' }
      ]
    },
    'rw-peaks': {
      facts: [
        ['ピーク時間', '最混雑区間の1日で最も混む1時間。車両数と輸送力を決めます。'],
        ['混雑率', '乗客数 ÷ 輸送力 × 100%。100% は定員いっぱいの状態です。'],
        ['輸送力', '1時間あたり本数 × 1列車の両数 × 1両の定員。'],
        ['人キロ', '乗客数 × 乗車距離。輸送量の標準的な指標です。'],
        ['オフピーク定期券', 'ピーク外に使える安い定期券。需要を分散するために使います。']
      ],
      pitfalls: [
        '1日を平均する：平均では半分空いている路線でも、8時には危険なほど混むことがあります。',
        '間違った場所で測る：混雑が最も激しいのはある1区間で、たいてい都心の手前です。',
        '乗車人数だけ数えて距離を見ない：乗客数が同じ2路線でも人キロは大きく違うことがあります。'
      ],
      uses: [
        '計画担当者はピーク時間に合わせて車両数と車両基地の規模を決めます。',
        '国や事業者は混雑率を公表し、都市路線の混雑を追跡します。',
        '運賃担当はオフピーク定期やポイント制度を設計してピークをならします。'
      ],
      interview: [
        { q: 'ピークの乗客 50,400、輸送力 33,600。混雑率は？', a: '50,400 ÷ 33,600 = 150%.' },
        { q: 'ピークが高くつくのはなぜですか？', a: '1日1〜2時間のために列車を買い乗務員を雇いますが、残りの時間はその大半が遊んでいるからです。' }
      ]
    }
  });
})();
