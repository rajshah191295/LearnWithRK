/* Shipping & Ports track: Advanced lessons (level 'adv'): bills of lading, Incoterms and customs value;
 * fuel, speed and carbon rules; disruptions, cyber risk and AI use cases.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; steps find their note lines by fixed keys
 * (notes().at), so the Japanese copy stays aligned. Every step paints its full end state (kit().paint shows
 * exactly the listed items), so a deep link lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples; prices are example prices.
 * CSS: core.css (shared shp-) + intermediate.css (shp3-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var sum = function (r) { return r.reduce(function (s, v) { return s + v; }, 0); };
  var num = function (n) { return Math.round(n).toLocaleString('en-US'); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h, c) { return '<div class="shp-li' + (c ? ' shp-' + c : '') + '">' + h + '</div>'; };
  var fld = function (k, v) { return '<div class="field"><i>' + k + '</i><b>' + v + '</b></div>'; };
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
  var kit = function (key) {
    var all = [], wl = [];
    var id = function (k) { return 'shp3-' + key + '-' + k; };
    var ids = function (on) { return on.split(/\s+/).filter(Boolean).map(id); };
    return {
      id: id,
      box: function (k, x, y, html, o) {
        o = o || {}; all.push(id(k));
        return I(id(k), x, y, html, { w: o.w, h: o.h, style: o.style, cls: (o.cls || '') + ' hidden' });
      },
      wire: function (k, d, o) { wl.push(id(k)); return wire(id(k), d, o || {}); },
      moral: function (text, y) { all.push(id('moral')); return I(id('moral'), 0, y || 398, '<span>' + text + '</span>', { w: 800, cls: 'moral shp-moral hidden' }); },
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

  /* ======================= 1. Bills of lading, Incoterms and customs ======================= */
  var N1 = notes('sp-docs-customs', [
    ['h', '# 船荷証券（B/L）'],
    ['rec', '受取証: 運送人が貨物を受け取ったことを確認する'],
    ['con', '運送契約の証拠'],
    ['tit', '権利証券: 原本を持つ人が貨物を請求できる'],
    ['b1', ''],
    ['h2', '# インコタームズ2020: 誰が払い、どこでリスクが移るか'],
    ['fob', 'FOB: 積地港で貨物が本船に積まれた時点でリスクが移る'],
    ['cif', 'CIF: 売主が運賃と保険も払う。リスクはやはり本船上で移る'],
    ['dap', 'DAP: 指定地で荷降ろしできる状態になった時点でリスクが移る'],
    ['b2', ''],
    ['h3', '# 輸入通関（例: 日本への輸入）'],
    ['dec', '申告: 品名、HSコード、原産地、課税価格'],
    ['val', '課税価格 = CIF価格（商品 + 運賃 + 保険料）'],
    ['duty', '関税 = 価格 × 税率。消費税は 価格 + 関税 に課税'],
    ['rel', '関税と税を納め、審査を通れば輸入許可']
  ]);
  /* Sakura Living (fictional) imports tableware from Aozora Trading, Shanghai (fictional); example amounts in yen */
  var C_FOB = 4000000, C_FRT = 300000, C_INS = 20000, C_CIF = C_FOB + C_FRT + C_INS;
  var C_RATE = 5, C_DUTY = C_CIF * C_RATE / 100, C_TAXR = 10, C_TAX = (C_CIF + C_DUTY) * C_TAXR / 100, C_PAY = C_DUTY + C_TAX;
  if (C_CIF !== 4320000 || C_DUTY !== 216000 || C_TAX !== 453600 || C_PAY !== 669600) throw new Error('sp-docs-customs: data drifted');
  var yen = function (n) { return '¥' + num(n); };
  var k1 = kit('d');
  var D_PARTY = [['売主', '上海', 'blue'], ['売主の銀行', '上海', 'gray'], ['買主の銀行', '東京', 'gray'], ['買主', '東京', 'green'], ['船社の事務所', '東京', 'purple']];
  var dParty = D_PARTY.map(function (p, k) { return 'p' + k; }).join(' ');
  var D_FN = [['f0', '受取証', '運送人が 40フィート × 1本（封印済み）を受領'], ['f1', '契約', '運送の条件、上海から東京まで'], ['f2', '権利', '原本の所持人がコンテナを請求できる']];
  var dTok = function (a, k) { a.move(k1.id('tok'), 20 + k * 155 + 50, 262); };
  /* Incoterms journey: stations and the x where cost and risk stop for each rule */
  var D_ST = [['売主の拠点', 20], ['輸出港', 150], ['本船上', 290], ['輸入港', 540], ['買主の拠点', 670]];
  var D_RULE = {
    FOB: [400, 400, '買主が本船を手配し運賃を払います。貨物が本船に積まれた時点でリスクは買主に移ります。'],
    CIF: [650, 400, '売主が東京までの運賃と保険料を払いますが、リスクは上海の本船上で移ります。'],
    DAP: [780, 780, '売主が買主の拠点まで費用とリスクを負います。荷降ろしと輸入関税・税は買主の負担です。']
  };
  var dIn = 'st0 st1 st2 st3 st4 sea cbar rbar cl rl term inote';
  var dRule = function (a, r) {
    var d = D_RULE[r];
    a.css(k1.id('cbar'), 'width', (d[0] - 20) + 'px'); a.css(k1.id('rbar'), 'width', (d[1] - 20) + 'px');
    a.text(k1.id('term'), r); a.text(k1.id('inote'), li(d[2]));
  };
  S.push({
    level: 'adv', id: 'sp-docs-customs', title: '船荷証券・インコタームズ・通関', pillar: '貿易ルール', file: 'docs-customs.md',
    tag: 'お金を動かすのは3つの書類の考え方です: <b>B/L</b>、<b>インコタームズ</b>の規則、そして<b>課税</b>価格。',
    code: N1.code,
    html:
      k1.box('bl', 20, 24, hd('船荷証券 · KMLU-SH-0412') +
        fld('荷送人', 'Aozora Trading（上海）') + fld('荷受人', '指図式（To order）') + fld('本船', 'Kumo Line 052E航海') +
        fld('発 → 着', '上海 → 東京') + fld('貨物', '40フィート × 1本、食器'), { w: 330, cls: 'card purple shp-card' }) +
      D_FN.map(function (f, k) { return k1.box(f[0], 380, 30 + k * 64, '<b>' + (k + 1) + ' · ' + f[1] + '</b><small>' + f[2] + '</small>', { w: 400, h: 54, cls: 'shp-node purple' }); }).join('') +
      D_PARTY.map(function (p, k) { return k1.box('p' + k, 20 + k * 155, 290, '<b>' + p[0] + '</b><small>' + p[1] + '</small>', { w: 140, h: 56, cls: 'shp-node ' + p[2] }); }).join('') +
      k1.box('tok', 70, 262, 'B/L', { w: 40, h: 20, cls: 'shp-tok purple' }) +
      /* Incoterms */
      k1.box('term', 20, 30, 'FOB', { w: 90, cls: 'shp-big shp3-term' }) +
      k1.box('sea', 400, 104, '〜 海 〜', { w: 130, h: 56, cls: 'shp-sea shp3-sea' }) +
      D_ST.map(function (s, k) { return k1.box('st' + k, s[1], 104, '<b>' + s[0] + '</b>', { w: 110, h: 56, cls: 'shp-node ' + (k === 2 ? 'blue' : 'gray') }); }).join('') +
      k1.box('cl', 20, 184, 'ここまでの費用は売主が負担', { w: 400, cls: 'shp-cap' }) +
      k1.box('cbar', 20, 206, '', { w: 380, h: 30, cls: 'shp-bar amber' }) +
      k1.box('rl', 20, 246, 'ここまでのリスクは売主が負担', { w: 400, cls: 'shp-cap' }) +
      k1.box('rbar', 20, 268, '', { w: 380, h: 30, cls: 'shp-bar red' }) +
      k1.box('inote', 20, 312, '', { w: 760, cls: 'shp-card' }) +
      /* customs */
      k1.box('form', 20, 24, hd('輸入申告 · Sakura Living（東京）') +
        fld('貨物', '陶磁器の食器') + fld('HSコード', '世界共通6桁、国ごとにさらに細分') +
        fld('原産地', '中国') + fld('インボイス（FOB）', yen(C_FOB)), { w: 420, cls: 'card red shp-card' }) +
      k1.box('fnote', 470, 30, hd('誰が申告する？') + li('通常は輸入者に代わり、許可を受けた<b>通関業者</b>が通関システムで申告します。') + li('HSコードを間違えると税率も間違います。'), { w: 310, cls: 'card gray shp-card' }) +
      k1.box('cv', 20, 24, hd('課税価格（CIF）') + fld('商品（FOB）', yen(C_FOB)) + fld('+ 運賃', yen(C_FRT)) + fld('+ 保険料', yen(C_INS)) + fld('= CIF価格', '<span class="shp3-em">' + yen(C_CIF) + '</span>'), { w: 360, cls: 'card blue shp-card' }) +
      k1.box('cd', 410, 24, hd('輸入者が払う額') + fld('関税 ' + C_RATE + '% × CIF', yen(C_DUTY)) + fld('消費税 ' + C_TAXR + '% × (CIF + 関税)', yen(C_TAX)) + fld('= 国境で払う合計', '<span class="shp3-em">' + yen(C_PAY) + '</span>'), { w: 370, cls: 'card red shp-card' }) +
      k1.box('crate', 20, 236, 'ここの関税率は例です。実際の税率はHSコード、原産地、貿易協定によって決まります。', { w: 760, cls: 'shp-cap shp-c' }) +
      k1.box('rel', 140, 290, '輸入許可 · コンテナはターミナルを出られます', { w: 520, cls: 'shp-tag green' }) +
      k1.moral('B/L、インコタームズ、課税価格はセットで読む'),
    steps: [
      { line: N1.at('h', 'rec'), say: 'コンテナが積まれると、船社は<b>船荷証券</b>を発行します。まずこれは<b>受取証</b>で、運送人が受け取った物を確認します。', run: function (a) {
        k1.paint(a, 'bl f0'); k1.mark(a, 'f0 f1 f2', 'f0', 'shp-on');
      }, wait: 3600 },
      { line: N1.at('con'), say: '次に、<b>運送契約の証拠</b>です。航路、貨物、船社が引き受けた条件を示します。', run: function (a) {
        k1.paint(a, 'bl f0 f1'); k1.mark(a, 'f0 f1 f2', 'f1', 'shp-on');
      }, wait: 3600 },
      { line: N1.at('tit'), say: 'そして原本のB/Lは<b>権利証券</b>です。銀行を通って買主に届き、買主はそれを船社に渡してコンテナを受け取ります。', run: function (a) {
        k1.paint(a, 'bl f0 f1 f2 tok ' + dParty); k1.mark(a, 'f0 f1 f2', 'f2', 'shp-on');
        dTok(a, 0); for (var k = 1; k < 5; k++) (function (k) { a.later(650 * k, function () { dTok(a, k); }); })(k);
      }, wait: 4600 },
      { line: N1.at('h2', 'fob'), say: '売買契約では<b>インコタームズ</b>の規則を指定します。<b>FOB</b>では買主が海上運賃を払い、貨物が<b>本船に積まれた</b>時点でリスクが移ります。', run: function (a) {
        k1.paint(a, dIn); dRule(a, 'FOB');
      }, wait: 4200 },
      { line: N1.at('cif'), say: '<b>CIF</b>では売主が東京までの運賃と保険料も払います。ただし注意: <b>リスクはやはり上海の本船上で</b>移ります。', run: function (a) {
        k1.paint(a, dIn); dRule(a, 'CIF');
      }, wait: 4400 },
      { line: N1.at('dap'), say: '<b>DAP</b>では売主が買主の拠点まで費用とリスクを負います。輸入関税と税は買主の負担のままです。', run: function (a) {
        k1.paint(a, dIn); dRule(a, 'DAP');
      }, wait: 4200 },
      { line: N1.at('h3', 'dec'), say: '東京では通関業者が<b>輸入申告</b>をします。貨物の内容、<b>HSコード</b>、原産地、そして価格です。', run: function (a) {
        k1.paint(a, 'form fnote');
      }, wait: 4000 },
      { line: N1.at('val', 'duty'), say: '日本は輸入品を<b>CIF</b>基準で評価します: ' + yen(C_CIF) + '。関税 ' + C_RATE + '% で ' + yen(C_DUTY) + '、 ' + C_TAXR + '% の消費税（価格 + 関税に課税）は ' + yen(C_TAX) + '.', run: function (a) {
        k1.paint(a, 'cv cd crate');
      }, wait: 4600 },
      { line: N1.at('rel'), say: '<b>' + yen(C_PAY) + '</b> を納め、検査があれば通過すると、税関が貨物の<b>輸入を許可</b>します。コンテナの旅で見た「鍵」の一つです。', run: function (a) {
        k1.paint(a, 'cv cd crate rel moral');
      }, wait: 4200 }
    ]
  });

  /* ======================= 2. Fuel, speed and carbon rules ======================= */
  var N2 = notes('sp-decarb', [
    ['h', '# 速度と燃料'],
    ['cube', '1日の燃料は速度のほぼ三乗で増える'],
    ['slow', '18 → 15ノット: 1日の燃料は約 100 → 58 t'],
    ['voy', '9,000海里: 2,083 t → 1,447 t、ただし4日長い'],
    ['co2', 'CO₂ = 燃料 × 3.114（重油）'],
    ['b1', ''],
    ['h2', '# ルール（例）'],
    ['sox', '2020年: 燃料の硫黄分を世界で0.50%に制限（IMO）'],
    ['cii', '2023年: 各船に毎年A〜EのCII格付け（IMO）'],
    ['ets', '2024年: EU ETSが海運を対象に。2026年から100%へ段階導入'],
    ['feu', '2025年: FuelEU Maritimeが使うエネルギーの炭素強度を制限'],
    ['b2', ''],
    ['h3', '# トレードオフ'],
    ['trade', '減速すれば燃料と炭素のコストは減るが、ループに必要な船が増える']
  ]);
  var F_V0 = 18, F_V1 = 15, F_D0 = 100, F_NM = 9000, F_EF = 3.114, F_EUA = 75;
  var fDay = function (v) { return F_D0 * Math.pow(v / F_V0, 3); };
  var fDays = function (v) { return F_NM / (v * 24); };
  var fVoy = function (v) { return fDay(v) * fDays(v); };
  var fCo2 = function (v) { return fVoy(v) * F_EF; };
  var fEts = function (v) { return fCo2(v) * 0.5 * F_EUA; };
  var F_SEA = 35, F_PORT = 21, F_LOOP0 = F_SEA + F_PORT, F_LOOP1 = F_SEA * F_V0 / F_V1 + F_PORT;
  if (Math.round(fDay(F_V1)) !== 58 || Math.round(fVoy(F_V0)) !== 2083 || Math.round(fVoy(F_V1)) !== 1447 ||
      Math.round(fDays(F_V1) - fDays(F_V0)) !== 4 || Math.round(fCo2(F_V0)) !== 6487 || F_LOOP0 / 7 !== 8 || F_LOOP1 / 7 !== 9) throw new Error('sp-decarb: data drifted');
  var eur = function (n) { return '€' + num(n); };
  var k2 = kit('c');
  var G_X0 = 70, G_Y0 = 330, G_PXX = 42, G_PXY = 1.7;
  var gP = function (v) { return { x: Math.round(G_X0 + (v - 12) * G_PXX), y: Math.round(G_Y0 - fDay(v) * G_PXY) }; };
  var gPath = 'M ' + [12, 13, 14, 15, 16, 17, 18, 19, 20].map(function (v) { var p = gP(v); return p.x + ' ' + p.y; }).join(' L ');
  var gDot = function (a, v) { var p = gP(v); a.move(k2.id('gd'), p.x - 8, p.y - 8); };
  var gCard = function (a, v) { a.text(k2.id('gc'), hd('Kumo Line の船 · 14,000 TEU') + fld('速度', v + ' ノット') + fld('1日の燃料', num(fDay(v)) + ' t') + li('1隻の例の数値')); };
  var gAll = 'gax gay gd gc ' + [12, 14, 16, 18, 20].map(function (v) { return 'gx' + v; }).join(' ');
  var V_PX = 0.15;
  var vBars = 'vh vl0 vl1 vd0 vd1 vf0 vf1 vdl vfl';
  var R_YR = [['2020', '硫黄分の上限'], ['2023', 'CII格付け'], ['2024', 'EU ETS'], ['2025', 'FuelEU'], ['2026', 'ETS 100%']];
  var rLine = R_YR.map(function (r, k) { return 'r' + k; }).join(' ');
  var rOn = function (a, k) { k2.mark(a, rLine, k < 0 ? '' : 'r' + k, 'shp-on'); };
  var CII = ['A', 'B', 'C', 'D', 'E'];
  var ciiAll = CII.map(function (c, k) { return 'ci' + k; }).join(' ') + ' cim cin';
  var etsAll = 'eh e0 e1 e2 el0 el1 el2 escope';
  S.push({
    level: 'adv', id: 'sp-decarb', title: '燃料・速度・炭素規制', pillar: '規制', file: 'decarb.md',
    tag: '燃料は最大のコストで最大の排出源です。そして両方に最も効くレバーが<b>速度</b>です。',
    code: N2.code,
    html: svg(k2.wire('gax', 'M ' + G_X0 + ' 80 L ' + G_X0 + ' ' + G_Y0 + ' L ' + (G_X0 + 8 * G_PXX + 10) + ' ' + G_Y0, { cls: 'shp-wl', marker: 'none' }) +
        k2.wire('gcv', gPath, { cls: 'shp-wa shp-thick', marker: 'none' }) +
        k2.wire('rl', 'M 90 80 L 710 80', { cls: 'shp-wl', marker: 'none' })) +
      [12, 14, 16, 18, 20].map(function (v) { return k2.box('gx' + v, gP(v).x - 20, G_Y0 + 6, v + ' kn', { w: 40, cls: 'shp-ax shp-c' }); }).join('') +
      k2.box('gay', 10, 60, '燃料<br>t / 日', { w: 56, cls: 'shp-ax shp-c' }) +
      k2.box('gd', gP(F_V0).x - 8, gP(F_V0).y - 8, '', { w: 16, h: 16, cls: 'shp-dot amber shp-on' }) +
      k2.box('gc', 520, 60, '', { w: 260, cls: 'card amber shp-card' }) +
      k2.box('gr', 520, 250, '三乗則: (' + F_V1 + ' ÷ ' + F_V0 + ')³ × ' + F_D0 + ' t ≈ <b>' + num(fDay(F_V1)) + ' t</b>', { w: 260, cls: 'shp-tag amber' }) +
      /* voyage bars */
      k2.box('vh', 20, 30, '1航海 ' + num(F_NM) + ' 海里', { w: 760, cls: 'shp-cap' }) +
      k2.box('vdl', 20, 64, '海上日数', { w: 360, cls: 'shp-cap' }) +
      k2.box('vfl', 420, 64, '燃料消費（t）', { w: 360, cls: 'shp-cap' }) +
      [F_V0, F_V1].map(function (v, k) {
        return k2.box('vl' + k, 20, 96 + k * 50, v + ' kn', { w: 50, h: 36, cls: 'shp-blab' }) +
          k2.box('vd' + k, 80, 96 + k * 50, '<span>' + Math.round(fDays(v) * 10) / 10 + ' 日</span>', { w: Math.round(fDays(v) * 11), h: 36, cls: 'shp-bar blue' }) +
          k2.box('vf' + k, 420, 96 + k * 50, '<span>' + num(fVoy(v)) + ' t</span>', { w: Math.round(fVoy(v) * V_PX), h: 36, cls: 'shp-bar amber' });
      }).join('') +
      k2.box('vsave', 20, 214, '減速で燃料を <b>' + num(fVoy(F_V0) - fVoy(F_V1)) + ' t</b> 節約 (' + Math.round(100 * (1 - fVoy(F_V1) / fVoy(F_V0))) + '%)。代わりに海上日数が ' + Math.round(fDays(F_V1) - fDays(F_V0)) + ' 日増えます', { w: 760, cls: 'shp-tag green' }) +
      k2.box('vco2', 20, 266, 'CO₂ = 燃料 × ' + F_EF + ': ' + num(fCo2(F_V0)) + ' t @ ' + F_V0 + ' kn → <b>' + num(fCo2(F_V1)) + ' t</b> @ ' + F_V1 + ' kn', { w: 760, cls: 'shp-tag purple' }) +
      /* rules timeline */
      R_YR.map(function (r, k) { return k2.box('r' + k, 40 + k * 150, 50, '<b>' + r[0] + '</b><small>' + r[1] + '</small>', { w: 120, h: 56, cls: 'shp-node ' + ['gray', 'blue', 'purple', 'green', 'purple'][k] }); }).join('') +
      k2.box('sox', 40, 140, hd('IMO 2020 硫黄分規制') + li('燃料の硫黄分は最大<b>0.50%</b>（排出規制海域では0.10%）。') + li('船は低硫黄燃料に切り替えるか、排ガススクラバーを付けました。'), { w: 720, cls: 'card gray shp-card' }) +
      CII.map(function (c, k) { return k2.box('ci' + k, 120 + k * 112, 150, c, { w: 104, h: 50, cls: 'shp3-cii shp3-c' + k }); }).join('') +
      k2.box('cim', 120 + 2 * 112 + 40, 206, '▲', { w: 24, cls: 'shp3-mark' }) +
      k2.box('cin', 40, 250, li('各船は炭素強度（積載能力と距離あたりのCO₂）から毎年格付けされます。<b>D</b>が3年続くか<b>E</b>を1回取ると、是正計画の提出が必要です。'), { w: 720, cls: 'shp-card' }) +
      k2.box('eh', 40, 128, 'EU排出枠が必要な海運CO₂の割合', { w: 720, cls: 'shp-cap' }) +
      [[40, '2024年の排出'], [70, '2025年の排出'], [100, '2026年以降']].map(function (e, k) {
        return k2.box('el' + k, 40, 158 + k * 40, e[1], { w: 140, h: 30, cls: 'shp-blab' }) +
          k2.box('e' + k, 190, 158 + k * 40, '<span>' + e[0] + '%</span>', { w: e[0] * 5.4, h: 30, cls: 'shp-bar purple' });
      }).join('') +
      k2.box('escope', 40, 286, li('対象: EU港間の航海とEU内の停泊中の排出は<b>100%</b>、EUに出入りする航海は<b>50%</b>。'), { w: 720, cls: 'shp-card' }) +
      k2.box('ets', 40, 140, hd('EU ETSのコスト、上海 → ロッテルダム（対象50%、2026年）') +
        fld(F_V0 + ' ノット', num(fCo2(F_V0)) + ' t CO₂ × 50% × ' + eur(F_EUA) + ' = ' + eur(fEts(F_V0))) +
        fld(F_V1 + ' ノット', num(fCo2(F_V1)) + ' t CO₂ × 50% × ' + eur(F_EUA) + ' = ' + eur(fEts(F_V1))) +
        li('排出枠価格 ' + eur(F_EUA) + ' /t は例です。市場価格は変動します。'), { w: 720, cls: 'card purple shp-card' }) +
      k2.box('feu', 40, 300, li('<b>FuelEU Maritime</b>（2025年から）は、船が使うエネルギーの温室効果ガス強度に上限を設け、段階的に厳しくします。'), { w: 720, cls: 'shp-card' }) +
      /* trade-off */
      k2.box('tl', 20, 40, hd('落とし穴: 週1便のループ') + fld('海上日数 ' + F_V0 + ' kn', F_SEA) + fld('海上日数 ' + F_V1 + ' kn', F_SEA * F_V0 / F_V1) + fld('港での日数', F_PORT) +
        fld('1周', F_LOOP0 + ' → ' + F_LOOP1 + ' 日') + fld('週1便に必要な船', (F_LOOP0 / 7) + ' → ' + (F_LOOP1 / 7)), { w: 380, cls: 'card blue shp-card' }) +
      k2.box('tr', 420, 40, hd('判断で比べるもの') + li('燃料と炭素のコスト削減', 'ok') + li('もう1隻分の資本と乗組員', 'bad') + li('貨物の到着が遅れる: 荷主の在庫コスト', 'bad'), { w: 360, cls: 'card gray shp-card' }) +
      k2.moral('速度は最大の炭素レバー。ただし時間と船がかかる'),
    steps: [
      { line: N2.at('h', 'cube'), say: '船の1日の燃料消費は、速度のほぼ<b>三乗</b>で増えます。この船の消費は1日約 <b>' + F_D0 + ' t</b>（速度 ' + F_V0 + ' ノット）です。', run: function (a) {
        k2.paint(a, gAll); k2.wires(a, 'gax gcv'); gDot(a, F_V0); gCard(a, F_V0);
      }, wait: 4000 },
      { line: N2.at('slow'), say: '速度を ' + F_V1 + ' ノットに落とすと（わずか17%減）、1日の燃料は約 <b>' + num(fDay(F_V1)) + ' t</b> に下がります。これが<b>減速航行</b>です。', run: function (a) {
        k2.paint(a, gAll + ' gr'); k2.wires(a, 'gax gcv'); gDot(a, F_V1); gCard(a, F_V1);
      }, wait: 4000 },
      { line: N2.at('voy'), say: '距離 ' + num(F_NM) + '海里の航海では日数が増えますが、燃料は合計で <b>' + num(fVoy(F_V0) - fVoy(F_V1)) + ' t 少なく</b>済みます。', run: function (a) {
        k2.paint(a, vBars + ' vsave'); k2.wires(a, '');
      }, wait: 4200 },
      { line: N2.at('co2'), say: '重油を1t燃やすと、約 <b>' + F_EF + ' t の CO₂</b> が出ます。燃料の節約はそのまま炭素の削減です。', run: function (a) {
        k2.paint(a, vBars + ' vsave vco2'); k2.wires(a, '');
      }, wait: 4000 },
      { line: N2.at('h2', 'sox'), say: '規制も同じ方向に押しています。<b>2020</b>年から、IMOは船の燃料の硫黄分を世界で<b>0.50%</b>に制限しています。', run: function (a) {
        k2.paint(a, rLine + ' sox'); k2.wires(a, 'rl'); rOn(a, 0);
      }, wait: 4000 },
      { line: N2.at('cii'), say: '<b>2023</b>年から、大型船はすべて毎年A〜Eの<b>CII格付け</b>を受けます。悪い格付けなら改善計画が必要です。', run: function (a) {
        k2.paint(a, rLine + ' ' + ciiAll); k2.wires(a, 'rl'); rOn(a, 1);
        a.move(k2.id('cim'), 120 + 2 * 112 + 40, 206); a.later(700, function () { a.move(k2.id('cim'), 120 + 3 * 112 + 40, 206); });
      }, wait: 4400 },
      { line: N2.at('ets'), say: '<b>2024</b>年から、<b>EU排出量取引制度</b>が大型船を対象にしました。船主はCO₂の排出枠を買い、2026年から100%に段階導入されます。', run: function (a) {
        k2.paint(a, rLine + ' ' + etsAll); k2.wires(a, 'rl'); rOn(a, 2);
      }, wait: 4400 },
      { line: N2.at('feu'), say: 'ロッテルダム行きの航海では、減速で炭素コストが <b>' + eur(fEts(F_V0)) + '</b> から <b>' + eur(fEts(F_V1)) + '</b> に下がります。2025年からは FuelEU も圧力をかけます。', run: function (a) {
        k2.paint(a, rLine + ' ets feu'); k2.wires(a, 'rl'); rOn(a, 4);
      }, wait: 4600 },
      { line: N2.at('h3', 'trade'), say: '落とし穴: 減速するとループは <b>' + F_LOOP1 + ' 日</b>かかり（従来 ' + F_LOOP0 + '日）、週1便には <b>' + (F_LOOP1 / 7) + ' 隻</b>が必要です。従来は ' + (F_LOOP0 / 7) + '.', run: function (a) {
        k2.paint(a, 'tl tr moral'); k2.wires(a, '');
      }, wait: 4600 }
    ]
  });

  /* ======================= 3. Disruptions, cyber risk and AI ======================= */
  var N3 = notes('sp-disruption-ai', [
    ['h', '# 要衝が閉じる'],
    ['suez', 'アジア〜欧州のループは通常スエズ運河を通る'],
    ['cape', '2023年末から、多くが喜望峰を回っている'],
    ['math', '例: ループ 56 → 70日、週1便に 8 → 10隻'],
    ['b1', ''],
    ['h2', '# 波及効果'],
    ['rel', 'スケジュール信頼性: 予定から1日以内に着いた船の割合'],
    ['bunch', '遅れた船はまとめて着く。バースとヤードがあふれる'],
    ['cyber', 'サイバー攻撃: TOSが止まれば、クレーンもゲートも止まる'],
    ['b2', ''],
    ['h3', '# AIが役立つところ'],
    ['eta', 'AISの位置、天候、港のデータから到着時刻を予測'],
    ['more', 'バース計画、ヤード蔵置、ゲートOCR、クレーン保全'],
    ['human', '決めるのは人。どの計画にも手動の代替手段が必要']
  ]);
  var X_L0 = 56, X_L1 = 70, X_S0 = X_L0 / 7, X_S1 = X_L1 / 7;
  var X_DEV = [-6, 3, 30, 12, 50, -2, 8, 70, 20, 4];
  var X_OK = X_DEV.filter(function (h) { return Math.abs(h) <= 24; }).length, X_REL = Math.round(100 * X_OK / X_DEV.length);
  var X_ESCH = [20, 8, 30, 14, 18], X_EAI = [5, 3, 8, 4, 5];
  var mae = function (r) { return sum(r) / r.length; };
  if (X_S0 !== 8 || X_S1 !== 10 || X_OK !== 7 || X_REL !== 70 || mae(X_ESCH) !== 18 || mae(X_EAI) !== 5) throw new Error('sp-disruption-ai: data drifted');
  var k3 = kit('x');
  var X_SUEZ = [[640, 150], [520, 128], [420, 112], [330, 104], [220, 92], [120, 84]];
  var X_CAPE = [[640, 160], [560, 250], [460, 360], [350, 396], [250, 350], [190, 230], [120, 96]];
  var xShip = function (a, pts) {
    var go = function (k) { a.move(k3.id('ship'), pts[k][0] - 13, pts[k][1] - 13); };
    go(0); for (var k = 1; k < pts.length; k++) (function (k) { a.later(420 * k, function () { go(k); }); })(k);
  };
  var xMap = 'asia eur afr suezl capel mcard';
  var xMc = function (a, h, rows) { a.text(k3.id('mcard'), hd(h) + rows.map(function (r) { return li(r); }).join('')); };
  var R_X0 = 120, R_PX = 6;
  var rx = function (h) { return Math.round(R_X0 + (h + 24) * R_PX); };
  var relAll = 'rwin rax0 rax1 rax2 rax3 rlab ' + X_DEV.map(function (h, k) { return 'rd' + k; }).join(' ');
  var B_PLAN = [0, 1, 2, 3, 4], B_ACT = [[176, 170], [470, 150], [500, 196], [530, 242], [696, 170]];
  var bx = function (p) { return 150 + p * 130; };
  var bunAll = 'bp bpl bal ' + B_PLAN.map(function (p, k) { return 'bq' + k + ' ba' + k; }).join(' ');
  var cyAll = 'cy0 cy1 cy2 cy3 cyc';
  var AI = [['バース計画', '予測した到着時刻からバース枠を提案'], ['ヤード蔵置', '次の荷役が安く済む場所に置く'], ['ゲートOCR', 'カメラでコンテナ番号と車両番号を読む'], ['クレーン保全', '故障前にセンサーデータから摩耗を見つける']];
  var aiAll = AI.map(function (x, k) { return 'ai' + k; }).join(' ') + ' aih';
  S.push({
    level: 'adv', id: 'sp-disruption-ai', title: '混乱・サイバーリスク・AI', pillar: 'リスク', file: 'disruption-ai.md',
    tag: '港は<b>混乱</b>と共にあります。備え、システムを守り、<b>データ</b>で計画を磨きます。',
    code: N3.code,
    html: svg(k3.wire('suez', 'M ' + X_SUEZ.map(function (p) { return p.join(' '); }).join(' L '), { cls: 'shp-wb shp-thick' }) +
        k3.wire('cape', 'M ' + X_CAPE.map(function (p) { return p.join(' '); }).join(' L '), { cls: 'shp-wa shp-thick' })) +
      k3.box('asia', 650, 120, '<b>アジア</b>', { w: 120, h: 60, cls: 'shp-zone green' }) +
      k3.box('eur', 30, 50, '<b>北欧州</b>', { w: 130, h: 60, cls: 'shp-zone blue' }) +
      k3.box('afr', 240, 150, '<b>アフリカ</b>', { w: 190, h: 200, cls: 'shp-land shp3-afr' }) +
      k3.box('suezl', 300, 74, 'スエズ運河', { w: 100, cls: 'shp-tag blue' }) +
      k3.box('capel', 300, 404, '喜望峰', { w: 150, cls: 'shp-tag amber' }) +
      k3.box('ship', 627, 137, '🚢', { w: 26, h: 26, cls: 'shp-dot blue' }) +
      k3.box('mcard', 500, 220, '', { w: 280, cls: 'card gray shp-card' }) +
      /* reliability */
      k3.box('rlab', 20, 30, 'ロッテルダムへの10回の到着 · 予定より早い(−)・遅い(+)時間', { w: 760, cls: 'shp-cap' }) +
      k3.box('rwin', rx(-24), 70, '<span>1日以内</span>', { w: rx(24) - rx(-24), h: 240, cls: 'shp3-win' }) +
      [-24, 0, 24, 72].map(function (h, k) { return k3.box('rax' + k, rx(h) - 30, 318, (h > 0 ? '+' : '') + h + ' h', { w: 60, cls: 'shp-ax shp-c' }); }).join('') +
      X_DEV.map(function (h, k) { return k3.box('rd' + k, rx(h) - 9, 80 + k * 22, '', { w: 18, h: 18, cls: 'shp-dot ' + (Math.abs(h) <= 24 ? 'green' : 'red') }); }).join('') +
      k3.box('rres', 140, 350, 'スケジュール信頼性 = ' + X_OK + ' / ' + X_DEV.length + ' = <b>' + X_REL + '%</b>', { w: 520, cls: 'shp-tag amber' }) +
      /* bunching */
      k3.box('bpl', 20, 70, '予定', { w: 110, h: 40, cls: 'shp-blab' }) +
      k3.box('bal', 20, 170, '実際', { w: 110, h: 40, cls: 'shp-blab' }) +
      k3.box('bp', 140, 40, 'Minato Container Terminal への船の到着（月〜金）', { w: 640, cls: 'shp-cap' }) +
      B_PLAN.map(function (p, k) { return k3.box('bq' + k, bx(p), 70, '船 ' + (k + 1), { w: 90, h: 40, cls: 'shp-tok blue' }); }).join('') +
      B_PLAN.map(function (p, k) { return k3.box('ba' + k, bx(p), 170, '船 ' + (k + 1), { w: 90, h: 40, cls: 'shp-tok ' + (k > 0 && k < 4 ? 'red' : 'green') }); }).join('') +
      k3.box('bn', 40, 300, li('1日のうちに3隻が着きます。バース2つでは受けきれず、船は沖で待ち、輸出コンテナはヤードに積み上がり、トラックが並びます。'), { w: 720, cls: 'shp-card' }) +
      /* cyber */
      k3.box('cy0', 300, 60, '<b>TOS</b><small>停止: ランサムウェア</small>', { w: 200, h: 70, cls: 'shp-node red' }) +
      k3.box('cy1', 60, 190, '<b>クレーン</b><small>作業指示なし</small>', { w: 180, h: 60, cls: 'shp-node gray shp3-down' }) +
      k3.box('cy2', 310, 190, '<b>ゲート</b><small>許可を確認できない</small>', { w: 180, h: 60, cls: 'shp-node gray shp3-down' }) +
      k3.box('cy3', 560, 190, '<b>ヤード</b><small>コンテナ位置が不明</small>', { w: 180, h: 60, cls: 'shp-node gray shp3-down' }) +
      k3.box('cyc', 40, 280, hd('起きる前に備える') + li('攻撃者が届かないオフラインのバックアップと、テスト済みの復旧時間') + li('運用ネットワークを事務系ITから分離') + li('手動の代替手段: 印刷したリスト、無線、年2回の訓練'), { w: 720, cls: 'card red shp-card' }) +
      /* ETA */
      k3.box('ein', 20, 40, hd('入力') + li('<b>AIS</b>: 船の位置と速度、数分ごと') + li('天候と海象') + li('港のデータ: バース待ち、過去の寄港'), { w: 300, cls: 'card blue shp-card' }) +
      k3.box('emod', 350, 90, '<b>ETAモデル</b><small>過去の航海で学習</small>', { w: 140, h: 70, cls: 'shp-node purple shp-on' }) +
      k3.box('eh', 520, 40, '5隻の平均誤差（時間）', { w: 260, cls: 'shp-cap' }) +
      k3.box('el0', 520, 70, 'スケジュールのETA', { w: 260, cls: 'shp-cap' }) +
      k3.box('eb0', 520, 92, '<span>' + mae(X_ESCH) + ' h</span>', { w: mae(X_ESCH) * 13, h: 30, cls: 'shp-bar red' }) +
      k3.box('el1', 520, 132, 'モデルのETA', { w: 260, cls: 'shp-cap' }) +
      k3.box('eb1', 520, 154, '<span>' + mae(X_EAI) + ' h</span>', { w: mae(X_EAI) * 13, h: 30, cls: 'shp-bar green' }) +
      k3.box('enote', 20, 290, li('船ごとの誤差: スケジュール ' + X_ESCH.join(', ') + ' h、モデル ' + X_EAI.join(', ') + ' h。ETAが良くなれば、ターミナルはバース、クレーン、作業班を1日早く計画できます。'), { w: 760, cls: 'shp-card' }) +
      /* more AI */
      k3.box('aih', 20, 30, 'ターミナルでのその他のAI活用', { w: 760, cls: 'shp-cap' }) +
      AI.map(function (x, k) { return k3.box('ai' + k, 20 + (k % 2) * 390, 64 + Math.floor(k / 2) * 92, '<b>' + x[0] + '</b><small>' + x[1] + '</small>', { w: 370, h: 76, cls: 'shp-node purple' }); }).join('') +
      k3.box('hum', 120, 266, '計画はすべてプランナーが承認 · 手動の代替手段はテストを続ける', { w: 560, cls: 'shp-tag green' }) +
      k3.moral('混乱に備え、代替手段を試し、データで磨く'),
    steps: [
      { line: N3.at('h', 'suez'), say: 'アジア〜欧州のループは通常、アジアと欧州を結ぶ近道の<b>スエズ運河</b>を通ります。', run: function (a) {
        k3.paint(a, xMap + ' ship'); k3.wires(a, 'suez'); xShip(a, X_SUEZ);
        xMc(a, '通常のループ', ['1周: <b>' + X_L0 + ' 日</b>', '週1便: ' + X_L0 + ' ÷ 7 = <b>' + X_S0 + ' 隻</b>']);
      }, wait: 4000 },
      { line: N3.at('cape'), say: '2023年末から紅海付近で船への攻撃が続き、多くの船社が代わりに<b>喜望峰</b>を回るようになりました。ずっと長い航路です。', run: function (a) {
        k3.paint(a, xMap + ' ship'); k3.wires(a, 'suez cape'); xShip(a, X_CAPE);
        xMc(a, '迂回したループ', ['片道で数千マイル余分', '燃料も日数も増え、週1便の約束は同じ']);
      }, wait: 4400 },
      { line: N3.at('math'), say: 'この例ではループが ' + X_L0 + ' 日から <b>' + X_L1 + ' 日</b>に延びます。週1便を保つには <b>' + X_S1 + ' 隻</b>が必要です。従来は ' + X_S0 + '.', run: function (a) {
        k3.paint(a, xMap + ' ship'); k3.wires(a, 'cape'); a.move(k3.id('ship'), X_CAPE[6][0] - 13, X_CAPE[6][1] - 13);
        xMc(a, 'ループの計算', [X_L1 + ' ÷ 7 = <b>' + X_S1 + ' 隻</b>', (X_S1 - X_S0) + ' 隻をループに追加', '船腹が吸収され、運賃が上がる']);
      }, wait: 4400 },
      { line: N3.at('h2', 'rel'), say: '<b>スケジュール信頼性</b>は予定から1日以内に着いた船を数えます。ここでは ' + X_OK + ' / ' + X_DEV.length + ' 隻だけが間に合いました: <b>' + X_REL + '%</b>.', run: function (a) {
        k3.paint(a, relAll + ' rres'); k3.wires(a, '');
      }, wait: 4400 },
      { line: N3.at('bunch'), say: '遅れた船は1隻ずつ遅れて着くのではなく、<b>まとまって</b>着きます。3隻が同時に来て、ターミナルはバースもヤードも足りなくなります。', run: function (a) {
        k3.paint(a, bunAll + ' bn'); k3.wires(a, '');
        B_PLAN.forEach(function (p, k) { a.move(k3.id('ba' + k), bx(p), 170); });
        a.later(500, function () { B_ACT.forEach(function (p, k) { a.move(k3.id('ba' + k), p[0], p[1]); }); });
      }, wait: 4400 },
      { line: N3.at('cyber'), say: 'TOSへの<b>サイバー攻撃</b>は、TOSに頼るすべてを止めます。クレーン、ゲート、ヤードです。こうして何日も止まった港があります。', run: function (a) {
        k3.paint(a, cyAll); k3.wires(a, '');
      }, wait: 4600 },
      { line: N3.at('h3', 'eta'), say: '次は良い面です。<b>ETAモデル</b>はAISの位置、天候、港のデータを読みます。ここでの平均誤差は <b>' + mae(X_EAI) + ' h</b>。スケジュールでは ' + mae(X_ESCH) + ' h でした。', run: function (a) {
        k3.paint(a, 'ein emod eh el0 eb0 el1 eb1 enote'); k3.wires(a, '');
        a.send(k3.id('ein'), k3.id('emod'), 'AIS');
      }, wait: 4600 },
      { line: N3.at('more'), say: 'AIは<b>バース</b>の計画、<b>ヤード</b>の置き場所選び、<b>ゲート</b>での番号読み取り、<b>クレーン</b>の故障予測にも役立ちます。', run: function (a) {
        k3.paint(a, aiAll); k3.wires(a, '');
      }, wait: 4200 },
      { line: N3.at('human'), say: 'でもモデルは間違えるし、システムは落ちます。<b>決めるのはプランナー</b>で、手動の代替手段もテストを続けます。', run: function (a) {
        k3.paint(a, aiAll + ' hum moral'); k3.wires(a, '');
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'sp-docs-customs': {
      facts: [
        ['船荷証券', '貨物の受取証、運送契約の証拠、そして原本の流通性B/Lであれば権利証券。'],
        ['海上運送状（Sea waybill）', '流通性のない運送書類: 指定された荷受人が原本なしで受け取れる。'],
        ['インコタームズ2020', 'どの費用を誰が払い、売主と買主の間でどこでリスクが移るかを定めるICCの規則。'],
        ['FOB, CFR, CIF', '海上・内陸水路輸送用の規則で、積地港の本船上でリスクが移る。'],
        ['HSコード', 'HS（統一システム）の品目コード: 世界共通の6桁を各国が細分する。'],
        ['CIF評価', '日本を含む多くの国は、輸入品の課税価格をCIF基準で決める。']
      ],
      pitfalls: [
        'CIFならリスクが仕向地まで移らないと思い込む: CIFでは積地港の本船上でリスクが移る。',
        '内陸デポで引き渡すコンテナにFOBやCIFを使う。ICCはコンテナにはFCAやCIPを勧めている。',
        'B/Lの原本をなくす: 原本がないと、銀行保証なしには船社は貨物を引き渡さない。'
      ],
      uses: [
        '売買契約を読み、誰が貨物に保険を掛けるべきかを確かめる。',
        '契約前に輸入品の陸揚げ原価を見積もる。',
        '船社がまだコンテナを引き渡さない理由を買主に説明する。'
      ],
      interview: [
        { q: 'CIF東京の条件で、船が途中で沈みました。貨物の損失を負うのは誰？', a: '買主です。貨物が積地港で本船に積まれた時点でリスクが移ったからです。売主は保険を掛ける義務があったので、買主はその保険に請求します。' },
        { q: '日本ではなぜ課税価格に運賃と保険料が含まれるの？', a: '日本は輸入品をCIF基準で評価するので、関税は商品に輸入港までの運賃と保険料を足した額に課されます。' }
      ]
    },
    'sp-decarb': {
      facts: [
        ['減速航行', '燃料を節約するため設計速度より遅く走ること。1日の燃料は速度のほぼ三乗で減る。'],
        ['IMO 2020', '2020年1月1日からの、船舶燃料の硫黄分0.50%という世界的上限（排出規制海域では0.10%）。'],
        ['CII', '炭素強度指標: 船の運航上の炭素強度を毎年A〜Eで格付けする。2023年から。'],
        ['海運へのEU ETS', '2024年から船主はCO₂の排出枠を償却する。2024年分の排出の40%、2025年分の70%、2026年から100%。'],
        ['FuelEU Maritime', '2025年からのEUの規則で、船上で使うエネルギーの温室効果ガス強度を制限する。']
      ],
      pitfalls: [
        '三乗則が正確だと思う: 実際の曲線は船体、天候、積載で変わる。方向と大まかな大きさに使う。',
        '燃料の節約だけを数える: 遅いループは船が多く要り、貨物も遅れる。',
        'ETSの対象50%を永遠に半分のコストと考える: 段階導入と対象の規則で、請求額は年ごとに変わる。'
      ],
      uses: [
        '船社が欧州向け運賃に上乗せする炭素サーチャージを見積もる。',
        '新しい航路の速度案を比べる。',
        '船のCII格付けを用船者に説明する。'
      ],
      interview: [
        { q: '船が20ノットから16ノットに減速すると、1日の燃料はおよそどう変わる？', a: '三乗則で (16 ÷ 20)³ = 0.512、つまり約半分です。航海全体では航海が長くなるので節約は少なく、燃料は約 (0.8)² = 64% になります。' },
        { q: '減速航行ではなぜループに船が多く要るの？', a: '1周が長くなり、週1便には 1周の日数 ÷ 7 隻が必要だからです。' }
      ]
    },
    'sp-disruption-ai': {
      facts: [
        ['チョークポイント（要衝）', '多くの航路が頼る狭い水路。スエズ運河、パナマ運河、マラッカ海峡など。'],
        ['スケジュール信頼性', '公表スケジュールから決められた幅（多くは1日）以内に着いた船の割合。'],
        ['AIS', '船舶自動識別装置: 船が識別情報、位置、針路、速度を発信する。'],
        ['NotPetya（2017年）', 'Maerskのシステムを世界中で混乱させ、そのターミナルを数日止めたマルウェア攻撃。'],
        ['名古屋（2023年7月）', 'ランサムウェア攻撃で名古屋港のコンテナターミナルのシステムが約2日間止まった。']
      ],
      pitfalls: [
        '平均的な週だけを計画する: 混乱の後に船がまとまって来たときこそ、ターミナルは本当に場所が足りなくなる。',
        'バックアップをTOSと同じネットワークに置き、ランサムウェアが届いてしまう。',
        'モデルのETAを検証せずに信じる: 普通の年で学習したモデルは、異常な年に外れる。'
      ],
      uses: [
        'ターミナルの混乱対応プレイブックを作る。',
        '週1便に追加の船が要る理由を顧客に説明する。',
        'ETA予測プロジェクトのビジネスケースを書く。'
      ],
      interview: [
        { q: 'ループが63日から77日に延びました。週1便に何隻必要？', a: '77 ÷ 7 = 11隻。63日のときの9隻より2隻多くなります。' },
        { q: 'ETA予測モデルをどう評価する？', a: '同じ過去の航海で、モデルの平均誤差（例えば時間単位の平均絶対誤差）をスケジュールの誤差と比べます。普通の週だけでなく、異常な時期でも確かめます。' }
      ]
    }
  });
})();
