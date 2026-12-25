/* Hydrogen & Decarbonisation track: Advanced (level 'adv'). Regulation, risk and digital/AI use cases:
 * carbon pricing (allowances, levies, border charges), hydrogen safety with a project risk register, and
 * AI-driven electrolyser scheduling.
 * Stage is 800 x 450 px. The right panel is a NOTES panel; steps find their lines by key (N.at('key')).
 * Every step paints its full end state (lesson() shows exactly the items whose step range covers the step,
 * and each step's run() sets every changing value). Every number on stage comes from the fixed data at the
 * top of each lesson, and a check throws if it drifts. Prices are rounded example values.
 * Every class and id starts with hgx- (CSS: core.css shared + advanced.css).
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item;
  var fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var fill = function (s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k]; }); };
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
    var V = o.vis || {}, ids = Object.keys(V), E = o.each;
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
          if (E) E(a, k);
          if (s.run) s.run(a, k);
        }
      };
    });
    delete o.vis; delete o.each;
    return o;
  };
  var card = function (id, x, y, w, t, html, h) { return I(id, x, y, html, { w: w, h: h, cls: 'card ' + t + ' hidden' }); };
  var box = function (id, x, y, w, html, cls) { return I(id, x, y, html, { w: w, cls: (cls || '') + ' hidden' }); };
  var field = function (id, label, val) { return '<div class="field hgx-fd hidden" id="' + id + '"><i>' + label + '</i><b id="' + id + 'v">' + val + '</b></div>'; };
  var hrow = function (id, label, pct, val, tone) {
    return '<div class="hgx-row hidden" id="' + id + '"><span class="hgx-rl">' + label + '</span><span class="hgx-track"><span class="hgx-fill ' + tone +
      '" style="width:' + pct + '%"></span></span><b class="hgx-rv" id="' + id + 'v">' + val + '</b></div>';
  };
  var chip = function (id, tone, text) { return '<span class="chip ' + tone + ' hidden" id="' + id + '">' + text + '</span>'; };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var S = [];

  /* ======================= 7. Carbon pricing ======================= */
  var N7 = notes('hgx-carbon-price', [
    ['h', '# カーボンプライシング：排出枠・賦課金・国境調整'],
    ['ex', '例：Kurogane Metals、1工場'],
    ['', ''],
    ['ht', '# 価格の2つの種類'],
    ['tax', '- 税・賦課金：価格が固定、削減量は変動'],
    ['ets', '- ETS：上限（キャップ）が固定、価格は変動'],
    ['', ''],
    ['he', '# ETS の請求のしくみ'],
    ['all', '- 排出枠1つ = 1 t CO2。一部は無償で配分'],
    ['gap', '- 不足量 = 排出量 − 無償排出枠'],
    ['buy', '- 不足分を市場価格で購入'],
    ['', ''],
    ['hd', '# 削減するか、買うか？'],
    ['ab', '- 1トンあたりの費用が価格より安ければ削減'],
    ['wait', '- 高い対策は、価格上昇か支援を待つ'],
    ['', ''],
    ['hb', '# 国境と日本'],
    ['cbam', '- EU CBAM：輸入者が製品に含まれる CO2 の対価を払う'],
    ['gx', '- 日本の GX-ETS：FY2026 から大規模排出者に義務化'],
    ['', ''],
    ['hk', '# まとめ'],
    ['k', '- どの対策も炭素価格と比べる']
  ]);
  /* kt CO2, ¥ per tonne; costs in ¥ million */
  var M7 = { emit: 300, free: 240, price: 4000, hr: [20, 2500], h2: 60000 };
  var M7_GAP = M7.emit - M7.free;
  var M7_BUY = M7_GAP * M7.price / 1000;
  var M7_HR = M7.hr[0] * M7.hr[1] / 1000;
  var M7_REST = (M7_GAP - M7.hr[0]) * M7.price / 1000;
  var M7_MIX = M7_HR + M7_REST;
  var M7_SAVE = M7_BUY - M7_MIX;
  if (M7_GAP !== 60 || M7_BUY !== 240 || M7_HR !== 50 || M7_REST !== 160 || M7_MIX !== 210 || M7_SAVE !== 30) throw new Error('hgx-carbon-price: data drifted');
  var pc7 = function (v) { return Math.round(v / M7.emit * 1000) / 10; };
  var ex7 = function (a, html) { a.text('hgx-a1-ex', html); };
  S.push(lesson({
    level: 'adv', id: 'hgx-carbon-price', title: 'カーボンプライシング：排出枠・賦課金・国境調整措置', pillar: '規制', file: 'carbon-price.md',
    tag: '炭素価格はすべてのトンを円に換えます。価格より安ければ<b>削減</b>し、高ければ<b>購入</b>します。',
    code: N7.code,
    html:
      card('hgx-a1-co', 10, 10, 300, 'gray', '<div class="hd">Kurogane Metals（例）</div>' +
        field('hgx-a1-f0', '検証済み排出量', M7.emit + ' kt') +
        field('hgx-a1-f1', '無償排出枠', M7.free + ' kt') +
        field('hgx-a1-f2', '不足量', M7_GAP + ' kt') +
        field('hgx-a1-f3', '排出枠価格', '¥' + fmt(M7.price) + ' / t') +
        field('hgx-a1-f4', '炭素コスト', '¥' + M7_BUY + 'M')) +
      card('hgx-a1-ex', 330, 10, 460, 'blue', '', 96) +
      card('hgx-a1-bars', 10, 228, 300, 'amber', '<div class="hd">トン数（kt CO2／年）</div>' +
        hrow('hgx-a1-r0', '排出量', pc7(M7.emit), M7.emit, 'red') +
        hrow('hgx-a1-r1', '無償排出枠', pc7(M7.free), M7.free, 'green') +
        hrow('hgx-a1-r2', '不足量', pc7(M7_GAP), M7_GAP, 'amber')) +
      card('hgx-a1-opt', 330, 114, 460, 'purple', '<div class="hd">対策と削減1トンあたりの費用</div>' +
        field('hgx-a1-o0', fill('排熱回収 {t} kt', { t: M7.hr[0] }), '¥' + fmt(M7.hr[1]) + ' · 実施') +
        field('hgx-a1-o1', '水素バーナー', '¥' + fmt(M7.h2) + ' · まだ')) +
      card('hgx-a1-cost', 330, 226, 460, 'green', '<div class="hd">年間の炭素コスト（百万円）</div>' +
        field('hgx-a1-c0', '全量を購入', '¥' + M7_BUY + 'M') +
        field('hgx-a1-c1', fill('{t} kt 削減 + {r} kt 購入', { t: M7.hr[0], r: M7_GAP - M7.hr[0] }), fill('¥{a}M + ¥{b}M = ¥{c}M', { a: M7_HR, b: M7_REST, c: M7_MIX })) +
        field('hgx-a1-c2', '節約額', '¥' + M7_SAVE + 'M')) +
      moral('hgx-a1-moral', '価格より安ければ削減、高ければ購入'),
    vis: {
      'hgx-a1-ex': [0, 7], 'hgx-a1-co': 1, 'hgx-a1-f0': 1, 'hgx-a1-bars': 1, 'hgx-a1-r0': 1, 'hgx-a1-f1': 2, 'hgx-a1-f2': 2, 'hgx-a1-r1': 2, 'hgx-a1-r2': 2,
      'hgx-a1-f3': 3, 'hgx-a1-f4': 3, 'hgx-a1-opt': 4, 'hgx-a1-o0': 4, 'hgx-a1-cost': 3, 'hgx-a1-c0': 3, 'hgx-a1-c1': 5, 'hgx-a1-c2': 5,
      'hgx-a1-o1': 6, 'hgx-a1-moral': 8
    },
    each: function (a, k) { a.text('hgx-a1-f4v', '¥' + (k >= 5 ? M7_MIX : M7_BUY) + 'M'); },
    steps: [
      { line: N7.at('h', 'ht', 'tax', 'ets'), say: '<b>炭素価格</b>は1トンごとに円の価値をつけます。税や賦課金は価格を固定し、排出量取引制度（<b>ETS</b>）は総量を固定して価格を変動させます。',
        run: function (a) { ex7(a, '<div class="hd">価格か、量か</div><b>賦課金</b>：1トンあたりの円は決まっているが、総量は決まらない。<b>ETS</b>：総量（キャップ）は決まっていて、価格は取引で決まる。'); }, wait: 4200 },
      { line: N7.at('ex', 'he', 'all'), say: fill('<b>Kurogane Metals</b> を見てみましょう。検証済み排出量は年 <b>{e} kt</b> です。ETS では1トンごとに<b>排出枠</b>を1つ提出しなければなりません。', { e: M7.emit }),
        run: function (a) { ex7(a, '<div class="hd">排出枠</div>排出枠1つ = 1 t CO2 を排出する許可。企業は毎年、排出した量と同じ数の排出枠を提出する。'); } },
      { line: N7.at('gap'), say: fill('制度は業種のベンチマークに基づき <b>{f} kt</b> の無償排出枠を配分します。<b>不足量</b>は {e} − {f} = <b>{g} kt</b> です。', { f: M7.free, e: M7.emit, g: M7_GAP }),
        run: function (a) { ex7(a, '<div class="hd">無償配分</div>効率のよい工場は必要量に近い枠を得て、非効率な工場は不足する。無償分はふつう年々減る。'); } },
      { line: N7.at('buy'), say: fill('不足分を1トン <b>¥{p}</b> で買います：{g},000 t × ¥{p} = 年 <b>¥{b}M</b>。このコストが毎回の予算会議に登場します。', { p: fmt(M7.price), g: M7_GAP, b: M7_BUY }),
        run: function (a) { ex7(a, '<div class="hd">炭素コスト</div>' + fill('{g} kt の不足 × 1トンあたり ¥{p} = ¥{b} 百万。排出を減らせば下がり、増やせば上がる。', { g: M7_GAP, p: fmt(M7.price), b: M7_BUY })); a.flash('hgx-a1-f4'); } },
      { line: N7.at('hd', 'ab'), say: fill('技術者が、1トン ¥{c} で {t} kt を削減できる<b>排熱回収</b>を見つけます。¥{p} より安いので、削減したほうが得です。', { t: M7.hr[0], c: fmt(M7.hr[1]), p: fmt(M7.price) }),
        run: function (a) { ex7(a, '<div class="hd">ルール</div>' + fill('削減の1トンあたり費用が排出枠価格より安ければ削減する。¥{c} < ¥{p}：実施。', { c: fmt(M7.hr[1]), p: fmt(M7.price) })); } },
      { line: N7.at('ab'), say: fill('新しいコスト：削減に ¥{a}M + {r} kt × ¥{p} = ¥{b}M。合計 <b>¥{m}M</b> で、全量購入より年 <b>¥{s}M</b> 節約できます。', { a: M7_HR, r: M7_GAP - M7.hr[0], p: fmt(M7.price), b: M7_REST, m: M7_MIX, s: M7_SAVE }),
        run: function (a) { ex7(a, '<div class="hd">削減 + 購入</div>' + fill('全量購入：¥{x}M。{t} kt を削減し残りを購入：¥{m}M。節約：年 ¥{s}M。', { x: M7_BUY, t: M7.hr[0], m: M7_MIX, s: M7_SAVE })); a.flash('hgx-a1-c2'); }, wait: 4400 },
      { line: N7.at('wait'), say: fill('<b>水素バーナー</b>ならもっと削減できますが、1トン ¥{h} かかります。今は排出枠を買うほうがずっと安いので、価格の上昇か<b>政策支援</b>を待ちます。', { h: fmt(M7.h2) }),
        run: function (a) { ex7(a, '<div class="hd">まだ実施しない</div>' + fill('¥{h} > ¥{p}。水素のような深い削減には、炭素価格の上昇、顧客のプレミアム、または差額の一部を払う支援が必要。', { h: fmt(M7.h2), p: fmt(M7.price) })); } },
      { line: N7.at('hb', 'cbam', 'gx'), say: '価格は国境も越えます。EU の <b>CBAM</b> は、鉄鋼などの製品に含まれる CO2 の対価を輸入者に払わせます。日本の <b>GX-ETS</b> は FY2026 から大規模排出者に義務化されます。',
        run: function (a) { ex7(a, '<div class="hd">国境と日本</div>CBAM の対象は鉄鋼、セメント、アルミニウム、肥料、水素、電力。日本の GX-ETS は GX リーグの自主的な制度として始まり、今は法律で大規模排出者を対象にしている。'); }, wait: 4400 },
      { line: N7.at('hk', 'k'), say: '炭素価格があれば、どの対策も公平に比べられます。<b>価格より安ければ削減し、高ければ購入</b>。価格が上がるたびに見直します。' }
    ]
  }));

  /* ======================= 8. Safety and project risk ======================= */
  var N8 = notes('hgx-safety-risk', [
    ['h', '# 水素の安全とプロジェクトリスク'],
    ['ex', '例：Nagisa H2、20 MW の水電解プロジェクト'],
    ['', ''],
    ['hp', '# 水素は「違う」のであって「危険」ではない'],
    ['lt', '- 最も軽い気体：すばやく上昇し拡散する'],
    ['fl', '- 空気中 4～75% で燃える。着火エネルギーがごく小さい'],
    ['inv', '- 炎は昼間ほとんど見えない。においもない'],
    ['emb', '- 一部の鋼をもろくすることがある'],
    ['', ''],
    ['hr', '# プロジェクトのリスク登録簿'],
    ['sc', '- スコア = 発生可能性（1～3）× 影響度（1～3）'],
    ['off', '- R1 引取、R2 電力価格：長期契約'],
    ['ely', '- R3 電解装置の出力：性能保証'],
    ['res', '- R4 政策、R5 漏えいと火災：監視と管理'],
    ['', ''],
    ['hs', '# 安全の多重防護'],
    ['lay', '- 漏れを防ぐ、検知する、換気する、遮断する、火源を遠ざける'],
    ['', ''],
    ['hk', '# まとめ'],
    ['k', '- すべてのリスクに責任者・対策・スコア']
  ]);
  /* [label, likelihood before, impact before, likelihood after, impact after, tone of dot] */
  var R8 = [['R1', 3, 3, 1, 3], ['R2', 3, 2, 1, 2], ['R3', 2, 2, 1, 2], ['R4', 2, 3, 2, 3], ['R5', 1, 3, 1, 3]];
  var R8_NAME = ['引取先の撤退', '電力価格の高騰', '電解装置の性能不足', '政策支援の変更', '漏えいと火災'];
  var R8_B = R8.reduce(function (s, r) { return s + r[1] * r[2]; }, 0);
  var R8_A = R8.reduce(function (s, r) { return s + r[3] * r[4]; }, 0);
  var R8_P = Math.round((1 - R8_A / R8_B) * 100);
  if (R8_B !== 28 || R8_A !== 16 || R8_P !== 43) throw new Error('hgx-safety-risk: data drifted');
  var G8 = { x0: 430, y0: 34, cw: 118, ch: 86, dx: [12, 12, 62, 38, 62], dy: 26 };
  var pos8 = function (i, after) {
    var r = R8[i], L = after ? r[3] : r[1], M = after ? r[4] : r[2];
    return [G8.x0 + (M - 1) * G8.cw + G8.dx[i], G8.y0 + (3 - L) * G8.ch + G8.dy];
  };
  var cells8 = '';
  [3, 2, 1].forEach(function (L, row) {
    [1, 2, 3].forEach(function (M, col) {
      var s = L * M, tone = s >= 6 ? 'red' : s >= 3 ? 'amber' : 'green';
      cells8 += I('hgx-a2-g' + row + col, G8.x0 + col * G8.cw, G8.y0 + row * G8.ch, '<span class="hgx-a2-sc">' + s + '</span>',
        { w: G8.cw - 4, h: G8.ch - 4, cls: 'hgx-a2-cell ' + tone + ' hidden' });
    });
  });
  var dots8 = R8.map(function (r, i) { var p = pos8(i, false); return I('hgx-a2-d' + i, p[0], p[1], r[0], { w: 36, h: 32, cls: 'hgx-a2-dot hidden' }); }).join('');
  var legend8 = R8.map(function (r, i) { return '<span class="hgx-a2-lg"><b>' + r[0] + '</b> ' + R8_NAME[i] + '</span>'; }).join('');
  var GRID8 = ['hgx-a2-ax0', 'hgx-a2-ax1', 'hgx-a2-ax2', 'hgx-a2-ax3', 'hgx-a2-ax4'];
  [0, 1, 2].forEach(function (r) { [0, 1, 2].forEach(function (c) { GRID8.push('hgx-a2-g' + r + c); }); });
  var vis8 = { 'hgx-a2-pr': [0, 3], 'hgx-a2-p0': [0, 3], 'hgx-a2-p1': [1, 3], 'hgx-a2-p2': [2, 3], 'hgx-a2-p3': 3, 'hgx-a2-leg': [4, 6], 'hgx-a2-score': 4, 'hgx-a2-s0': 4,
    'hgx-a2-s1': 6, 'hgx-a2-s2': 6, 'hgx-a2-lay': 7, 'hgx-a2-moral': 8 };
  GRID8.forEach(function (id) { vis8[id] = 4; });
  R8.forEach(function (r, i) { vis8['hgx-a2-d' + i] = 4; });
  var place8 = function (a, k) {
    R8.forEach(function (r, i) {
      var moved = (i <= 1 && k >= 5) || (i === 2 && k >= 6);
      var p = pos8(i, moved);
      a.move('hgx-a2-d' + i, p[0], p[1]);
      a.rm('hgx-a2-d' + i, 'hgx-a2-done'); if (moved) a.add('hgx-a2-d' + i, 'hgx-a2-done');
    });
  };
  S.push(lesson({
    level: 'adv', id: 'hgx-safety-risk', title: '水素の安全とプロジェクトリスク', pillar: 'リスク', file: 'safety-risk.md',
    tag: '水素は<b>違うのであって、危険なわけではない</b>。その性質に合わせて設計し、プロジェクトのリスクすべてに<b>責任者・対策・スコア</b>をつけます。',
    code: N8.code,
    html:
      card('hgx-a2-pr', 10, 10, 390, 'red', '<div class="hd">水素の性質 → 対策</div>' +
        field('hgx-a2-p0', '最も軽く、すぐ上昇', '上部で換気') +
        field('hgx-a2-p1', '空気中 4～75% で燃焼', '火花なし・検知器') +
        field('hgx-a2-p2', '炎が見えにくく無臭', '炎＋ガスセンサー') +
        field('hgx-a2-p3', '一部の鋼をもろくする', '適切な材料')) +
      box('hgx-a2-ax0', 380, G8.y0 + 0 * G8.ch + 34, 46, '高', 'hgx-a2-ax') +
      box('hgx-a2-ax1', 380, G8.y0 + 1 * G8.ch + 34, 46, '中', 'hgx-a2-ax') +
      box('hgx-a2-ax2', 380, G8.y0 + 2 * G8.ch + 34, 46, '低', 'hgx-a2-ax') +
      box('hgx-a2-ax3', G8.x0, 8, 354, '発生可能性 ↕ · 影響度 ↔（低 → 高）', 'hgx-a2-ax') +
      box('hgx-a2-ax4', G8.x0, G8.y0 + 3 * G8.ch + 2, 354, '影響度：低 · 中 · 高', 'hgx-a2-ax') +
      cells8 + dots8 +
      card('hgx-a2-leg', 10, 10, 350, 'purple', '<div class="hd">リスク登録簿：Nagisa H2（例）</div><div class="hgx-a2-lgs">' + legend8 + '</div>') +
      card('hgx-a2-score', 10, 240, 350, 'amber', '<div class="hd">リスクスコア合計</div>' +
        field('hgx-a2-s0', '対策前', String(R8_B)) +
        field('hgx-a2-s1', '対策後', String(R8_A)) +
        field('hgx-a2-s2', '低減率', R8_P + '%')) +
      card('hgx-a2-lay', 10, 10, 350, 'green', '<div class="hd">安全の多重防護</div><div class="hgx-chips"><span class="chip green">防ぐ：確かなシール、試験済みの継手</span> <span class="chip blue">検知：ガス・炎センサー</span> <span class="chip amber">換気：開放屋根、高所の換気口</span> <span class="chip purple">遮断：自動遮断弁</span> <span class="chip red">日本：高圧ガス保安法</span></div>') +
      moral('hgx-a2-moral', 'すべてのリスクに責任者・対策・スコア'),
    vis: vis8,
    each: place8,
    steps: [
      { line: N8.at('h', 'hp', 'lt'), say: '水素はほかの燃料より<b>危険なのではなく、性質が違う</b>のです。最も軽い気体なので、漏れるとすばやく上昇して広がります。建物は<b>上部</b>で換気します。' },
      { line: N8.at('fl'), say: '空気中で約 4% から 75% という<b>広い範囲</b>で燃え、着火に必要なエネルギーもごくわずかです。火花を遠ざけ、漏れを早く検知します。' },
      { line: N8.at('inv'), say: '水素の炎は昼間<b>ほとんど見えず</b>、ガスにはにおいもありません。人は異常を見ることも嗅ぐこともできないので、<b>センサー</b>が担います。' },
      { line: N8.at('emb'), say: '水素は時間とともに一部の鋼を<b>もろく</b>することがあります。配管、バルブ、タンクには水素対応の材料と定期点検が必要です。' },
      { line: N8.at('ex', 'hr', 'sc'), say: fill('次はプロジェクトの視点です。<b>Nagisa H2</b> は5つのリスクを、発生可能性 × 影響度（各1～3）で採点します。対策前の合計は <b>{b}</b> です。', { b: R8_B }), wait: 4200 },
      { line: N8.at('off'), say: '赤い2つのリスクは商業面のものです。<b>長期の引取契約</b>で買い手を固め、固定価格の電力購入契約（<b>PPA</b>）で電力価格を固めます。どちらも発生可能性「低」に移ります。',
        run: function (a) { a.flash('hgx-a2-d0 hgx-a2-d1'); }, wait: 4400 },
      { line: N8.at('ely'), say: fill('R3 は電解装置メーカーの<b>性能保証</b>でカバーします。合計スコアは {b} から <b>{f}</b> へ、{p}% 下がります。', { b: R8_B, f: R8_A, p: R8_P }),
        run: function (a) { a.flash('hgx-a2-s1'); } },
      { line: N8.at('res', 'hs', 'lay'), say: 'R4 と R5 はそのままです。政策は<b>監視</b>し、漏えいは何重もの安全対策でまれに保ちます。日本では、水素設備は<b>高圧ガス保安法</b>の対象です。', wait: 4400 },
      { line: N8.at('hk', 'k'), say: '水素の性質に合わせて設計し、<b>すべてのリスクに責任者・対策・スコア</b>がある登録簿でプロジェクトを運営します。' }
    ]
  }));

  /* ======================= 9. AI for electrolyser scheduling ======================= */
  var N9 = notes('hgx-ai-dispatch', [
    ['h', '# 脱炭素の AI：電解装置をかしこく運転'],
    ['ex', '例：5.2 MW の電解装置、1時間に H2 100 kg'],
    ['', ''],
    ['hp', '# 課題'],
    ['pw', '- グリーン水素の最大のコストは電力'],
    ['flat', '- 24時間運転：平均価格を払う'],
    ['fix', '- kg あたりの固定費（設備・人件費）が上乗せ'],
    ['', ''],
    ['ha', '# AI のステップ'],
    ['fc', '- 天気と需要から明日の価格を予測'],
    ['run', '- 6ブロックのうち安い4つだけ運転'],
    ['tr', '- トレードオフ：kg が減り、kg あたり固定費が上がる'],
    ['', ''],
    ['hg', '# ガードレール'],
    ['gr', '- 予測は外れる：代替ルールとバッファタンクを持つ'],
    ['oth', '- ほかの用途：メーター異常、請求書の読み取り、保全'],
    ['', ''],
    ['hk', '# まとめ'],
    ['k', '- AI は判断を変え、ガードレールがあるときに役立つ']
  ]);
  /* six 4-hour blocks, forecast price ¥ per kWh */
  var M9 = { p: [9, 6, 5, 12, 16, 12], kwh: 52, kgh: 100, blk: 4, fixed: 240000, run: 4 };
  var M9_ORDER = M9.p.map(function (v, i) { return i; }).sort(function (x, y) { return M9.p[x] - M9.p[y] || x - y; });
  var M9_ON = M9_ORDER.slice(0, M9.run);
  var M9_AVG = M9.p.reduce(function (s, v) { return s + v; }, 0) / M9.p.length;
  var M9_SAVG = M9_ON.reduce(function (s, i) { return s + M9.p[i]; }, 0) / M9.run;
  var M9_KG = [M9.p.length * M9.blk * M9.kgh, M9.run * M9.blk * M9.kgh];
  var M9_PW = [M9.kwh * M9_AVG, M9.kwh * M9_SAVG];
  var M9_FX = [M9.fixed / M9_KG[0], M9.fixed / M9_KG[1]];
  var M9_TOT = [M9_PW[0] + M9_FX[0], M9_PW[1] + M9_FX[1]];
  if (M9_AVG !== 10 || M9_SAVG !== 8 || M9_KG.join() !== '2400,1600' || M9_PW.join() !== '520,416' || M9_FX.join() !== '100,150' ||
    M9_TOT.join() !== '620,566' || M9_ON.join() !== '2,1,0,3') throw new Error('hgx-ai-dispatch: data drifted');
  var C9 = { x0: 36, bw: 50, gap: 20, base: 196, k: 9.5 };
  var bars9 = M9.p.map(function (v, i) {
    var x = C9.x0 + i * (C9.bw + C9.gap), h = v * C9.k, y = C9.base - h;
    return '<rect id="hgx-a3-b' + i + '" class="hgx-bar hgx-b-gray" x="' + x + '" y="' + y + '" width="' + C9.bw + '" height="' + h + '"/>' +
      '<text class="hgx-val" x="' + (x + C9.bw / 2) + '" y="' + (y - 6) + '" text-anchor="middle">¥' + v + '</text>' +
      '<text class="hgx-tick" x="' + (x + C9.bw / 2) + '" y="' + (C9.base + 16) + '" text-anchor="middle">' + (i * 4) + '–' + (i * 4 + 4) + 'h</text>';
  }).join('');
  var avgY = C9.base - M9_AVG * C9.k;
  var maxT = Math.max(M9_TOT[0], M9_TOT[1]);
  var tone9 = function (a, k) {
    M9.p.forEach(function (v, i) {
      var on = k >= 4 ? M9_ON.indexOf(i) >= 0 : k >= 1;
      a.rm('hgx-a3-b' + i, 'hgx-b-gray hgx-b-green hgx-b-blue hgx-b-ghost');
      a.add('hgx-a3-b' + i, k < 1 ? 'hgx-b-gray' : on ? (k >= 4 ? 'hgx-b-green' : 'hgx-b-blue') : 'hgx-b-ghost');
    });
    var s = k >= 4 ? 1 : 0;
    a.text('hgx-a3-f0v', (s ? M9.run * M9.blk : 24) + ' h');
    a.text('hgx-a3-f1v', fmt(M9_KG[s]) + ' kg');
    a.text('hgx-a3-f2v', '¥' + (s ? M9_SAVG : M9_AVG) + ' / kWh');
    a.text('hgx-a3-f3v', '¥' + M9_PW[s]);
    a.text('hgx-a3-f4v', '¥' + M9_FX[s]);
    a.text('hgx-a3-f5v', '¥' + M9_TOT[s]);
    a.rm('hgx-a3-run', TONES); a.add('hgx-a3-run', s ? 'green' : 'blue');
    a.text('hgx-a3-runh', s ? 'スマート運転：安い4ブロック' : 'フラット運転：24時間');
  };
  S.push(lesson({
    level: 'adv', id: 'hgx-ai-dispatch', title: '脱炭素の AI：電解装置をかしこく運転する', pillar: 'デジタルと AI', file: 'ai-dispatch.md',
    tag: '価格予測があれば、電解装置は<b>電力が安いときに運転</b>できます。ただし本当の効果は<b>トレードオフとガードレール</b>を考えてからです。',
    code: N9.code,
    html:
      card('hgx-a3-ch', 10, 10, 480, 'gray', '<div class="hd">電力価格の予測（円/kWh、4時間ブロックごと）</div>' +
        '<svg class="hgx-svg" width="456" height="214" viewBox="0 0 456 214" aria-hidden="true">' +
        '<line class="hgx-axis" x1="20" y1="' + C9.base + '" x2="456" y2="' + C9.base + '"/>' + bars9 +
        '<g id="hgx-a3-avg" class="hidden"><line class="hgx-line" x1="20" y1="' + avgY + '" x2="456" y2="' + avgY + '"/>' +
        '<text class="hgx-tick" x="452" y="' + (avgY - 6) + '" text-anchor="end">' + fill('平均 ¥{v}', { v: M9_AVG }) + '</text></g></svg>') +
      card('hgx-a3-run', 510, 10, 280, 'blue', '<div class="hd" id="hgx-a3-runh">フラット運転：24時間</div>' +
        field('hgx-a3-f0', '運転時間', '24 h') +
        field('hgx-a3-f1', '1日の水素量', fmt(M9_KG[0]) + ' kg') +
        field('hgx-a3-f2', '平均電力価格', '¥' + M9_AVG + ' / kWh') +
        field('hgx-a3-f3', fill('kg あたり電力（{k} kWh）', { k: M9.kwh }), '¥' + M9_PW[0]) +
        field('hgx-a3-f4', 'kg あたり固定費', '¥' + M9_FX[0]) +
        field('hgx-a3-f5', 'kg あたり合計', '¥' + M9_TOT[0])) +
      card('hgx-a3-cmp', 10, 270, 480, 'green', '<div class="hd">水素 1 kg あたりのコスト</div>' +
        hrow('hgx-a3-c0', 'フラット運転、24 h', Math.round(M9_TOT[0] / maxT * 1000) / 10, '¥' + M9_TOT[0], 'blue') +
        hrow('hgx-a3-c1', 'スマート運転、16 h', Math.round(M9_TOT[1] / maxT * 1000) / 10, '¥' + M9_TOT[1], 'green')) +
      card('hgx-a3-gr', 510, 252, 280, 'amber', '<div class="hd">ガードレール</div><div class="hgx-chips">' +
        chip('hgx-a3-g0', 'amber', '予測が外れたら単純ルールに戻す') + chip('hgx-a3-g1', 'blue', 'バッファタンクで買い手への供給を維持') +
        chip('hgx-a3-g2', 'purple', '運転員が計画を承認') + '</div>') +
      card('hgx-a3-oth', 510, 252, 280, 'purple', '<div class="hd">GX でのほかの AI 活用</div><div class="hgx-chips">' +
        '<span class="chip red">メーター異常アラート</span><span class="chip blue">Scope 3 用の請求書読み取り</span><span class="chip green">予知保全</span><span class="chip gray">サプライヤーデータの照合</span></div>') +
      moral('hgx-a3-moral', 'AI は判断を変え、ガードレールがあるときに役立つ'),
    vis: {
      'hgx-a3-ch': 0, 'hgx-a3-run': 1, 'hgx-a3-f0': 1, 'hgx-a3-f1': 1, 'hgx-a3-f2': 1, 'hgx-a3-f3': 1, 'hgx-a3-avg': [1, 3],
      'hgx-a3-f4': 2, 'hgx-a3-f5': 2, 'hgx-a3-cmp': 2, 'hgx-a3-c0': 2, 'hgx-a3-c1': 5,
      'hgx-a3-gr': [6, 6], 'hgx-a3-g0': 6, 'hgx-a3-g1': 6, 'hgx-a3-g2': 6, 'hgx-a3-oth': 7, 'hgx-a3-moral': 8
    },
    each: tone9,
    steps: [
      { line: N9.at('h', 'ex', 'hp', 'pw'), say: 'グリーン水素では<b>電力</b>が最大の運転コストです。電力価格は1日の中で変わり、このグラフは明日の予測を4時間ずつ6ブロックで示しています。' },
      { line: N9.at('flat'), say: fill('24時間運転すると<b>平均</b>の ¥{a}/kWh を払います。1 kg に {k} kWh なので、電力は <b>1 kg あたり ¥{p}</b> です。', { a: M9_AVG, k: M9.kwh, p: M9_PW[0] }) },
      { line: N9.at('fix'), say: fill('固定費（設備、人件費、保守）は1日 ¥{f}。{kg} kg で割ると ¥{x} が加わり、合計 <b>1 kg あたり ¥{t}</b> です。', { f: fmt(M9.fixed), kg: fmt(M9_KG[0]), x: M9_FX[0], t: M9_TOT[0] }) },
      { line: N9.at('ha', 'fc'), say: '機械学習モデルが、天気（太陽光・風力の出力）、需要、過去の価格から明日の価格を<b>予測</b>します。予測が役立つのは、行動を変えるときだけです。',
        run: function (a) { a.flash('hgx-a3-ch'); }, wait: 4200 },
      { line: N9.at('run'), say: fill('そこでスケジューラーは<b>最も安い4ブロック</b>だけ運転します。平均価格は ¥{s} に、kg あたり電力は <b>¥{p}</b> に下がります。', { s: M9_SAVG, p: M9_PW[1] }) },
      { line: N9.at('tr'), say: fill('トレードオフ：{kf} kg ではなく {kg} kg になり、kg あたり固定費は ¥{x} に上がります。合計 <b>¥{t}</b> で、それでもフラット運転より1 kg あたり ¥{d} 安くなります。', { kg: fmt(M9_KG[1]), kf: fmt(M9_KG[0]), x: M9_FX[1], t: M9_TOT[1], d: M9_TOT[0] - M9_TOT[1] }), wait: 4400 },
      { line: N9.at('hg', 'gr'), say: '予測は外れます。よいシステムは<b>代替ルール</b>、買い手に水素を届け続ける<b>バッファタンク</b>、そして計画を承認する運転員を備えています。' },
      { line: N9.at('oth'), say: '同じ考え方は GX のほかの場面にも使えます。メーターの<b>異常アラート</b>、Scope 3 データのために<b>請求書を読む</b> AI、予知保全などです。' },
      { line: N9.at('hk', 'k'), say: 'AI に価値があるのは、<b>判断を変える</b>とき（ここではいつ運転するか）、そして予測が外れた日をガードレールが守るときです。' }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'hgx-carbon-price': {
      facts: [
        ['炭素税・賦課金', 'CO2 1トンあたりの固定の負担。価格は確実だが、削減量は確実でない'],
        ['ETS（キャップ・アンド・トレード）', '総排出量の上限を取引可能な排出枠に分けたもの。削減量は確実だが、価格は確実でない'],
        ['無償配分', '国際競争にさらされる業種を守るため、多くは業種ベンチマークで無償配布される排出枠'],
        ['カーボンリーケージ', '炭素価格のない地域へ生産が移り、排出が移動するだけになること'],
        ['CBAM', 'EU の炭素国境調整措置：鉄鋼、セメント、アルミニウム、肥料、水素、電力などの製品に含まれる CO2 の対価を輸入者が払う'],
        ['GX-ETS', '日本の排出量取引制度：GX リーグの自主的な制度として始まり、FY2026 から大規模排出者に義務化']
      ],
      pitfalls: [
        '資産の寿命の間に価格が上がる見込みなのに、削減費用を今日の炭素価格とだけ比べる。',
        '無償排出枠を「タダ」と考える。売ることもできるので、使うことには実際のコストがある。',
        '国境調整のある市場への輸出で、製品に含まれる排出を無視する。',
        '削減を二重に数える：節約した排出枠として、さらに売却したクレジットとして。'
      ],
      uses: [
        '社内炭素価格を設定し、すべての投資案件に CO2 のコストを入れる。',
        '毎年、排出枠をいくつ買うか、持つか、売るかを決める。',
        'EU の輸入者が求める内包排出量のデータを準備する。'
      ],
      interview: [
        { q: '企業はどんなときに、排出枠を買うより削減すべきですか？', a: '対策の1トンあたり費用が、その寿命の間に予想される排出枠価格より低いとき。高い対策は、顧客のプレミアムや政策支援で差が埋まらない限り待つ。' },
        { q: '炭素賦課金と ETS の違いは何ですか？', a: '賦課金は価格を固定し、削減量を変動させる。ETS は総量（キャップ）を固定し、取引を通じて価格を変動させる。' }
      ]
    },
    'hgx-safety-risk': {
      facts: [
        ['燃焼範囲', '水素は空気中で体積比およそ 4～75% で燃え、天然ガスよりずっと広い'],
        ['浮力', '水素は最も軽い気体ですばやく上昇する。屋外の漏えいはすぐ拡散する'],
        ['水素脆化', '一部の金属に水素が入り込み、もろくなる現象。適切な材料と点検が必要'],
        ['リスクスコア', '合意した尺度での発生可能性 × 影響度。リスクの順位づけと対策の追跡に使う'],
        ['残存リスク', '対策後に残るリスク。名前のある責任者が受け入れる必要がある'],
        ['高圧ガス保安法', '水素を含む高圧ガス設備を規制する日本の法律（高圧ガス保安法）']
      ],
      pitfalls: [
        'リスク登録簿を毎月見直さず、一度きりの書類にしてしまう。',
        '実際の対策がないのにスコアだけ下げる。',
        '水素の換気口やセンサーを、ガスがたまらない低い場所に置く。',
        '水素脆化を確認せずに、普通の鋼を高圧水素に使う。'
      ],
      uses: [
        '上位リスクとその責任者を確認するプロジェクトのステアリング会議。',
        '水素プラントへの融資前に銀行が行うデューデリジェンス。',
        '現場の安全設計：区域分け、換気、センサー配置。'
      ],
      interview: [
        { q: '水素は天然ガスより危険ですか？', a: '性質が違う。広い範囲で着火しやすく炎も見えにくいが、非常にすばやく上昇して拡散する。適切な設計、検知、換気があれば、産業界で毎日安全に扱われている。' },
        { q: '水素プロジェクトの引取リスクはどう減らしますか？', a: '最終投資決定の前に、信用力のある買い手と長期の引取契約を結ぶ。多くは最低引取量つきで、収入が予測でき、金融機関が融資できるようになる。' }
      ]
    },
    'hgx-ai-dispatch': {
      facts: [
        ['電解装置の運転計画（ディスパッチ）', '電解装置をいつ動かすかを、主に電力価格や再エネ出力で決めること'],
        ['設備利用率', '実際の運転時間 ÷ 期間の総時間。利用率が低いと固定費を少ない kg で負担する'],
        ['価格予測', '天気、需要、過去データからモデルが推定する将来の電力価格'],
        ['代替ルール', '予測がない、または明らかにおかしいときにシステムが使う単純なルール'],
        ['異常検知', '止まったメーターや二重計上など、いつものパターンから外れたメーター値を知らせること'],
        ['ドキュメント AI', '請求書や納品書から燃料の L や kWh などの項目を抜き出すこと']
      ],
      pitfalls: [
        '電力コストだけを最適化し、kg あたり固定費を忘れる。',
        '予測が外れたときの代替策なしに予測を信じる。',
        '貯蔵なしで断続運転しながら、買い手に安定供給を約束する。',
        'AI が抜き出した請求書データを、抜き取り確認なしでインベントリに入れる。'
      ],
      uses: [
        '電解装置や電気ボイラーを、安くてクリーンな時間帯に合わせて運転する。',
        '炭素データを1か月分台なしにする前に、故障したメーターを見つける。',
        'Scope 3 の活動量データのために、何千ものサプライヤー請求書を読み取る。'
      ],
      interview: [
        { q: 'なぜ最も安い1ブロックだけで電解装置を動かさないのですか？', a: '固定費は毎日かかるので、運転時間が減るほど kg あたり固定費が上がる。最良の計画は安い電力と少ない生産量のバランスをとり、しかも買い手の需要を満たす必要がある。' },
        { q: 'AI スケジューラーにどんなガードレールをつけますか？', a: '予測がない、または範囲外のときの代替ルール、買い手向けの水素の貯蔵バッファ、日々の計画の運転員承認、そして予測誤差の監視。' }
      ]
    }
  });
})();
