/* Agriculture & AgriTech track: Advanced lessons (level 'adv'): precision farming with variable-rate fertiliser,
 * AI pest and disease detection judged by precision, recall and cost, and pesticide rules with lot traceability.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; steps find their note lines by fixed keys
 * (notes().at), so the Japanese copy stays aligned. Every step paints its full end state (kit().paint shows
 * exactly the listed items), so a deep link lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies, products, prices and figures are fictional examples. CSS: core.css + advanced.css (prefix agr-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var sum = function (r) { return r.reduce(function (s, v) { return s + v; }, 0); };
  var yen = function (n) { return (n < 0 ? '−¥' : '¥') + Math.round(Math.abs(n)).toLocaleString('en-US'); };
  var num = function (n) { return Math.round(n).toLocaleString('en-US'); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h, c) { return '<div class="agr-li' + (c ? ' agr-' + c : '') + '">' + h + '</div>'; };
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
    var id = function (k) { return 'agr-' + key + '-' + k; };
    var ids = function (on) { return on.split(/\s+/).filter(Boolean).map(id); };
    return {
      id: id,
      box: function (k, x, y, html, o) {
        o = o || {}; all.push(id(k));
        return I(id(k), x, y, html, { w: o.w, h: o.h, style: o.style, cls: (o.cls || '') + ' hidden' });
      },
      wire: function (k, d, o) { wl.push(id(k)); return wire(id(k), d, o || {}); },
      moral: function (text, y) { all.push(id('moral')); return I(id('moral'), 0, y || 400, '<span>' + text + '</span>', { w: 800, cls: 'moral agr-moral hidden' }); },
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
  var tbl = function (head, rows) {
    return '<table class="agr-m-tbl"><tr>' + head.map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr>' +
      rows.map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</table>';
  };
  var S = [];

  /* ======================= 1. Precision farming: variable-rate fertiliser ======================= */
  var N1 = notes('ag-precision', [
    ['h', '# 圃場をゾーンで見る'],
    ['img', 'ドローンや衛星の画像を、ゾーンの格子に分ける'],
    ['ndvi', 'NDVI = (NIR − Red) ÷ (NIR + Red)。高いほど緑の葉が多い'],
    ['cls', 'ゾーンを分類：生育の弱い・中くらい・強い'],
    ['b1', ''],
    ['h2', '# 地図から機械へ'],
    ['uni', '均一施肥：どこでも同じ量'],
    ['vr', '可変施肥（VR）：ゾーンごとの量＝処方マップ'],
    ['mach', '散布機はマップと自分の GNSS 位置を読む'],
    ['b2', ''],
    ['h3', '# 元は取れるか？'],
    ['save', '節約した肥料 − サービス費用'],
    ['yld', '+ 増収分の価値'],
    ['truth', '量を変える前に、現地で原因を確かめる']
  ]);
  /* Hoshi Farm (fictional): 10 ha of wheat in 40 zones of 0.25 ha */
  var V_COLS = 8, V_ZHA = 0.25;
  var V_NDVI = [
    0.72, 0.75, 0.71, 0.66, 0.62, 0.58, 0.60, 0.64,
    0.74, 0.78, 0.70, 0.63, 0.57, 0.52, 0.56, 0.61,
    0.71, 0.73, 0.68, 0.60, 0.50, 0.44, 0.48, 0.59,
    0.70, 0.72, 0.65, 0.58, 0.53, 0.47, 0.51, 0.62,
    0.76, 0.73, 0.69, 0.63, 0.59, 0.54, 0.64, 0.67];
  var V_LO = 0.55, V_HI = 0.70, V_RATE = [130, 115, 90], V_UNI = 120, V_NPRICE = 200, V_SVC = 1500;
  var V_YBASE = 6000, V_YGAIN = 0.02, V_WPRICE = 40;
  var vCls = function (v) { return v < V_LO ? 0 : v < V_HI ? 1 : 2; };
  var V_CNT = [0, 0, 0]; V_NDVI.forEach(function (v) { V_CNT[vCls(v)]++; });
  var V_HA = V_NDVI.length * V_ZHA;
  var V_UKG = V_UNI * V_HA, V_VKG = sum(V_NDVI.map(function (v) { return V_RATE[vCls(v)] * V_ZHA; }));
  var V_SAVEKG = V_UKG - V_VKG, V_SAVE = V_SAVEKG * V_NPRICE, V_COST = V_SVC * V_HA;
  var V_GAINKG = V_YBASE * V_HA * V_YGAIN, V_GAIN = V_GAINKG * V_WPRICE, V_NET = V_SAVE + V_GAIN - V_COST;
  var V_NIR = 0.50, V_RED = 0.08, V_EX = (V_NIR - V_RED) / (V_NIR + V_RED);
  if (V_NDVI.length !== 40 || V_HA !== 10 || V_CNT.join() !== '8,20,12' || V_UKG !== 1200 || V_VKG !== 1105 || V_SAVE !== 19000 ||
    V_COST !== 15000 || V_GAINKG !== 1200 || V_GAIN !== 48000 || V_NET !== 52000 || V_EX.toFixed(2) !== '0.72') throw new Error('ag-precision: data drifted');
  var V_CELL = 40, V_GAP = 4, V_X0 = 20, V_Y0 = 70, V_TRUTH = 21;
  var kv = kit('vra');
  var V_TONE = ['amber', 'green', 'green'], V_K = ['40%', '22%', '55%'];
  var vGrid = function (mode) {
    return V_NDVI.map(function (v, k) {
      var c = vCls(v), x = (k % V_COLS) * (V_CELL + V_GAP), y = Math.floor(k / V_COLS) * (V_CELL + V_GAP);
      var tone = mode === 'img' || mode === 'uni' ? 'gray' : V_TONE[c], kk = mode === 'img' ? '18%' : mode === 'uni' ? '30%' : V_K[c];
      var txt = mode === 'ndvi' ? v.toFixed(2) : mode === 'uni' ? String(V_UNI) : mode === 'vr' ? String(V_RATE[c]) : '';
      return '<span class="agr-cell agr-a-cell ' + tone + (mode === 'truth' && k === V_TRUTH ? ' agr-a-ring' : '') + '" style="left:' + x + 'px;top:' + y + 'px;--k:' + kk + '">' + txt + '</span>';
    }).join('');
  };
  var V_GW = V_COLS * (V_CELL + V_GAP) - V_GAP, V_GH = 5 * (V_CELL + V_GAP) - V_GAP;
  var V_CARD = {
    ndvi: hd('NDVI：緑の濃さの指標') + li('健康な葉は<b>近赤外線</b>（NIR）を強く反射し、<b>赤色光</b>を吸収します。') +
      li('例のゾーン：NIR ' + V_NIR.toFixed(2) + '、Red ' + V_RED.toFixed(2) + ' → (0.50 − 0.08) ÷ (0.50 + 0.08) = <b>' + V_EX.toFixed(2) + '</b>'),
    cls: hd('生育の3クラス') + li('🟠 弱い（ ' + V_LO.toFixed(2) + '): <b>' + V_CNT[0] + ' ゾーン</b>') +
      li('🟢 中くらい：<b>' + V_CNT[1] + ' ゾーン</b>') + li('🌳 強い（' + V_HI.toFixed(2) + ' 以上）：<b>' + V_CNT[2] + ' ゾーン</b>'),
    uni: hd('均一施肥の計画') + li('<b>' + V_UNI + ' kg N / ha</b>（全ゾーン）') + li('合計： ' + V_UNI + ' × ' + V_HA + ' ha = <b>' + num(V_UKG) + ' kg N</b>'),
    vr: hd('処方マップ（VR）') + li('弱 ' + V_RATE[0] + ' · 中 ' + V_RATE[1] + ' · 強 ' + V_RATE[2] + ' kg N / ha') +
      li('合計：<b>' + num(V_VKG) + ' kg N</b>、均一より ' + V_SAVEKG + ' kg 少ない'),
    mach: hd('マップを機械へ') + li('ファイルはトラクターの端末へ。作業機とは <b>ISOBUS</b> で通信します。') +
      li('<b>GNSS</b> で散布機が新しいゾーンに入ると、量が自動で変わります。'),
    save: hd('肥料の節約とサービス費用') + li(V_SAVEKG + ' kg × ' + yen(V_NPRICE) + ' / kg = <b>' + yen(V_SAVE) + '</b> の節約') +
      li('マッピングサービス： ' + yen(V_SVC) + ' / ha × ' + V_HA + ' ha = <b>' + yen(V_COST) + '</b>', 'bad'),
    yld: hd('増収の効果を加える') + li('+2%（ ' + num(V_YBASE * V_HA) + ' kg）= ' + num(V_GAINKG) + ' kg × ' + yen(V_WPRICE) + ' = <b>' + yen(V_GAIN) + '</b>') +
      li('純額： ' + yen(V_SAVE) + ' + ' + yen(V_GAIN) + ' − ' + yen(V_COST) + ' = <b>' + yen(V_NET) + '</b>／年', 'ok'),
    truth: hd('まず現地確認') + li('この弱いゾーンは窒素不足ではなく、<b>湿害</b>かもしれません。') +
      li('肥料を増やしても湿った土は直りません。量を変える前に<b>ゾーンを歩いて</b>土を掘りましょう。', 'bad')
  };
  var V_TONEC = { ndvi: 'green', cls: 'green', uni: 'gray', vr: 'blue', mach: 'blue', save: 'amber', yld: 'green', truth: 'red' };
  var vStep = function (a, mode, card, extra) {
    kv.paint(a, 'ttl grid' + (card ? ' card' : '') + (extra ? ' ' + extra : ''));
    a.text(kv.id('grid'), vGrid(mode));
    if (card) { a.text(kv.id('card'), V_CARD[card]); kv.tone(a, 'card', V_TONEC[card]); }
  };
  S.push({
    level: 'adv', id: 'ag-precision', title: '精密農業：可変施肥', pillar: 'デジタル', file: 'precision.md',
    tag: '<b>NDVI マップ</b>で圃場をゾーンに分け、<b>処方マップ</b>でゾーンごとの量を決めます。採算は<b>節約だけでなく収量</b>で決まります。',
    code: N1.code,
    html:
      kv.box('ttl', V_X0, 40, 'Hoshi Farm · 小麦 10 ha · 0.25 ha のゾーン 40 個', { w: 370, cls: 'agr-cap' }) +
      kv.box('grid', V_X0, V_Y0, vGrid('img'), { w: V_GW, h: V_GH, cls: 'agr-a-grid' }) +
      kv.box('card', 400, 70, V_CARD.ndvi, { w: 380, cls: 'card green agr-card' }) +
      kv.box('trac', V_X0 + V_GW - 34, V_Y0 + V_GH + 10, '🚜', { w: 34, cls: 'agr-a-trac' }) +
      kv.box('file', V_X0, V_Y0 + V_GH + 14, '📄 処方ファイル → 端末', { w: 260, cls: 'agr-tag blue' }) +
      kv.box('tot', 400, 300, '均一 <b>' + num(V_UKG) + ' kg</b> → VR <b>' + num(V_VKG) + ' kg</b> N', { w: 380, cls: 'agr-tag green' }) +
      kv.moral('圃場を地図にし、ゾーンを現地確認し、量の調整は機械に任せる'),
    steps: [
      { line: N1.at('h', 'img'), say: 'ドローンが Hoshi Farm の小麦 10 ha の上を飛びます。画像は 0.25 ha ずつ、<b>40 のゾーン</b>に分けられます。', run: function (a) {
        vStep(a, 'img', null);
      }, wait: 3600 },
      { line: N1.at('ndvi'), say: '<b>NDVI</b> は近赤外線と赤色光を比べます。緑で健康な葉は高く、薄い・弱った作物は低くなります。', run: function (a) {
        vStep(a, 'ndvi', 'ndvi');
      }, wait: 4200 },
      { line: N1.at('cls'), say: 'ゾーンを分類します：<b>' + V_CNT[0] + ' が弱い</b>、 ' + V_CNT[1] + ' が中くらい、 ' + V_CNT[2] + ' が強い。弱い部分は圃場の右側にあります。', run: function (a) {
        vStep(a, 'ndvi', 'cls');
      }, wait: 4000 },
      { line: N1.at('h2', 'uni'), say: '従来は<b>均一施肥</b>です： ' + V_UNI + ' kg の窒素を 1 ha ごとにどこでも。合計 <b>' + num(V_UKG) + ' kg</b>。', run: function (a) {
        vStep(a, 'uni', 'uni');
      }, wait: 3800 },
      { line: N1.at('vr'), say: '<b>処方マップ</b>はクラスごとに量を決めます。ここでは農学の専門家が弱いゾーンに多く、強いゾーンに少なく施します：<b>' + num(V_VKG) + ' kg</b>。', run: function (a) {
        vStep(a, 'vr', 'vr', 'tot');
      }, wait: 4200 },
      { line: N1.at('mach'), say: 'マップはファイルとしてトラクターへ。散布機は自分の <b>GNSS 位置</b>を知っていて、ゾーンに入るたびに量を変えます。', run: function (a) {
        vStep(a, 'vr', 'mach', 'trac file'); a.move(kv.id('trac'), V_X0 + V_GW - 34, V_Y0 + V_GH + 10);
      }, wait: 4000 },
      { line: N1.at('h3', 'save'), say: '元は取れるか？ ' + V_SAVEKG + ' kg の節約は <b>' + yen(V_SAVE) + '</b> の価値。一方マッピングサービスは ' + yen(V_COST) + '。節約だけではほぼ相殺です。', run: function (a) {
        vStep(a, 'vr', 'save', 'tot');
      }, wait: 4200 },
      { line: N1.at('yld'), say: '本当の効果は<b>収量</b>です。2% の増収で ' + yen(V_GAIN) + '、純額は <b>' + yen(V_NET) + '</b>／年（この圃場）。', run: function (a) {
        vStep(a, 'vr', 'yld', 'tot');
      }, wait: 4200 },
      { line: N1.at('truth'), say: '注意点：NDVI が低いのは、ゾーンが弱い<b>こと</b>を示すだけで、<b>理由</b>は示しません。湿害なら、窒素を増やしても無駄です。', run: function (a) {
        vStep(a, 'truth', 'truth');
      }, wait: 4200 },
      { line: N1.at('h3', 'truth'), say: '精密農業がうまくいくのは、マップ・現地での<b>専門家の確認</b>・機械の三つが一致したときです。', run: function (a) {
        vStep(a, 'vr', 'yld', 'tot moral');
      }, wait: 4200 }
    ]
  });

  /* ======================= 2. AI pest and disease detection ======================= */
  var N2 = notes('ag-ai-pests', [
    ['h', '# 画像モデルが病気の葉を見つける'],
    ['data', '見回り担当がスマホで撮った葉の写真 1,000 枚。本当に病気は 100 枚'],
    ['th', 'モデルがスコアを出し、しきい値を超えたら警告'],
    ['b1', ''],
    ['h2', '# 4つの結果を数える'],
    ['cm', '混同行列：病気か健康か × 警告ありかなしか'],
    ['prec', '適合率（Precision）= 正しい警告 ÷ 全警告'],
    ['rec', '再現率（Recall）= 正しい警告 ÷ 病気の葉すべて'],
    ['cost', '費用 = 見逃し × 見逃しの費用 + 誤警告 × 確認の費用'],
    ['b2', ''],
    ['h3', '# 安全に運用する'],
    ['low', 'しきい値を下げる：確認は増え、見逃しは減る'],
    ['hitl', '散布の前に人が確認する'],
    ['drift', '新しい地域や品種：測り直して再学習']
  ]);
  /* 1,000 photos, 100 sick; each dot = 10 photos. [TP, FN, FP, TN] per threshold. Fictional costs. */
  var A_N = 1000, A_SICK = 100, A_MISS = 30000, A_CHECK = 2000, A_MIN = 5;
  var A_T = { hi: { t: '0.5', m: [80, 20, 60, 840] }, lo: { t: '0.3', m: [90, 10, 150, 750] } };
  var aMet = function (m) { return { p: 100 * m[0] / (m[0] + m[2]), r: 100 * m[0] / (m[0] + m[1]), c: m[1] * A_MISS + m[2] * A_CHECK, f: m[0] + m[2] }; };
  var A_HI = aMet(A_T.hi.m), A_LO = aMet(A_T.lo.m), A_HOURS = A_LO.f * A_MIN / 60;
  var A_SICKDOT = [3, 17, 24, 38, 45, 52, 66, 71, 83, 95];
  var A_FN = { hi: [45, 95], lo: [95] };
  var A_FP = { hi: [8, 30, 57, 61, 77, 88], lo: [8, 30, 57, 61, 77, 88, 12, 27, 34, 49, 54, 69, 80, 91, 99] };
  if (sum(A_T.hi.m) !== A_N || sum(A_T.lo.m) !== A_N || A_T.hi.m[0] + A_T.hi.m[1] !== A_SICK || A_T.lo.m[0] + A_T.lo.m[1] !== A_SICK ||
    A_HI.p.toFixed(1) !== '57.1' || A_HI.r !== 80 || A_HI.c !== 720000 || A_LO.p.toFixed(1) !== '37.5' || A_LO.r !== 90 || A_LO.c !== 600000 ||
    A_HOURS !== 20 || A_FN.hi.length * 10 !== A_T.hi.m[1] || A_FN.lo.length * 10 !== A_T.lo.m[1] || A_FP.hi.length * 10 !== A_T.hi.m[2] ||
    A_FP.lo.length * 10 !== A_T.lo.m[2] || A_SICKDOT.length * 10 !== A_SICK) throw new Error('ag-ai-pests: data drifted');
  var ka = kit('pst');
  var aDots = function (mode) {
    var h = '';
    for (var k = 0; k < 100; k++) {
      var sick = A_SICKDOT.indexOf(k) >= 0, flag = false;
      if (mode === 'hi' || mode === 'lo') flag = sick ? A_FN[mode].indexOf(k) < 0 : A_FP[mode].indexOf(k) >= 0;
      h += '<span class="agr-a-dot' + (sick && mode !== 'none' ? ' agr-a-sick' : '') + (flag ? ' agr-a-flag' : '') + '"></span>';
    }
    return h;
  };
  var aMatrix = function (key) {
    var m = A_T[key].m;
    return hd('しきい値 ' + A_T[key].t + ' · 写真 1,000 枚') + tbl(['', '警告あり', '警告なし'], [
      ['<b>病気</b>', '✅ ' + m[0], '❌ <b>' + m[1] + '</b> 件の見逃し'],
      ['<b>健康</b>', '⚠️ ' + m[2] + ' 件の誤警告', m[3]]
    ]);
  };
  var aMetric = function (key, show) {
    var x = key === 'hi' ? A_HI : A_LO, m = A_T[key].m;
    return hd('どれくらい良い？') + (show > 0 ? li('適合率 ' + m[0] + ' ÷ ' + x.f + ' = <b>' + x.p.toFixed(1) + '%</b>') : '') +
      (show > 1 ? li('再現率 ' + m[0] + ' ÷ ' + A_SICK + ' = <b>' + Math.round(x.r) + '%</b>') : '');
  };
  var aCost = hd('誤りの費用（写真 1,000 枚あたり）') + tbl(['しきい値', '見逃し × ' + yen(A_MISS), '誤警告 × ' + yen(A_CHECK), '合計'], [
    ['0.5', A_T.hi.m[1] + ' → ' + yen(A_T.hi.m[1] * A_MISS), A_T.hi.m[2] + ' → ' + yen(A_T.hi.m[2] * A_CHECK), '<b>' + yen(A_HI.c) + '</b>'],
    ['0.3', A_T.lo.m[1] + ' → ' + yen(A_T.lo.m[1] * A_MISS), A_T.lo.m[2] + ' → ' + yen(A_T.lo.m[2] * A_CHECK), '<b>' + yen(A_LO.c) + '</b>']
  ]);
  var aHitl = hd('人が判断に加わる') + li('警告された写真は見回り担当の確認待ちへ： ' + A_LO.f + ' 件 × ' + A_MIN + ' 分 = <b>' + A_HOURS + ' 時間</b>。') +
    li('モデルが自分で散布を指示することは<b>ありません</b>。見回り担当が現地で確認します。', 'ok');
  var aDrift = hd('ドリフト：新しい地域') + li('ある地域の品種で学習。新しい地域で抜き取り確認すると、再現率が <b>90% から 70% に低下</b>。') +
    li('対策：毎月抜き取り確認し、<b>地元の写真</b>を集めて再学習。', 'bad');
  var A_LEG = 'leg1 leg2';
  S.push({
    level: 'adv', id: 'ag-ai-pests', title: 'AI による病害虫検出：適合率・再現率・費用', pillar: 'AI', file: 'ai-pests.md',
    tag: '画像モデルは<b>適合率と再現率</b>で評価し、しきい値は<b>見逃しの費用</b>と誤警告の費用を比べて決めます。',
    code: N2.code,
    html:
      ka.box('ttl', 20, 24, '葉の写真 1,000 枚 · 1 点 = 写真 10 枚', { w: 270, cls: 'agr-cap' }) +
      ka.box('dots', 20, 56, aDots('none'), { w: 260, h: 260, cls: 'agr-a-dots' }) +
      ka.box('leg1', 20, 326, '⭕ 赤い輪 = 本当に病気', { w: 260, cls: 'agr-tag red' }) +
      ka.box('leg2', 20, 360, '🟧 塗りつぶし = モデルが警告', { w: 260, cls: 'agr-tag amber' }) +
      ka.box('mx', 300, 56, aMatrix('hi'), { w: 270, cls: 'card blue agr-card' }) +
      ka.box('met', 584, 56, aMetric('hi', 2), { w: 196, cls: 'card purple agr-card' }) +
      ka.box('cost', 300, 222, aCost, { w: 480, cls: 'card amber agr-card' }) +
      ka.box('hitl', 300, 222, aHitl, { w: 480, cls: 'card green agr-card' }) +
      ka.box('drift', 300, 222, aDrift, { w: 480, cls: 'card red agr-card' }) +
      ka.moral('しきい値は見逃しの費用で決め、人が判断に加わる'),
    steps: [
      { line: N2.at('h', 'data'), say: '見回り担当がスマホで葉を撮影します。<b>写真 1,000 枚</b>のうち、100 枚が本当の病気（赤い輪）です。', run: function (a) {
        ka.paint(a, 'ttl dots leg1'); a.text(ka.id('dots'), aDots('sick'));
      }, wait: 3800 },
      { line: N2.at('th'), say: 'モデルは各写真に 0〜1 のスコアを付けます。<b>しきい値 0.5</b> では ' + A_HI.f + ' 枚を警告します（塗りつぶし）。', run: function (a) {
        ka.paint(a, 'ttl dots ' + A_LEG); a.text(ka.id('dots'), aDots('hi'));
      }, wait: 4000 },
      { line: N2.at('h2', 'cm'), say: '<b>混同行列</b>は4つの結果を数えます：病気を見つけた ' + A_T.hi.m[0] + ' 枚、 ' + A_T.hi.m[1] + ' 枚の見逃し、 ' + A_T.hi.m[2] + ' 枚の誤警告。', run: function (a) {
        ka.paint(a, 'ttl dots mx ' + A_LEG); a.text(ka.id('dots'), aDots('hi')); a.text(ka.id('mx'), aMatrix('hi'));
      }, wait: 4200 },
      { line: N2.at('prec'), say: '<b>適合率</b>：警告のうち、本当に病気なのは？ ' + A_T.hi.m[0] + ' ÷ ' + A_HI.f + ' = <b>' + A_HI.p.toFixed(1) + '%</b>.', run: function (a) {
        ka.paint(a, 'ttl dots mx met ' + A_LEG); a.text(ka.id('dots'), aDots('hi')); a.text(ka.id('mx'), aMatrix('hi')); a.text(ka.id('met'), aMetric('hi', 1));
      }, wait: 4000 },
      { line: N2.at('rec'), say: '<b>再現率</b>：病気の葉のうち、いくつ見つけた？ <b>' + A_HI.r + '%</b>。つまり ' + A_T.hi.m[1] + ' 件の感染がすり抜け、広がるおそれがあります。', run: function (a) {
        ka.paint(a, 'ttl dots mx met ' + A_LEG); a.text(ka.id('dots'), aDots('hi')); a.text(ka.id('mx'), aMatrix('hi')); a.text(ka.id('met'), aMetric('hi', 2));
      }, wait: 4000 },
      { line: N2.at('cost'), say: '誤りに値段を付けます：感染の見逃しは約 ' + yen(A_MISS) + '、誤警告は ' + yen(A_CHECK) + ' の確認費用。0.5 では合計 <b>' + yen(A_HI.c) + '</b>.', run: function (a) {
        ka.paint(a, 'ttl dots mx met cost ' + A_LEG); a.text(ka.id('dots'), aDots('hi')); a.text(ka.id('mx'), aMatrix('hi')); a.text(ka.id('met'), aMetric('hi', 2));
      }, wait: 4400 },
      { line: N2.at('h3', 'low'), say: 'しきい値を <b>0.3</b> に下げると：再現率は ' + A_LO.r + '% に上がり、適合率は ' + A_LO.p.toFixed(1) + '% に下がり、費用は <b>' + yen(A_LO.c) + '</b>.', run: function (a) {
        ka.paint(a, 'ttl dots mx met cost ' + A_LEG); a.text(ka.id('dots'), aDots('lo')); a.text(ka.id('mx'), aMatrix('lo')); a.text(ka.id('met'), aMetric('lo', 2));
      }, wait: 4600 },
      { line: N2.at('hitl'), say: '警告が増えれば確認も増えます：見回り担当の時間で <b>' + A_HOURS + ' 時間</b>。誰かが<b>散布する</b>前に、人が一件ずつ確認します。', run: function (a) {
        ka.paint(a, 'ttl dots mx met hitl ' + A_LEG); a.text(ka.id('dots'), aDots('lo')); a.text(ka.id('mx'), aMatrix('lo')); a.text(ka.id('met'), aMetric('lo', 2));
      }, wait: 4200 },
      { line: N2.at('drift'), say: 'モデルは<b>ドリフト</b>します。品種の違う新しい地域では再現率が下がります。毎月抜き取り確認し、地元の写真で再学習しましょう。', run: function (a) {
        ka.paint(a, 'ttl dots mx met drift ' + A_LEG); a.text(ka.id('dots'), aDots('lo')); a.text(ka.id('mx'), aMatrix('lo')); a.text(ka.id('met'), aMetric('lo', 2));
      }, wait: 4200 },
      { line: N2.at('h3', 'hitl'), say: 'しきい値は正解率だけでなく<b>誤りごとの費用</b>で選び、人が判断に加わりましょう。', run: function (a) {
        ka.paint(a, 'ttl dots mx met cost moral ' + A_LEG); a.text(ka.id('dots'), aDots('lo')); a.text(ka.id('mx'), aMatrix('lo')); a.text(ka.id('met'), aMetric('lo', 2));
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. Pesticide rules and traceability ======================= */
  var N3 = notes('ag-traceability', [
    ['h', '# 生産者が守るルール'],
    ['reg', '登録された農薬だけを、ラベルの量で使う'],
    ['phi', '収穫前日数（PHI）：最後の散布は収穫の N 日以上前'],
    ['mrl', '残留基準（MRL）：日本のポジティブリスト制度（2006年〜）'],
    ['def', '作物と農薬の組み合わせに基準がない？ 一律 0.01 ppm が適用'],
    ['b1', ''],
    ['h2', '# トレーサビリティ：一歩前と一歩後'],
    ['lot', '出荷ロットごとに、圃場・日付・散布記録を残す'],
    ['back', 'さかのぼる：どの圃場がロットに入った？'],
    ['fwd', 'たどる：どの買い手が受け取った？'],
    ['b2', ''],
    ['h3', '# 次を防ぐ'],
    ['gap', 'GAP 監査（JGAP、GLOBALG.A.P. など）がこの記録を確認'],
    ['tk', 'ロット記録がよければ回収は小さく済む']
  ]);
  /* Packhouse of the fictional Kawabe co-op, spinach. Lots in kg; Product Z is fictional, with a fictional limit. */
  var T_LOT = [['L1', 1500, [0], [0, 1]], ['L2', 1200, [1, 2], [1, 2]], ['L3', 1300, [3], [3]]];
  var T_TOT = sum(T_LOT.map(function (l) { return l[1]; })), T_BAD = 1;
  var T_RES = 0.8, T_LIM = 0.5, T_PHI = 7, T_DAYS = 3;
  var T_PCT = Math.round(100 * T_LOT[T_BAD][1] / T_TOT);
  if (T_TOT !== 4000 || T_PCT !== 30 || !(T_RES > T_LIM) || !(T_DAYS < T_PHI)) throw new Error('ag-traceability: data drifted');
  var kt = kit('trc');
  var T_FY = [44, 112, 180, 248], T_LY = [64, 146, 228], T_BY = [44, 112, 180, 248];
  var T_FN = ['圃場 1 · 小野', '圃場 2 · 伊藤', '圃場 3 · 上田', '圃場 4 · 森'];
  var T_BN = ['スーパー A', 'スーパー B', '外食チェーン', '食品加工会社'];
  var tHtml = T_FN.map(function (n, k) { return kt.box('f' + k, 20, T_FY[k], '<b>' + n + '</b>', { w: 150, h: 52, cls: 'agr-node green' }); }).join('') +
    T_LOT.map(function (l, k) { return kt.box('l' + k, 316, T_LY[k], '<b>ロット ' + l[0] + '</b><small>' + num(l[1]) + ' kg</small>', { w: 150, h: 60, cls: 'agr-node blue' }); }).join('') +
    T_BN.map(function (n, k) { return kt.box('b' + k, 612, T_BY[k], '<b>' + n + '</b>', { w: 168, h: 52, cls: 'agr-node amber' }); }).join('');
  var tW = [], tWire = '';
  T_LOT.forEach(function (l, k) {
    l[2].forEach(function (f) { var w = 'fl' + f + k; tW.push(w); tWire += kt.wire(w, 'M 170 ' + (T_FY[f] + 26) + ' L 312 ' + (T_LY[k] + 30), {}); });
    l[3].forEach(function (b) { var w = 'lb' + k + b; tW.push(w); tWire += kt.wire(w, 'M 466 ' + (T_LY[k] + 30) + ' L 608 ' + (T_BY[b] + 26), {}); });
  });
  var T_WALL = tW.join(' '), T_NODES = 'f0 f1 f2 f3 l0 l1 l2 b0 b1 b2 b3';
  var T_CARD = {
    lot: hd('ロット番号') + li('箱ごとに<b>ロット番号</b>。選果場は、各ロットにどの圃場が入り、どこへ出荷されたかを記録します。'),
    reg: hd('散布の前に') + li('その作物に<b>登録</b>された製品だけを、ラベルの量と回数で使います。') +
      li('<b>収穫前日数</b>を守る：製品 Z は最後の散布から収穫まで ' + T_PHI + ' 日必要です。'),
    mrl: hd('残留基準') + li('日本の<b>ポジティブリスト制度</b>（2006年）は、作物と農薬ごとに残留基準を定めています。') +
      li('基準がない場合は、一律 <b>0.01 ppm</b> が適用されます。'),
    test: hd('🧪 検査結果：ロット L2') + li('ホウレンソウの製品 Z：<b>' + T_RES + ' ppm</b>、基準 ' + T_LIM + ' ppm（架空の数値）。', 'bad'),
    back: hd('一歩さかのぼる') + li('L2 は<b>圃場 2 と圃場 3</b> から。') +
      li('圃場 3 の記録：最後の散布は収穫のわずか <b>' + T_DAYS + ' 日前</b>。PHI は ' + T_PHI + '.', 'bad'),
    fwd: hd('一歩たどる') + li('L2 の出荷先は<b>スーパー B</b> と<b>外食チェーン</b>。すぐに連絡します。'),
    size: hd('回収の規模') + li('ロット番号あり：<b>' + num(T_LOT[T_BAD][1]) + ' kg</b>（その日の' + T_PCT + '%）。', 'ok') +
      li('ロット番号なし：全圃場・全買い手の <b>' + num(T_TOT) + ' kg</b> すべて。', 'bad'),
    gap: hd('原因を直す') + li('農協のアプリは、PHI が過ぎるまで<b>収穫予約を受け付けない</b>ようになりました。') +
      li('<b>GAP</b> 監査（JGAP、GLOBALG.A.P. など）が散布記録とロット記録を確認します。', 'ok')
  };
  var T_TONE = { lot: 'blue', reg: 'green', mrl: 'purple', test: 'red', back: 'red', fwd: 'amber', size: 'green', gap: 'green' };
  var tStep = function (a, card, on, wires, extra) {
    kt.paint(a, T_NODES + (card ? ' card' : '') + (extra ? ' ' + extra : ''));
    kt.wires(a, wires);
    if (card) { a.text(kt.id('card'), T_CARD[card]); kt.tone(a, 'card', T_TONE[card]); }
    kt.mark(a, T_NODES, on, 'agr-on');
    kt.mark(a, T_NODES, on ? T_NODES.split(' ').filter(function (n) { return on.split(' ').indexOf(n) < 0; }).join(' ') : '', 'agr-dim');
    kt.tone(a, 'l1', card === 'test' || card === 'back' || card === 'fwd' || card === 'size' ? 'red' : 'blue');
  };
  var T_BACKW = 'fl11 fl21', T_FWDW = 'lb11 lb12';
  S.push({
    level: 'adv', id: 'ag-traceability', title: '農薬のルールとトレーサビリティ', pillar: '規制', file: 'traceability.md',
    tag: '生産者は<b>ラベルの量・収穫前日数・残留基準</b>を守ります。ロット記録があれば問題を<b>一歩さかのぼり、一歩たどる</b>ことができ、回収は小さく済みます。',
    code: N3.code,
    html: svg(tWire) + tHtml +
      kt.box('hf', 20, 18, '圃場', { w: 150, cls: 'agr-cap agr-c' }) +
      kt.box('hl', 316, 18, '選果場のロット', { w: 150, cls: 'agr-cap agr-c' }) +
      kt.box('hb', 612, 18, '買い手', { w: 168, cls: 'agr-cap agr-c' }) +
      kt.box('card', 20, 308, T_CARD.lot, { w: 760, cls: 'card blue agr-card' }) +
      kt.moral('記録とロット番号が、危機を小さく速い回収に変える', 330),
    steps: [
      { line: N3.at('lot'), say: '4つの圃場のホウレンソウは、農協の選果場で<b>ロット</b>に詰められ、それぞれの買い手へ届きます。箱ごとに<b>ロット番号</b>が付きます。', run: function (a) {
        tStep(a, 'lot', '', T_WALL, 'hf hl hb');
      }, wait: 4000 },
      { line: N3.at('h', 'reg', 'phi'), say: '散布の前に、生産者は<b>登録</b>された製品をラベルの量で使い、<b>収穫前日数</b>を守らなければなりません。', run: function (a) {
        tStep(a, 'reg', 'f0 f1 f2 f3', T_WALL, 'hf hl hb');
      }, wait: 4000 },
      { line: N3.at('mrl', 'def'), say: '日本の<b>ポジティブリスト制度</b>が残留基準を定めます。基準がない場合は、厳しい一律基準 <b>0.01 ppm</b> が適用されます。', run: function (a) {
        tStep(a, 'mrl', '', T_WALL, 'hf hl hb');
      }, wait: 4200 },
      { line: N3.at('h2'), say: '定期検査で、ロット L2 から製品 Z が <b>' + T_RES + ' ppm</b> 検出。基準 ' + T_LIM + ' ppm を超えています。このロットは販売できません。', run: function (a) {
        tStep(a, 'test', 'l1', T_WALL, 'hf hl hb'); a.flash(kt.id('l1'));
      }, wait: 4200 },
      { line: N3.at('back'), say: '<b>一歩さかのぼる</b>：L2 は圃場 2 と 3 から。圃場 3 の散布記録では、最後の散布は収穫のわずか <b>' + T_DAYS + ' 日前</b>でした。', run: function (a) {
        tStep(a, 'back', 'f1 f2 l1', T_BACKW, 'hf hl hb');
      }, wait: 4400 },
      { line: N3.at('fwd'), say: '<b>一歩たどる</b>：L2 の出荷先はスーパー B と外食チェーン。連絡が必要なのはそこだけです。', run: function (a) {
        tStep(a, 'fwd', 'f1 f2 l1 b1 b2', T_BACKW + ' ' + T_FWDW, 'hf hl hb');
      }, wait: 4000 },
      { line: N3.at('fwd'), say: 'ロット番号のおかげで、回収は <b>' + num(T_LOT[T_BAD][1]) + ' kg</b>、 ' + T_PCT + '%（その日の量）で済みます。番号がなければ、 ' + num(T_TOT) + ' kg すべてが戻ってきます。', run: function (a) {
        tStep(a, 'size', 'l1 b1 b2', T_BACKW + ' ' + T_FWDW, 'hf hl hb');
      }, wait: 4200 },
      { line: N3.at('h3', 'gap'), say: '次に原因を直します：農協のアプリは PHI が過ぎるまで<b>収穫予約を止め</b>、<b>GAP</b> 監査が記録を確認します。', run: function (a) {
        tStep(a, 'gap', 'f2', T_WALL, 'hf hl hb');
      }, wait: 4200 },
      { line: N3.at('tk'), say: '食の安全は<b>ルールと記録</b>で成り立ちます。多くの問題を防ぎ、残りも小さく抑えます。', run: function (a) {
        tStep(a, null, '', T_WALL, 'hf hl hb moral');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ag-precision': {
      facts: [
        ['NDVI', '正規化植生指数：(NIR − Red) ÷ (NIR + Red)、−1〜1。緑の濃い作物ほど高い'],
        ['管理ゾーン', '同じように振る舞い、一つの量で管理する圃場の一部'],
        ['処方マップ', 'ゾーンごとの量を記したファイル。機械がそれに従う'],
        ['可変施用（VRA）', '機械が進みながら、種・肥料・農薬の量を変えること'],
        ['現地確認（グラウンドトゥルース）', '画像が示すことを、歩く・採取する・土壌分析などで現地で確かめること']
      ],
      pitfalls: [
        'NDVI が低い＝「肥料が足りない」と決めつけること。原因は水、害虫、土壌、播き残しかもしれません。',
        '採算を肥料の節約だけで組むこと。効果の多くは収量と品質から来ます。',
        '画像1枚で判断すること。NDVI は生育段階、雲、時刻で変わります。'
      ],
      uses: [
        'ドローン画像による、稲や小麦の可変追肥。',
        '可変播種：土の良い所は多く、悪い所は少なく播く。',
        '圃場全体でなく、雑草の所だけのスポット散布。'
      ],
      interview: [
        { q: '農家から「可変施肥は元が取れるか」と聞かれたら、どう答えますか？', a: '節約した資材、増えた収量や品質の価値、環境面の効果を足し、マッピング・機材・手間の費用を引きます。まず圃場の一部で均一施肥の帯と比べて試し、収量効果を推測でなく測ります。' },
        { q: 'NDVI の低いゾーンが誤解を招くのはどんなときですか？', a: 'NDVI は緑の葉が少ないことしか示しません。原因は湿害、干ばつ、病気、害虫、土の締め固め、欠株などさまざまで、対策も違います。だからまず現地で確かめます。' }
      ]
    },
    'ag-ai-pests': {
      facts: [
        ['混同行列', '真陽性・偽陰性・偽陽性・真陰性を並べた表'],
        ['適合率', '真陽性 ÷ 警告したものすべて：警告がどれだけ信頼できるか'],
        ['再現率', '真陽性 ÷ 本当のケースすべて：どれだけ見つけられたか'],
        ['しきい値', 'モデルが警告するスコアの境目。動かすと適合率と再現率が入れ替わる'],
        ['データドリフト', '実際のデータが学習データから変わること（地域、品種、カメラ、季節）。性能が落ちる']
      ],
      pitfalls: [
        '偏ったデータで正解率を示すこと。10% が病気なら、何も警告しないモデルでも正解率は 90% です。',
        '見逃しと誤警告が農場にいくらかかるかを聞かずに、しきい値を決めること。',
        '人の確認も現地確認もなく、モデルに散布を始めさせること。'
      ],
      uses: [
        '葉の写真から病気の可能性を示し、見回り担当に確認を求めるスマホアプリ。',
        '虫を数えるカメラ付きトラップ。害虫が基準を超えたときだけ散布する。',
        '現地に行く前に、ドローン画像で病気や雑草の箇所をふるい分ける。'
      ],
      interview: [
        { q: '病害虫モデルの正解率は 95% です。良いモデルですか？', a: 'そうとは限りません。病気の葉が 5% しかなければ、何も警告しないモデルでも 95% です。病気のクラスの適合率と再現率、そして見逃しと誤警告の費用を見ます。' },
        { q: '病気の警告のしきい値をどう選びますか？', a: '生産者と一緒に両方の誤りに値段を付けます：感染の見逃しの費用と誤警告の費用。テストデータでいくつかのしきい値の合計費用を計算して最小のものを選び、増える確認作業がこなせるかも確かめます。' }
      ]
    },
    'ag-traceability': {
      facts: [
        ['登録農薬', '日本で、指定の作物への使用が認められた製品。ラベルに量・回数・時期が書かれている'],
        ['収穫前日数（PHI）', '最後の散布から収穫までに空けるべき最低日数'],
        ['MRL', '最大残留基準：食品に法律上認められる残留の上限'],
        ['ポジティブリスト制度', '2006年からの日本の制度：基準を超える残留は禁止。基準のない農薬には一律 0.01 ppm'],
        ['トレーサビリティ', '各ロットを仕入れ元（一歩前）と出荷先（一歩後）に結び付ける記録']
      ],
      pitfalls: [
        '多くの圃場の農産物を一つの大きなロットに混ぜ、どんな問題も大規模回収になること。',
        '散布記録を紙で残し、収穫前に確認しないこと。',
        'ドリフトを忘れること：隣の作物に、基準のない農薬が残留することがあります。'
      ],
      uses: [
        '選果場が全ての箱に、圃場と収穫日に結び付いたロット番号を付ける。',
        'スーパーが仕入れ先に GAP 認証と散布記録を求める。',
        '収穫予定が収穫前日数の中に入ると警告する FMIS。'
      ],
      interview: [
        { q: 'あるロットで残留検査が不合格になりました。最初の数時間で何をしますか？', a: 'そのロットの出荷を止め、一歩さかのぼって圃場と散布記録を、一歩たどって受け取った全ての買い手を特定します。ルールに従って買い手と行政に知らせ、原因を見つけて直します。' },
        { q: '食の安全で、ロットの大きさはなぜ重要ですか？', a: 'ロットは回収の単位です。少ない圃場に結び付いた小さなロットなら回収は小さく、原因も見つけやすい。混ざった大きなロットでは全部を回収することになります。' }
      ]
    }
  });
})();
