/* Health & Fitness Basics track: Advanced lessons (level 'adv'): energy balance, heart-rate zones, habits that stick.
 * Stage is 800 x 450 px; the right panel is a NOTES panel (step `line` = 0-indexed note lines).
 * Every step paints its full end state (lesson() + go(a, k)); numbers come from fixed data with drift checks.
 * Every class and id starts with hfb- (CSS: advanced.css, shared pieces in core.css).
 * General education, not medical advice. People and figures are fictional examples; the weight model is illustrative. */
(function () {
  'use strict';
  var I = LL.item;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var sum = function (r) { return r.reduce(function (s, v) { return s + v; }, 0); };
  var S = [];
  var lesson = function (o) {
    var ids = Object.keys(o.vis);
    var paint = function (a, k) {
      var on = [], off = [];
      ids.forEach(function (id) { var r = o.vis[id]; (k >= r[0] && k <= (r.length > 1 ? r[1] : 99) ? on : off).push(id); });
      if (off.length) a.hide(off.join(' '));
      if (on.length) a.show(on.join(' '));
    };
    S.push({
      level: 'adv', id: o.id, title: o.title, pillar: o.pillar, file: o.file, tag: o.tag,
      code: o.notes.join('\n'), html: o.html,
      steps: o.steps.map(function (s, k) {
        return { line: s[0], say: s[1], wait: s[2] || 3600, run: function (a) { paint(a, k); if (o.go) o.go(a, k); } };
      })
    });
  };
  var KCAL = ' kcal';

  /* ======================= 7. Energy Balance Without Myths ======================= */
  var EN_LBL = ['基礎代謝', '消化', 'NEAT', '運動'];
  var EN_TONE = ['purple', 'amber', 'blue', 'green'];
  var EN = [1600, 240, 400, 160];                     /* Ren’s energy out, kcal a day */
  var EN_OUT = sum(EN), EN_IN = 2100, EN_GAP = EN_OUT - EN_IN, EN_NEAT_UP = 300;
  var EN_PX = 0.24, KG_KCAL = 7700, ADAPT = 22, DAYS = 365;
  var EN_BMR_PCT = Math.round(EN[0] / EN_OUT * 100), EN_TEF_PCT = Math.round(EN[1] / EN_OUT * 100);
  var ruleKg = function (d) { return d * EN_GAP / KG_KCAL; };
  /* illustrative model: the daily gap shrinks by ADAPT kcal for every kg lost */
  var EN_CURVE = [0], lost = 0;
  for (var d = 1; d <= DAYS; d++) { lost += (EN_GAP - ADAPT * lost) / KG_KCAL; EN_CURVE.push(lost); }
  var EN_RULE_Y = ruleKg(DAYS), EN_REAL_Y = EN_CURVE[DAYS], EN_MONTH = ruleKg(30);
  if (EN_OUT !== 2400 || EN_GAP !== 300 || EN_BMR_PCT !== 67 || EN_TEF_PCT !== 10 ||
      EN_MONTH.toFixed(1) !== '1.2' || EN_RULE_Y.toFixed(1) !== '14.2' || EN_REAL_Y.toFixed(1) !== '8.8') throw new Error('hf-energy: data drifted');
  var enSeg = function (p, k, v) {
    return '<div class="hfb-seg ' + EN_TONE[k] + '" id="hfb-en-' + p + k + '" style="width:' + Math.round(v * EN_PX) + 'px">' + (v >= 400 ? EN_LBL[k] : '') + '</div>';
  };
  var ENX = function (day) { return 40 + day / DAYS * 470; }, ENY = function (kg) { return 12 + kg * 5.6; };
  var enPath = function (f) {
    var s = 'M ' + ENX(0) + ' ' + ENY(0);
    for (var m = 15; m <= DAYS; m += 15) s += ' L ' + ENX(m).toFixed(1) + ' ' + ENY(f(m)).toFixed(1);
    return s + ' L ' + ENX(DAYS).toFixed(1) + ' ' + ENY(f(DAYS)).toFixed(1);
  };
  var enSvg = '<svg class="hfb-svg" width="530" height="132" viewBox="0 0 530 132" aria-hidden="true">' +
    '<path class="hfb-ax" d="M 40 12 H 515 M 40 12 V 98"/>' +
    [0, 5, 10, 15].map(function (kg) { return '<text x="0" y="' + (ENY(kg) + 4) + '">' + (kg ? '−' : '') + kg + ' kg</text>'; }).join('') +
    [0, 3, 6, 9, 12].map(function (m) { return '<text x="' + ENX(m * DAYS / 12) + '" y="128" text-anchor="middle">' + m + 'か月</text>'; }).join('') +
    '<path class="hfb-ln gray" id="hfb-en-rule" style="stroke-dasharray:6 5" d="' + enPath(ruleKg) + '"/>' +
    '<path class="hfb-ln green" id="hfb-en-real" d="' + enPath(function (m) { return EN_CURVE[m]; }) + '"/>' +
    '<text class="hfb-lbl" id="hfb-en-rt" x="505" y="' + (ENY(EN_RULE_Y) + 15) + '" text-anchor="end">7,700ルール：−' + EN_RULE_Y.toFixed(1) + ' kg</text>' +
    '<text class="hfb-lbl" id="hfb-en-ct" x="505" y="' + (ENY(EN_REAL_Y) - 8) + '" text-anchor="end">適応あり：約−' + EN_REAL_Y.toFixed(1) + ' kg</text></svg>';
  lesson({
    id: 'hf-energy', title: '神話抜きのエネルギーバランス', pillar: '食事', file: 'energy.md',
    tag: '消費エネルギーの大半は<b>安静時の体</b>が使っています。体が適応するので、体重の変化はだんだん遅くなります。',
    notes: [
      '# 神話抜きのエネルギーバランス',
      '消費 = 基礎代謝 + 消化 + NEAT + 運動',
      '',
      '# 内訳',
      '- 基礎代謝：安静時の体、多くは60〜70%',
      '- 消化（食事誘発性熱産生）：約10%',
      '- NEAT：運動以外の日常の動き',
      '- 運動：たいてい一番小さい',
      '',
      '# 小さな差',
      '- 必要量より1日300 kcal少なく',
      '- 昔のルール：7,700 kcal ≈ 体脂肪1 kg',
      '- 30日 × 300 = 9,000 kcal ≈ 1.2 kg',
      '',
      '# 体は適応する',
      '- 軽くなった体は必要エネルギーも減る',
      '- 同じ習慣でも減り方は遅くなる',
      '- 直線のルールは多めに見積もる',
      '',
      '# まとめ',
      '- 小さく着実に。持病があればまず医師に相談'
    ],
    html:
      I('hfb-en-bars', 20, 16, '<div class="hd">レンの1日・摂取と消費</div>' +
        '<div class="hfb-en-row"><span>消費</span><div class="hfb-stack" style="width:' + Math.round((EN_OUT + EN_NEAT_UP) * EN_PX) + 'px;background:none">' +
        EN.map(function (v, k) { return enSeg('o', k, v); }).join('') +
        '<div class="hfb-seg hfb-en-x" id="hfb-en-x" style="width:' + Math.round(EN_NEAT_UP * EN_PX) + 'px">+NEAT</div></div></div>' +
        '<div class="hfb-en-row" id="hfb-en-inr"><span>摂取</span><div class="hfb-stack" style="width:' + Math.round(EN_IN * EN_PX) + 'px">' +
        '<div class="hfb-seg red hfb-hot" style="width:100%">食事 ' + EN_IN + KCAL + '</div></div></div>' +
        '<div class="hfb-chips" style="margin:8px 0 0 78px">' + EN.map(function (v, k) { return '<span class="chip ' + EN_TONE[k] + '">' + EN_LBL[k] + ' ' + v + '</span>'; }).join('') + '</div>',
        { w: 760, cls: 'card gray hidden' }) +
      I('hfb-en-info', 20, 172, '<div class="hd" id="hfb-en-ih"></div><div class="hfb-big" id="hfb-en-iv"></div><div class="hfb-cap" id="hfb-en-ic"></div>',
        { w: 210, cls: 'card gray hidden' }) +
      I('hfb-en-ch', 250, 172, '<div class="hd">1日300 kcalの差を1年続けると・イメージ</div>' + enSvg, { w: 530, cls: 'card green hidden' }) +
      moral('hfb-en-moral', '何年も続けられる小さな差をめざそう'),
    vis: { 'hfb-en-bars': [0], 'hfb-en-info': [0], 'hfb-en-ch': [5], 'hfb-en-moral': [7] },
    go: function (a, k) {
      EN.forEach(function (v, i) {
        a.rm('hfb-en-o' + i, 'hfb-hot hfb-dim');
        var hot = (k === 1 && i === 0) || (k === 2 && i === 1) || (k === 3 && i === 2) || (k === 4 && i === 3);
        a.add('hfb-en-o' + i, hot ? 'hfb-hot' : (k >= 1 && k <= 4 ? 'hfb-dim' : 'hfb-hot'));
      });
      a.rm('hfb-en-x hfb-en-inr', 'hfb-off');
      if (k !== 3) a.add('hfb-en-x', 'hfb-off');
      if (k < 5) a.add('hfb-en-inr', 'hfb-off');
      a.rm('hfb-en-real hfb-en-ct', 'hfb-off'); if (k < 6) a.add('hfb-en-real hfb-en-ct', 'hfb-off');
      var info = {
        0: ['消費エネルギー', EN_OUT + KCAL, '架空のデスクワーカー'],
        1: ['基礎代謝', EN_BMR_PCT + '%', '呼吸・心臓・脳・体温'],
        2: ['消化', EN_TEF_PCT + '%', '食べ物を消化するコスト'],
        3: ['NEAT', EN[2] + KCAL, '人によって数百kcal違う'],
        4: ['運動', EN[3] + KCAL, '30分の早歩きくらい'],
        5: ['1日の差', EN_GAP + KCAL, '≈ ' + EN_MONTH.toFixed(1) + ' kg／月（昔のルール）'],
        6: ['1年後', '−' + EN_REAL_Y.toFixed(1) + ' kg', 'ルールなら −' + EN_RULE_Y.toFixed(1) + ' kg']
      };
      var n = info[Math.min(k, 6)];
      a.text('hfb-en-ih', n[0]); a.text('hfb-en-iv', n[1]); a.text('hfb-en-ic', n[2]);
      tone(a, 'hfb-en-info', k === 0 ? 'gray' : k <= 4 ? EN_TONE[k - 1] : 'green');
    },
    steps: [
      [[0, 1], 'レン（架空のデスクワーカー）は1日に約<b>2,400 kcal</b>を消費します。そのエネルギーはどこへ行くのでしょう？'],
      [[3, 4], '3分の2は<b>基礎代謝</b>。呼吸、心臓、脳、体温など、安静時に体を動かし続けるためのエネルギーです。'],
      [[5], '約<b>10%</b>は食べ物の消化に使われます。たんぱく質は脂質や糖質より消化にエネルギーがかかります。'],
      [[6], '<b>NEAT</b>は運動以外のすべての動き：歩く、立つ、家事。よく動く日は数百kcal増えることもあります。', 4000],
      [[7], '計画した<b>運動</b>はたいてい一番小さな部分です。30分の早歩きでレンは約160 kcal。'],
      [[9, 10, 11, 12], 'レンが2,100 kcal食べると、差は<b>1日300 kcal</b>。昔の7,700 kcalルールでは月1.2 kg減る計算です。', 4000],
      [[14, 15, 16, 17], 'でも軽くなった体は必要エネルギーも減るので、差は<b>縮みます</b>。このイメージのモデルでは1年で14.2 kgではなく約8.8 kgです。', 4400],
      [[19, 20], 'だから<b>続けられる小さな差</b>を、たんぱく質と筋トレと一緒に。持病がある人は、まず医師に相談しましょう。', 4000]
    ]
  });

  /* ======================= 8. Intensity and Heart-Rate Zones ======================= */
  var HR_AGE = 40, HR_MAX = 220 - HR_AGE;
  var HR_MOD = [Math.round(0.64 * HR_MAX), Math.round(0.76 * HR_MAX)], HR_VIG = [Math.round(0.77 * HR_MAX), Math.round(0.93 * HR_MAX)];
  var HR = [95, 105, 112, 118, 122,
    126, 128, 130, 131, 130, 129, 131, 132, 130, 131, 129, 130, 131, 130, 132,
    148, 154, 132, 150, 156, 134,
    125, 115, 104, 96];
  var HR_PH = [5, 20, 26, 30];                         /* end minute of warm-up, steady, intervals, cool-down */
  var zoneOf = function (h) { return h >= HR_VIG[0] && h <= HR_VIG[1] ? 2 : h >= HR_MOD[0] && h <= HR_MOD[1] ? 1 : 0; };
  var HR_CNT = [0, 0, 0];
  HR.forEach(function (h) {
    if (h > HR_MOD[1] && h < HR_VIG[0]) throw new Error('hf-heart: value between zones');
    HR_CNT[zoneOf(h)]++;
  });
  var HR_EQ = HR_CNT[1] + 2 * HR_CNT[2];
  if (HR_MAX !== 180 || HR_MOD.join() !== '115,137' || HR_VIG.join() !== '139,167' || HR.length !== 30 ||
      HR_CNT.join() !== '5,21,4' || HR_EQ !== 29) throw new Error('hf-heart: data drifted');
  var HRX = function (m) { return 44 + m * 16; }, HRY = function (h) { return 150 - (h - 80) * 1.25; };
  var hrPath = function (upto) {
    var s = 'M ' + HRX(0) + ' ' + HRY(HR[0]);
    for (var m = 1; m < upto; m++) s += ' L ' + HRX(m) + ' ' + HRY(HR[m]).toFixed(1);
    return s;
  };
  var hrBand = function (id, r, cls) {
    return '<rect class="hfb-band" id="' + id + '" x="44" y="' + HRY(r[1]) + '" width="464" height="' + (HRY(r[0]) - HRY(r[1])) + '" style="fill:color-mix(in srgb, var(--' + cls + ') 16%, transparent)"/>';
  };
  var hrSvg = '<svg class="hfb-svg" width="530" height="176" viewBox="0 0 530 176" aria-hidden="true">' +
    hrBand('hfb-hr-bm', HR_MOD, 'green') + hrBand('hfb-hr-bv', HR_VIG, 'amber') +
    '<path class="hfb-ax" d="M 44 ' + HRY(80) + ' H 512"/>' +
    '<path class="hfb-ax" id="hfb-hr-max" style="stroke:var(--red);stroke-dasharray:5 4" d="M 44 ' + HRY(HR_MAX) + ' H 512"/>' +
    [100, 120, 140, 160, 180].map(function (h) { return '<text x="0" y="' + (HRY(h) + 4) + '">' + h + '</text>'; }).join('') +
    [0, 10, 20, 30].map(function (m) { return '<text x="' + HRX(m) + '" y="170" text-anchor="middle">' + m + '分</text>'; }).join('') +
    HR_PH.map(function (e, k) { return '<path class="hfb-ln blue" id="hfb-hr-l' + k + '" d="' + hrPath(e) + '"/>'; }).join('') + '</svg>';
  lesson({
    id: 'hf-heart', title: '運動強度と心拍ゾーン', pillar: '運動', file: 'heart-rate.md',
    tag: '「中強度」と「高強度」を<b>心拍ゾーン</b>に置き換え、体感でも確かめます。',
    notes: [
      '# 運動強度と心拍ゾーン',
      '推定最大心拍数 ≈ 220 − 年齢',
      '大まかな目安：実際の値はかなり違うこともある',
      '',
      '# ゾーン（最大心拍数に対する割合）',
      '- 中強度：約64〜76%',
      '- 高強度：約77〜93%',
      '- 40歳：最大 ≈ 180 → 115〜137と139〜167',
      '',
      '# 30分のセッション',
      '- ウォームアップ、一定ペース、インターバル、クールダウン',
      '- ゾーンごとの分数を数える',
      '- 高強度の分は約2倍で数える',
      '',
      '# クロスチェック',
      '- トークテストと主観的運動強度（RPE 0〜10）',
      '- 心拍数を変える薬もある',
      '',
      '# 安全',
      '- 胸の痛み、めまい、気が遠くなる：中止',
      '- 心臓の病気がある：まず医師に相談'
    ],
    html:
      I('hfb-hr-ch', 20, 16, '<div class="hd">ケンジ（40歳）・30分のセッション・bpm</div>' + hrSvg +
        '<div class="hfb-chips" id="hfb-hr-lg"><span class="chip green">中強度 ' + HR_MOD[0] + '–' + HR_MOD[1] + '</span>' +
        '<span class="chip amber">高強度 ' + HR_VIG[0] + '–' + HR_VIG[1] + '</span><span class="chip red">最大 ≈ ' + HR_MAX + '</span></div>', { w: 560, cls: 'card blue hidden' }) +
      I('hfb-hr-calc', 600, 16, '<div class="hd">推定最大心拍数</div><div class="hfb-txt">220 − ' + HR_AGE + ' =</div><div class="hfb-big">' + HR_MAX + '<small>bpm</small></div>' +
        '<div class="hfb-cap">あくまで大まかな推定</div>', { w: 180, cls: 'card red hidden' }) +
      I('hfb-hr-cnt', 600, 150, '<div class="hd">ゾーン別の分数</div>' +
        '<div class="hfb-row" style="grid-template-columns:70px 1fr 30px"><span>中強度</span><div class="hfb-meter"><i class="hfb-fill green" id="hfb-hr-fm"></i></div><b id="hfb-hr-vm"></b></div>' +
        '<div class="hfb-row" style="grid-template-columns:70px 1fr 30px"><span>高強度</span><div class="hfb-meter"><i class="hfb-fill amber" id="hfb-hr-fv"></i></div><b id="hfb-hr-vv"></b></div>' +
        '<div class="hfb-cap" id="hfb-hr-eq"></div>', { w: 180, cls: 'card green hidden' }) +
      I('hfb-hr-x', 20, 282, '<div class="hd">クロスチェック</div><div class="hfb-chips"><span class="chip green">トークテスト：話せるが歌えない</span>' +
        '<span class="chip amber">RPE 5〜6 中強度・7〜8 高強度</span><span class="chip red">心拍数を下げる薬もある</span></div>', { w: 560, cls: 'card gray hidden' }) +
      I('hfb-hr-safe', 20, 282, '<div class="hd">中止して助けを呼ぶとき</div><div class="hfb-txt">胸の痛みや圧迫感、いつもと違う息切れ、めまい、気が遠くなる感じ。 ' +
        '心臓の病気やほかの健康問題がある人は、<b>高強度の運動の前に医師に相談</b>してください。</div>', { w: 560, cls: 'card red hidden' }) +
      moral('hfb-hr-moral', 'ゾーンは目安、最後に決めるのは自分の体'),
    vis: { 'hfb-hr-ch': [0], 'hfb-hr-calc': [0], 'hfb-hr-cnt': [5], 'hfb-hr-x': [6, 6], 'hfb-hr-safe': [7], 'hfb-hr-moral': [7] },
    go: function (a, k) {
      a.rm('hfb-hr-bm hfb-hr-bv hfb-hr-lg', 'hfb-off');
      if (k < 1) a.add('hfb-hr-bm hfb-hr-bv hfb-hr-lg', 'hfb-off');
      HR_PH.forEach(function (e, i) { a.rm('hfb-hr-l' + i, 'hfb-off'); if (k !== i + 2 && !(k >= 5 && i === 3)) a.add('hfb-hr-l' + i, 'hfb-off'); });
      a.css('hfb-hr-fm', 'width', (HR_CNT[1] / 30 * 100) + '%'); a.css('hfb-hr-fv', 'width', (HR_CNT[2] / 30 * 100) + '%');
      a.text('hfb-hr-vm', String(HR_CNT[1])); a.text('hfb-hr-vv', String(HR_CNT[2]));
      a.text('hfb-hr-eq', HR_CNT[1] + ' + 2 × ' + HR_CNT[2] + ' = ' + HR_EQ + '分（中強度換算）');
    },
    steps: [
      [[0, 1, 2], '最大心拍数のよくある推定は<b>220 − 年齢</b>。40歳のケンジなら約180 bpmです。あくまで大まかな目安です。', 4000],
      [[4, 5, 6, 7], '中強度は<b>最大の約64〜76%</b>（ケンジなら115〜137 bpm）、高強度は約77〜93%（139〜167 bpm）です。', 4200],
      [[9, 10], 'セッションは<b>5分のウォームアップ</b>から。心拍数は95から中強度ゾーンへ上がっていきます。'],
      [[10], '続いて15分の<b>一定ペースの速めのサイクリング</b>。約130 bpmで、中強度帯の真ん中です。'],
      [[10], '短い<b>インターバル</b>を3本：1分きつく、1分楽に。きつい分は高強度ゾーンに入ります。'],
      [[10, 11, 12], 'クールダウンのあとで数えると、<b>中強度21分、高強度4分</b>。中強度換算で約29分です。', 4000],
      [[14, 15, 16], '<b>トークテスト</b>と体感のきつさでも確かめましょう。時計は間違えることがあり、心拍数を下げる薬もあります。', 4000],
      [[18, 19, 20], '胸の痛み、めまい、気が遠くなる感じがしたら<b>中止</b>。心臓の病気がある人は、高強度の運動の前に医師に相談してください。', 4000]
    ]
  });

  /* ======================= 9. Habits That Stick ======================= */
  var HB_DAYS = 66, HB_MAX = 120, HB_MISS = [9, 30, 47];
  var HB_TAU = HB_DAYS / Math.log(20);                 /* 95% of the plateau at day 66 */
  var auto = function (d) { return 1 - Math.exp(-d / HB_TAU); };
  if (Math.round(auto(HB_DAYS) * 100) !== 95 || Math.round(auto(21) * 100) !== 61) throw new Error('hf-habits: data drifted');
  var HBX = function (d) { return 40 + d / HB_MAX * 300; }, HBY = function (v) { return 104 - v * 92; };
  var hbPath = 'M ' + HBX(0) + ' ' + HBY(0);
  for (var hd = 4; hd <= HB_MAX; hd += 4) hbPath += ' L ' + HBX(hd).toFixed(1) + ' ' + HBY(auto(hd)).toFixed(1);
  var hbSvg = '<svg class="hfb-svg" width="350" height="124" viewBox="0 0 350 124" aria-hidden="true">' +
    '<path class="hfb-ax" d="M 40 8 V 104 H 345"/>' +
    '<text x="0" y="16">自動</text><text x="0" y="104">新規</text>' +
    [0, 30, 60, 90, 120].map(function (dd) { return '<text x="' + HBX(dd) + '" y="119" text-anchor="middle">' + dd + '</text>'; }).join('') +
    '<path class="hfb-ln green" d="' + hbPath + '"/>' +
    '<path class="hfb-grid" id="hfb-hb-21" style="stroke:var(--red)" d="M ' + HBX(21) + ' 8 V 104"/>' +
    '<text class="hfb-lbl" id="hfb-hb-21t" x="' + (HBX(21) + 4) + '" y="70">21日？</text>' +
    '<path class="hfb-grid" style="stroke:var(--green);stroke-dasharray:none" d="M ' + HBX(HB_DAYS) + ' 8 V 104"/>' +
    '<text class="hfb-lbl" x="' + (HBX(HB_DAYS) + 4) + '" y="40">66日</text></svg>';
  var hbGrid = '';
  for (var g = 1; g <= HB_DAYS; g++) hbGrid += '<i id="hfb-hb-d' + g + '"></i>';
  lesson({
    id: 'hf-habits', title: '続く習慣のつくり方', pillar: '習慣', file: 'habits.md',
    tag: '<b>きっかけとごほうび</b>はそのままに行動を入れ替え、21日ではなく約2か月を見込みます。',
    notes: [
      '# 続く習慣のつくり方',
      '習慣のループ：きっかけ → 行動 → ごほうび',
      '',
      '# やめるより入れ替える',
      '- きっかけとごほうびは残す',
      '- 行動だけを変える',
      '',
      '# 計画する',
      '- if-thenプラン：「Xなら、Yをする」',
      '- 今ある習慣に積み重ねる',
      '- 小さく始める：100回ではなく10回のスクワット',
      '- 簡単にする：靴を玄関に',
      '',
      '# どのくらいかかるか',
      '- ある研究：中央値66日（18〜254日）',
      '- 「21日」は俗説',
      '- 1日休んでも進歩は消えなかった',
      '',
      '# まとめ',
      '- 同じ状況でくり返す。2日続けて休まない'
    ],
    html:
      I('hfb-hb-cue', 20, 16, '<b>きっかけ</b><span>15:00、元気が落ちる</span>', { w: 180, cls: 'card blue hfb-hb-node hidden' }) +
      I('hfb-hb-rt', 230, 16, '<b>行動</b><span id="hfb-hb-rtv"></span>', { w: 200, cls: 'card red hfb-hb-node hidden' }) +
      I('hfb-hb-rw', 460, 16, '<b>ごほうび</b><span>ひと休み、目が覚める</span>', { w: 180, cls: 'card green hfb-hb-node hidden' }) +
      I('hfb-hb-arr', 0, 0, '<svg class="hfb-svg hfb-hb-arrows" width="800" height="110" aria-hidden="true"><path d="M 202 44 H 226 M 220 38 L 228 44 L 220 50"/>' +
        '<path d="M 432 44 H 456 M 450 38 L 458 44 L 450 50"/><path d="M 550 92 Q 330 124 110 92 M 117 86 L 108 92 L 117 98"/></svg>', { w: 800, cls: 'hidden' }) +
      I('hfb-hb-if', 20, 130, '<div class="hd">if-thenプラン</div><div class="hfb-hb-if"><em class="blue">15:00</em>になったら、<em class="green">窓まで歩いて水を飲む</em>。</div>' +
        '<div class="hfb-hb-if" style="margin-top:6px"><em class="purple">朝のコーヒーをいれた</em>ら、<em class="amber">スクワット10回</em>。</div>', { w: 450, cls: 'card purple hidden' }) +
      I('hfb-hb-env', 490, 130, '<div class="hd">簡単にする</div><div class="hfb-txt">✓ 靴を玄関に</div><div class="hfb-txt">✓ 水のボトルを机に</div>' +
        '<div class="hfb-txt">✗ お菓子は見えない所へ</div><div class="hfb-txt">✗ スマホは寝室の外へ</div>',
        { w: 290, cls: 'card green hidden' }) +
      I('hfb-hb-ch', 20, 264, '<div class="hd">自動的にできる感覚・日数</div>' + hbSvg, { w: 380, cls: 'card green hidden' }) +
      I('hfb-hb-trk', 420, 264, '<div class="hd" id="hfb-hb-th"></div><div class="hfb-hb-grid">' + hbGrid + '</div><div class="hfb-cap" id="hfb-hb-tc"></div>', { w: 360, cls: 'card gray hidden' }) +
      moral('hfb-hb-moral', '同じきっかけ、同じ場所、小さな行動。そして2日続けて休まない'),
    vis: {
      'hfb-hb-cue': [0], 'hfb-hb-rt': [0], 'hfb-hb-rw': [0], 'hfb-hb-arr': [0], 'hfb-hb-if': [2], 'hfb-hb-env': [4],
      'hfb-hb-ch': [5, 6], 'hfb-hb-trk': [6], 'hfb-hb-moral': [7]
    },
    go: function (a, k) {
      a.text('hfb-hb-rtv', k >= 1 ? '<s>甘い缶コーヒー</s> 5分歩く＋水' : '甘い缶コーヒー');
      tone(a, 'hfb-hb-rt', k >= 1 ? 'amber' : 'red');
      a.rm('hfb-hb-if', 'hfb-off');
      a.rm('hfb-hb-21 hfb-hb-21t', 'hfb-off'); if (k !== 5) a.add('hfb-hb-21 hfb-hb-21t', 'hfb-off');
      var done = 0, miss = 0;
      for (var dd = 1; dd <= HB_DAYS; dd++) {
        var id = 'hfb-hb-d' + dd, m = HB_MISS.indexOf(dd) >= 0;
        a.rm(id, 'hfb-y hfb-n');
        if (k >= 6) { a.add(id, m ? 'hfb-n' : 'hfb-y'); if (m) miss++; else done++; }
      }
      a.text('hfb-hb-th', 'ダイチの66日トラッカー');
      a.text('hfb-hb-tc', k >= 6 ? done + ' 日実施、 ' + miss + ' 日休み・2日続けて休んだことはなし' : '');
    },
    steps: [
      [[0, 1], 'ダイチの習慣は3つの部分からなります：<b>きっかけ</b>（15:00の眠気）、行動（甘い缶コーヒー）、<b>ごほうび</b>（ひと休み）。'],
      [[3, 4, 5], '意志の力だけで習慣を消すのは難しいものです。きっかけとごほうびは残して、<b>行動を入れ替えます</b>：5分歩いて水を飲む。', 4000],
      [[7, 8, 9], '<b>if-thenプラン</b>を書き、新しい習慣を今の習慣に積み重ねます：朝のコーヒーのあとにスクワット10回。'],
      [[10], '<b>小さく</b>始めます。スクワット10回なら調子の悪い日でもできます。完璧な日を前提にした計画は崩れます。'],
      [[11], '気持ちだけでなく部屋を変えましょう：<b>よい選択を簡単に</b>、よくない選択は少し面倒に。'],
      [[13, 14, 15], 'どのくらいかかる？ ある有名な研究では、習慣が自動的になるまで<b>中央値66日</b>、幅は18〜254日でした。21日ではありません。', 4400],
      [[16], 'ダイチは66日中3日休みました。その研究では<b>1日</b>休んでも進歩は消えませんでした。響くのは長い中断です。'],
      [[18, 19], '自然にできるようになるまで<b>同じ状況</b>でくり返し、1日休んでも2日続けては休まないこと。']
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'hf-energy': {
      facts: [
        ['基礎代謝', '基礎代謝量：完全な安静で使うエネルギー。多くの人で1日の消費の最大部分'],
        ['食事誘発性熱産生', '食べ物の消化・吸収に使うエネルギー。摂取量のおよそ10%'],
        ['NEAT', '非運動性活動熱産生：歩く、立つ、こまめに動く、家事'],
        ['TDEE', '1日の総消費エネルギー：基礎代謝 + 消化 + NEAT + 運動'],
        ['適応による変化', '体重が減ると必要エネルギーも減るので、同じ摂取量だと進みが遅くなる']
      ],
      pitfalls: [
        '時計やマシンのカロリー表示を正確だと思いこむ。',
        '運動で表示されたカロリーを全部食べて取り戻す。',
        '医師の管理なしの極端な低カロリーダイエット。',
        '体重がまっすぐ減ると期待する。水分や腸の中の食べ物で日々上下する。'
      ],
      uses: [
        'デスクワークでNEATを増やす：歩きながら通話、階段、昼食後の散歩。',
        '食べる量を少し減らしても、たんぱく質と筋トレは保つ。',
        '1日ごとではなく数週間の傾向（週平均の体重、腹囲）で判断する。'
      ],
      interview: [
        { q: '1 kgあたり7,700 kcalのルールが、長期の減量を多めに見積もるのはなぜ？', a: '軽くなった体はエネルギー消費も減るので、一定の1日の差が時間とともに縮むことを無視しているから。' },
        { q: 'デスクワーカーが一番変えやすいエネルギー消費はどれ？', a: 'NEAT：歩く、立つ、階段を使うなどの日常の動き。数百kcalの違いが出ることもある。' }
      ]
    },
    'hf-heart': {
      facts: [
        ['最大心拍数の推定', '220 − 年齢。集団の平均で、個人差が大きい'],
        ['中強度ゾーン', '最大心拍数の約64〜76%'],
        ['高強度ゾーン', '最大心拍数の約77〜93%'],
        ['RPE', '主観的運動強度。0〜10のスケールで中強度 ≈ 5〜6、高強度 ≈ 7〜8'],
        ['インターバルトレーニング', 'きつい時間と楽な時間を交互にくり返す']
      ],
      pitfalls: [
        '手首型の心拍計の値を正確だと思いこむ。特にインターバル中。',
        '体調が悪いのに心拍数を無理にゾーンへ入れる。',
        '心拍数を低く保つ薬（例：β遮断薬）を考えに入れない。',
        'ウォームアップとクールダウンを省く。'
      ],
      uses: [
        '楽なセッションは正直に：中強度の帯の中で、話せる程度に。',
        '短いインターバルで、忙しい週に高強度の数分を足す。',
        '時計と体感が食い違うときはRPEを使う。'
      ],
      interview: [
        { q: '50歳の人が中強度の心拍数の範囲を知りたい。どう推定する？', a: '最大 ≈ 220 − 50 = 170。64〜76%で約109〜129 bpm。トークテストでも確かめる。' },
        { q: '心拍数をトークテストで確かめるのはなぜ？', a: '220 − 年齢の推定も手首のセンサーもずれることがあり、薬で心拍数が変わることもあるから。' }
      ]
    },
    'hf-habits': {
      facts: [
        ['習慣のループ', 'きっかけ → 行動 → ごほうび。きっかけが行動を起こし、ごほうびが強める'],
        ['実行意図', 'if-thenプラン：「状況Xが起きたら、Yをする」'],
        ['習慣の積み重ね', '新しい習慣を今ある習慣につなげる（「…したら、…する」）'],
        ['自動性', '考えずにできる度合い。同じ状況でくり返すほど高まる'],
        ['66日', 'ラリーらの研究（2010年発表）で自動性に達するまでの中央値（幅18〜254日）']
      ],
      pitfalls: [
        'きっかけではなくやる気に頼る。',
        '小さな行動ではなく大きな目標（「毎日ジム」）から始める。',
        '1日休んだだけでやめてしまう。',
        '一度にたくさんの習慣を変える。'
      ],
      uses: [
        '弁当箱を閉じたら昼の散歩。',
        'お湯が沸くまでストレッチ。',
        '紙やアプリでのシンプルなチェック表。'
      ],
      interview: [
        { q: '15:00のおやつの習慣をどう入れ替える？', a: 'きっかけ（15:00）とごほうび（ひと休み）は残し、行動（散歩、水、果物）を入れ替えて、if-thenプランとして書く。' },
        { q: '習慣ができるまでどのくらいかかる？', a: '人によって大きく違う。ある研究では中央値66日、幅は18〜254日だった。だから21日は俗説。' }
      ]
    }
  });
})();
