/* Environment & ESG Reporting track: Advanced (level 'adv'). Climate risk and scenario analysis,
 * greenwashing and assurance, and digital and AI use cases in ESG reporting.
 * Stage is 800 x 450 px. The right panel is a NOTES panel: steps find their lines by key (N.at('key')).
 * Every step paints its full end state (lesson() shows exactly the items whose [from, to] step range covers
 * the step, then each()/run() set every changing value). Every number on stage comes from the fixed data at
 * the top of each lesson, and a check throws if it drifts. Every class and id starts with sesg-
 * (CSS: core.css for shared classes, advanced.css for this level).
 * Rules described at the level of structure as of 2026; general education, not legal advice.
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var fill = function (s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k]; }); };
  var TONES = 'gray blue green red amber purple';
  var notes = function (name, pairs) {
    var keys = pairs.map(function (p) { return p[0]; });
    return {
      code: pairs.map(function (p) { return p[1]; }).join('\n'),
      at: function () {
        return [].slice.call(arguments).map(function (k) {
          var j = keys.indexOf(k);
          if (j < 0) throw new Error(name + ': no note line ' + k);
          return j;
        });
      }
    };
  };
  var lesson = function (o) {
    var V = o.vis || {}, ids = Object.keys(V), W = o.wires || {}, E = o.each;
    o.steps = o.steps.map(function (s, k) {
      return {
        line: s.line, say: s.say, wait: s.wait || 3600,
        run: function (a) {
          var on = [], off = [];
          ids.forEach(function (id) {
            var r = V[id], f = r.length ? r[0] : r, t = r.length > 1 ? r[1] : 99;
            (k >= f && k <= t ? on : off).push(id);
          });
          if (off.length) a.hide(off);
          if (on.length) a.show(on);
          Object.keys(W).forEach(function (id) { if (k >= W[id]) a.add(id, 'drawn'); else a.rm(id, 'drawn'); });
          if (E) E(a, k);
          if (s.run) s.run(a, k);
        }
      };
    });
    delete o.vis; delete o.wires; delete o.each;
    return o;
  };
  var card = function (id, x, y, w, t, html, h) { return I(id, x, y, html, { w: w, h: h, cls: 'card sesg-c ' + t + ' hidden' }); };
  var box = function (id, x, y, w, html, cls) { return I(id, x, y, html, { w: w, cls: (cls || '') + ' hidden' }); };
  var row = function (id, label, val, cls) { return '<div class="sesg-row ' + (cls || '') + '" id="' + id + '"><span>' + label + '</span><b id="' + id + 'v">' + val + '</b></div>'; };
  var chip = function (t, text) { return '<span class="chip ' + t + '">' + text + '</span>'; };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var hl = function (a, id, on, cls) { a.rm(id, 'sesg-hl sesg-ok sesg-bad'); if (on) a.add(id, cls || 'sesg-hl'); };
  var tco2 = function (n) { return fmt(n) + ' t'; };
  var S = [];
  var JA = !!(window.RK && RK.lang === 'ja');
  var yen = function (m) { return JA ? (m >= 100 ? +(m / 100).toFixed(2) + '億円' : fmt(Math.round(m * 100)) + '万円') : '¥' + fmt(m) + 'M'; };
  var perT = function (p) { return JA ? fmt(p) + '円/t' : '¥' + fmt(p) + '/t'; };
  var tr = function (id, label, v1, v2, cls) { return '<div class="sesg-tr ' + (cls || '') + '" id="' + id + '"><span>' + label + '</span><b>' + v1 + '</b><b>' + v2 + '</b></div>'; };
  var mini = function (id, label, val) { return '<div class="sesg-mini" id="' + id + '"><i>' + label + '</i><b id="' + id + 'v">' + val + '</b></div>'; };

  /* ======================= 1. Climate risk and scenario analysis ======================= */
  var N1 = notes('esg-climate-risk', [
    ['h', '# 気候リスクとシナリオ分析'],
    ['ex', '例：ホシゾラ食品、6工場、FY2030の見通し'],
    ['', ''],
    ['hr', '# 2種類のリスク'],
    ['ac', '- 物理的・急性：台風、洪水'],
    ['ch', '- 物理的・慢性：猛暑、水、作物の収量'],
    ['tr', '- 移行：炭素価格、規制、需要'],
    ['', ''],
    ['hs', '# シナリオは予測ではない'],
    ['sc', '- 秩序ある移行 vs 温暖化の進行'],
    ['cc', '- 炭素コスト = トン数 × 炭素価格'],
    ['fl', '- 洪水：予想損失 = 被害額 × 年間発生確率'],
    ['tot', '- 合計を営業利益と比べる'],
    ['', ''],
    ['hi', '# 意思決定に使う'],
    ['icp', '- 投資案件に社内炭素価格を入れる'],
    ['go', '- ここでは「却下」が「承認」に変わる'],
    ['', ''],
    ['hk', '# まとめ'],
    ['k', '- 複数の未来に対して戦略を試す']
  ]);
  var E12 = 24000, PROFIT = 1200, FLOOD = 3000; /* t CO2e Scope 1+2, operating profit ¥M, flood damage ¥M at Plant 2 */
  var SC = [{ price: 20000, chance: 1.2 }, { price: 3000, chance: 2 }]; /* orderly, high warming: ¥/t, % a year */
  var cost = SC.map(function (s) { return E12 * s.price / 1e6; });
  var loss = SC.map(function (s) { return Math.round(FLOOD * s.chance) / 100; });
  var tot = [cost[0] + loss[0], cost[1] + loss[1]];
  var pct = tot.map(function (t) { return Math.round(t / PROFIT * 100); });
  var HP = { capex: 400, save: 50, tonnes: 3000, icp: 10000, hurdle: 6 };
  var PB0 = HP.capex / HP.save, ICPV = HP.tonnes * HP.icp / 1e6, PB1 = HP.capex / (HP.save + ICPV);
  if (cost.join() !== '480,72' || loss.join() !== '36,60' || tot.join() !== '516,132' || pct.join() !== '43,11' || PB0 !== 8 || ICPV !== 30 || PB1 !== 5)
    throw new Error('esg-climate-risk: data drifted');
  var yrs = function (n) { return JA ? n + '年' : n + ' years'; };
  S.push(lesson({
    level: 'adv', id: 'esg-climate-risk', title: '気候リスクとシナリオ分析', pillar: 'リスク', file: 'climate-risk.md',
    tag: '物理的リスクと移行リスクを<b>2つのシナリオで金額にし</b>、社内炭素価格が実際の判断を変える様子を見ます。',
    code: N1.code,
    html:
      card('sesg-a1-ph', 10, 10, 370, 'red', '<div class="hd">物理的リスク</div>' +
        row('sesg-a1-p0', '急性：川沿いの第2工場の洪水', yen(FLOOD)) + row('sesg-a1-p1', '慢性：猛暑、水、作物の収量', 'ゆっくり')) +
      card('sesg-a1-tr', 10, 130, 370, 'blue', '<div class="hd">移行リスク</div>' +
        row('sesg-a1-t0', 'スコープ1+2への炭素価格', fmt(E12) + ' t') + row('sesg-a1-t1', '包装の規制', '課徴金') +
        row('sesg-a1-t2', '低炭素製品を求める買い手', '需要')) +
      card('sesg-a1-sc', 400, 10, 390, 'purple', '<div class="hd">FY2030のシナリオ</div>' +
        tr('sesg-a1-s0', '', '秩序ある移行', '温暖化の進行', 'sesg-th') +
        tr('sesg-a1-s1', '炭素価格', perT(SC[0].price), perT(SC[1].price)) +
        tr('sesg-a1-s2', '年間の炭素コスト', yen(cost[0]), yen(cost[1])) +
        tr('sesg-a1-s3', '年間の洪水確率', SC[0].chance + '%', SC[1].chance + '%') +
        tr('sesg-a1-s4', '予想洪水損失', yen(loss[0]), yen(loss[1])) +
        tr('sesg-a1-s5', '年間合計', yen(tot[0]), yen(tot[1])) +
        tr('sesg-a1-s6', '営業利益に占める割合', pct[0] + '%', pct[1] + '%')) +
      card('sesg-a1-icp', 10, 282, 780, 'green', '<div class="hd">第3工場のヒートポンプ · 基準：回収 ≤ ' + yrs(HP.hurdle) + '</div><div class="sesg-flex">' +
        mini('sesg-a1-i0', '投資額', yen(HP.capex)) + mini('sesg-a1-i1', '年間の省エネ額', yen(HP.save)) +
        mini('sesg-a1-i2', '年間の炭素価値', '—') + mini('sesg-a1-i3', '回収期間', yrs(PB0)) + '</div>') +
      moral('sesg-a1-moral', '複数の未来に対して戦略を試す'),
    vis: { 'sesg-a1-ph': 0, 'sesg-a1-p1': 1, 'sesg-a1-tr': 2, 'sesg-a1-sc': 3, 'sesg-a1-s0': 3, 'sesg-a1-s1': 3, 'sesg-a1-s2': 4,
      'sesg-a1-s3': 5, 'sesg-a1-s4': 5, 'sesg-a1-s5': 6, 'sesg-a1-s6': 6, 'sesg-a1-icp': 7, 'sesg-a1-moral': 9 },
    each: function (a, k) {
      hl(a, 'sesg-a1-p0', k === 0 || k === 5); hl(a, 'sesg-a1-t0', k === 4);
      hl(a, 'sesg-a1-s2', k === 4); hl(a, 'sesg-a1-s4', k === 5); hl(a, 'sesg-a1-s5', k === 6);
      a.text('sesg-a1-i2v', k >= 8 ? yen(ICPV) : '—');
      a.text('sesg-a1-i3v', yrs(k >= 8 ? PB1 : PB0));
      a.rm('sesg-a1-icp', TONES); a.add('sesg-a1-icp', k >= 8 ? 'green' : 'amber');
    },
    steps: [
      { line: N1.at('h', 'ex', 'hr', 'ac'), say: fill('<b>物理的リスク（急性）</b>：第2工場は川沿いにあります。大きな洪水が起きると、被害と売上減少で約<b>{d}</b>の損失です。', { d: yen(FLOOD) }) },
      { line: N1.at('ch'), say: '<b>慢性</b>の物理的リスクはゆっくり進みます。夏が暑くなり冷房費が増え、水が不足し、ジャガイモや小麦の収量が揺れます。' },
      { line: N1.at('tr'), say: '<b>移行リスク</b>は低炭素経済への移行から生まれます。炭素価格、包装の規制、低炭素製品を求める買い手などです。' },
      { line: N1.at('hs', 'sc'), say: '<b>シナリオは予測ではありません。</b>「もしも」の世界です。ホシゾラは<b>秩序ある移行</b>と<b>温暖化の進行</b>の2つで試します。', wait: 4000 },
      { line: N1.at('cc'), say: fill('炭素コスト = トン数 × 価格。{t} tに{p}をかけると、秩序ある世界では年<b>{c}</b>、温暖化の進行では{c2}にとどまります。', { t: fmt(E12), p: perT(SC[0].price), c: yen(cost[0]), c2: yen(cost[1]) }), wait: 4400 },
      { line: N1.at('fl'), say: fill('物理的リスクは逆に動きます。温暖化が進むと年間の洪水確率は{h}%に上がります。予想損失 = 被害額 × 確率で、年<b>{l}</b>です。', { h: SC[1].chance, l: yen(loss[1]) }), wait: 4400 },
      { line: N1.at('tot'), say: fill('秩序ある移行：<b>{a}</b>で営業利益の{pa}%。温暖化の進行：今は{b}ですが、物理的損失は2050年に向けて増え続けます。どちらの世界もただではありません。', { a: yen(tot[0]), pa: pct[0], b: yen(tot[1]) }), wait: 4600 },
      { line: N1.at('hi', 'icp'), say: fill('次は判断です。第3工場のヒートポンプは{c}かかり、ガス代を年{s}節約します。回収期間は{p}で、基準の{h}を超えるため却下です。', { c: yen(HP.capex), s: yen(HP.save), p: yrs(PB0), h: yrs(HP.hurdle) }), wait: 4400 },
      { line: N1.at('go'), say: fill('<b>社内炭素価格</b>を{i}とすると、削減できる{t} tは年{v}の価値になります。回収期間は<b>{p}</b>に縮まり、承認です。', { i: perT(HP.icp), t: fmt(HP.tonnes), v: yen(ICPV), p: yrs(PB1) }), wait: 4400 },
      { line: N1.at('hk', 'k'), say: 'リスクに名前をつけ、<b>複数のシナリオで金額にし</b>、その結果で実際の判断を変えます。それこそIFRS S2が開示を求めていることです。' }
    ]
  }));

  /* ======================= 2. Greenwashing, claims and assurance ======================= */
  var N2 = notes('esg-greenwashing', [
    ['h', '# グリーンウォッシュ、表示と保証'],
    ['ex', '例：ホシゾラの新しいスナックの袋'],
    ['', ''],
    ['hc', '# 問題になる表示'],
    ['vag', '- あいまい：「エコ」「グリーン」'],
    ['hid', '- 隠れたトレードオフ：本当だが誤解を招く'],
    ['off', '- 購入したクレジット頼みの「カーボンニュートラル」'],
    ['law', '- 消費者法や金融商品取引の法律が適用される'],
    ['', ''],
    ['hg', '# 証明できる表示'],
    ['good', '- 具体的、測定済み、最新、証拠あり'],
    ['', ''],
    ['ha', '# 保証'],
    ['lim', '- 限定的保証：「認められなかった」という結論'],
    ['rea', '- 合理的保証：積極的な意見、より多くの手続'],
    ['smp', '- サンプリング：記録を選び、証拠までたどる'],
    ['', ''],
    ['hk', '# まとめ'],
    ['k', '- 証拠で支えられることだけを表示する']
  ]);
  var BAG = { g: 20, rec: 6 }, REC = BAG.rec / BAG.g * 100;
  var SMP = { n: 25, err: 2 }, ERR = SMP.err / SMP.n * 100;
  if (REC !== 30 || ERR !== 8) throw new Error('esg-greenwashing: data drifted');
  var CHECK = ['具体的', '測定済み', '最新', '証拠あり'];
  S.push(lesson({
    level: 'adv', id: 'esg-greenwashing', title: 'グリーンウォッシュ、表示と保証', pillar: '規制', file: 'greenwashing.md',
    tag: 'あいまいな環境表示が問題になる理由、<b>証明できる表示の書き方</b>、そして保証が実際に何を確かめるかを学びます。',
    code: N2.code,
    html:
      card('sesg-a2-bag', 10, 10, 440, 'red', '<div class="hd">マーケティングの表示案</div><div class="sesg-claim" id="sesg-a2-cl">「エコな袋！」</div>' +
        '<div class="sesg-chips" id="sesg-a2-tags"></div>') +
      card('sesg-a2-law', 470, 10, 320, 'gray', '<div class="hd">誰が動くか</div>' +
        '<div class="sesg-xs">日本：消費者庁が不当表示を取り締まる法律に基づき対応</div>' +
        '<div class="sesg-xs">EU：2024年の規則が根拠のない一般的な表示を禁止</div><div class="sesg-xs">報告書：金融商品取引法、投資家</div>') +
      card('sesg-a2-chk', 470, 10, 320, 'green', '<div class="hd">表示チェックリスト</div><div class="sesg-ticks">' +
        CHECK.map(function (c, j) { return row('sesg-a2-c' + j, c, ''); }).join('') + '</div>') +
      card('sesg-a2-lim', 10, 214, 250, 'blue', '<div class="hd">限定的保証</div><div class="sesg-q">「…と認められる事項は発見されなかった」</div>' +
        '<div class="sesg-xs">手続が少ない · 最初によく使われる</div>') +
      card('sesg-a2-rea', 275, 214, 250, 'purple', '<div class="hd">合理的保証</div><div class="sesg-q">「データは適正に表示されていると認める」</div>' +
        '<div class="sesg-xs">手続が多い · 財務監査に近い</div>') +
      card('sesg-a2-smp', 540, 214, 250, 'amber', '<div class="hd">サンプル検査</div>' +
        row('sesg-a2-m0', 'たどった記録', SMP.n) + row('sesg-a2-m1', '見つかった誤り', SMP.err + ' (' + ERR + '%)', 'sesg-bad')) +
      moral('sesg-a2-moral', '証拠で支えられることだけを表示する'),
    vis: { 'sesg-a2-bag': 0, 'sesg-a2-law': [4, 4], 'sesg-a2-chk': 5, 'sesg-a2-lim': 6, 'sesg-a2-rea': 7, 'sesg-a2-smp': 8, 'sesg-a2-moral': 9 },
    each: function (a, k) {
      var CL = ['「エコな袋！」', '「エコな袋！」', '「100%リサイクル可能な袋！」', '「カーボンニュートラルなスナック！」', '「カーボンニュートラルなスナック！」'];
      var fixed = fill('再生プラスチックを重量比{r}%使用した袋（{b} g中{a} g）、FY2025データ、保証機関が確認済み。', { r: REC, a: BAG.rec, b: BAG.g });
      a.text('sesg-a2-cl', k >= 5 ? fixed : CL[Math.min(k, 4)]);
      a.rm('sesg-a2-cl', 'sesg-fix'); if (k >= 5) a.add('sesg-a2-cl', 'sesg-fix');
      var tags = [];
      if (k >= 1 && k < 5) tags.push(chip('red', 'あいまい'));
      if (k >= 2 && k < 5) tags.push(chip('red', '隠れたトレードオフ'));
      if (k >= 3 && k < 5) tags.push(chip('red', 'オフセットを明記せず'));
      if (k >= 5) tags.push(chip('green', '証明できる'));
      a.text('sesg-a2-tags', tags.join(''));
      a.rm('sesg-a2-bag', TONES); a.add('sesg-a2-bag', k >= 5 ? 'green' : 'red');
      CHECK.forEach(function (c, j) { hl(a, 'sesg-a2-c' + j, k >= 5, 'sesg-ok'); });
      hl(a, 'sesg-a2-m1', k >= 8, 'sesg-bad');
    },
    steps: [
      { line: N2.at('h', 'ex'), say: 'マーケティングがホシゾラの新しいスナックの袋に表示を考えました。害はなさそうです。<b>グリーンウォッシュ</b>とは、実際より環境に良く見せる表示のことです。' },
      { line: N2.at('hc', 'vag'), say: '「エコ」は<b>あいまい</b>です。何がどう良いのか、何と比べてか。誰も確かめられないので、規制当局は警告のサインと見ます。' },
      { line: N2.at('hid'), say: '「100%リサイクル可能」は<b>隠れたトレードオフ</b>です。フィルムは技術的にはリサイクルできても、ほとんどの自治体は回収しません。本当でも誤解を招きます。' },
      { line: N2.at('off'), say: '<b>購入したカーボンクレジット</b>に頼った「カーボンニュートラル」を、そう書かずに使うと、規制当局や裁判所からの批判が強まっています。' },
      { line: N2.at('law'), say: '誰が動くか。日本では<b>消費者庁</b>が誤解を招く表示を取り締まります。2024年に採択されたEUの規則は根拠のない一般的な表示を禁止します。報告書は金融商品取引法の対象です。', wait: 4600 },
      { line: N2.at('hg', 'good'), say: fill('書き直します：<b>具体的、測定済み、最新、証拠あり</b>。再生プラスチック重量比{r}%（{b} g中{a} g）、年度と確認者つき。', { r: REC, a: BAG.rec, b: BAG.g }), wait: 4400 },
      { line: N2.at('ha', 'lim'), say: '<b>限定的保証</b>は消極的な結論です。少ない手続のあとで、問題は見つからなかったと述べます。サステナビリティ保証の多くはここから始まります。' },
      { line: N2.at('rea'), say: '<b>合理的保証</b>は、より多くの手続のあとの積極的な意見で、財務監査に近いものです。費用が高く、より強い内部統制が必要です。' },
      { line: N2.at('smp'), say: fill('どちらでも保証機関は<b>サンプリング</b>します。{n}件の記録を請求書やメーターまでたどり、誤りは{e}件（{p}%）。誤りがあれば修正し、さらに大きなサンプルで確かめます。', { n: SMP.n, e: SMP.err, p: ERR }), wait: 4400 },
      { line: N2.at('hk', 'k'), say: '<b>証拠で支えられること</b>だけを表示します。数字を示せないなら、その言葉は印刷しません。' }
    ]
  }));

  /* ======================= 3. Digital and AI in ESG reporting ======================= */
  var N3 = notes('esg-ai-use-cases', [
    ['h', '# ESG報告のデジタルとAI'],
    ['ex', '例：ホシゾラの報告チームは4人'],
    ['', ''],
    ['hu', '# AIが役立つところ'],
    ['an', '- メーターデータの異常検知'],
    ['doc', '- サプライヤー文書を項目に読み取る'],
    ['conf', '- 確信度で決める：受け入れか確認か'],
    ['spd', '- スコープ3のために支出明細を分類する'],
    ['drf', '- 承認済みデータだけから文章を下書き'],
    ['', ''],
    ['hc', '# 統制を保つ'],
    ['ctl', '- 確認のしきい値、値ごとの出典リンク'],
    ['tst', '- 毎回サンプルで精度を検証'],
    ['', ''],
    ['hr', '# リスク'],
    ['risk', '- 作られた数字、情報漏えい、電力消費'],
    ['', ''],
    ['hk', '# まとめ'],
    ['k', '- AIは作業を速め、責任は人が持つ']
  ]);
  var MWH = [310, 300, 295, 305, 320, 350, 360, 355, 330, 312, 930, 300]; /* Plant 5, April to March */
  var MON = [4, 5, 6, 7, 8, 9, 10, 11, 12, 1, 2, 3];
  var outIdx = MWH.map(function (v, i) {
    var o = MWH.filter(function (x, j) { return j !== i; });
    return v > 2 * o.reduce(function (t, x) { return t + x; }, 0) / o.length ? i : -1;
  }).filter(function (i) { return i >= 0; });
  var DOC = { all: 4000, high: 3400, spot: 200, err: 4 }, DOC_LOW = DOC.all - DOC.high, DOC_HP = DOC.high / DOC.all * 100, SPOT_P = DOC.err / DOC.spot * 100;
  var SPEND = { lines: 12000, auto: 11040 }, SPEND_P = SPEND.auto / SPEND.lines * 100;
  if (outIdx.join() !== '10' || DOC_LOW !== 600 || DOC_HP !== 85 || SPOT_P !== 2 || SPEND_P !== 92) throw new Error('esg-ai-use-cases: data drifted');
  var MAXB = 930;
  S.push(lesson({
    level: 'adv', id: 'esg-ai-use-cases', title: 'ESG報告のデジタルとAI', pillar: 'AI', file: 'ai-use-cases.md',
    tag: '報告チームの時間を実際に減らすAIの使いどころ4つと、<b>数字の信頼性を守る統制</b>を見ます。',
    code: N3.code,
    html:
      card('sesg-a3-mt', 10, 10, 380, 'blue', '<div class="hd">第5工場の電力、月ごとのMWh</div><div class="sesg-bars">' +
        MWH.map(function (v, j) { return '<i id="sesg-a3-b' + j + '" style="height:' + Math.round(v / MAXB * 100) + '%"></i>'; }).join('') + '</div>' +
        '<div class="sesg-months">' + MON.map(function (m) { return '<span>' + m + '</span>'; }).join('') + '</div>' +
        '<div class="sesg-xs" id="sesg-a3-flag">12か月、4月から3月</div>') +
      card('sesg-a3-dc', 410, 10, 380, 'purple', '<div class="hd">AIが読んだサプライヤー文書</div>' +
        row('sesg-a3-d0', 'PDFと質問票', fmt(DOC.all)) + row('sesg-a3-d1', '確信度が高い（≥ 0.9）', fmt(DOC.high) + ' (' + DOC_HP + '%)') +
        row('sesg-a3-d2', '人が確認', fmt(DOC_LOW)) + row('sesg-a3-d3', '抜き取り検査：誤り', fill('{s}件中{e}件（{p}%）', { e: DOC.err, s: DOC.spot, p: SPOT_P }))) +
      card('sesg-a3-sp', 10, 196, 380, 'amber', '<div class="hd">スコープ3用の支出明細</div>' +
        row('sesg-a3-s0', '購買明細', fmt(SPEND.lines)) + row('sesg-a3-s1', 'モデルが分類', fmt(SPEND.auto) + ' (' + SPEND_P + '%)') +
        row('sesg-a3-s2', '購買担当が確認', fmt(SPEND.lines - SPEND.auto))) +
      card('sesg-a3-ct', 410, 196, 380, 'green', '<div class="hd">統制</div>' +
        row('sesg-a3-c0', '確信度0.9未満', '人が判断') + row('sesg-a3-c1', '抽出したすべての値', '出典ページにリンク') +
        row('sesg-a3-c2', '毎回', 'サンプル検査')) +
      box('sesg-a3-drf', 10, 330, 780, chip('blue', '文章の下書き') + '<span class="sesg-xs">承認・確定済みのデータだけから作成。人が編集して承認</span>', 'sesg-chips') +
      box('sesg-a3-rk', 10, 330, 780, chip('red', '作られた数字') + chip('red', 'プロンプトへの機密データ') + chip('red', 'AI自体の電力消費'), 'sesg-chips') +
      moral('sesg-a3-moral', 'AIは作業を速め、責任は人が持つ'),
    vis: { 'sesg-a3-mt': 0, 'sesg-a3-dc': 2, 'sesg-a3-d0': 2, 'sesg-a3-d1': 3, 'sesg-a3-d2': 3, 'sesg-a3-d3': 7, 'sesg-a3-sp': 4,
      'sesg-a3-drf': [5, 7], 'sesg-a3-ct': 6, 'sesg-a3-rk': 8, 'sesg-a3-moral': 9 },
    each: function (a, k) {
      a.rm('sesg-a3-b' + outIdx[0], 'sesg-out'); if (k >= 1) a.add('sesg-a3-b' + outIdx[0], 'sesg-out');
      a.text('sesg-a3-flag', k >= 1 ? fill('{m}月：{v} MWh、通常の約3倍。データ責任者に差し戻し。', { m: MON[outIdx[0]], v: MWH[outIdx[0]] }) : '12か月、4月から3月');
      hl(a, 'sesg-a3-d1', k === 3, 'sesg-ok'); hl(a, 'sesg-a3-d2', k === 3); hl(a, 'sesg-a3-d3', k === 7);
      hl(a, 'sesg-a3-s1', k === 4, 'sesg-ok'); hl(a, 'sesg-a3-c0', k === 6); hl(a, 'sesg-a3-c1', k === 6);
    },
    steps: [
      { line: N3.at('h', 'ex'), say: 'ホシゾラの報告チームは<b>4人</b>です。データは毎月たまります。AIが実際に時間を減らせる4つの場面を見ましょう。' },
      { line: N3.at('hu', 'an'), say: fill('<b>異常検知</b>：モデルが第5工場の{m}月、{v} MWhに印をつけます。通常の約3倍で、単位かメーターの誤りらしいので、責任者に差し戻します。', { m: MON[outIdx[0]], v: MWH[outIdx[0]] }), wait: 4400 },
      { line: N3.at('doc'), say: fill('<b>文書の読み取り</b>：サプライヤーから{n}件のPDFや質問票が届きます。言語モデルがエネルギー、排出量、証明書などの項目を抜き出します。', { n: fmt(DOC.all) }) },
      { line: N3.at('conf'), say: fill('各値に<b>確信度</b>がつきます。高い{h}件はそのまま保存し、{l}件は人が確認します。', { h: fmt(DOC.high), l: fmt(DOC_LOW) }) },
      { line: N3.at('spd'), say: fill('<b>支出の分類</b>：モデルが{n}件の購買明細を、支出ベースのスコープ3用にカテゴリーへ分けます。{p}%が分類され、残りは購買担当が確認します。', { n: fmt(SPEND.lines), p: SPEND_P }), wait: 4200 },
      { line: N3.at('drf'), say: '<b>下書き</b>：AIが報告書の文章の初稿を書きますが、承認・確定済みの数字だけを使います。人が編集して承認します。' },
      { line: N3.at('hc', 'ctl'), say: '<b>統制</b>：しきい値未満は人が判断し、抽出した値はすべて元のページにリンクします。保証機関がたどれるようにするためです。' },
      { line: N3.at('tst'), say: fill('<b>毎回検証</b>：確信度の高い値{s}件を手で確認し、誤りは{e}件（{p}%）。率が上がったら、しきい値を上げます。', { s: DOC.spot, e: DOC.err, p: SPOT_P }) },
      { line: N3.at('hr', 'risk'), say: '<b>リスク</b>を知っておきます。モデルは数字を作ることがあり、機密データがプロンプトから漏れることがあり、AI自体も電力を使います。' },
      { line: N3.at('hk', 'k'), say: 'AIは収集と確認を速めます。公表するすべての数字に<b>責任を持つのは人</b>です。' }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'esg-climate-risk': {
      facts: [
        ['物理的リスク', '気候そのものによる被害や混乱：急性の事象（洪水、嵐）と慢性的な変化（猛暑、水、海面）'],
        ['移行リスク', '低炭素経済への移行によるコストや変化：政策、炭素価格、技術、市場、評判'],
        ['シナリオ分析', '複数のありうる未来に対して戦略を試すこと。IFRS S2はこの方法で評価した気候レジリエンスの開示を求める'],
        ['予想損失', '被害額 × 年間確率。物理的リスクを比べる簡単な方法'],
        ['社内炭素価格', '会社が自社の意思決定（投資案件など）に使う1トンあたりの価格']
      ],
      pitfalls: [
        '1つのシナリオを予測として扱い、それだけに備える。',
        'リスクを数字なしで並べ、経営が他のリスクと比べられない。',
        '自社拠点だけを見て、サプライヤーの物理的リスク（作物の産地など）を無視する。'
      ],
      uses: [
        'IFRS S2やSSBJの開示のうち、戦略とレジリエンスの部分を書く。',
        '設備投資の判断に炭素価格を加える。',
        '工場の立地、保険、サプライヤーの分散を決める。'
      ],
      interview: [
        { q: '物理的リスクと移行リスク：食品会社の例を1つずつ挙げてください。', a: '物理的：洪水で川沿いの工場が止まる、干ばつで作物の収量が減り価格が上がる。移行：炭素価格でエネルギー費が上がる、包装の規制で課徴金がかかる。' },
        { q: 'まだ炭素税がないのに、なぜ社内炭素価格を使うのですか？', a: '将来ありそうなコストに判断を備えさせ、今買う長寿命の設備が後で高くつかないようにするためです。低炭素プロジェクトを財務の物差しで比べられるようにもなります。' }
      ]
    },
    'esg-greenwashing': {
      facts: [
        ['グリーンウォッシュ', '製品、会社、ファンドを証拠以上に持続可能に見せる表示'],
        ['一般的な表示', '「エコ」「グリーン」など、具体的で証明できる意味のない広い言葉'],
        ['カーボンクレジット／オフセット', '他の場所で削減・除去した排出量の証書。それに基づく表示はその旨を明記する必要がある'],
        ['限定的保証', '限定的な手続のあとの消極的形式の結論：保証機関が気づいた問題はなかった'],
        ['合理的保証', '十分な手続のあとの積極的な意見。財務監査に近い']
      ],
      pitfalls: [
        'サステナビリティチームが確認していない表示をマーケティングが公表する。',
        '効果の大半がクレジットなのに、説明せずに「カーボンニュートラル」と言う。',
        '限定的保証で数字が正しいと証明されると期待する。より軽い確認である。'
      ],
      uses: [
        'マーケティング、法務、サステナビリティの間に表示の確認手順を作る。',
        '証拠資料と統制を整えて保証業務に備える。',
        '使ってよい言葉を製品チームに教える。'
      ],
      interview: [
        { q: '「エコな包装」を受け入れられる表示にするには？', a: '具体的で測定された表示に置き換えます。何が、どれだけ、何と比べて、どの期間に変わったかを示し、証拠を残します。例：年度つきの重量比の再生材含有率。' },
        { q: '限定的保証と合理的保証をそれぞれ一文で？', a: '限定的：手続が少なく、データが誤っていると示すものはないという消極的な結論。合理的：手続が多く、データは適正に表示されているという積極的な意見。' }
      ]
    },
    'esg-ai-use-cases': {
      facts: [
        ['異常検知', '通常のパターンから大きく外れた値に印をつけること。例：通常の3倍の月'],
        ['文書からの抽出', 'モデルでPDFや質問票を構造化された項目に変えること'],
        ['確信度のしきい値', 'これ未満ならモデルの出力を人が確認しなければならない基準'],
        ['支出ベースの推計', '購入金額 × 通貨単位あたりの排出係数を、カテゴリー別に集計したもの'],
        ['ヒューマン・イン・ザ・ループ', 'AIの出力を使う・公表する前に人が確認して承認すること']
      ],
      pitfalls: [
        '確定データにない数字をモデルに報告書へ書かせる。',
        '稼働後にモデルの誤り率を一度も測らない。',
        '承認されていないツールにサプライヤーや従業員の機密データを入れる。'
      ],
      uses: [
        '毎年のサプライヤーデータ収集にかかる時間を減らす。',
        '保証機関より先に単位やメーターの誤りを見つける。',
        '承認済みの数字から質問票の回答を下書きする。'
      ],
      interview: [
        { q: 'AIが抽出したESGデータを監査可能にするには？', a: 'すべての値について出典の文書とページを保存し、モデルとプロンプトのバージョンを残し、確信度の低い値は人に回し、受け入れた値のサンプルを毎回検証します。' },
        { q: 'ESG報告で生成AIを使わないのはどこですか？', a: '報告する数字そのものを作ることや、表示を作ることです。下書きや抽出はできますが、数字は統制されたデータから出し、人が承認しなければなりません。' }
      ]
    }
  });
})();
