/* Travel & Airlines track: Foundations lessons (level 'core'): the unit economics of one flight, who earns
 * what on a ticket, and how booking classes and fare rules turn one seat into many products.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; steps find their note lines by fixed keys
 * (notes().at), so the Japanese copy stays aligned. Every step paints its full end state (kit().paint shows
 * exactly the listed items), so a deep link lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples (Hoshi Air, airline code ZZ). CSS: core.css (prefix tvl-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var sum = function (r) { return r.reduce(function (s, v) { return s + v; }, 0); };
  var yen = function (n) { return '¥' + Math.round(n).toLocaleString('en-US'); };
  var num = function (n) { return Math.round(n).toLocaleString('en-US'); };
  var f = function (s) { var a = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return a[+k + 1]; }); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h, c) { return '<div class="tvl-li' + (c ? ' tvl-' + c : '') + '">' + h + '</div>'; };
  var fld = function (k, v) { return '<div class="field"><i>' + k + '</i><b>' + v + '</b></div>'; };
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
  /* one lesson's stage kit: every id is tvl-<key>-<k>; paint() shows exactly the listed keys, wires() draws exactly the listed wires */
  var kit = function (key) {
    var all = [], wl = [];
    var id = function (k) { return 'tvl-' + key + '-' + k; };
    var ids = function (on) { return on.split(/\s+/).filter(Boolean).map(id); };
    return {
      id: id,
      box: function (k, x, y, html, o) {
        o = o || {}; all.push(id(k));
        return I(id(k), x, y, html, { w: o.w, h: o.h, style: o.style, cls: (o.cls || '') + ' hidden' });
      },
      wire: function (k, d, o) { wl.push(id(k)); return wire(id(k), d, o || {}); },
      moral: function (text, y) { all.push(id('moral')); return I(id('moral'), 0, y || 398, '<span>' + text + '</span>', { w: 800, cls: 'moral tvl-moral hidden' }); },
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

  /* ======================= 1. Seats, kilometres and yield ======================= */
  var N1 = notes('ta-unit-math', [
    ['h', '# 1便を座席キロで測る'],
    ['ask', 'ASK = 座席数 × 飛行距離 km（生産したもの）'],
    ['rpk', 'RPK = 有償旅客数 × km（販売したもの）'],
    ['lf', '搭乗率 = RPK ÷ ASK'],
    ['b1', ''],
    ['h2', '# 1キロあたりのお金'],
    ['yld', 'イールド = 旅客収入 ÷ RPK'],
    ['rask', 'RASK = 収入 ÷ ASK（売れた席も空席もすべて）'],
    ['cask', 'CASK = 営業費用 ÷ ASK'],
    ['b2', ''],
    ['h3', '# 損益分岐のテスト'],
    ['pnl', '利益 = (RASK − CASK) × ASK'],
    ['be', '損益分岐搭乗率 = CASK ÷ イールド'],
    ['cut', '値下げすると損益分岐搭乗率は上がる']
  ]);
  /* Hoshi Air flight ZZ 101, Haneda -> New Chitose (Sapporo), one departure */
  var U_SEATS = 180, U_KM = 820, U_PAX = 153, U_FARE = 16400, U_CASK = 15, U_CUT = 0.9;
  var U_ASK = U_SEATS * U_KM, U_RPK = U_PAX * U_KM, U_LF = (100 * U_RPK / U_ASK).toFixed(1);
  var U_REV = U_PAX * U_FARE, U_YLD = U_REV / U_RPK, U_RASK = U_REV / U_ASK, U_COST = U_ASK * U_CASK, U_PROFIT = U_REV - U_COST;
  var U_BE = 100 * U_CASK / U_YLD, U_BEPAX = U_SEATS * U_BE / 100;
  var U_YLD2 = U_YLD * U_CUT, U_BE2 = (100 * U_CASK / U_YLD2).toFixed(1), U_BEPAX2 = Math.round(U_SEATS * U_CASK / U_YLD2);
  var U_PROFIT2 = U_PAX * U_FARE * U_CUT - U_COST;
  if (U_ASK !== 147600 || U_RPK !== 125460 || U_LF !== '85.0' || U_REV !== 2509200 || U_YLD !== 20 || U_RASK !== 17 ||
      U_COST !== 2214000 || U_PROFIT !== 295200 || U_BE !== 75 || U_BEPAX !== 135 || (U_PAX - U_BEPAX) * U_FARE !== U_PROFIT ||
      U_BE2 !== '83.3' || U_BEPAX2 !== 150 || Math.round(U_PROFIT2) !== 44280) throw new Error('ta-unit-math: data drifted');
  var ku = kit('u');
  var seatGrid = '<div class="tvl-seats">' + new Array(U_SEATS + 1).join('<i></i>') + '</div>';
  var U_PX = 1 / 10500;   /* bar scale: px per yen */
  var met = function (k, y, label, val, tone) {
    return ku.box(k, 370, y, fld(label, val), { w: 410, cls: 'card ' + tone + ' tvl-met tvl-card' });
  };
  var U_M = 'm0 m1 m2 m3 m4 m5 m6';
  var uYield = function (cut) { return '¥' + (cut ? U_YLD2 : U_YLD).toFixed(1) + ' / RPK'; };
  var uBe = function (cut) { return cut ? f('{0}% = {1} 人', U_BE2, U_BEPAX2) : f('{0}% = {1} 人', U_BE, U_BEPAX); };
  var uState = function (a, cut, cls) {
    a.text(ku.id('m3'), fld('イールド = 収入 ÷ RPK', uYield(cut)));
    a.text(ku.id('m6'), fld('損益分岐搭乗率 = CASK ÷ イールド', uBe(cut)));
    ku.mark(a, 'map', cls.indexOf('sold') >= 0 ? 'map' : '', 'tvl-sold');
    ku.mark(a, 'map', cls.indexOf('be1') >= 0 ? 'map' : '', 'tvl-be');
    ku.mark(a, 'map', cls.indexOf('be2') >= 0 ? 'map' : '', 'tvl-be2');
  };
  S.push({
    level: 'core', id: 'ta-unit-math', title: '座席、キロ、イールド', pillar: '経済性', file: 'unit-math.md',
    tag: '航空会社が売るのは<b>座席キロ</b>です。利益は、1座席キロが稼ぐ額とかかる費用の差です。',
    code: N1.code,
    html:
      ku.box('plane', 20, 24, '<b>✈ Hoshi Air ZZ 101</b> · 羽田 → 札幌 · ' + U_KM + ' km · ' + U_SEATS + ' 席', { w: 330, cls: 'tvl-tag blue' }) +
      ku.box('map', 20, 66, hd('座席表（前 → 後ろ）') + seatGrid +
        '<div class="tvl-legend">' + f('{0} 席、{1} 列', U_SEATS, U_SEATS / 6) + '</div>', { w: 330, cls: 'card gray tvl-card' }) +
      ku.box('rl', 20, 214, '収入', { w: 80, cls: 'tvl-lab tvl-r' }) +
      ku.box('rb', 108, 208, yen(U_REV), { w: Math.round(U_REV * U_PX), h: 28, cls: 'tvl-bar blue' }) +
      ku.box('cl', 20, 254, '費用', { w: 80, cls: 'tvl-lab tvl-r' }) +
      ku.box('cb', 108, 248, yen(U_COST), { w: Math.round(U_COST * U_PX), h: 28, cls: 'tvl-bar red' }) +
      ku.box('pt', 20, 296, f('利益 = ({0} − {1}) × {2} = <b>{3}</b>', '¥' + U_RASK, '¥' + U_CASK, num(U_ASK), yen(U_PROFIT)), { w: 330, cls: 'tvl-tag green' }) +
      ku.box('bt', 20, 340, f('{0}–{1} 番目の席が利益：{2} × {3} = <b>{4}</b>', U_BEPAX + 1, U_PAX, U_PAX - U_BEPAX, yen(U_FARE), yen(U_PROFIT)), { w: 330, cls: 'tvl-tag green' }) +
      ku.box('ct', 20, 296, f('運賃 −10%：損益分岐 <b>{0}%</b>（{1} 人）、利益はわずか <b>{2}</b>', U_BE2, U_BEPAX2, yen(U_PROFIT2)), { w: 330, cls: 'tvl-tag red' }) +
      met('m0', 24, 'ASK = 座席数 × km', num(U_ASK), 'blue') +
      met('m1', 72, 'RPK = 旅客数 × km', num(U_RPK), 'blue') +
      met('m2', 120, '搭乗率 = RPK ÷ ASK', U_LF + '%', 'purple') +
      met('m3', 168, 'イールド = 収入 ÷ RPK', uYield(false), 'green') +
      met('m4', 216, 'RASK = 収入 ÷ ASK', '¥' + U_RASK.toFixed(1) + ' / ASK', 'green') +
      met('m5', 264, 'CASK = 費用 ÷ ASK', '¥' + U_CASK.toFixed(1) + ' / ASK', 'red') +
      met('m6', 312, '損益分岐搭乗率 = CASK ÷ イールド', uBe(false), 'amber') +
      ku.moral('航空会社は RASK と CASK の差で生きている'),
    steps: [
      { line: N1.at('h', 'ask'), say: f('Hoshi Air（架空）は<b>{0} 席</b>で<b>{1} km</b>を飛びます。これで<b>{2} ASK</b>（有効座席キロ）を生み出します。航空会社の生産量の単位です。', U_SEATS, U_KM, num(U_ASK)), run: function (a) {
        ku.paint(a, 'plane map m0'); uState(a, false, '');
      }, wait: 4000 },
      { line: N1.at('rpk'), say: f('<b>{0} 人</b>がお金を払って {1} km を飛びました：<b>{2} RPK</b>（有償旅客キロ）です。空席は ASK を生みますが RPK は生みません。', U_PAX, U_KM, num(U_RPK)), run: function (a) {
        ku.paint(a, 'plane map m0 m1'); uState(a, false, 'sold');
      }, wait: 3800 },
      { line: N1.at('lf'), say: f('<b>搭乗率</b> = RPK ÷ ASK = <b>{0}%</b>。生産した座席キロのうち売れた割合です。', U_LF), run: function (a) {
        ku.paint(a, 'plane map m0 m1 m2'); uState(a, false, 'sold'); a.flash(ku.id('m2'));
      }, wait: 3400 },
      { line: N1.at('h2', 'yld'), say: f('旅客1人あたり平均 {0} を払ったので、収入は<b>{1}</b>です。<b>イールド</b> = 収入 ÷ RPK = 旅客キロあたり<b>¥{2}</b>。', yen(U_FARE), yen(U_REV), U_YLD.toFixed(1)), run: function (a) {
        ku.paint(a, 'plane map m0 m1 m2 m3 rl rb'); uState(a, false, 'sold');
      }, wait: 4000 },
      { line: N1.at('rask'), say: f('<b>RASK</b>は同じ収入を、売れた席も空席も含むすべての座席キロに割り振ります：<b>¥{0}</b>。イールドと搭乗率を1つの数字にまとめたものです。', U_RASK.toFixed(1)), run: function (a) {
        ku.paint(a, 'plane map m0 m1 m2 m3 m4 rl rb'); uState(a, false, 'sold'); a.flash(ku.id('m4'));
      }, wait: 3800 },
      { line: N1.at('cask'), say: f('燃料、乗員、機体、空港使用料、間接費で<b>ASKあたり ¥{0}</b>（<b>CASK</b>）かかるので、この便の費用は<b>{1}</b>です。', U_CASK, yen(U_COST)), run: function (a) {
        ku.paint(a, 'plane map m0 m1 m2 m3 m4 m5 rl rb cl cb'); uState(a, false, 'sold');
      }, wait: 3800 },
      { line: N1.at('h3', 'pnl'), say: f('利益 = (RASK − CASK) × ASK = (¥{0} − ¥{1}) × {2} = <b>{3}</b>。', U_RASK, U_CASK, num(U_ASK), yen(U_PROFIT)), run: function (a) {
        ku.paint(a, 'plane map m0 m1 m2 m3 m4 m5 rl rb cl cb pt'); uState(a, false, 'sold');
      }, wait: 3800 },
      { line: N1.at('be'), say: f('<b>損益分岐搭乗率</b> = CASK ÷ イールド = <b>{0}%</b>、つまり {1} 人です。利益を生むのは最後に売れた<b>{2} 席</b>だけです。', U_BE, U_BEPAX, U_PAX - U_BEPAX), run: function (a) {
        ku.paint(a, 'plane map m0 m1 m2 m3 m4 m5 m6 rl rb cl cb bt'); uState(a, false, 'be1'); a.flash(ku.id('m6'));
      }, wait: 4200 },
      { line: N1.at('cut'), say: f('席を埋めるため運賃を10%下げると、イールドは ¥{0} に下がり、損益分岐は<b>{1}%</b>（{2} 人）に跳ね上がります。同じ {3} 人でも利益はわずか<b>{4}</b>です。', U_YLD2.toFixed(1), U_BE2, U_BEPAX2, U_PAX, yen(U_PROFIT2)), run: function (a) {
        ku.paint(a, 'plane map m0 m1 m2 m3 m4 m5 m6 ct moral'); uState(a, true, 'be2'); a.flash(ku.id('m6'));
      }, wait: 4400 }
    ]
  });

  /* ======================= 2. Who earns what on a ticket ======================= */
  var N2 = notes('ta-ticket-split', [
    ['h', '# OTAで売れた1枚の航空券'],
    ['chain', '旅行者 → OTA → GDS → 航空会社 → 空港と政府'],
    ['pay', '支払額 = 基本運賃 + 航空会社の付加料金 + 税金・空港使用料'],
    ['b1', ''],
    ['h2', '# 誰が取り分を持っていくか'],
    ['tax', '- 税金・空港使用料：徴収してから納める'],
    ['gds', '- GDS：航空会社が払う予約手数料'],
    ['ota', '- OTA：手数料またはインセンティブ（契約による）'],
    ['card', '- カード会社（アクワイアラ）：総額にかかる決済手数料'],
    ['net', '- 残りが航空会社の取り分：純収入'],
    ['b2', ''],
    ['h3', '# 航空会社が直販とNDCを推す理由'],
    ['direct', '直販ならGDS手数料と販売手数料がかからない'],
    ['cost', '純収入からさらに燃料、乗員、機体、空港の費用を払う']
  ]);
  /* one round trip sold by an OTA: [key, label, amount] */
  var T_PAY = [['基本運賃', 30000], ['航空会社の付加料金', 4000], ['税金・空港使用料', 6000]];
  var T_TOTAL = sum(T_PAY.map(function (r) { return r[1]; }));
  var T_CARD = 0.02;
  /* where the money goes: [label, amount, tone] */
  var T_CUT = [['空港と政府', T_PAY[2][1], 'gray'], ['GDS予約手数料', 800, 'purple'], ['OTA手数料', 1200, 'amber'], ['カード手数料（2%）', T_TOTAL * T_CARD, 'red']];
  var T_NET = T_TOTAL - sum(T_CUT.map(function (r) { return r[1]; }));
  var T_DIRECT = T_TOTAL - T_PAY[2][1] - T_TOTAL * T_CARD;
  var T_PCT = (100 * T_NET / T_TOTAL).toFixed(1), T_DPCT = (100 * T_DIRECT / T_TOTAL).toFixed(1);
  if (T_TOTAL !== 40000 || T_CUT[3][1] !== 800 || T_NET !== 31200 || T_DIRECT !== 33200 || T_PCT !== '78.0' || T_DPCT !== '83.0') throw new Error('ta-ticket-split: data drifted');
  var kt = kit('t');
  var T_NODES = [['🧳', '旅行者', '代金を払う'], ['💻', 'OTA', 'オンライン旅行会社'], ['🔀', 'GDS', '予約ネットワーク'], ['✈', 'Hoshi Air', '航空会社'], ['🏛', '空港・政府', '税金、使用料']];
  var T_NX = [20, 180, 340, 500, 660], T_NW = 120;
  var T_BX = 400, T_BW = 380, T_BPX = T_BW / T_TOTAL;
  var tSegs = (function () {
    var x = T_BX, out = '', parts = T_CUT.concat([['Hoshi Air 純収入', T_NET, 'blue']]);
    parts.forEach(function (p, k) {
      var w = Math.round(p[1] * T_BPX);
      out += kt.box('s' + k, x, 152, k === 4 ? yen(p[1]) : '', { w: w, h: 26, cls: 'tvl-bar tvl-mid ' + p[2] });
      x += w;
    });
    return out;
  })();
  var tRows = T_CUT.concat([['Hoshi Air の取り分（純額）', T_NET, 'blue']]).map(function (p, k) {
    return kt.box('r' + k, T_BX, 192 + 40 * k, fld(p[0], (k < 4 ? '− ' : '') + yen(p[1])), { w: T_BW, cls: 'card ' + p[2] + ' tvl-met tvl-card' });
  }).join('');
  var T_ALLS = 's0 s1 s2 s3 s4', T_ALLR = 'r0 r1 r2 r3 r4';
  S.push({
    level: 'core', id: 'ta-ticket-split', title: '航空券の代金は誰が受け取るか', pillar: 'バリューチェーン', file: 'ticket-split.md',
    tag: '旅行者が払う代金は航空会社の収入では<b>ありません</b>。税金、流通、決済が先に取り分を持っていきます。',
    code: N2.code,
    html: svg([0, 1, 2, 3].map(function (k) { return kt.wire('w' + k, 'M ' + (T_NX[k] + T_NW) + ' 75 L ' + T_NX[k + 1] + ' 75', { marker: 'fill' }); }).join('')) +
      T_NODES.map(function (n, k) {
        return kt.box('n' + k, T_NX[k], 40, '<span class="tvl-ico">' + n[0] + '</span><b>' + n[1] + '</b><small>' + n[2] + '</small>', { w: T_NW, h: 70, cls: 'tvl-node ' + ['green', 'amber', 'purple', 'blue', 'gray'][k] });
      }).join('') +
      kt.box('rcpt', 20, 140, hd('領収書 · 往復、OTAで予約') + T_PAY.map(function (r) { return fld(r[0], yen(r[1])); }).join('') +
        fld('<b>旅行者の支払額</b>', yen(T_TOTAL)), { w: 360, cls: 'card green tvl-card' }) +
      tSegs + tRows +
      kt.box('dir', 20, 140, hd('同じ航空券を hoshiair.example で販売') + fld('GDS手数料なし、販売手数料なし', '+' + yen(T_DIRECT - T_NET)) + fld('Hoshi Air の取り分', yen(T_DIRECT) + ' (' + T_DPCT + '%)'), { w: 360, cls: 'card blue tvl-card' }) +
      kt.box('nxt', 400, 116, '次に払うもの：燃料 · 乗員 · 機体 · 空港使用料 · 整備', { w: 380, cls: 'tvl-tag red' }) +
      kt.moral('旅行者の支払額は航空会社の収入ではない'),
    steps: [
      { line: N2.at('h', 'chain'), say: '<b>オンライン旅行会社（OTA）</b>が売った往復航空券は、<b>GDS</b>を通って航空会社に届きます。空港と政府もこの流れの中にいます。', run: function (a) {
        kt.paint(a, 'n0 n1 n2 n3 n4'); kt.wires(a, 'w0 w1 w2 w3'); kt.mark(a, 'n3', '', 'tvl-on');
      }, wait: 3800 },
      { line: N2.at('pay'), say: f('旅行者は<b>{0}</b>を払います。基本運賃 {1}、航空会社の付加料金 {2}、税金・空港使用料 {3} です。', yen(T_TOTAL), yen(T_PAY[0][1]), yen(T_PAY[1][1]), yen(T_PAY[2][1])), run: function (a) {
        kt.paint(a, 'n0 n1 n2 n3 n4 rcpt'); kt.wires(a, 'w0 w1 w2 w3'); kt.mark(a, 'n3', '', 'tvl-on');
        a.send(kt.id('n0'), kt.id('n1'), yen(T_TOTAL));
      }, wait: 3800 },
      { line: N2.at('h2', 'tax'), say: f('税金・使用料の<b>{0}</b>は航空会社のお金ではありません。航空会社が徴収して納めます。', yen(T_PAY[2][1])), run: function (a) {
        kt.paint(a, 'n0 n1 n2 n3 n4 rcpt s0 r0'); kt.wires(a, 'w0 w1 w2 w3'); kt.mark(a, 'n3', '', 'tvl-on');
        a.send(kt.id('n3'), kt.id('n4'), yen(T_PAY[2][1]));
      }, wait: 3600 },
      { line: N2.at('gds'), say: f('<b>GDS</b>は数千の旅行会社に便を表示して販売する対価として、航空会社に予約手数料を請求します。ここでは<b>{0}</b>です。', yen(T_CUT[1][1])), run: function (a) {
        kt.paint(a, 'n0 n1 n2 n3 n4 rcpt s0 s1 r0 r1'); kt.wires(a, 'w0 w1 w2 w3'); kt.mark(a, 'n3', '', 'tvl-on'); a.flash(kt.id('n2'));
      }, wait: 3600 },
      { line: N2.at('ota'), say: f('OTAは<b>手数料またはインセンティブ</b>を得ます。ここでは<b>{0}</b>です。実際の契約はさまざまで、旅行者に取扱手数料を請求する旅行会社もあります。', yen(T_CUT[2][1])), run: function (a) {
        kt.paint(a, 'n0 n1 n2 n3 n4 rcpt s0 s1 s2 r0 r1 r2'); kt.wires(a, 'w0 w1 w2 w3'); kt.mark(a, 'n3', '', 'tvl-on'); a.flash(kt.id('n1'));
      }, wait: 3800 },
      { line: N2.at('card'), say: f('カード会社は税金を含む<b>総額</b>の約2%を取ります：<b>{0}</b>。', yen(T_CUT[3][1])), run: function (a) {
        kt.paint(a, 'n0 n1 n2 n3 n4 rcpt s0 s1 s2 s3 r0 r1 r2 r3'); kt.wires(a, 'w0 w1 w2 w3'); kt.mark(a, 'n3', '', 'tvl-on');
      }, wait: 3400 },
      { line: N2.at('net'), say: f('Hoshi Air の取り分は<b>{0}</b>で、旅行者が払った額のわずか<b>{1}%</b>です。', yen(T_NET), T_PCT), run: function (a) {
        kt.paint(a, 'n0 n1 n2 n3 n4 rcpt ' + T_ALLS + ' ' + T_ALLR); kt.wires(a, 'w0 w1 w2 w3'); kt.mark(a, 'n3', 'n3', 'tvl-on');
      }, wait: 3600 },
      { line: N2.at('h3', 'direct'), say: f('自社サイトで売れば、同じ航空券で<b>{0}</b>（{1}%）が残り、<b>{2} 多く</b>なります。だから航空会社は直販とNDCを推すのです。', yen(T_DIRECT), T_DPCT, yen(T_DIRECT - T_NET)), run: function (a) {
        kt.paint(a, 'n0 n1 n2 n3 n4 dir ' + T_ALLS + ' ' + T_ALLR); kt.wires(a, 'w0 w1 w2 w3'); kt.mark(a, 'n3', 'n3', 'tvl-on'); a.flash(kt.id('dir'));
      }, wait: 4000 },
      { line: N2.at('cost'), say: 'そして純収入は利益ではありません。ここからさらに<b>燃料、乗員、機体、空港使用料、整備</b>を払います。', run: function (a) {
        kt.paint(a, 'n0 n1 n2 n3 n4 dir nxt moral ' + T_ALLS + ' ' + T_ALLR); kt.wires(a, 'w0 w1 w2 w3'); kt.mark(a, 'n3', 'n3', 'tvl-on');
      }, wait: 4000 }
    ]
  });

  /* ======================= 3. Booking classes and fare rules ======================= */
  var N3 = notes('ta-fare-classes', [
    ['h', '# 1つのキャビン、たくさんの価格'],
    ['cabin', 'キャビン = 物理的な座席（エコノミー：150席）'],
    ['rbd', '予約クラス（RBD）= 価格のついた文字：Y B M K Q'],
    ['rules', '運賃種別（フェアベーシス）= 運賃の名前とルール：払い戻し、変更、事前購入'],
    ['b1', ''],
    ['h2', '# 在庫管理'],
    ['limit', '各クラスに予約上限があり、上限は入れ子になっている'],
    ['avail', '表示される空席数 = 上限 − 販売済み席数（最大9）'],
    ['cheap', '購入者には最も安い販売中のクラスが見える'],
    ['b2', ''],
    ['h3', '# 同じ席、違う商品'],
    ['trade', '安い運賃は柔軟性と引き換えに安くなる'],
    ['time', '出発が近づき席が売れると、安いクラスから締め切られる']
  ]);
  /* economy cabin of flight ZZ 101: [class, fare, nested booking limit, rules] */
  var F_CAB = 150;
  var F_CLS = [
    ['Y', 38000, 150, '払い戻し可 · 変更無料'],
    ['B', 31000, 130, '払い戻し手数料 ¥3,000 · 変更無料'],
    ['M', 24000, 100, '払い戻し不可 · 変更手数料 ¥2,000'],
    ['K', 17000, 70, '払い戻し不可 · 変更手数料 ¥5,000'],
    ['Q', 11000, 40, '払い戻し不可 · 変更不可 · 28日前までに購入']
  ];
  var fAvail = function (sold) { return F_CLS.map(function (c) { return Math.max(0, Math.min(9, c[2] - sold)); }); };
  var fLine = function (sold) { var v = fAvail(sold); return F_CLS.map(function (c, k) { return c[0] + v[k]; }).join(' '); };
  var F_SOLD = 66, F_TIME = [[60, 10], [21, F_SOLD], [3, 125]];
  var F_OPEN = (function () { var v = fAvail(F_SOLD), k = v.length - 1; while (k >= 0 && v[k] === 0) k--; return k; })();
  if (F_CLS[0][2] !== F_CAB || fLine(F_SOLD) !== 'Y9 B9 M9 K4 Q0' || fLine(10) !== 'Y9 B9 M9 K9 Q9' || fLine(125) !== 'Y9 B5 M0 K0 Q0' ||
      F_OPEN !== 3 || F_CLS[0][1] - F_CLS[4][1] !== 27000) throw new Error('ta-fare-classes: data drifted');
  var kf = kit('f');
  var F_PX = 2.3, F_X0 = 420;
  var fRows = F_CLS.map(function (c, k) {
    return kf.box('c' + k, 20, 60 + 54 * k, '<div class="field"><i><b class="tvl-mono">' + c[0] + '</b> ' + yen(c[1]) + '</i><b class="tvl-rule">' + c[3] + '</b></div>', { w: 360, cls: 'card ' + ['purple', 'blue', 'blue', 'green', 'amber'][k] + ' tvl-met tvl-card' });
  }).join('');
  var fBars = F_CLS.map(function (c, k) {
    return kf.box('l' + k, F_X0, 122 + 26 * k, c[0] + ' ≤ ' + c[2], { w: Math.round(c[2] * F_PX), h: 22, cls: 'tvl-bar ' + ['purple', 'blue', 'blue', 'green', 'amber'][k] });
  }).join('');
  var F_ALLC = 'c0 c1 c2 c3 c4', F_ALLL = 'l0 l1 l2 l3 l4';
  var fTime = hd('時間とともに変わる空席') + F_TIME.map(function (t) { return fld(f('{0} 日前（{1} 席販売済み）', t[0], t[1]), fLine(t[1])); }).join('');
  /* the rule text column is hidden until the rules step */
  var fRules = function (a, on) { F_CLS.forEach(function (c, k) { a.css(kf.id('c' + k), '--tvl-rule', on ? '1' : '0'); }); };
  S.push({
    level: 'core', id: 'ta-fare-classes', title: '予約クラスと運賃ルール', pillar: '運賃', file: 'fare-classes.md',
    tag: 'エコノミーの1席は<b>いくつもの商品</b>として売られます。価格、ルール、空席状況の違う予約クラスです。',
    code: N3.code,
    html:
      kf.box('cab', 20, 18, f('エコノミーキャビン · <b>同じ座席 {0} 席</b>', F_CAB), { w: 360, cls: 'tvl-tag gray' }) +
      fRows +
      kf.box('av', 400, 18, hd('空席状況 · ZZ 101 HND–CTS') + '<div class="tvl-ln">' + fLine(F_SOLD) + '</div>', { w: 380, cls: 'card gray tvl-card tvl-term' }) +
      kf.box('lh', 400, 100, '入れ子の予約上限（席）', { w: 380, cls: 'tvl-cap' }) +
      fBars +
      kf.box('sold', F_X0 + Math.round(F_SOLD * F_PX), 114, '', { w: 2, h: 140, cls: 'tvl-vline red' }) +
      kf.box('st', F_X0 + Math.round(F_SOLD * F_PX) + 6, 256, f('{0} 席販売済み', F_SOLD), { w: 90, cls: 'tvl-ax' }) +
      kf.box('cmp', 400, 100, hd('Q（早期予約）と Y（直前予約）') + fld('Q · 払い戻し不可、変更不可', yen(F_CLS[4][1])) + fld('Y · 払い戻し可、変更無料', yen(F_CLS[0][1])) + fld('柔軟性の価格', yen(F_CLS[0][1] - F_CLS[4][1])), { w: 380, cls: 'card amber tvl-card' }) +
      kf.box('tm', 400, 100, fTime, { w: 380, cls: 'card blue tvl-card' }) +
      kf.box('shop', 20, 336, f('購入者に見える価格：<b>{0}</b> から（クラス {1}）', yen(F_CLS[F_OPEN][1]), F_CLS[F_OPEN][0]), { w: 360, cls: 'tvl-tag green' }) +
      kf.moral('同じ席、違う商品：価格はルールと空席状況で決まる'),
    steps: [
      { line: N3.at('h', 'cabin'), say: f('ZZ 101便のエコノミーは<b>{0} 席</b>です。どの席も同じなのに、同じ列の旅客がまったく違う価格を払っています。', F_CAB), run: function (a) {
        kf.paint(a, 'cab'); fRules(a, false); kf.mark(a, F_ALLC, '', 'tvl-on');
      }, wait: 3600 },
      { line: N3.at('rbd'), say: '航空会社はキャビンを<b>予約クラス</b>（RBD）で売ります。Y、B、M、K、Q などの文字で、それぞれに価格が結びついています。', run: function (a) {
        kf.paint(a, 'cab ' + F_ALLC); fRules(a, false); kf.mark(a, F_ALLC, '', 'tvl-on');
      }, wait: 3600 },
      { line: N3.at('rules'), say: '各運賃には<b>運賃種別</b>とルールがあります。払い戻し、変更手数料、何日前までに買うか。安いクラスほどルールは厳しくなります。', run: function (a) {
        kf.paint(a, 'cab ' + F_ALLC); fRules(a, true); kf.mark(a, F_ALLC, '', 'tvl-on');
      }, wait: 4000 },
      { line: N3.at('h2', 'limit'), say: f('レベニューマネジメントは各クラスに<b>予約上限</b>を設けます。上限は<b>入れ子</b>で、Q は最大 {0} 席まで売れ、上位のクラスもその席を使えます。', F_CLS[4][2]), run: function (a) {
        kf.paint(a, 'cab lh ' + F_ALLC + ' ' + F_ALLL); fRules(a, true); kf.mark(a, F_ALLC, '', 'tvl-on');
      }, wait: 4000 },
      { line: N3.at('avail'), say: f('{0} 席が売れました。空席数 = 上限 − 販売済み、最大9まで表示：<b>{1}</b>。Q は締め切り、K は残り4席です。', F_SOLD, fLine(F_SOLD)), run: function (a) {
        kf.paint(a, 'cab av lh sold st ' + F_ALLC + ' ' + F_ALLL); fRules(a, true); kf.mark(a, F_ALLC, '', 'tvl-on');
      }, wait: 4000 },
      { line: N3.at('cheap'), say: f('購入者には<b>最も安い販売中のクラス</b>が見えます：K の<b>{0}</b>。K の4席がなくなると、価格は M に跳ね上がります。', yen(F_CLS[F_OPEN][1])), run: function (a) {
        kf.paint(a, 'cab av lh sold st shop ' + F_ALLC + ' ' + F_ALLL); fRules(a, true); kf.mark(a, F_ALLC, 'c3', 'tvl-on');
      }, wait: 3800 },
      { line: N3.at('h3', 'trade'), say: f('早く予約した Q は {0} で、払い戻しも変更もできません。Y は {1}。差額の<b>{2}</b>で柔軟性を買います。ビジネス客が重視する価値です。', yen(F_CLS[4][1]), yen(F_CLS[0][1]), yen(F_CLS[0][1] - F_CLS[4][1])), run: function (a) {
        kf.paint(a, 'cab av shop cmp ' + F_ALLC); fRules(a, true); kf.mark(a, F_ALLC, 'c0 c4', 'tvl-on');
      }, wait: 4000 },
      { line: N3.at('time'), say: f('席が売れるにつれ、安いクラスから1つずつ締め切られます。3日前には<b>{0}</b>しか残らず、直前に買う人ほど高く払います。', fLine(F_TIME[2][1])), run: function (a) {
        kf.paint(a, 'cab av tm ' + F_ALLC); fRules(a, true); kf.mark(a, F_ALLC, '', 'tvl-on');
      }, wait: 4000 },
      { line: N3.at('trade', 'time'), say: 'つまり運賃は単なる価格ではありません。クラス、そのルール、検索した瞬間の空席状況でできた<b>商品</b>なのです。', run: function (a) {
        kf.paint(a, 'cab av tm moral ' + F_ALLC); fRules(a, true); kf.mark(a, F_ALLC, '', 'tvl-on');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ta-unit-math': {
      facts: [['ASK / RPK', '有効座席キロと有償旅客キロ：生産と販売'], ['搭乗率', 'RPK ÷ ASK。フルサービス航空会社もLCCも80–90%前後で運航することが多い'], ['イールド', 'RPKあたりの旅客収入：旅客1キロあたりの平均価格'], ['RASK / CASK', 'ASKあたりの収入と費用。その差が生産1単位あたりの利益'], ['平均飛行距離（ステージレングス）', '平均飛行距離。長い便ほど一般に CASK もイールドも低い']],
      pitfalls: ['搭乗率だけを追う：安い運賃で満席でも赤字になりうる。', '飛行距離や燃料を調整せずに航空会社間で CASK を比べる。', '付帯収入と貨物収入を忘れる。これらは RASK に入るが旅客イールドには入らない。'],
      uses: ['ネットワーク計画担当は、増便や減便の前に RASK − CASK で路線を順位付けする。', '投資家は燃料を除いた CASK で航空会社のコスト管理を比べる。', 'レベニューマネージャーは毎日イールドと搭乗率を一緒に見る。'],
      interview: [{ q: '搭乗率が80%から88%に上がったのに利益が減りました。なぜそうなりえますか？', a: '大幅な値引きなどでイールドが搭乗率の上昇以上に下がり、RASK が落ちたためです。または燃料や人件費が上がり、CASK が RASK を上回ったためです。搭乗率だけでなく RASK と CASK を見ます。' }]
    },
    'ta-ticket-split': {
      facts: [['航空会社の付加料金', '航空会社が設定する料金（燃料に連動することが多い）で、航空会社の収入になる'], ['税金・使用料', '政府と空港が設定し、航空会社は徴収するだけ'], ['GDS手数料', '航空会社が予約または区間ごとにGDSへ払う'], ['BSP', 'IATAの銀行集中決済制度（BSP）：旅行会社と航空会社の間のお金を精算する'], ['直販チャネル', '航空会社の自社サイトとアプリ：流通コストが最も低い']],
      pitfalls: ['航空券の総額を航空会社の収入として示す。', 'どの旅行会社も同じ手数料だと思い込む：契約は市場と内容で異なる。', '決済手数料を無視する。手数料は税金分にもかかる。'],
      uses: ['航空会社はチャネルごとの予約1件あたりコストを比べて投資先を決める。', '出張管理担当は内訳を使って法人契約を交渉する。', '経理チームは徴収した税金と各機関への納付額を照合する。'],
      interview: [{ q: 'OTAが量をもたらすのに、航空会社が直販を増やしたいのはなぜですか？', a: '直販は流通コスト（GDS手数料、販売手数料）を節約し、顧客データを航空会社に残し、付帯サービスやバンドルを売りやすくします。それでもOTAは集客力で重要なので、多くの航空会社は両方のバランスを取ります。' }]
    },
    'ta-fare-classes': {
      facts: [['RBD', '予約クラスを示す1文字のコード（Reservation booking designator）'], ['運賃種別（フェアベーシス）', '運賃とそのルールを示すコード'], ['ネスティング（入れ子）', '下位クラスが売れる席は、上位クラスも必ず売れる'], ['予約上限', 'あるクラス（とその下位クラス）が売れる最大席数'], ['運賃ルール', '事前購入、最短滞在、変更、払い戻し、組み合わせ']],
      pitfalls: ['予約クラスをキャビンだと思う：多くのクラスが1つのキャビンを共有する。', '「Q0」を「空席なし」と読む：上位クラスには十分な席があるかもしれない。', 'ルールを確かめずに運賃を変更し、手数料がかかる。'],
      uses: ['旅行会社の担当者は毎日GDS画面で空席行を読む。', 'レベニューマネージャーはクラスを開け閉めして平均運賃を調整する。', '運賃アナリストは競合が動いたときに新しい運賃とルールを届け出る。'],
      interview: [{ q: 'お客様が「1時間前はサイトで ¥17,000 だったのに今は ¥24,000」と言っています。何が起きたのでしょう？', a: '安い予約クラス（K）が売り切れたか、レベニューマネジメントが締め切ったため、最も安い販売中のクラスが M になりました。席は変わっていません。買える商品が変わったのです。' }]
    }
  });
})();
