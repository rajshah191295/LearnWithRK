/* Agriculture & AgriTech track: Real-world lessons (level 'pro'): a client case (a smart greenhouse pilot that
 * changes the business case), the Japan market (ageing farmers and farmland consolidation in a fictional town),
 * and pricing an AgriTech service (drone spraying: break-even, capacity and the peak).
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; steps find their note lines by fixed keys
 * (notes().at), so the Japanese copy stays aligned. Every step paints its full end state (kit().paint shows
 * exactly the listed items), so a deep link lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies, towns, prices and figures are fictional examples. CSS: core.css + realworld.css (prefix agr-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var sum = function (r) { return r.reduce(function (s, v) { return s + v; }, 0); };
  var yen = function (n) { return (n < 0 ? '−¥' : '¥') + Math.round(Math.abs(n)).toLocaleString('en-US'); };
  var num = function (n) { return Math.round(n).toLocaleString('en-US'); };
  var man = function (n) { return '¥' + (n / 1e6).toFixed(n % 1e6 ? 1 : 0) + 'M'; };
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
  var S = [];

  /* ======================= 1. Client case: a smart greenhouse pilot ======================= */
  var N1 = notes('ag-greenhouse-case', [
    ['h', '# 顧客：Aozora Farm、1 ha のトマト温室'],
    ['goal', '目標：年 25 kg/m² から 32 kg/m² へ'],
    ['disc', '調査：提案の前に 3 か月の環境データ'],
    ['case', '事業計画：¥30M 投資、+7 kg/m²、回収 2.5 年'],
    ['b1', ''],
    ['h2', '# 対照区のあるパイロット'],
    ['pilot', '1棟にフルパッケージ、1棟はそのまま'],
    ['inc', '6週目：湿度センサーがずれ、夜に換気窓が開く'],
    ['res', '結果：+5.0 kg/m²、+7 ではない'],
    ['b2', ''],
    ['h3', '# 実際の数字で決める'],
    ['re', '+5 のフルパッケージ：回収 5 年、遅すぎる'],
    ['core', 'コアパッケージ（CO₂ + 湿度）：回収 2.25 年'],
    ['tk', '対照区と比べてパイロットし、事業計画を計算し直す']
  ]);
  /* Aozora Farm (fictional): 10,000 m² in 5 bays; example farm-gate price */
  var G_M2 = 10000, G_BASE = 25, G_TGT = 32, G_PRICE = 300, G_CTRL = 25.5, G_PILOT = 30.5, G_LIMIT = 3;
  var G_PKG = { full: { inv: 30000000, run: 9000000 }, core: { inv: 18000000, run: 4000000, gain: 4 } };
  var gNet = function (gain, run) { return gain * G_M2 * G_PRICE - run; };
  var G_PLAN = gNet(G_TGT - G_BASE, G_PKG.full.run), G_PB1 = G_PKG.full.inv / G_PLAN;
  var G_GAIN = G_PILOT - G_CTRL, G_REAL = gNet(G_GAIN, G_PKG.full.run), G_PB2 = G_PKG.full.inv / G_REAL;
  var G_CORE = gNet(G_PKG.core.gain, G_PKG.core.run), G_PB3 = G_PKG.core.inv / G_CORE;
  var G_RH_TRUE = 85, G_RH_READ = 93, G_HEAT = 180000;
  if (G_PLAN !== 12000000 || G_PB1 !== 2.5 || G_GAIN !== 5 || G_REAL !== 6000000 || G_PB2 !== 5 || G_CORE !== 8000000 || G_PB3 !== 2.25 ||
    !(G_PB2 > G_LIMIT) || !(G_PB3 < G_LIMIT) || G_RH_READ - G_RH_TRUE !== 8) throw new Error('ag-greenhouse-case: data drifted');
  var kg = kit('ghc');
  var G_PH = [['🔎', '調査'], ['📊', '事業計画'], ['🧪', 'パイロット'], ['📏', '測定'], ['✅', '判断']];
  var G_PX = [20, 178, 336, 494, 652];
  var gChips = G_PH.map(function (p, k) { return kg.box('c' + k, G_PX[k], 18, '<span class="agr-ico">' + p[0] + '</span><b>' + p[1] + '</b>', { w: 128, h: 56, cls: 'agr-node purple' }); }).join('');
  var gW = svg([0, 1, 2, 3].map(function (k) { return kg.wire('w' + k, 'M ' + (G_PX[k] + 128) + ' 46 L ' + (G_PX[k + 1] - 4) + ' 46', {}); }).join(''));
  var G_CH = 'c0 c1 c2 c3 c4';
  var G_BAR = [['現状', G_BASE, 'gray'], ['目標', G_TGT, 'blue'], ['対照区の棟', G_CTRL, 'gray'], ['パイロットの棟', G_PILOT, 'green']];
  var G_BX = [24, 112, 200, 288], G_BW = 70, G_Y0 = 344, G_K = 6.5;
  var gBars = G_BAR.map(function (b, k) {
    var h = Math.round(b[1] * G_K);
    return kg.box('b' + k, G_BX[k], G_Y0 - h, '', { w: G_BW, h: h, cls: 'agr-bar ' + b[2] }) +
      kg.box('v' + k, G_BX[k] - 6, G_Y0 - h - 22, b[1] + ' kg', { w: G_BW + 12, cls: 'agr-cap agr-c' }) +
      kg.box('l' + k, G_BX[k] - 6, G_Y0 + 6, b[0], { w: G_BW + 12, cls: 'agr-cap agr-c agr-r-sm' });
  }).join('');
  var gB = function (k) { return 'b' + k + ' v' + k + ' l' + k; };
  var G_CARD = {
    client: hd('Aozora Farm（架空）') + li('1 ha のガラス温室、トマトを周年栽培。') + li('現在 <b>' + G_BASE + ' kg / m²</b>。オーナーは競争力を保つため <b>' + G_TGT + '</b> を目指します。'),
    disc: hd('データが示したこと') + li('夜の湿度が何時間も <b>90%</b> 超：灰色かび病のリスク。') + li('昼、換気窓を閉めている間に <b>CO₂ が外気より下がる</b>：生育が遅れる。'),
    plan: hd('提案した事業計画') + li('センサー、環境制御コンピューター、CO₂ 施用、カーテン：<b>' + man(G_PKG.full.inv) + '</b>') +
      li('+7 kg × 10,000 m² × ' + yen(G_PRICE) + ' = ' + man(7 * G_M2 * G_PRICE) + ' − 運転費 ' + man(G_PKG.full.run) + ' = <b>' + man(G_PLAN) + ' ／年</b>') + li('回収期間 <b>' + G_PB1 + ' 年</b>', 'ok'),
    pilot: hd('パイロットの設計') + li('2,000 m² の棟が 5 つ。<b>3 号棟</b>にフルパッケージ、<b>4 号棟</b>が対照区。') + li('品種・定植日・スタッフは同じ。だから<b>違いはパッケージだけ</b>です。'),
    inc: hd('⚠️ 6週目の事故') + li('湿度センサーの表示は <b>' + G_RH_READ + '%</b>。実際の空気は ' + G_RH_TRUE + '% でした。環境制御コンピューターが夜に換気窓を開けました。', 'bad') +
      li('その週の暖房費 <b>+' + yen(G_HEAT) + '</b>。対策：棟ごとにセンサー2台、食い違えば警報、毎月の校正。'),
    res: hd('1シーズン後の結果') + li('パイロットの棟 ' + G_PILOT + '、対照区 ' + G_CTRL + ' kg / m²：<b>+' + G_GAIN.toFixed(1) + '</b>、+7 ではない。') + li('対照区の棟も少し良くなった：パッケージではなく<b>良い年</b>だったから。'),
    re: hd('実際の数字で計算し直す') + li('+5 kg → ' + man(G_GAIN * G_M2 * G_PRICE) + ' − ' + man(G_PKG.full.run) + ' = <b>' + man(G_REAL) + ' ／年</b>') +
      li('回収期間 <b>' + G_PB2 + ' 年</b>。オーナーの上限は ' + G_LIMIT + '.', 'bad'),
    core: hd('判断：コアを広げる') + li('CO₂ と湿度の制御が効果のうち約 <b>+' + G_PKG.core.gain + ' kg</b> を生んだ。') +
      li(man(G_PKG.core.inv) + ' の投資、 ' + man(G_CORE) + ' ／年 → 回収期間 <b>' + G_PB3 + ' 年</b>', 'ok') + li('照明は来年、別のパイロットとして改めて試す。')
  };
  var G_TONE = { client: 'purple', disc: 'blue', plan: 'blue', pilot: 'green', inc: 'red', res: 'green', re: 'red', core: 'green' };
  var gStep = function (a, chip, card, bars, extra) {
    kg.paint(a, G_CH + ' card ' + bars.map(gB).join(' ') + (extra ? ' ' + extra : ''));
    kg.wires(a, 'w0 w1 w2 w3'); kg.mark(a, G_CH, chip, 'agr-on');
    a.text(kg.id('card'), G_CARD[card]); kg.tone(a, 'card', G_TONE[card]);
  };
  S.push({
    level: 'pro', id: 'ag-greenhouse-case', title: '顧客事例：スマート温室のパイロット', pillar: '顧客事例', file: 'greenhouse-case.md',
    tag: '<b>対照区の棟</b>と比べたパイロットでは、約束の +7 ではなく +5 kg/m² でした。計画を計算し直した結果、<b>小さく、早く回収できる</b>パッケージになりました。',
    code: N1.code,
    html: gW + gChips + gBars +
      kg.box('card', 400, 96, G_CARD.client, { w: 380, cls: 'card purple agr-card' }) +
      kg.box('ttl', 20, 92, '収量、年あたり kg / m²', { w: 360, cls: 'agr-cap' }) +
      kg.moral('約束はパンフレットからではなく、対照区のあるパイロットから'),
    steps: [
      { line: N1.at('h', 'goal'), say: '<b>Aozora Farm</b>（架空）は 1 ha の温室で、年 <b>' + G_BASE + ' kg/m²</b> のトマトを作っています。オーナーの要望は ' + G_TGT + '.', run: function (a) {
        gStep(a, 'c0', 'client', [0], 'ttl');
      }, wait: 4000 },
      { line: N1.at('disc'), say: '<b>提案の前に測ります</b>：3 か月の環境データから、湿った夜と昼の CO₂ 不足が分かりました。', run: function (a) {
        gStep(a, 'c0', 'disc', [0], 'ttl');
      }, wait: 4000 },
      { line: N1.at('case'), say: '提案： ' + man(G_PKG.full.inv) + ' でセンサーと環境制御、+7 kg/m²、純益 <b>' + man(G_PLAN) + '</b>／年、回収期間 <b>' + G_PB1 + ' 年</b>。', run: function (a) {
        gStep(a, 'c1', 'plan', [0, 1], 'ttl');
      }, wait: 4400 },
      { line: N1.at('h2', 'pilot'), say: '投資額 ' + man(G_PKG.full.inv) + ' を使う前に<b>パイロット</b>：1棟にパッケージ、隣の棟は<b>対照区</b>として残し、他は全て同じにします。', run: function (a) {
        gStep(a, 'c2', 'pilot', [0, 1], 'ttl');
      }, wait: 4200 },
      { line: N1.at('inc'), say: '6週目：湿度センサーが <b>8 ポイント高く</b>ずれます。コンピューターは夜に換気窓を開け、暖房費が跳ね上がります。棟ごとにセンサー2台で解決。', run: function (a) {
        gStep(a, 'c2', 'inc', [0, 1], 'ttl');
      }, wait: 4600 },
      { line: N1.at('res'), say: '1シーズン後、パイロットの棟は ' + G_PILOT + ' 、対照区は ' + G_CTRL + ' kg/m²。本当の効果は <b>+' + G_GAIN.toFixed(1) + '</b>、+7 ではない。', run: function (a) {
        gStep(a, 'c3', 'res', [0, 1, 2, 3], 'ttl');
      }, wait: 4400 },
      { line: N1.at('h3', 're'), say: '計算し直すと：+5 ではフルパッケージの回収に <b>' + G_PB2 + ' 年</b>。オーナーの上限は ' + G_LIMIT + '。元の計画は成り立ちません。', run: function (a) {
        gStep(a, 'c4', 're', [0, 1, 2, 3], 'ttl');
      }, wait: 4400 },
      { line: N1.at('core'), say: '効果の大部分は <b>CO₂ と湿度の制御</b>から来ていました。そのコアパッケージなら回収は <b>' + G_PB3 + ' 年</b>。照明は後で別にパイロットします。', run: function (a) {
        gStep(a, 'c4', 'core', [0, 1, 2, 3], 'ttl');
      }, wait: 4600 },
      { line: N1.at('tk'), say: '顧客がこの計画を信頼するのは、数字が対照区と比べて測った<b>自分の温室</b>のものだからです。', run: function (a) {
        gStep(a, 'c4', 'core', [0, 1, 2, 3], 'ttl moral');
      }, wait: 4200 }
    ]
  });

  /* ======================= 2. Japan market: ageing farmers and farmland ======================= */
  var N2 = notes('ag-japan-farmland', [
    ['h', '# 北里町（架空）：農家 200 世帯、600 ha'],
    ['age', '農家の多くは 65 歳以上。若い人はわずか'],
    ['ret', '10 年後：105 世帯・280 ha が耕作をやめる'],
    ['suc', '後継者が 56 ha を継ぐ。224 ha は新しい担い手が必要'],
    ['aban', 'リスク：荒廃農地は周りの農家にも害を及ぼす'],
    ['b1', ''],
    ['h2', '# 土地はどう動くか'],
    ['bank', '農地中間管理機構（農地バンク）：所有者から借り、まとめて貸す'],
    ['corp', '農業法人や新規就農者へ'],
    ['lab', 'スマート農業で時間は半分に：10a あたり 25 → 12 時間'],
    ['b2', ''],
    ['h3', '# ここで AgriTech が売れるもの'],
    ['opp', '農業法人：FMIS、自動操舵。農協：ドローンサービス'],
    ['tk', '農業技術の買い手は、より少なく大きな農場']
  ]);
  /* [age band, households, ha] and the share of each band that stops farming within 10 years */
  var J_AGE = [['50 歳未満', 20, 60, 0], ['50–64', 40, 160, 0], ['65–74', 70, 200, 0.5], ['75+', 70, 180, 1]];
  var J_HH = sum(J_AGE.map(function (r) { return r[1]; })), J_HA = sum(J_AGE.map(function (r) { return r[2]; }));
  var J_OLD = J_AGE[2][1] + J_AGE[3][1];
  var J_RHH = sum(J_AGE.map(function (r) { return r[1] * r[3]; })), J_RHA = sum(J_AGE.map(function (r) { return r[2] * r[3]; }));
  var J_SUC = 0.2, J_SHA = J_RHA * J_SUC, J_OPEN = J_RHA - J_SHA, J_KEEP = J_HA - J_RHA;
  var J_H_OLD = 25, J_H_NEW = 12, J_YEAR = 1800;
  var J_W_OLD = Math.ceil(J_OPEN * 10 * J_H_OLD / J_YEAR), J_W_NEW = Math.ceil(J_OPEN * 10 * J_H_NEW / J_YEAR);
  if (J_HH !== 200 || J_HA !== 600 || J_OLD !== 140 || J_RHH !== 105 || J_RHA !== 280 || J_SHA !== 56 || J_OPEN !== 224 || J_KEEP !== 320 ||
    J_W_OLD !== 32 || J_W_NEW !== 15) throw new Error('ag-japan-farmland: data drifted');
  var kj = kit('jpn');
  var J_X0 = 120, J_MAXW = 200, J_Y0 = 64, J_DY = 56;
  var jRows = J_AGE.map(function (r, k) {
    var w = Math.round(J_MAXW * r[1] / 70);
    return kj.box('n' + k, 20, J_Y0 + k * J_DY + 10, '<b>' + r[0] + '</b>', { w: 94, cls: 'agr-cap' }) +
      kj.box('b' + k, J_X0, J_Y0 + k * J_DY, '', { w: w, h: 38, cls: 'agr-bar ' + (k > 1 ? 'amber' : 'green') }) +
      kj.box('v' + k, J_X0 + w + 8, J_Y0 + k * J_DY + 10, r[1] + ' · ' + r[2] + ' ha', { w: 90, cls: 'agr-cap' });
  }).join('');
  var J_ROWS = [0, 1, 2, 3].map(function (k) { return 'n' + k + ' b' + k + ' v' + k; }).join(' ');
  var J_LX = 20, J_LW = 760, J_LY = 300, J_PXH = J_LW / J_HA;
  var J_SEG = [['keep', J_KEEP, 'green'], ['suc', J_SHA, 'blue'], ['open', J_OPEN, 'amber']];
  var jLand = '', jx = J_LX;
  J_SEG.forEach(function (s) {
    var w = Math.round(s[1] * J_PXH);
    jLand += kj.box('s' + s[0], jx, J_LY, '', { w: w - 2, h: 34, cls: 'agr-bar ' + s[2] });
    jx += w;
  });
  var J_LEG = kj.box('lg', J_LX, J_LY + 40, '🟩 今の農家が耕作を続ける <b>' + J_KEEP + ' ha</b> · 🟦 後継者 <b>' + J_SHA + ' ha</b> · 🟧 新しい担い手が必要 <b>' + J_OPEN + ' ha</b>', { w: 760, cls: 'agr-cap' });
  var J_CARD = {
    town: hd('北里町（架空）') + li('<b>' + J_HH + ' 世帯の農家</b>、主に稲作、<b>' + J_HA + ' ha</b>。') + li('棒：年齢層ごとの世帯数 · 耕作している土地。'),
    age: hd('高齢の担い手') + li('<b>' + J_OLD + ' / ' + J_HH + '</b> の世帯主が 65 歳以上。') + li('これは日本全体の姿と同じです：農家は高齢で、若い人はなかなか加わりません。'),
    ret: hd('これからの 10 年') + li('75 歳以上の全員と 65〜74 歳の約半分がやめる：<b>' + J_RHH + ' 世帯</b>。') + li('その耕作面積は <b>' + J_RHA + ' ha</b>、町のほぼ半分。', 'bad'),
    suc: hd('誰が継ぐ？') + li('後継者がいるのは約 <b>5 軒に 1 軒</b>： ' + J_SHA + ' ha は家族に残る。') + li('<b>' + J_OPEN + ' ha</b> は新しい担い手が必要。', 'bad'),
    aban: hd('誰も耕さなければ') + li('放っておかれた土地は<b>荒廃農地</b>になります：雑草、害虫、野生動物。') + li('共同の<b>用水路</b>の手入れが止まり、周りの農家も困ります。', 'bad'),
    bank: hd('農地バンク') + li('各都道府県の公的な機関が、引退する所有者から<b>土地を借ります</b>。') + li('散らばった区画を<b>大きなまとまり</b>にし、耕作する農家に貸します。', 'ok'),
    lab: hd('町は ' + J_OPEN + ' ha を耕せるか？') + li('小規模農家のやり方、 ' + J_H_OLD + ' h / 10a: <b>' + J_W_OLD + ' 人の常勤作業者</b>') +
      li('区画を集約しスマート農機を使う農業法人、 ' + J_H_NEW + ' h / 10a: <b>' + J_W_NEW + ' 人</b>', 'ok'),
    opp: hd('ここで AgriTech を買うのは誰？') + li('🏢 <b>農業法人</b>：FMIS、自動操舵トラクター、収量マップ。') + li('🤝 <b>農協</b>：ドローン散布や共同利用の機械をサービスとして。') +
      li('🏛️ <b>町と都道府県</b>：土地と水のデータ。')
  };
  var J_TONE = { town: 'blue', age: 'amber', ret: 'red', suc: 'amber', aban: 'red', bank: 'green', lab: 'green', opp: 'purple' };
  var jStep = function (a, card, land, extra) {
    kj.paint(a, J_ROWS + ' card' + (land ? ' skeep ssuc sopen lg' : '') + (extra ? ' ' + extra : ''));
    a.text(kj.id('card'), J_CARD[card]); kj.tone(a, 'card', J_TONE[card]);
  };
  S.push({
    level: 'pro', id: 'ag-japan-farmland', title: '日本市場：高齢化する農家と動く農地', pillar: '日本市場', file: 'japan-farmland.md',
    tag: '高齢の農家が引退するにつれ、土地は<b>農地バンク</b>を通じて、より少なく大きな<b>農業法人</b>へ移ります。彼らが農業技術の主な買い手です。',
    code: N2.code,
    html: kj.box('ttl', 20, 28, '年齢別の世帯主 · 世帯数 · 土地', { w: 380, cls: 'agr-cap' }) + jRows + jLand + J_LEG +
      kj.box('card', 430, 56, J_CARD.town, { w: 350, cls: 'card blue agr-card' }) +
      kj.moral('日本の農業市場は集約が進む。土地を引き継ぐ農場に売る'),
    steps: [
      { line: N2.at('h'), say: '<b>北里町</b>（架空）には農家 ' + J_HH + ' 世帯、 ' + J_HA + ' ha があり、日本の多くの農村と同じく主に稲作です。', run: function (a) {
        jStep(a, 'town', false, 'ttl');
      }, wait: 3800 },
      { line: N2.at('age'), say: '<b>' + J_OLD + ' / ' + J_HH + '</b> の世帯主が 65 歳以上。若い人はほとんど加わっていません。', run: function (a) {
        jStep(a, 'age', false, 'ttl'); a.flash(kj.id('b3'));
      }, wait: 3800 },
      { line: N2.at('ret'), say: '10 年後には <b>' + J_RHH + ' 世帯</b>が耕作をやめます。その <b>' + J_RHA + ' ha</b> は町の土地のほぼ半分です。', run: function (a) {
        jStep(a, 'ret', true, 'ttl');
      }, wait: 4000 },
      { line: N2.at('suc'), say: '後継者がいるのは約 5 軒に 1 軒。<b>' + J_OPEN + ' ha</b> は新しい誰かが耕す必要があります。', run: function (a) {
        jStep(a, 'suc', true, 'ttl'); a.flash(kj.id('sopen'));
      }, wait: 4000 },
      { line: N2.at('aban'), say: '誰も引き受けなければ<b>荒廃農地</b>になります：雑草や害虫が広がり、共同の用水路も手入れされなくなります。', run: function (a) {
        jStep(a, 'aban', true, 'ttl');
      }, wait: 4200 },
      { line: N2.at('h2', 'bank'), say: '日本の<b>農地バンク</b>は、引退する所有者から土地を借り、散らばった区画をまとめ、耕作する農家に貸します。', run: function (a) {
        jStep(a, 'bank', true, 'ttl');
      }, wait: 4400 },
      { line: N2.at('corp', 'lab'), say: '集約した区画でスマート農機を使う農業法人なら、10a あたり約 <b>' + J_H_NEW + ' 時間</b>：<b>' + J_W_NEW + ' 人</b>で済みます（従来なら ' + J_W_OLD + ' 人）。', run: function (a) {
        jStep(a, 'lab', true, 'ttl');
      }, wait: 4400 },
      { line: N2.at('h3', 'opp'), say: 'では誰が AgriTech を買う？ <b>農業法人</b>はソフトと機械を買い、<b>農協</b>は残る小さな農家のためにサービスを買います。', run: function (a) {
        jStep(a, 'opp', true, 'ttl');
      }, wait: 4200 },
      { line: N2.at('tk'), say: '日本では、農業技術の市場は土地の動きに従います：少ない人数でより多くをこなす必要がある、<b>より少なく大きな農場</b>へ。', run: function (a) {
        jStep(a, 'opp', true, 'ttl moral');
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. Pricing a drone spraying service ======================= */
  var N3 = notes('ag-drone-service', [
    ['h', '# Tsubasa Drone（架空）：10a あたり ¥1,800 で散布'],
    ['farm', '農家：自分で散布すると 10a あたり ¥2,500'],
    ['b1', ''],
    ['h2', '# 事業者の採算'],
    ['fix', 'シーズンの固定費：ドローン、保険、保守、操縦者の日数'],
    ['be', '損益分岐 = 固定費 ÷ (価格 − 10a あたり変動費)'],
    ['cap', '処理能力 = 1日 150 × 飛べる日 20 日'],
    ['prof', '利益 = 予約数 × 10a あたり利益幅 − 固定費'],
    ['b2', ''],
    ['h3', '# ピークの問題'],
    ['peak', '予約の 70% が 10 日間に集中'],
    ['opt', '2台目のドローンか、早期予約価格で需要をずらすか？'],
    ['rule', 'ルール：ドローンの登録、飛行の承認、ドローン使用のラベル'],
    ['tk', 'ピークには値付けで対応し、機械を買わない']
  ]);
  /* all units are 10a; fictional prices and costs */
  var D_PRICE = 1800, D_OWN = 2500, D_VAR = 100, D_FIXED = 1000000, D_PILOT = 30000, D_DAYS = 20, D_PERDAY = 150, D_BOOK = 2700;
  var D_PEAK = 0.7, D_WIN = 10, D_DISC = 200;
  var D_FIX = D_FIXED + D_PILOT * D_DAYS, D_MAR = D_PRICE - D_VAR, D_BE = Math.ceil(D_FIX / D_MAR), D_CAP = D_PERDAY * D_DAYS;
  var D_PROF = D_BOOK * D_MAR - D_FIX, D_PK = Math.round(D_BOOK * D_PEAK), D_WCAP = D_PERDAY * D_WIN, D_SHORT = D_PK - D_WCAP;
  var D_ADD = D_FIXED + D_PILOT * D_WIN, D_ADDGAIN = D_SHORT * D_MAR, D_ADDNET = D_ADDGAIN - D_ADD;
  var D_SHIFT = D_SHORT * (D_MAR - D_DISC);
  if (D_FIX !== 1600000 || D_MAR !== 1700 || D_BE !== 942 || D_CAP !== 3000 || D_PROF !== 2990000 || D_PK !== 1890 || D_WCAP !== 1500 ||
    D_SHORT !== 390 || D_ADD !== 1300000 || D_ADDGAIN !== 663000 || D_ADDNET !== -637000 || D_SHIFT !== 585000 || D_OWN - D_PRICE !== 700) throw new Error('ag-drone-service: data drifted');
  var kd = kit('drn');
  var DX0 = 56, DX1 = 396, DY0 = 320, DYT = 70, D_UMAX = 3000, D_VMAX = 5400000;
  var dx = function (u) { return Math.round(DX0 + (DX1 - DX0) * u / D_UMAX); };
  var dy = function (v) { return Math.round(DY0 - (DY0 - DYT) * v / D_VMAX); };
  var dChart = svg(
    kd.wire('ax', 'M ' + DX0 + ' ' + DYT + ' L ' + DX0 + ' ' + DY0 + ' L ' + (DX1 + 10) + ' ' + DY0, {}) +
    kd.wire('cost', 'M ' + DX0 + ' ' + dy(D_FIX) + ' L ' + DX1 + ' ' + dy(D_FIX + D_VAR * D_UMAX), { cls: 'agr-wire-r agr-plot' }) +
    kd.wire('rev', 'M ' + DX0 + ' ' + DY0 + ' L ' + DX1 + ' ' + dy(D_PRICE * D_UMAX), { cls: 'agr-wire-g agr-plot' }) +
    kd.wire('mbe', 'M ' + dx(D_BE) + ' ' + DY0 + ' L ' + dx(D_BE) + ' ' + 92, { cls: 'agr-wire-a' }) +
    kd.wire('mbk', 'M ' + dx(D_BOOK) + ' ' + DY0 + ' L ' + dx(D_BOOK) + ' ' + 92, { cls: 'agr-wire-b' }) +
    kd.wire('mcap', 'M ' + dx(D_CAP) + ' ' + DY0 + ' L ' + dx(D_CAP) + ' 92', { cls: 'agr-wire-r' }));
  var D_CARD = {
    farm: hd('農家の視点') + li('自前のブームスプレーヤー、燃料、暑い中での1日の作業：10a あたり約 <b>' + yen(D_OWN) + '</b>。') +
      li('ドローンサービスは ' + yen(D_PRICE) + '：10a あたり <b>' + yen(D_OWN - D_PRICE) + '</b> 節約でき、作業も不要。', 'ok'),
    fix: hd('シーズンあたりの事業者の費用') + li('ドローン、保険、保守：<b>' + yen(D_FIXED) + '</b>') + li('操縦者： ' + D_DAYS + ' 日 × ' + yen(D_PILOT) + ' = ' + yen(D_PILOT * D_DAYS)) +
      li('固定費合計 <b>' + yen(D_FIX) + '</b>。バッテリーと移動 ' + yen(D_VAR) + ' ／10a'),
    be: hd('損益分岐') + li('10a あたり利益幅： ' + yen(D_PRICE) + ' − ' + yen(D_VAR) + ' = <b>' + yen(D_MAR) + '</b>') + li(yen(D_FIX) + ' ÷ ' + yen(D_MAR) + ' = <b>' + D_BE + ' 単位</b>（10a）', 'ok'),
    cap: hd('処理能力') + li('約 ' + D_PERDAY + ' 単位／日（15 ha）。ただし雨と風で、飛べる日は <b>' + D_DAYS + ' 日</b>だけ。') + li('シーズンの処理能力：<b>' + num(D_CAP) + ' 単位</b>'),
    prof: hd('今シーズン') + li('予約：<b>' + num(D_BOOK) + ' 単位</b>（' + Math.round(100 * D_BOOK / D_CAP) + '%）') +
      li(num(D_BOOK) + ' × ' + yen(D_MAR) + ' − ' + yen(D_FIX) + ' = <b>' + yen(D_PROF) + '</b> の利益', 'ok'),
    peak: hd('ピーク') + li('誰もが同じ週を望む：10 日間に <b>' + num(D_PK) + ' 単位</b>。') + li('その期間に1台でできるのは <b>' + num(D_WCAP) + '</b>：<b>' + D_SHORT + ' 単位不足</b>。', 'bad'),
    opt: hd('二つの選択肢') + li('A：ピーク用に2台目：+' + yen(D_ADD) + ' の費用で稼ぐのは ' + yen(D_ADDGAIN) + ' → <b>' + yen(D_ADDNET) + '</b>', 'bad') +
      li('B: ' + yen(D_DISC) + ' 割引でピーク外の予約へ。 ' + D_SHORT + ' 単位を移す → <b>' + yen(D_SHIFT) + '</b>', 'ok'),
    rule: hd('日本のルールとリスク') + li('ドローンは<b>登録</b>が必要。散布には航空法上の<b>飛行の承認</b>が必要です。') +
      li('<b>ドローン散布</b>がラベルで認められた製品だけを使い、隣の作物への<b>ドリフト</b>に注意し、保険に入ります。')
  };
  var D_TONE = { farm: 'green', fix: 'red', be: 'amber', cap: 'blue', prof: 'green', peak: 'red', opt: 'amber', rule: 'purple' };
  var dStep = function (a, card, wires, extra) {
    kd.paint(a, 'card ttl xl' + (extra ? ' ' + extra : ''));
    kd.wires(a, 'ax ' + wires);
    a.text(kd.id('card'), D_CARD[card]); kd.tone(a, 'card', D_TONE[card]);
  };
  S.push({
    level: 'pro', id: 'ag-drone-service', title: 'AgriTech サービスの価格設定：ドローン散布', pillar: 'ビジネスモデル', file: 'drone-service.md',
    tag: 'ドローン散布サービスの損益分岐は <b>' + D_BE + ' 単位</b>。でも儲けを決めるのは<b>ピーク</b>です：能力を買うより需要を整える方が得。',
    code: N3.code,
    html: dChart +
      kd.box('ttl', 20, 6, 'シーズン：散布した 10a の単位数ごとの売上と費用（¥）', { w: 390, cls: 'agr-cap' }) +
      kd.box('xl', DX0, DY0 + 8, '0 → ' + num(D_UMAX) + ' 単位', { w: 340, cls: 'agr-cap agr-c' }) +
      kd.box('lc', 240, dy(D_FIX + D_VAR * 1800) - 30, '費用合計', { w: 110, cls: 'agr-tag red' }) +
      kd.box('lr', 300, 160, '売上', { w: 90, cls: 'agr-tag green' }) +
      kd.box('lbe', 56, 32, '損益分岐 <b>' + D_BE + '</b>', { w: 124, cls: 'agr-tag amber' }) +
      kd.box('lbk', 186, 32, '予約 <b>' + num(D_BOOK) + '</b>', { w: 112, cls: 'agr-tag blue' }) +
      kd.box('lcap', 304, 32, '処理能力 <b>' + num(D_CAP) + '</b>', { w: 110, cls: 'agr-tag red' }) +
      kd.box('pk', 20, 360, 'ピーク期間：<b>' + num(D_PK) + '</b> の需要に対し <b>' + num(D_WCAP) + '</b> が上限', { w: 390, cls: 'agr-tag red' }) +
      kd.box('card', 430, 56, D_CARD.farm, { w: 350, cls: 'card green agr-card' }) +
      kd.moral('損益分岐を知り、ピーク用に買うのではなく、ピークに値段を付ける'),
    steps: [
      { line: N3.at('h', 'farm'), say: '<b>Tsubasa Drone</b>（架空）は稲の散布を 10a あたり <b>' + yen(D_PRICE) + '</b> で請け負います。農家が自分で散布すると約 ' + yen(D_OWN) + '.', run: function (a) {
        dStep(a, 'farm', '');
      }, wait: 4000 },
      { line: N3.at('h2', 'fix'), say: '事業者の費用の多くは<b>固定費</b>です：ドローン、保険、保守、操縦者の日数で、1シーズン <b>' + yen(D_FIX) + '</b>。', run: function (a) {
        dStep(a, 'fix', 'cost', 'lc');
      }, wait: 4200 },
      { line: N3.at('be'), say: '10a ごとに、バッテリーと移動を引いて ' + yen(D_MAR) + ' を稼ぎます。売上が費用を上回るのは <b>' + D_BE + ' 単位</b>：これが損益分岐です。', run: function (a) {
        dStep(a, 'be', 'cost rev mbe', 'lc lr lbe');
      }, wait: 4200 },
      { line: N3.at('cap'), say: '処理能力は<b>天候</b>で決まります：1日約 150 単位、でも飛べる日は ' + D_DAYS + ' 日だけなので、1シーズン <b>' + num(D_CAP) + '</b>。', run: function (a) {
        dStep(a, 'cap', 'cost rev mbe mcap', 'lc lr lbe lcap');
      }, wait: 4200 },
      { line: N3.at('prof'), say: '今シーズンは <b>' + num(D_BOOK) + ' 単位</b>の予約、処理能力の ' + Math.round(100 * D_BOOK / D_CAP) + '%。利益：<b>' + yen(D_PROF) + '</b>.', run: function (a) {
        dStep(a, 'prof', 'cost rev mbe mcap mbk', 'lc lr lbe lcap lbk');
      }, wait: 4200 },
      { line: N3.at('h3', 'peak'), say: 'でも農家はみな同じ <b>10 日間</b>を望みます： ' + num(D_PK) + ' 単位に対し ' + num(D_WCAP) + ' が上限。<b>' + D_SHORT + ' 単位</b>はこなせません。', run: function (a) {
        dStep(a, 'peak', 'cost rev mbe mcap mbk', 'lc lr lbe lcap lbk pk');
      }, wait: 4400 },
      { line: N3.at('opt'), say: 'ピーク用の2台目は <b>損失 ' + yen(-D_ADDNET) + '</b>。一方、' + yen(D_DISC) + ' の早期予約割引なら仕事が移り、<b>' + yen(D_SHIFT) + '</b>.', run: function (a) {
        dStep(a, 'opt', 'cost rev mbe mcap mbk', 'lc lr lbe lcap lbk pk');
      }, wait: 4600 },
      { line: N3.at('rule'), say: '日本ではさらに、<b>登録したドローン</b>、<b>飛行の承認</b>、ドローン使用がラベルで認められた製品、そして<b>ドリフト</b>への注意が必要です。', run: function (a) {
        dStep(a, 'rule', 'cost rev mbe mcap mbk', 'lc lr lbe lcap lbk');
      }, wait: 4400 },
      { line: N3.at('tk'), say: '<b>損益分岐</b>を知り、<b>天候</b>を尊重し、機械を買い足す前に価格でピークを分散しましょう。', run: function (a) {
        dStep(a, 'opt', 'cost rev mbe mcap mbk', 'lc lr lbe lcap lbk moral');
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ag-greenhouse-case': {
      facts: [
        ['対照区', '試験の中で何も変えない部分。効果をそれと比べて測る'],
        ['環境制御コンピューター', 'センサーの値をもとに、温室の換気窓・暖房・カーテン・CO₂ を制御する'],
        ['CO₂ 施用', '換気窓を閉めているとき、温室の空気に CO₂ を加えて光合成を高めること'],
        ['センサーのドリフト', 'センサーの値が少しずつ本当の値からずれること。校正で直す'],
        ['回収期間', '投資 ÷ 年間の純益：お金が戻るまでの年数']
      ],
      pitfalls: [
        '顧客の現場で試さずに、ベンダーのパンフレットの増収を約束すること。',
        '今年のパイロットを去年の収量と比べ、良い季節を製品の効果に見せてしまうこと。',
        '1台のセンサーに環境制御を任せること。ずれたプローブ1本で1週間分の暖房費がかかることもあります。'
      ],
      uses: [
        'パイロットと明確な判断ルールで温室の改修を計画するコンサルタント。',
        '全面導入の前に有料のパイロットを提案する温室ベンダー。',
        '全額の融資の前に、測定したパイロット結果を求める銀行。'
      ],
      interview: [
        { q: 'パイロットの効果が事業計画より小さかった。顧客に何を伝えますか？', a: '対照区と比べて測った効果を示し、それで回収期間を計算し直し、元の計画は上限を満たさないとはっきり伝えます。そのうえで採算の合う部分のパッケージと、残りの別の試験を提案します。' },
        { q: 'パイロットに対照区が必要なのはなぜですか？', a: '天候、価格、スタッフは毎年変わります。同じ時期に他の条件を全て同じにした対照区があれば、変更の効果と季節の効果を切り分けられます。' }
      ]
    },
    'ag-japan-farmland': {
      facts: [
        ['農家（世帯）', '農業を営む世帯。日本では小規模で兼業の農家が多い'],
        ['後継者', '農場を引き継ぐ家族や新しく来た人'],
        ['荒廃農地', '耕作されずに放置され、元に戻す作業なしには耕作できなくなった農地'],
        ['農地中間管理機構（農地バンク）', '2014年に設けられた各都道府県の公的な機関。所有者から農地を借り、大きなまとまりで貸す'],
        ['農業法人', '会社や農事組合法人として運営される農場。スタッフを雇い、多くの ha を耕作することが多い']
      ],
      pitfalls: [
        '土地が大きな農業法人へ移っているのに、平均的な小規模農家向けに製品を設計すること。',
        '大きな農場は一枚の田だと思うこと。実際は散らばった多くの区画で、移動時間がかかります。',
        '農協を忘れること。農協は今も多くの小さな農家を支え、彼らのためにサービスを買えます。'
      ],
      uses: [
        '何百もの区画を管理する農業法人をターゲットにする FMIS ベンダー。',
        '耕作を続ける組合員に、ドローン散布や共同利用の機械を提供する農協。',
        '土地の記録を使って、農地バンクを通じてどのまとまりを出すか計画する町。'
      ],
      interview: [
        { q: '日本の農業ソフトの主な顧客は誰で、なぜですか？', a: 'ますます農業法人や大規模な家族経営になっています。高齢の農家が引退すると、その土地は少ない人数で多くの区画を管理しなければならない、より少なく大きな経営体へ移るので、記録・計画・自動化が必要になります。' },
        { q: '区画をまとめることがなぜそれほど重要なのですか？', a: '散らばった小さな区画では、圃場ごとに移動・旋回・準備の時間がかかります。まとまった区画なら機械が長く作業でき、自動操舵や大型機械の元が取れ、10a あたりの時間が減ります。' }
      ]
    },
    'ag-drone-service': {
      facts: [
        ['損益分岐の量', '固定費 ÷ 1単位あたり利益幅：利益がゼロになる量'],
        ['限界利益', '価格 − 1単位あたり変動費。まず固定費を払う'],
        ['稼働率', '予約した作業 ÷ 処理能力。圃場のサービスでは天候で上限が決まる'],
        ['ピーク料金', '忙しい時期に高くする、またはそれ以外に割引して、需要を分散すること'],
        ['ドリフト（飛散）', '風で農薬が他の圃場に運ばれること。残留と近隣のリスク']
      ],
      pitfalls: [
        '飛べる日ではなく暦日で処理能力を計算すること。',
        '固定費を回収できない短いピークのために、機械を買い足すこと。',
        '農家の費用とだけ比べて値付けし、事業者の損益分岐を忘れること。'
      ],
      uses: [
        'ドローンサービスを自前で運営するか、外部に委託するか決める農協。',
        '散布・播種・圃場マッピングの価格と予約期間を決めるスタートアップ。',
        '機械とオペレーターをセットでサービスとして提供する農機販売店。'
      ],
      interview: [
        { q: 'ピークの需要が処理能力を上回っています。機械をもう1台買いますか？', a: 'ピークで増える利益幅が増える固定費をまかなえる場合だけです。短い期間ではたいてい無理なので、まず早期予約価格、作業時間の延長、提携先の能力で需要をずらします。' },
        { q: '圃場サービスの価格をどう決めますか？', a: '下限は自分の費用と損益分岐から、上限は農家が節約・獲得できる額から決め、その範囲のどこに置くか決めます。時期によって価格を変え、ピークを分散します。' }
      ]
    }
  });
})();
