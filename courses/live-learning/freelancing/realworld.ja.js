/* Freelancing & Consulting track: Real world lessons (level 'pro'): invoicing a client in Japan, the risk of
 * one big client, and a consulting engagement from first call to referral. Stage is 800 x 450 px; NOTES panel
 * lines are found by key (notes().at). Every number on stage comes from the fixed data at the top of each
 * lesson, with checks that throw. Every step paints its visible items; jumping replays the steps.
 * Classes and ids start with fz4- (CSS: realworld.css; shared fz- pieces in core.css).
 * People, companies and figures are fictional examples. Japanese tax and law points are general education
 * as of 2026, not tax or legal advice: check the official sources (National Tax Agency, JFTC, MHLW). */
(function () {
  'use strict';
  var I = LL.item;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var yen = function (n) { return '¥' + Math.round(n).toLocaleString('en-US'); };
  var F = function (s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k]; }); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var notes = function (rows, name) {
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var hit = -1;
          for (var j = 0; j < rows.length; j++) if (rows[j][0] === arguments[k]) { hit = j; break; }
          if (hit < 0) throw new Error(name + ': note key not found: ' + arguments[k]);
          out.push(hit);
        }
        return out.length === 1 ? out[0] : out;
      }
    };
  };
  var painter = function (ids) {
    var all = ids.split(' ');
    return function (a, shown) {
      var on = shown ? shown.split(' ') : [];
      a.hide(all.filter(function (x) { return on.indexOf(x) < 0; }));
      if (on.length) a.show(on);
    };
  };

  var S = [];

  /* ======================= 10. Invoicing a Client in Japan ======================= */
  var ji = notes([
    ['h', '# 日本のクライアントへの請求'],
    ['h2', '2026 年時点の一般的な学習用情報：公式の情報源で確認を'],
    ['', ''],
    ['inv', '# 請求書'],
    ['inv1', '- 誰が、何を、いくらで、いつまでに払うか'],
    ['tno', '- 登録番号：T + 13 桁'],
    ['tno1', '  （2023 年 10 月 1 日からのインボイス制度）'],
    ['ct', '- 消費税 10% を別に記載'],
    ['', ''],
    ['wh', '# 源泉徴収'],
    ['wh1', '- 一部の報酬（デザイン、原稿、講演など）'],
    ['wh2', '- 1 回の支払い 100 万円まで 10.21%、超える部分は 20.42%'],
    ['wh3', '- クライアントがあなたの代わりに税務署へ納める'],
    ['', ''],
    ['pay', '# 入金'],
    ['pay1', '- 月末締め翌月末払いが一般的'],
    ['fa', '- フリーランス法（2024 年 11 月 1 日から）：'],
    ['fa1', '  条件を書面で、受け取りから 60 日以内に支払い'],
    ['', ''],
    ['tax', '# 税金の時期'],
    ['tax1', '- 確定申告：2 月中旬〜3 月 15 日'],
    ['tax2', '- 源泉徴収された税は所得税に充てられる'],
    ['src', '- 確認先：国税庁、公正取引委員会、厚生労働省']
  ], 'japan-invoice');
  var JI_FEE = 300000, JI_CT = 0.10, JI_WH = 0.1021, JI_WINDOW = 60;
  var JI_TAX = Math.round(JI_FEE * JI_CT), JI_TOTAL = JI_FEE + JI_TAX;
  var JI_WHV = Math.floor(JI_FEE * JI_WH + 1e-6), JI_PAID = JI_TOTAL - JI_WHV;
  var JI_DAYS = (Date.UTC(2026, 4, 31) - Date.UTC(2026, 3, 10)) / 864e5;
  if (JI_TAX !== 30000 || JI_TOTAL !== 330000 || JI_WHV !== 30630 || JI_PAID !== 299370 || JI_DAYS !== 51 || JI_DAYS > JI_WINDOW) throw new Error('japan-invoice: data');
  var jiLine = function (id, cls, label, val) { return '<div class="fz-line ' + cls + ' hidden" id="' + id + '"><span>' + label + '</span><b>' + val + '</b></div>'; };
  var jiPct = function (d) { return (d / 70 * 100).toFixed(1) + '%'; };
  var jiPaint = painter('fz4-ji-inv fz4-ji-t fz4-ji-l1 fz4-ji-l2 fz4-ji-l3 fz4-ji-l4 fz4-ji-l5 fz4-ji-x fz4-ji-bank fz4-ji-tl fz4-ji-fa fz4-ji-tax fz4-ji-src fz4-ji-moral');
  var jiX = function (a, title, html, t) { a.text('fz4-ji-xh', title); a.set('fz4-ji-xt', html); tone(a, 'fz4-ji-x', t); };
  var JI_LINES = 'fz4-ji-inv fz4-ji-t fz4-ji-l1 fz4-ji-l2 fz4-ji-l3 fz4-ji-l4 fz4-ji-l5';
  S.push({
    level: 'pro', id: 'japan-invoice', title: '日本のクライアントへの請求', pillar: '日本', file: 'japan-invoice.md',
    tag: '登録番号、消費税、<b>源泉徴収</b>、支払日：1 枚の請求書を順に見ていきます。',
    code: ji.code,
    html:
      I('fz4-ji-inv', 20, 24, '<div class="hd">請求書 <small>Invoice</small></div>' +
        '<div class="fz4-from"><b>Kenta Ito</b>（デザイナー）→ <b>Sakura Systems</b></div>' +
        '<div class="fz-line purple hidden" id="fz4-ji-t"><span>登録番号</span><b>T1234567890123</b></div>' +
        '<div class="fz-line gray"><span>ロゴデザイン</span><b>' + yen(JI_FEE) + '</b></div>' +
        jiLine('fz4-ji-l1', 'gray', '消費税 10%', yen(JI_TAX)) +
        jiLine('fz4-ji-l2', 'blue fz4-tot', '合計', yen(JI_TOTAL)) +
        jiLine('fz4-ji-l3', 'red', '源泉徴収 10.21%', '−' + yen(JI_WHV)) +
        jiLine('fz4-ji-l4', 'green fz4-tot', '振込額', yen(JI_PAID)) +
        jiLine('fz4-ji-l5', 'amber', '支払期日', '5 月 31 日'), { w: 340, cls: 'card gray fz4-inv hidden' }) +
      I('fz4-ji-x', 390, 24, '<div class="hd" id="fz4-ji-xh"></div><div class="fz4-x" id="fz4-ji-xt"></div>', { w: 390, cls: 'card blue hidden' }) +
      I('fz4-ji-bank', 390, 196, '<div class="fz-cap">Kenta の口座に入る額</div><div class="fz-big">' + yen(JI_PAID) + '</div>', { w: 390, cls: 'card green hidden' }) +
      I('fz4-ji-tl', 390, 196, '<div class="hd" id="fz4-ji-tlh">支払いのタイムライン</div><div class="fz4-win">' +
        '<div class="fz4-span hidden" id="fz4-ji-fa" style="left:0;width:' + jiPct(JI_WINDOW) + '"></div>' +
        '<span class="fz4-mkt" style="left:' + jiPct(JI_WINDOW) + '">' + F('{d} 日目', { d: JI_WINDOW }) + '</span>' +
        '<i class="fz4-mk blue" style="left:0"></i><span class="fz4-mkl fz4-l0" style="left:0">4/10 納品</span>' +
        '<i class="fz4-mk gray" style="left:' + jiPct(20) + '"></i><span class="fz4-mkt" style="left:' + jiPct(20) + '">4/30 締め</span>' +
        '<i class="fz4-mk green" style="left:' + jiPct(JI_DAYS) + '"></i><span class="fz4-mkl" style="left:' + jiPct(JI_DAYS) + '">' + F('5/31 入金（{d} 日目）', { d: JI_DAYS }) + '</span>' +
        '</div>', { w: 390, cls: 'card gray hidden' }) +
      I('fz4-ji-tax', 20, 300, '<div class="hd">税金の時期</div><div class="fz-cap">確定申告（2 月中旬〜3 月 15 日）で、<br>' +
        F('源泉徴収された {w} は所得税に充てられます。', { w: yen(JI_WHV) }) + '</div>', { w: 340, cls: 'card purple hidden' }) +
      I('fz4-ji-src', 390, 312, '<span class="chip amber">国税庁</span> <span class="chip amber">公正取引委員会 · 厚生労働省</span>', { w: 390, cls: 'hidden' }) +
      moral('fz4-ji-moral', '入金の前に自分の数字を知っておく'),
    steps: [
      { line: ji.at('h', 'inv', 'inv1'), say: F('フリーランスのデザイナー Kenta が、Sakura Systems にロゴを <b>{f}</b> で納品しました。これから請求書を書きます。', { f: yen(JI_FEE) }), run: function (a) {
        jiPaint(a, 'fz4-ji-inv fz4-ji-x'); jiX(a, '請求書に書くこと', '誰が何をしたか、いくらか、いつまでに払うか。', 'blue');
      }, wait: 3600 },
      { line: ji.at('tno', 'tno1'), say: '<b>インボイス制度</b>（2023 年 10 月から）では、登録事業者は番号を記載します：T と 13 桁。これでクライアントは消費税を控除できます。', run: function (a) {
        jiPaint(a, 'fz4-ji-inv fz4-ji-x fz4-ji-t'); a.flash('fz4-ji-t');
        jiX(a, '登録番号', '登録は任意です。控除できる税額に関わるため、登録事業者を好む企業のクライアントは多いです。', 'purple');
      }, wait: 4200 },
      { line: ji.at('ct'), say: F('<b>消費税</b> 10% を別の行に記載します：{t}。合計は {s} です。', { t: yen(JI_TAX), s: yen(JI_TOTAL) }), run: function (a) {
        jiPaint(a, 'fz4-ji-inv fz4-ji-x fz4-ji-t fz4-ji-l1 fz4-ji-l2');
        jiX(a, '消費税', '標準税率は 10% です。別に書くと請求書がわかりやすくなります。', 'blue');
      }, wait: 3600 },
      { line: ji.at('wh', 'wh1', 'wh2', 'wh3'), say: F('個人に払うデザイン料は<b>源泉徴収</b>の対象です：税抜きの報酬の 10.21% で {w}。クライアントが Kenta の代わりに税務署へ納めます。', { w: yen(JI_WHV) }), run: function (a) {
        jiPaint(a, 'fz4-ji-inv fz4-ji-x fz4-ji-t fz4-ji-l1 fz4-ji-l2 fz4-ji-l3'); a.flash('fz4-ji-l3');
        jiX(a, '源泉徴収', F('対象：デザイン、原稿、講演などの報酬。プログラミングの仕事の多くは対象外です。消費税を別に記載した場合、税抜きの報酬を基準にできます：{f} × 10.21% = {w}。', { f: yen(JI_FEE), w: yen(JI_WHV) }), 'red');
      }, wait: 4600 },
      { line: ji.at('wh3'), say: F('つまり Kenta が受け取るのは {t} ではなく <b>{p}</b> です。税込み合計で資金を計画すると穴があきます。', { p: yen(JI_PAID), t: yen(JI_TOTAL) }), run: function (a) {
        jiPaint(a, 'fz4-ji-inv fz4-ji-x fz4-ji-t fz4-ji-l1 fz4-ji-l2 fz4-ji-l3 fz4-ji-l4 fz4-ji-bank');
        a.send('fz4-ji-l4', 'fz4-ji-bank', '¥');
      }, wait: 3800 },
      { line: ji.at('pay', 'pay1'), say: 'Sakura Systems は<b>月末締め翌月末払い</b>です。4 月の作業は 4 月 30 日に締め、5 月 31 日に支払われます。', run: function (a) {
        jiPaint(a, JI_LINES + ' fz4-ji-x fz4-ji-tl');
        jiX(a, '支払い条件', '月末で締め、翌月末に支払い。請求書に支払期日を書きましょう。', 'amber');
      }, wait: 3800 },
      { line: ji.at('fa', 'fa1'), say: F('<b>フリーランス法</b>（2024 年 11 月から）は、発注者に条件を書面で示し、成果物を受け取ってから 60 日以内に支払うことを求めています。{d} 日目は範囲内です。', { d: JI_DAYS }), run: function (a) {
        jiPaint(a, JI_LINES + ' fz4-ji-x fz4-ji-tl fz4-ji-fa');
        jiX(a, 'フリーランス法', '事業者がフリーランスに発注する仕事が対象です。書面の条件と 60 日の期限のほか、一部の不当な行為を禁止しています。', 'green');
      }, wait: 4600 },
      { line: ji.at('tax', 'tax1', 'tax2'), say: '源泉徴収された税は失われません。<b>確定申告</b>（2 月中旬〜3 月 15 日）で Kenta の所得税に充てられ、払いすぎた分は戻ります。', run: function (a) {
        jiPaint(a, JI_LINES + ' fz4-ji-x fz4-ji-tl fz4-ji-fa fz4-ji-tax');
        jiX(a, '記録を残す', '請求書と支払通知はすべて保存しましょう。会計士や会計ソフトに必要です。', 'purple');
      }, wait: 4400 },
      { line: ji.at('src', 'h2'), say: '税率やルールは変わります。これは一般的な学習用の情報です。<b>公式の情報源で確認</b>するか、税理士に相談しましょう。', run: function (a) {
        jiPaint(a, JI_LINES + ' fz4-ji-x fz4-ji-tl fz4-ji-fa fz4-ji-tax fz4-ji-src');
        jiX(a, '頼る前に', '国税庁の最新の案内と、公正取引委員会・厚生労働省のフリーランス法のページを読みましょう。', 'amber');
      }, wait: 3800 },
      { say: '入金の前に自分の<b>数字</b>を知っておきましょう。', run: function (a) {
        jiPaint(a, JI_LINES + ' fz4-ji-x fz4-ji-tl fz4-ji-fa fz4-ji-tax fz4-ji-src fz4-ji-moral');
      }, wait: 3200 }
    ]
  });

  /* ======================= 11. One Big Client Is a Risk ======================= */
  var cm = notes([
    ['h', '# 大口クライアント 1 社はリスク'],
    ['h2', '収入の安全性は、最大のクライアント次第'],
    ['', ''],
    ['now', '# Aiko の 1 か月（例）'],
    ['now1', '- A ¥500k · B ¥150k · C ¥100k = ¥750k'],
    ['now2', '- 費用 ¥450k · A が売上の 67%'],
    ['', ''],
    ['what', '# A がなくなったら？'],
    ['what1', '- 売上 ¥250k：毎月 −¥200k'],
    ['rule', '- 目安：どのクライアントも 40〜50% を超えない'],
    ['', ''],
    ['fix', '# 組み直す'],
    ['fix1', '- A を顧問契約に：30 時間で ¥300k'],
    ['fix2', '- B と C を伸ばし、紹介で D を追加'],
    ['mix', '- 新しい構成 ¥800k、最大クライアント 38%'],
    ['test', '- 今 A を失っても：¥500k で費用をまかなえる'],
    ['', ''],
    ['dash', '# 毎月の確認'],
    ['dash1', '- 最大クライアントのシェア'],
    ['dash2', '- パイプラインの金額 · 余力の月数']
  ], 'client-mix');
  var CM_NAME = ['A · Hoshino Logistics', 'B · Kumo Design', 'C · Sakura Systems', 'D · Mori Clinic'];
  var CM_TONE = ['blue', 'purple', 'amber', 'green'];
  var CM_BEFORE = [500, 150, 100, 0], CM_AFTER = [300, 200, 150, 150], CM_COST = 450, CM_SAVE = 1200, CM_RET_H = 30;
  var sum = function (v) { return v.reduce(function (s, x) { return s + x; }, 0); };
  var share = function (v, k) { return Math.round(v[k] / sum(v) * 100); };
  var CM_LOSE_B = sum(CM_BEFORE) - CM_BEFORE[0], CM_LOSE_A = sum(CM_AFTER) - CM_AFTER[0];
  var CM_RET_RATE = CM_AFTER[0] * 1000 / CM_RET_H;
  if (sum(CM_BEFORE) !== 750 || share(CM_BEFORE, 0) !== 67 || CM_LOSE_B - CM_COST !== -200 || CM_SAVE / (CM_COST - CM_LOSE_B) !== 6 ||
    sum(CM_AFTER) !== 800 || share(CM_AFTER, 0) !== 38 || CM_LOSE_A !== 500 || CM_LOSE_A - CM_COST !== 50 || CM_RET_RATE !== 10000) throw new Error('client-mix: data');
  var CM_PX = 0.7; /* px per ¥1k */
  var kY = function (v) { return (v < 0 ? '−¥' : '¥') + Math.abs(v) + 'k'; };
  var cmSegs = CM_NAME.map(function (n, k) {
    return '<div class="fz4-seg ' + CM_TONE[k] + ' hidden" id="fz4-cm-s' + k + '" style="left:0;width:0"></div>';
  }).join('');
  var cmBar = function (a, vals, keep) {
    var x = 0;
    vals.forEach(function (v, k) {
      var id = 'fz4-cm-s' + k;
      if (!v || (keep && keep.indexOf(k) < 0)) { a.hide(id); return; }
      a.show(id); a.css(id, 'left', Math.round(x * CM_PX) + 'px'); a.css(id, 'width', Math.round(v * CM_PX) + 'px');
      a.text(id, CM_NAME[k].charAt(0) + ' ' + kY(v)); x += v;
    });
  };
  var cmList = function (a, vals, gone) {
    var tot = sum(vals);
    vals.forEach(function (v, k) {
      var id = 'fz4-cm-c' + k;
      if (!v) { a.hide(id); return; }
      a.show(id); a.text('fz4-cm-v' + k, kY(v) + ' · ' + Math.round(v / tot * 100) + '%');
      a.rm(id, 'fz4-ghost'); if (gone === k) a.add(id, 'fz4-ghost');
    });
  };
  var cmMet = function (a, top, res, extra, t) {
    a.set('fz4-cm-m0', top); a.set('fz4-cm-m1', res); a.text('fz4-cm-m2', extra); tone(a, 'fz4-cm-ml', t);
  };
  var cmPaint = painter('fz4-cm-bar fz4-cm-list fz4-cm-met fz4-cm-rule fz4-cm-dash fz4-cm-moral fz4-cm-c0 fz4-cm-c1 fz4-cm-c2 fz4-cm-c3');
  S.push({
    level: 'pro', id: 'client-mix', title: '大口クライアント 1 社はリスク', pillar: '戦略', file: 'client-mix.md',
    tag: '1 社が費用の大半を払っていると、その会社の予算削減があなたの危機になります。<b>リスクを分散しましょう。</b>',
    code: cm.code,
    html:
      I('fz4-cm-bar', 20, 26, '<div class="hd" id="fz4-cm-bh">Aiko の月の売上</div><div class="fz4-rev" style="width:' + Math.round(1000 * CM_PX) + 'px">' + cmSegs +
        '<div class="fz4-cost" style="left:' + Math.round(CM_COST * CM_PX) + 'px"><span>' + F('費用 {c}', { c: kY(CM_COST) }) + '</span></div></div>',
        { w: 760, cls: 'card gray hidden' }) +
      I('fz4-cm-list', 20, 146, '<div class="hd">クライアント</div>' + CM_NAME.map(function (n, k) {
        return '<div class="fz-line ' + CM_TONE[k] + ' hidden" id="fz4-cm-c' + k + '"><span>' + n + '</span><b id="fz4-cm-v' + k + '"></b></div>';
      }).join(''), { w: 360, cls: 'card gray hidden' }) +
      I('fz4-cm-met', 400, 146, '<div class="hd">健全性チェック</div>' +
        '<div class="fz-line gray"><span>最大クライアント</span><b id="fz4-cm-m0"></b></div>' +
        '<div class="fz-line green fz-hi" id="fz4-cm-ml"><span>売上 − 費用</span><b id="fz4-cm-m1"></b></div>' +
        '<div class="fz-cap" id="fz4-cm-m2" style="margin-top:6px"></div>', { w: 380, cls: 'card blue hidden' }) +
      I('fz4-cm-rule', 400, 296, '<span class="chip amber">目安：1 社 40〜50% 以下</span>', { w: 380, cls: 'hidden' }) +
      I('fz4-cm-dash', 20, 300, '<div class="hd">月次チェック</div><div class="fz-cap">最大シェア · パイプライン · 余力の月数</div>', { w: 360, cls: 'card purple hidden' }) +
      moral('fz4-cm-moral', 'どのクライアントにも、自分を沈ませる力を持たせない'),
    steps: [
      { line: cm.at('h', 'now', 'now1'), say: F('独立コンサルタントの Aiko にはクライアントが 3 社。費用 {c} に対して月 <b>{t}</b> です。', { t: kY(sum(CM_BEFORE)), c: kY(CM_COST) }), run: function (a) {
        cmPaint(a, 'fz4-cm-bar fz4-cm-list'); cmBar(a, CM_BEFORE); cmList(a, CM_BEFORE);
        a.text('fz4-cm-bh', 'Aiko の月の売上');
      }, wait: 3600 },
      { line: cm.at('now2'), say: F('クライアント A が全体の <b>{s}%</b> を払っています。気分は最高です。1 枚の請求書で費用の大半をまかなえます。', { s: share(CM_BEFORE, 0) }), run: function (a) {
        cmPaint(a, 'fz4-cm-bar fz4-cm-list fz4-cm-met'); cmBar(a, CM_BEFORE); cmList(a, CM_BEFORE);
        cmMet(a, share(CM_BEFORE, 0) + '%', kY(sum(CM_BEFORE) - CM_COST), '今のところ安心。', 'green');
        a.flash('fz4-cm-s0');
      }, wait: 3600 },
      { line: cm.at('what', 'what1'), say: F('A の新しい部長が外注費を削ったら？ 売上は {r} に下がり、毎月 <b>{d}</b>。貯金 {s} は {m} か月しかもちません。', { r: kY(CM_LOSE_B), d: kY(CM_LOSE_B - CM_COST), s: kY(CM_SAVE), m: CM_SAVE / (CM_COST - CM_LOSE_B) }), run: function (a) {
        cmPaint(a, 'fz4-cm-bar fz4-cm-list fz4-cm-met'); cmBar(a, CM_BEFORE, [1, 2]); cmList(a, CM_BEFORE, 0);
        a.text('fz4-cm-bh', 'A がなくなったら？');
        cmMet(a, share(CM_BEFORE, 0) + '%', kY(CM_LOSE_B - CM_COST), F('貯金は {m} か月分。', { m: CM_SAVE / (CM_COST - CM_LOSE_B) }), 'red');
      }, wait: 4200 },
      { line: cm.at('rule'), say: 'よくある<b>目安</b>：どのクライアントも売上の約 40〜50% 以下に抑えます。失えば痛いものの、沈みはしません。', run: function (a) {
        cmPaint(a, 'fz4-cm-bar fz4-cm-list fz4-cm-met fz4-cm-rule'); cmBar(a, CM_BEFORE, [1, 2]); cmList(a, CM_BEFORE, 0);
        cmMet(a, share(CM_BEFORE, 0) + '%', kY(CM_LOSE_B - CM_COST), F('貯金は {m} か月分。', { m: CM_SAVE / (CM_COST - CM_LOSE_B) }), 'red');
      }, wait: 3800 },
      { line: cm.at('fix', 'fix1'), say: F('そこで Aiko は問題が起きる前に組み直します。A は<b>顧問契約</b>に：助言 {h} 時間で月 {r}、時間あたり {p} です。', { r: kY(CM_AFTER[0]), h: CM_RET_H, p: yen(CM_RET_RATE) }), run: function (a) {
        cmPaint(a, 'fz4-cm-bar fz4-cm-list fz4-cm-met fz4-cm-rule');
        var mid = [CM_AFTER[0], CM_BEFORE[1], CM_BEFORE[2], 0];
        cmBar(a, mid); cmList(a, mid); a.text('fz4-cm-bh', '組み直し中');
        cmMet(a, share(mid, 0) + '%', kY(sum(mid) - CM_COST), 'A は小さいが安定。', 'green');
      }, wait: 4000 },
      { line: cm.at('fix2'), say: '追加の仕事で <b>B と C</b> を伸ばし、C からの紹介でクリニックの <b>D</b> を受注します。', run: function (a) {
        cmPaint(a, 'fz4-cm-bar fz4-cm-list fz4-cm-met fz4-cm-rule');
        cmBar(a, CM_AFTER); cmList(a, CM_AFTER); a.text('fz4-cm-bh', '組み直し中');
        cmMet(a, share(CM_AFTER, 0) + '%', kY(sum(CM_AFTER) - CM_COST), '4 社、1 つのパイプライン。', 'green');
        a.send('fz4-cm-c2', 'fz4-cm-c3', '紹介');
      }, wait: 3800 },
      { line: cm.at('mix'), say: F('新しい構成：月 {t}、最大クライアントは <b>{s}%</b> だけです。', { t: kY(sum(CM_AFTER)), s: share(CM_AFTER, 0) }), run: function (a) {
        cmPaint(a, 'fz4-cm-bar fz4-cm-list fz4-cm-met fz4-cm-rule');
        cmBar(a, CM_AFTER); cmList(a, CM_AFTER); a.text('fz4-cm-bh', 'Aiko の新しい月の売上');
        cmMet(a, share(CM_AFTER, 0) + '%', kY(sum(CM_AFTER) - CM_COST), '目安の範囲内。', 'green');
      }, wait: 3600 },
      { line: cm.at('test'), say: F('同じテストをします：今 A がなくなっても、{r} で費用 {c} をまかなえます。<b>危機ではなく、つまずきです。</b>', { r: kY(CM_LOSE_A), c: kY(CM_COST) }), run: function (a) {
        cmPaint(a, 'fz4-cm-bar fz4-cm-list fz4-cm-met fz4-cm-rule');
        cmBar(a, CM_AFTER, [1, 2, 3]); cmList(a, CM_AFTER, 0); a.text('fz4-cm-bh', '今 A がなくなったら？');
        cmMet(a, share(CM_AFTER, 0) + '%', '+' + kY(CM_LOSE_A - CM_COST), '費用はまかなえる。', 'green');
      }, wait: 4000 },
      { line: cm.at('dash', 'dash1', 'dash2'), say: '毎月 3 つの数字を確認します：<b>最大クライアントのシェア</b>、パイプラインの金額、余力の月数です。', run: function (a) {
        cmPaint(a, 'fz4-cm-bar fz4-cm-list fz4-cm-met fz4-cm-rule fz4-cm-dash');
        cmBar(a, CM_AFTER); cmList(a, CM_AFTER); a.text('fz4-cm-bh', 'Aiko の新しい月の売上');
        cmMet(a, share(CM_AFTER, 0) + '%', kY(sum(CM_AFTER) - CM_COST), '目安の範囲内。', 'green');
      }, wait: 3800 },
      { say: 'どのクライアントにも、自分を<b>沈ませる</b>力を持たせない。', run: function (a) {
        cmPaint(a, 'fz4-cm-bar fz4-cm-list fz4-cm-met fz4-cm-rule fz4-cm-dash fz4-cm-moral');
      }, wait: 3200 }
    ]
  });

  /* ======================= 12. A Consulting Engagement, End to End ======================= */
  var ee = notes([
    ['h', '# コンサルティング案件の最初から最後まで'],
    ['h2', '事例：Aiko が Hoshino Mart の欠品を減らす'],
    ['', ''],
    ['in', '# 問い合わせ'],
    ['in1', '- 過去のクライアントからの紹介'],
    ['in2', '- 毎週、商品の 9% が欠品'],
    ['', ''],
    ['p1', '# 1. 有償の調査：2 週間、¥400,000'],
    ['p1a', '- スタッフ 8 人に聞き取り、6 か月分の発注を分析'],
    ['p2', '# 2. 診断：3 週間、¥900,000'],
    ['p2a', '- 手作業の発注、仕入先データの遅れ、安全在庫なし'],
    ['nm', '- 根回し：まず各リーダーと話す'],
    ['dm', '- 決定会議：承認、驚きなし'],
    ['p3', '# 3. 実行支援：8 週間'],
    ['p3a', '- 顧問料 月 ¥250,000 × 2'],
    ['kpi', '- 欠品：9% → 4%'],
    ['p4', '# 4. 引き渡し：1 週間、¥200,000'],
    ['p4a', '- 手順書とスタッフ研修'],
    ['', ''],
    ['end', '# ループを閉じる'],
    ['end1', '- 14 週間で ¥2,000,000'],
    ['end2', '- 事例紹介（許可を得て）と紹介']
  ], 'consulting-engagement');
  var EE_PH = [['調査', 0, 2, 400000, 'blue'], ['診断', 2, 5, 900000, 'purple'], ['実行支援', 5, 13, 500000, 'green'], ['引き渡し', 13, 14, 200000, 'amber']];
  var EE_RET = 250000, EE_RET_M = 2, EE_KPI0 = 9, EE_KPI1 = 4, EE_WEEKS = 14;
  var EE_TOTAL = EE_PH.reduce(function (s, p) { return s + p[3]; }, 0);
  var eeFees = function (n) { return EE_PH.slice(0, n).reduce(function (s, p) { return s + p[3]; }, 0); };
  if (EE_TOTAL !== 2000000 || EE_PH[3][2] !== EE_WEEKS || EE_PH[2][3] !== EE_RET * EE_RET_M ||
    EE_PH.some(function (p, k) { return k && p[1] !== EE_PH[k - 1][2]; }) || EE_KPI0 - EE_KPI1 !== 5) throw new Error('consulting-engagement: data');
  var EE_LANE = 560; /* px for 14 weeks */
  var eeX = function (w) { return Math.round(w / EE_WEEKS * EE_LANE); };
  var eeGantt = EE_PH.map(function (p, k) {
    return '<span>' + p[0] + '</span><div class="fz4-lane"><div class="fz4-ph ' + p[4] + ' hidden" id="fz4-ee-p' + k + '" style="left:' + eeX(p[1]) + 'px;width:' + (eeX(p[2]) - eeX(p[1])) + 'px">¥' + (p[3] / 1000) + 'k</div></div>';
  }).join('') + '<span></span><div class="fz4-wk">' + [0, 2, 5, 13, 14].map(function (w) {
    return '<span style="left:' + eeX(w) + 'px">' + F('w{w}', { w: w }) + '</span>';
  }).join('') + '</div>';
  var eePaint = painter('fz4-ee-g fz4-ee-p0 fz4-ee-p1 fz4-ee-p2 fz4-ee-p3 fz4-ee-d fz4-ee-ppl fz4-ee-kpi fz4-ee-moral');
  var eeD = function (a, h, html, t) { a.text('fz4-ee-dh', h); a.set('fz4-ee-dt', html); tone(a, 'fz4-ee-d', t); };
  var eeFee = function (a, n) { a.text('fz4-ee-fee', F('これまでの報酬：{f}', { f: yen(eeFees(n)) })); };
  var EE_P = ['fz4-ee-p0', 'fz4-ee-p1', 'fz4-ee-p2', 'fz4-ee-p3'];
  var eeUp = function (n) { return 'fz4-ee-g ' + EE_P.slice(0, n).join(' '); };
  S.push({
    level: 'pro', id: 'consulting-engagement', title: 'コンサルティング案件の最初から最後まで', pillar: '事例', file: 'consulting-engagement.md',
    tag: '1 つの案件を<b>調査、診断、実行支援、引き渡し</b>まで追い、それが次のクライアントにつながる様子を見ます。',
    code: ee.code,
    html:
      I('fz4-ee-g', 20, 24, '<div class="hd">Hoshino Mart · 欠品対策 <span class="fz-cap" id="fz4-ee-fee" style="margin-left:10px"></span></div>' +
        '<div class="fz4-gantt">' + eeGantt + '</div>', { w: 760, cls: 'card gray hidden' }) +
      I('fz4-ee-d', 20, 214, '<div class="hd" id="fz4-ee-dh"></div><div class="fz4-x" id="fz4-ee-dt"></div>', { w: 370, cls: 'card blue hidden' }) +
      I('fz4-ee-ppl', 410, 214, '<div class="hd">根回し · nemawashi</div><div class="fz4-ppl">' +
        '<span class="chip blue" id="fz4-ee-n0">店舗責任者</span><span class="chip blue" id="fz4-ee-n1">仕入部長</span><span class="chip blue" id="fz4-ee-n2">IT 部長</span>' +
        '<b>→</b><span class="chip gray" id="fz4-ee-n3">決定会議</span></div>', { w: 370, cls: 'card purple hidden' }) +
      I('fz4-ee-kpi', 410, 214, '<div class="hd">毎週の欠品率</div>' +
        '<div class="fz4-kpi"><span>前</span><div class="fz-bar"><i class="red" style="width:' + (EE_KPI0 * 10) + '%"></i></div><b>' + EE_KPI0 + '%</b></div>' +
        '<div class="fz4-kpi"><span>後</span><div class="fz-bar"><i class="green" id="fz4-ee-k1"></i></div><b>' + EE_KPI1 + '%</b></div>', { w: 370, cls: 'card green hidden' }) +
      moral('fz4-ee-moral', '考えることに料金をもらい、一緒に決め、相手を強くして去る'),
    steps: [
      { line: ee.at('h', 'h2', 'in', 'in1', 'in2'), say: F('過去のクライアントが Aiko を大阪のスーパーチェーン <b>Hoshino Mart</b> に紹介します。毎週、商品の {k}% が欠品しています。', { k: EE_KPI0 }), run: function (a) {
        eePaint(a, 'fz4-ee-g fz4-ee-d'); eeFee(a, 0);
        eeD(a, '問い合わせ', '空の棚、怒る客、原因について意見はばらばら。「ちょっと見てほしい」と頼まれます。', 'blue');
      }, wait: 3800 },
      { line: ee.at('p1', 'p1a'), say: F('Aiko は短い<b>有償の調査</b>を提案します：2 週間で {f}。スタッフ 8 人に聞き取り、6 か月分の発注を分析します。', { f: yen(EE_PH[0][3]) }), run: function (a) {
        eePaint(a, eeUp(1) + ' fz4-ee-d'); eeFee(a, 1);
        eeD(a, 'なぜ有償？', '無料の「ちょっと見るだけ」は無料のコンサルになります。有償で始めれば、クライアントの本気度がわかります。', 'blue');
      }, wait: 3800 },
      { line: ee.at('p2', 'p2a'), say: F('<b>診断</b>（3 週間、{f}）で 3 つの根本原因が見つかります：手作業の発注、仕入先データの遅れ、安全在庫なし。', { f: yen(EE_PH[1][3]) }), run: function (a) {
        eePaint(a, eeUp(2) + ' fz4-ee-d'); eeFee(a, 2);
        eeD(a, '根本原因', '<span class="chip red">手作業の発注</span> <span class="chip red">データの遅れ</span> <span class="chip red">安全在庫なし</span>', 'purple');
      }, wait: 3800 },
      { line: ee.at('nm'), say: '正式な会議の前に、Aiko は各リーダーと<b>1 人ずつ</b>会い、懸念を聞いて計画を調整します。日本企業でよく行われる根回しです。', run: function (a) {
        eePaint(a, eeUp(2) + ' fz4-ee-d fz4-ee-ppl'); eeFee(a, 2);
        tone(a, 'fz4-ee-n3', 'gray');
        a.send('fz4-ee-d', 'fz4-ee-n0', '1:1'); a.later(500, function () { a.send('fz4-ee-d', 'fz4-ee-n1', '1:1'); });
        a.later(1000, function () { a.send('fz4-ee-d', 'fz4-ee-n2', '1:1'); });
        eeD(a, '事前の打ち合わせ', '各リーダーが早めに結果を見て計画を形にします。後で驚く人はいません。', 'purple');
      }, wait: 4400 },
      { line: ee.at('dm'), say: 'だから<b>決定会議</b>は短く済みます。各リーダーがすでに形にした計画なので、承認されます。', run: function (a) {
        eePaint(a, eeUp(2) + ' fz4-ee-d fz4-ee-ppl'); eeFee(a, 2);
        tone(a, 'fz4-ee-n3', 'green'); a.flash('fz4-ee-n3');
        eeD(a, '承認', '次：店舗ごとに発注の流れを変える。', 'green');
      }, wait: 3600 },
      { line: ee.at('p3', 'p3a'), say: F('<b>実行支援</b>は 8 週間の顧問契約：月 {r} を 2 か月。作業をするのは Hoshino 自身のスタッフです。', { r: yen(EE_RET) }), run: function (a) {
        eePaint(a, eeUp(3) + ' fz4-ee-d'); eeFee(a, 3);
        eeD(a, '自分でやらず、支える', 'Aiko はチームをコーチし、毎週データを確認し、障害を取り除きます。', 'green');
      }, wait: 4000 },
      { line: ee.at('kpi'), say: F('成果は主張ではなく測定で示します：欠品は週 {a}% から <b>{b}%</b> に下がりました。', { a: EE_KPI0, b: EE_KPI1 }), run: function (a) {
        eePaint(a, eeUp(3) + ' fz4-ee-d fz4-ee-kpi'); eeFee(a, 3);
        a.css('fz4-ee-k1', 'width', (EE_KPI1 * 10) + '%');
        eeD(a, '測定済み', '調査のときと同じ週次レポートなので、比較は公平です。', 'green');
      }, wait: 3800 },
      { line: ee.at('p4', 'p4a', 'end', 'end1'), say: F('1 週間の<b>引き渡し</b>（{f}）で手順書と研修済みのスタッフを残します。合計 {w} 週間で {t} です。', { f: yen(EE_PH[3][3]), t: yen(EE_TOTAL), w: EE_WEEKS }), run: function (a) {
        eePaint(a, eeUp(4) + ' fz4-ee-d fz4-ee-kpi'); eeFee(a, 4); a.css('fz4-ee-k1', 'width', (EE_KPI1 * 10) + '%');
        eeD(a, '引き渡し', 'Aiko がいなくても運用できる。それこそが推薦される理由です。', 'amber');
      }, wait: 4000 },
      { line: ee.at('end2'), say: 'Aiko は許可を得て短い<b>事例紹介</b>を作り、紹介をお願いします。仕入部長が取引先を紹介し、ループが再び始まります。', run: function (a) {
        eePaint(a, eeUp(4) + ' fz4-ee-d fz4-ee-kpi'); eeFee(a, 4); a.css('fz4-ee-k1', 'width', (EE_KPI1 * 10) + '%');
        eeD(a, 'ループを閉じる', '<span class="chip green">事例紹介</span> <span class="chip green">推薦文</span> <span class="chip blue">新しい紹介</span>', 'amber');
        a.send('fz4-ee-kpi', 'fz4-ee-g', '紹介');
      }, wait: 4000 },
      { say: '<b>考えること</b>に料金をもらい、一緒に決め、クライアントを強くして去りましょう。', run: function (a) {
        eePaint(a, eeUp(4) + ' fz4-ee-d fz4-ee-kpi fz4-ee-moral'); eeFee(a, 4); a.css('fz4-ee-k1', 'width', (EE_KPI1 * 10) + '%');
      }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'japan-invoice': {
      facts: [
        ['請求書 (seikyūsho)', '請求書：発行者、取引先、品目、金額、税、支払期日'],
        ['適格請求書（インボイス）', '登録番号（T + 13 桁）付きの請求書。制度は 2023 年 10 月 1 日開始'],
        ['源泉徴収', 'デザイン、原稿、講演などの報酬：1 回の支払い 100 万円まで 10.21%、超える部分は 20.42%'],
        ['フリーランス法', '2024 年 11 月 1 日から：書面での条件明示、受け取りから 60 日以内の支払い、一部の不当な行為の禁止'],
        ['確定申告', '毎年、通常 2 月中旬〜3 月 15 日に、前年 1 年分を申告'],
        ['開業届', '事業を始めたことを税務署に知らせる届け出。青色申告の承認申請と一緒に出すことが多い']
      ],
      pitfalls: [
        '税込み合計で資金を計画し、源泉徴収で振込額が減ることを忘れる。',
        'すべての仕事が源泉徴収の対象、またはどれも対象外と思い込む。報酬の種類によります。',
        '古い記事に頼る：税率、基準額、経過措置は変わります。公式の情報源で確認しましょう。'
      ],
      uses: [
        '登録番号、消費税の行、源泉徴収の行、支払期日を入れた請求書テンプレートを作る。',
        '契約前に、クライアントの支払い条件を 60 日の期限と照らし合わせる。'
      ],
      interview: [
        { q: '日本のクライアントが請求書の合計より少なく払うのはなぜですか？', a: 'デザインや原稿など一部の報酬では、クライアントが所得税を源泉徴収し（1 回の支払い 100 万円まで 10.21%）、あなたの代わりに税務署へ納めます。確定申告で精算します。一般的な学習用の情報です。国税庁の案内で確認してください。' }
      ]
    },
    'client-mix': {
      facts: [
        ['クライアント集中度', '最大のクライアントからの売上の割合'],
        ['目安', '多くの独立した人は、どのクライアントも売上の約 40〜50% 以下に抑えている'],
        ['顧問契約（リテイナー）', '一定の対応時間や助言に対する月額料金。安定して予測しやすい'],
        ['ストレステスト', '「最大のクライアントが今日いなくなったら、費用をまかなえるか？」']
      ],
      pitfalls: [
        '居心地のよい 1 社に時間をすべて使わせ、営業が止まる。',
        '「たくさん仕事をくれるから」と大口クライアントに大きく値引きする。',
        '何年も 1 社の社員のように働く。国によっては雇用関係の問題になることもあります。'
      ],
      uses: [
        '四半期の計画：どのクライアントを伸ばし、新規が何社必要か。',
        '時間をすべて取られる大きな新規契約を受けるかどうかの判断。'
      ],
      interview: [
        { q: '最大のクライアントから 1 年間のフルタイムの仕事を提案されました。何を考えますか？', a: '単価と条件のほか、集中リスクです。その会社がやめれば収入はゼロ、パイプラインも冷えています。ほかのクライアントのための時間を残し、予告期間を合意し、紹介を育て続けます。' }
      ]
    },
    'consulting-engagement': {
      facts: [
        ['有償の調査', '大きな提案の前に課題を理解するための、短く価格の付いた最初の段階'],
        ['診断', 'データと聞き取りで根本原因を見つけ、選択肢を提案すること'],
        ['根回し (nemawashi)', '正式な決定会議の前に各関係者と話すこと。日本企業でよく行われる'],
        ['実行支援', 'クライアント自身のチームが変化をやり遂げるようコーチすること。多くは顧問契約で'],
        ['引き渡し', '手順書、研修、責任をクライアントに渡し、変化を定着させること']
      ],
      pitfalls: [
        '無料の「ちょっと見るだけ」で診断をすべて渡してしまう。',
        '大きな会議で、意外な結果を初めて発表する。',
        '最初に合意した指標なしに成果を主張する。'
      ],
      uses: [
        'どんな助言の案件も、明確な料金と判断の区切りを持つ段階に分ける。',
        '終わった案件を事例紹介と紹介につなげる。'
      ],
      interview: [
        { q: '課題が不明確なコンサル案件に、どう値付けしますか？', a: 'まず固定料金の短い有償の調査から始めます。そこで課題と成功の指標を定義し、次の段階をそれぞれの価格と判断の区切り付きで提案します。' },
        { q: '日本で外部のコンサルタントにとって根回しが大切なのはなぜですか？', a: '決定は正式な会議の前に合意形成で固まることが多いからです。先に各リーダーと会えば、彼らが計画を形にするので、正式な会議は議論ではなく確認の場になります。' }
      ]
    }
  });
})();
