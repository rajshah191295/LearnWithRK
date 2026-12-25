/* Chemicals & Materials track — Foundations (level 'core'): the value chain from feedstock to formulation,
 * commodity vs specialty margins, continuous vs batch plants.
 * Stage is 800 x 450 px. The right panel is a NOTES panel; steps find their note lines by EXACT text with
 * CHM.finder (it throws if a line is missing), so notes and steps cannot drift apart, also in Japanese.
 * Every step calls one paint function with its step number, which sets the full end state of that step
 * (shown items, values, bar widths), so a deep link or a jump lands on the same picture as playback.
 * window.CHM holds small helpers shared by every level file of this track (classes chm-*, CSS in core.css).
 * People, companies and figures are fictional examples (Asanagi Chemical is not a real company). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';

  var CHM = window.CHM = {
    I: I, svg: svg, wire: wire, TONES: TONES,
    /* finder('full line', ...) -> index (or indexes) of the note lines with exactly that text */
    finder: function (lines, name) {
      return function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var hit = lines.indexOf(arguments[k]);
          if (hit < 0) throw new Error(name + ': note line not found: ' + arguments[k]);
          out.push(hit);
        }
        return out.length === 1 ? out[0] : out;
      };
    },
    tone: function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); },
    /* a card that starts hidden; head may be '' */
    card: function (id, x, y, w, head, body, cls) {
      return I(id, x, y, (head ? '<div class="hd">' + head + '</div>' : '') + body, { w: w, cls: 'card chm-c ' + (cls || 'gray') + ' hidden' });
    },
    moral: function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); },
    /* a bar row: label, track with a fill (#id-f), value (#id-v) */
    bar: function (id, label, t, lw) {
      return '<div class="chm-brow" id="' + id + '"' + (lw ? ' style="--lw:' + lw + 'px"' : '') + '><span>' + label + '</span>' +
        '<div class="chm-btr"><i class="chm-bf ' + (t || 'blue') + '" id="' + id + '-f"></i></div><b id="' + id + '-v"></b></div>';
    },
    setBar: function (a, id, pct, txt) { a.css(id + '-f', 'width', pct + '%'); a.text(id + '-v', txt); },
    /* show exactly the ids in `on` among `all` (arrays); wires in `on` are drawn, others undrawn */
    vis: function (a, all, on) {
      var off = all.filter(function (id) { return on.indexOf(id) < 0; });
      if (off.length) { a.hide(off.join(' ')); a.rm(off.join(' '), 'drawn'); }
      if (on.length) { a.show(on.join(' ')); a.draw(on.join(' ')); }
    },
    /* ids prefix0 .. prefix(n-1) */
    ids: function (prefix, n, from) { var o = []; for (var k = from || 0; k < n; k++) o.push(prefix + k); return o; },
    /* lesson steps from a list and one paint(a, k) function */
    steps: function (list, paint) {
      return list.map(function (s, k) {
        return { line: s.line, say: s.say, wait: s.wait || 3600, run: function (a) { paint(a, k); } };
      });
    },
    yen: function (n) { return '¥' + n.toLocaleString('en-US'); },
    num: function (n) { return n.toLocaleString('en-US'); }
  };
  var card = CHM.card, moral = CHM.moral, bar = CHM.bar, setBar = CHM.setBar, vis = CHM.vis, ids = CHM.ids;
  var tone = CHM.tone, yen = CHM.yen, num = CHM.num;

  var S = [];

  /* ======================= 1. From Feedstock to Formulation ======================= */
  var vcL = [
    '# 原料から処方品まで',
    '化学はわずかな原料を何千もの製品に変える',
    '',
    '# バリューチェーン',
    '- 原料:ナフサ、天然ガス、塩、鉱物',
    '- 基礎化学品:エチレン、プロピレン、ベンゼン、塩素',
    '- 中間体とポリマー:非常に大きなプラントで製造',
    '- 機能性化学品:塗料、接着剤、電子材料',
    '- 顧客:自動車、包装、電子機器、建設、農業',
    '',
    '# 量は減り、kg あたりの価格は上がる(架空の拠点)',
    '- 原料 1,000 kt、¥60/kg',
    '- 機能性化学品 20 kt、¥1,500/kg:価格は 25 倍',
    '',
    '# 統合された拠点',
    '- プラントは 1 つの拠点(コンビナート)を共有し、パイプラインで結ばれる',
    '- あるプラントの副産物が次のプラントの原料になる',
    '',
    '# キーワード',
    '- 原料、クラッカー、川下、コンビナート'
  ];
  var vcAt = CHM.finder(vcL, 'chm-value-chain');
  var VC = [
    ['原料', 'ナフサ、ガス、塩、鉱物', 'gray'],
    ['基礎化学品', 'エチレン、プロピレン、ベンゼン', 'blue'],
    ['ポリマー', '中間体とプラスチック', 'blue'],
    ['機能性化学品', '塗料、接着剤、半導体材料', 'purple'],
    ['顧客', '自動車、包装、電子機器', 'green']
  ];
  var VC_ROWS = ['原料', '基礎', 'ポリマー', '機能性'];
  var VC_VOL = [1000, 500, 400, 20], VC_PRICE = [60, 150, 230, 1500];
  if (VC_PRICE[3] / VC_PRICE[0] !== 25 || VC_VOL[0] !== 1000 || VC_VOL[3] !== 20) throw new Error('chm-value-chain: data drifted');
  var vcHtml =
    svg([0, 1, 2, 3].map(function (k) {
      var x = 12 + k * 158 + 142;
      return wire('chm1-vc-w' + k, 'M' + x + ' 66 L' + (x + 14) + ' 66', { cls: 'chm-w-blue hidden', marker: 'url(#m-arrow)' });
    }).join('')) +
    VC.map(function (c, k) {
      return I('chm1-vc-n' + k, 12 + k * 158, 20, c[0] + '<small>' + c[1] + '</small>', { w: 142, cls: 'card chm-node ' + c[2] + ' hidden' });
    }).join('') +
    card('chm1-vc-vol', 20, 130, 370, '量(kt/年)', VC_ROWS.map(function (r, k) { return bar('chm1-vc-v' + k, r, 'blue', 92); }).join(''), 'blue') +
    card('chm1-vc-pr', 410, 130, 370, '価格(¥/kg)', VC_ROWS.map(function (r, k) { return bar('chm1-vc-p' + k, r, 'purple', 92); }).join(''), 'purple') +
    I('chm1-vc-x', 688, 136, '× 25', { cls: 'chm-tag purple hidden' }) +
    card('chm1-vc-site', 20, 274, 370, '統合拠点(コンビナート)', '<div class="chm-chips">' +
      '<span class="chip blue">パイプライン</span><span class="chip blue">ユーティリティ共有</span><span class="chip green">副産物 → 原料</span></div>', 'blue') +
    card('chm1-vc-terms', 410, 274, 370, 'キーワード', '<div class="chm-chips">' +
      '<span class="chip purple">原料</span><span class="chip purple">クラッカー</span><span class="chip purple">川下</span><span class="chip purple">コンビナート</span></div>', 'purple') +
    moral('chm1-vc-moral', '川下ほど量は少なく、kg あたりの価値は高い');
  var vcAll = ids('chm1-vc-n', 5).concat(ids('chm1-vc-w', 4), ['chm1-vc-vol', 'chm1-vc-pr', 'chm1-vc-x', 'chm1-vc-site', 'chm1-vc-terms', 'chm1-vc-moral']);
  var vcPaint = function (a, k) {
    var on = ids('chm1-vc-n', Math.min(5, k + 1)).concat(ids('chm1-vc-w', Math.min(4, k)));
    if (k >= 5) on.push('chm1-vc-vol');
    if (k >= 6) on.push('chm1-vc-pr', 'chm1-vc-x');
    if (k >= 7) on.push('chm1-vc-site');
    if (k >= 8) on.push('chm1-vc-terms');
    if (k >= 9) on.push('chm1-vc-moral');
    vis(a, vcAll, on);
    VC_ROWS.forEach(function (r, j) {
      setBar(a, 'chm1-vc-v' + j, k >= 5 ? VC_VOL[j] / 10 : 0, num(VC_VOL[j]) + ' kt');
      setBar(a, 'chm1-vc-p' + j, k >= 6 ? VC_PRICE[j] / 15 : 0, yen(VC_PRICE[j]));
    });
    if (k <= 4) a.flash('chm1-vc-n' + k);
    if (k === 7) a.flash('chm1-vc-site');
  };
  S.push({
    level: 'core', id: 'chm-value-chain', title: '原料から処方品まで', pillar: 'ビジネス', file: 'value-chain.md',
    tag: '化学はわずかな原料を何千もの製品に変えます。チェーンを下るほど<b>量は減り、kg あたりの価値は上がります</b>。',
    code: vcL.join('\n'),
    html: vcHtml,
    steps: CHM.steps([
      { line: vcAt('# 原料から処方品まで', '化学はわずかな原料を何千もの製品に変える', '- 原料:ナフサ、天然ガス、塩、鉱物'),
        say: '化学メーカーは<b>ほんの数種類の原料</b>を何千もの製品に変えます。出発点は<b>原料</b>:製油所からのナフサ、天然ガス、塩、鉱物です。', wait: 4000 },
      { line: vcAt('- 基礎化学品:エチレン、プロピレン、ベンゼン、塩素'),
        say: '<b>クラッカー</b>のような巨大プラントが、原料を<b>基礎化学品</b>に分解します:エチレン、プロピレン、ベンゼン、塩素です。' },
      { line: vcAt('- 中間体とポリマー:非常に大きなプラントで製造'),
        say: '基礎化学品は<b>中間体やポリマー</b>になります。包装や自動車部品に使うプラスチックのペレットなどです。' },
      { line: vcAt('- 機能性化学品:塗料、接着剤、電子材料'),
        say: '<b>機能性化学品</b>は 1 つの用途のために配合・精製されます:塗料、接着剤、半導体用の高純度材料などです。' },
      { line: vcAt('- 顧客:自動車、包装、電子機器、建設、農業'),
        say: 'ほぼすべての産業が<b>顧客</b>です:自動車、包装、電子機器、建設、農業。化学品を目にする人は少なくても、誰もが使っています。' },
      { line: vcAt('# 量は減り、kg あたりの価格は上がる(架空の拠点)', '- 原料 1,000 kt、¥60/kg'),
        say: 'チェーンを下るほど量は<b>減ります</b>。この架空の拠点は年 <b>1,000 kt</b> の原料を受け入れ、機能性化学品は <b>20 kt</b> しか売りません。', wait: 4000 },
      { line: vcAt('- 機能性化学品 20 kt、¥1,500/kg:価格は 25 倍'),
        say: 'kg あたりの価格は<b>上がります</b>:原料は ¥60、機能性化学品は ¥1,500 で <b>25 倍</b>です。各段階で加工、ノウハウ、サービスが加わります。', wait: 4000 },
      { line: vcAt('# 統合された拠点', '- プラントは 1 つの拠点(コンビナート)を共有し、パイプラインで結ばれる', '- あるプラントの副産物が次のプラントの原料になる'),
        say: '大きなプラントは 1 つの拠点、<b>コンビナート</b>を共有します。パイプラインで結ばれ、ユーティリティを共有し、あるプラントの<b>副産物</b>が次のプラントの原料になります。', wait: 4000 },
      { line: vcAt('# キーワード', '- 原料、クラッカー、川下、コンビナート'),
        say: '<b>川下</b>とは顧客に近い側のことです。<b>クラッカー</b>は原料からエチレンやプロピレンを作る分解炉のプラントです。' },
      { say: 'チェーンを下るほど<b>量は少なく、kg あたりの価値は高く</b>なります。会社がチェーンのどこにいるかが、事業全体の形を決めます。', wait: 3400 }
    ], vcPaint)
  });

  /* ======================= 2. Commodity vs Specialty Chemicals ======================= */
  var csL = [
    '# 汎用化学品と機能性化学品',
    '1 つの業界の中にある 2 つの異なるビジネス',
    '',
    '# 汎用品:仕様で売る',
    '- 例:プラスチックペレット。供給者が多く、仕様は同じ',
    '- 価格は原料に連動し、利益はスプレッド',
    '- kg あたり:価格 ¥200、原料 ¥150、加工費 ¥30 → 利益 ¥20(10%)',
    '',
    '# 機能性化学品:性能で売る',
    '- 例:腐食を防ぐ塗料添加剤',
    '- 価格は顧客にとっての価値に連動',
    '- kg あたり:価格 ¥2,000、原材料 ¥500、加工費 ¥400、研究開発とサービス ¥500 → 利益 ¥600(30%)',
    '',
    '# サイクル',
    '- 汎用品の新設プラント → 供給過剰 → スプレッドが崩れる',
    '- スプレッド:ピークで ¥50/kg、底で ¥10/kg',
    '',
    '# それぞれの勝ち方',
    '- 汎用品:規模、低コスト、高い稼働率',
    '- 機能性化学品:研究開発、用途開発支援、顧客の採用承認',
    '',
    '# キーワード',
    '- スプレッド、コストカーブ、使用価値、処方'
  ];
  var csAt = CHM.finder(csL, 'chm-commodity-specialty');
  /* [label, ¥/kg, stack class] */
  var COM = [['原料', 150, 'chm1-s-f'], ['加工費', 30, 'chm1-s-c'], ['利益', 20, 'chm1-s-m']];
  var SPE = [['原材料', 500, 'chm1-s-f'], ['加工費', 400, 'chm1-s-c'], ['研究開発とサービス', 500, 'chm1-s-r'], ['利益', 600, 'chm1-s-m']];
  var sum = function (rows) { return rows.reduce(function (s, r) { return s + r[1]; }, 0); };
  var COM_P = sum(COM), SPE_P = sum(SPE);
  var SPREAD = [35, 45, 50, 40, 22, 10, 14, 28];
  if (COM_P !== 200 || SPE_P !== 2000 || COM[2][1] / COM_P !== 0.1 || SPE[3][1] / SPE_P !== 0.3 ||
      Math.max.apply(null, SPREAD) !== 50 || Math.min.apply(null, SPREAD) !== 10) throw new Error('chm-commodity-specialty: data drifted');
  var stack = function (pre, rows) {
    return '<div class="chm1-stack">' + rows.map(function (r, k) { return '<i class="' + r[2] + '" id="' + pre + '-s' + k + '"></i>'; }).join('') + '</div>' +
      rows.map(function (r, k) {
        return '<div class="field" id="' + pre + '-r' + k + '"><i><span class="chm1-key ' + r[2] + '"></span>' + r[0] + '</i><b>' + yen(r[1]) + '</b></div>';
      }).join('');
  };
  var csHtml =
    card('chm1-cs-com', 20, 16, 370, '汎用品:プラスチックペレット',
      '<div class="chm-cap" id="chm1-cs-cd">仕様で販売 · 供給者多数 · 価格 ' + yen(COM_P) + '/kg</div>' + stack('chm1-cs-c', COM), 'blue') +
    card('chm1-cs-spe', 410, 16, 370, '機能性:防食添加剤',
      '<div class="chm-cap" id="chm1-cs-sd">性能で販売 · 価格 ' + yen(SPE_P) + '/kg</div>' + stack('chm1-cs-p', SPE), 'purple') +
    card('chm1-cs-cyc', 20, 244, 370, '汎用品のスプレッド(¥/kg、四半期別)',
      '<div class="chm1-cyc">' + SPREAD.map(function (v, k) {
        return '<div class="chm1-cb"><b id="chm1-cs-bv' + k + '">' + v + '</b><i id="chm1-cs-b' + k + '"></i></div>';
      }).join('') + '</div>' + I('chm1-cs-new', 196, 40, '新設プラント', { cls: 'chm-tag red hidden' }), 'gray') +
    card('chm1-cs-win', 410, 244, 370, 'それぞれの勝ち方',
      '<div class="field"><i>汎用品</i><b>規模 · コスト · 稼働率</b></div>' +
      '<div class="field"><i>機能性</i><b>研究開発 · 支援 · 承認</b></div>', 'green') +
    moral('chm1-cs-moral', '汎用品はコストで、機能性化学品は性能で勝つ');
  var csAll = ['chm1-cs-com', 'chm1-cs-spe', 'chm1-cs-cyc', 'chm1-cs-new', 'chm1-cs-win', 'chm1-cs-moral'];
  var fillStack = function (a, pre, rows, total, on) {
    rows.forEach(function (r, j) {
      a.css(pre + '-s' + j, 'width', on ? (r[1] / total * 100) + '%' : '0%');
      a[on ? 'show' : 'hide'](pre + '-r' + j);
    });
  };
  var csPaint = function (a, k) {
    var on = ['chm1-cs-com'];
    if (k >= 3) on.push('chm1-cs-spe');
    if (k >= 5) on.push('chm1-cs-cyc');
    if (k >= 6) on.push('chm1-cs-new');
    if (k >= 7) on.push('chm1-cs-win');
    if (k >= 9) on.push('chm1-cs-moral');
    vis(a, csAll, on);
    fillStack(a, 'chm1-cs-c', COM, COM_P, k >= 2);
    fillStack(a, 'chm1-cs-p', SPE, SPE_P, k >= 4);
    SPREAD.forEach(function (v, j) {
      a.css('chm1-cs-b' + j, 'height', k >= 5 ? (v * 1.2) + 'px' : '0px');
      a[k >= 6 && j >= 4 && j <= 6 ? 'add' : 'rm']('chm1-cs-b' + j, 'chm1-low');
    });
    tone(a, 'chm1-cs-com', k === 6 ? 'amber' : 'blue');
    if (k === 1) a.flash('chm1-cs-cd');
    if (k === 3) a.flash('chm1-cs-sd');
  };
  S.push({
    level: 'core', id: 'chm-commodity-specialty', title: '汎用化学品と機能性化学品', pillar: 'ビジネス', file: 'commodity-specialty.md',
    tag: '汎用品は原料に対する薄い<b>スプレッド</b>で稼ぎ、機能性化学品は生み出す<b>価値</b>で価格が決まります。',
    code: csL.join('\n'),
    html: csHtml,
    steps: CHM.steps([
      { line: csAt('# 汎用化学品と機能性化学品', '1 つの業界の中にある 2 つの異なるビジネス'),
        say: '1 つの業界に<b>2 つの異なるビジネス</b>があります。多くの会社はどちらかに寄っていて、利益率にそれが表れます。', wait: 3200 },
      { line: csAt('# 汎用品:仕様で売る', '- 例:プラスチックペレット。供給者が多く、仕様は同じ', '- 価格は原料に連動し、利益はスプレッド'),
        say: '<b>汎用品</b>は仕様で売られます。多くの供給者が同じペレットを作るので、買い手は価格で選びます。利益は原料に対する<b>スプレッド</b>です。', wait: 4000 },
      { line: csAt('- kg あたり:価格 ¥200、原料 ¥150、加工費 ¥30 → 利益 ¥20(10%)'),
        say: 'kg あたり:価格 ¥200、原料 ¥150、加工費 ¥30。利益はわずか <b>¥20、10%</b> なので、コストと量がすべてを決めます。', wait: 4200 },
      { line: csAt('# 機能性化学品:性能で売る', '- 例:腐食を防ぐ塗料添加剤', '- 価格は顧客にとっての価値に連動'),
        say: '<b>機能性化学品</b>は性能で売られます。橋のさびを防ぐ添加剤は、製造コストではなく、節約できる<b>価値</b>で価格が決まります。', wait: 4200 },
      { line: csAt('- kg あたり:価格 ¥2,000、原材料 ¥500、加工費 ¥400、研究開発とサービス ¥500 → 利益 ¥600(30%)'),
        say: '価格は kg あたり ¥2,000。<b>研究開発と技術サービス</b>の実コストを負担しても、<b>¥600、30%</b> が残ります。', wait: 4200 },
      { line: csAt('# サイクル', '- 汎用品の新設プラント → 供給過剰 → スプレッドが崩れる'),
        say: '汎用品のスプレッドは<b>サイクル</b>で動きます。需要が強いとスプレッドが広がり、各社が新しいプラントを建てます。', wait: 3800 },
      { line: csAt('- スプレッド:ピークで ¥50/kg、底で ¥10/kg'),
        say: '新設プラントが稼働すると供給が一気に増え、スプレッドは kg あたり <b>¥50 から ¥10</b> に下がります。利益 ¥20 の構造では、多くのプラントが赤字になります。', wait: 4200 },
      { line: csAt('# それぞれの勝ち方', '- 汎用品:規模、低コスト、高い稼働率', '- 機能性化学品:研究開発、用途開発支援、顧客の採用承認'),
        say: '汎用品のプレーヤーは<b>規模、低コスト、稼働率</b>で勝ちます。機能性化学品のプレーヤーは<b>研究開発、用途開発支援</b>、そして顧客の採用承認で勝ちます。', wait: 4200 },
      { line: csAt('# キーワード', '- スプレッド、コストカーブ、使用価値、処方'),
        say: '<b>コストカーブ</b>はプラントを安い順に並べたもの、<b>使用価値</b>は製品が使い手にとって持つ価値、<b>処方</b>は原料の配合です。', wait: 4200 },
      { say: '<b>汎用品はコストで、機能性化学品は性能で勝ちます。</b>利益率を語る前に、顧客がどちらなのかを確かめましょう。', wait: 3400 }
    ], csPaint)
  });

  /* ======================= 3. Continuous vs Batch Plants ======================= */
  var cbL = [
    '# 連続プラントとバッチプラント',
    '製品の流れ方がプラントの運転方法を決める',
    '',
    '# 連続',
    '- 原料が止まらずに流れ込み、流れ出る。24 時間',
    '- 定常状態:温度、圧力、流量が一定に保たれる',
    '- 止めるのは数年ごとの計画的な定期修理だけ',
    '',
    '# バッチ',
    '- 反応器に仕込み、反応させ、抜き出し、洗浄し、繰り返す',
    '- 仕込み 1 h、昇温 1 h、反応 5 h、冷却 1 h、抜き出し 1 h',
    '- 完全洗浄 3 h → 12 h ごとに 1 バッチ',
    '- 週 168 h ÷ 12 h = 14 バッチ × 2 t = 28 t',
    '',
    '# キャンペーン',
    '- 製品切り替えには完全洗浄が必要。同じ製品ならすすぎ 1 h だけ',
    '- 4 バッチのキャンペーン:9 + 1 + 9 + 1 + 9 + 1 + 9 + 3 = 42 h',
    '- 168 ÷ 42 = 4 キャンペーン = 16 バッチ = 週 32 t',
    '',
    '# キーワード',
    '- 定常状態、定期修理、サイクルタイム、キャンペーン'
  ];
  var cbAt = CHM.finder(cbL, 'chm-continuous-batch');
  var SEG = [['仕込み', 1, 'blue'], ['昇温', 1, 'amber'], ['反応', 5, 'red'], ['冷却', 1, 'blue'], ['抜出', 1, 'green'], ['洗浄', 3, 'gray']];
  var CORE_H = SEG.slice(0, 5).reduce(function (s, x) { return s + x[1]; }, 0);
  var CYCLE = CORE_H + SEG[5][1], WEEK = 168, BATCH_T = 2;
  var N_ALT = WEEK / CYCLE, CAMP_H = 4 * CORE_H + 3 * 1 + 3, N_CAMP = WEEK / CAMP_H * 4;
  if (CORE_H !== 9 || CYCLE !== 12 || N_ALT !== 14 || CAMP_H !== 42 || N_CAMP !== 16 || N_ALT * BATCH_T !== 28 || N_CAMP * BATCH_T !== 32) throw new Error('chm-continuous-batch: data drifted');
  var PXH = 34; /* px per hour in the batch bar */
  var cbHtml =
    card('chm1-cb-con', 20, 16, 300, '連続プラント',
      '<div class="chm1-flow"><span class="chip gray" id="chm1-cb-in">原料</span><span class="chm1-pipe"></span>' +
      '<span class="chip blue" id="chm1-cb-rx">反応器</span><span class="chm1-pipe"></span><span class="chip green" id="chm1-cb-out">製品</span></div>' +
      '<div class="chm1-trend hidden" id="chm1-cb-tr"><span>温度</span><i></i></div>' +
      '<div class="field hidden" id="chm1-cb-ta"><i>計画停止</i><b>数年ごと</b></div>', 'blue') +
    card('chm1-cb-bat', 340, 16, 440, '反応器 R-101 の 1 バッチ',
      '<div class="chm1-gantt">' + SEG.map(function (s, k) {
        return '<i class="' + s[2] + '" id="chm1-cb-g' + k + '" style="width:' + (s[1] * PXH) + 'px"></i>';
      }).join('') + '</div><div class="chm1-leg">' + SEG.map(function (s, k) {
        return '<span id="chm1-cb-k' + k + '"><i class="' + s[2] + '"></i>' + s[0] + ' ' + s[1] + ' h</span>';
      }).join('') + '</div>' +
      '<div class="field"><i>サイクルタイム</i><b id="chm1-cb-ct"></b></div>', 'amber') +
    card('chm1-cb-wk', 20, 196, 760, '1 週間 = 168 h',
      '<div class="field"><i id="chm1-cb-l0">毎バッチ製品を切り替え</i><span class="chm1-sqs" id="chm1-cb-q0">' +
      ids('chm1-cb-a', 16).map(function (id, k) { return '<i id="' + id + '" class="' + (k % 2 ? 'chm1-pb' : 'chm1-pa') + '"></i>'; }).join('') +
      '</span><b id="chm1-cb-r0"></b></div>' +
      '<div class="field hidden" id="chm1-cb-row1"><i>4 バッチのキャンペーン</i><span class="chm1-sqs">' +
      ids('chm1-cb-b', 16).map(function (id, k) { return '<i id="' + id + '" class="' + (Math.floor(k / 4) % 2 ? 'chm1-pb' : 'chm1-pa') + (k % 4 === 3 ? ' chm1-gap' : '') + '"></i>'; }).join('') +
      '</span><b id="chm1-cb-r1"></b></div>', 'gray') +
    card('chm1-cb-terms', 20, 320, 760, '', '<div class="chm-chips">' +
      '<span class="chip purple">定常状態</span><span class="chip purple">定期修理</span><span class="chip purple">サイクルタイム</span><span class="chip purple">キャンペーン</span></div>', 'purple') +
    moral('chm1-cb-moral', '連続プラントは止まるのを嫌い、バッチプラントは時計で動く');
  var cbAll = ['chm1-cb-con', 'chm1-cb-tr', 'chm1-cb-ta', 'chm1-cb-bat', 'chm1-cb-wk', 'chm1-cb-row1', 'chm1-cb-terms', 'chm1-cb-moral'];
  var cbPaint = function (a, k) {
    var on = ['chm1-cb-con'];
    if (k >= 2) on.push('chm1-cb-tr', 'chm1-cb-ta');
    if (k >= 3) on.push('chm1-cb-bat');
    if (k >= 5) on.push('chm1-cb-wk');
    if (k >= 7) on.push('chm1-cb-row1');
    if (k >= 8) on.push('chm1-cb-terms');
    if (k >= 9) on.push('chm1-cb-moral');
    vis(a, cbAll, on);
    SEG.forEach(function (s, j) { a[(j < 5 && k >= 3) || (j === 5 && k >= 4) ? 'rm' : 'add']('chm1-cb-g' + j + ' chm1-cb-k' + j, 'chm1-off'); });
    a.text('chm1-cb-ct', k >= 4 ? CYCLE + ' h' : CORE_H + ' h + ?');
    var n0 = k >= 5 ? N_ALT : 0;
    ids('chm1-cb-a', 16).forEach(function (id, j) { a[j < n0 ? 'rm' : 'add'](id, 'chm1-off'); a[k >= 6 ? 'add' : 'rm'](id, 'chm1-col'); });
    ids('chm1-cb-b', 16).forEach(function (id, j) { a[k >= 7 ? 'rm' : 'add'](id, 'chm1-off'); a.add(id, 'chm1-col'); });
    a.text('chm1-cb-r0', N_ALT + ' × ' + BATCH_T + ' t = ' + (N_ALT * BATCH_T) + ' t');
    a.text('chm1-cb-r1', N_CAMP + ' × ' + BATCH_T + ' t = ' + (N_CAMP * BATCH_T) + ' t');
    if (k === 1 && !a.instant) { a.send('chm1-cb-in', 'chm1-cb-rx', 'kg/h'); a.later(700, function () { a.send('chm1-cb-rx', 'chm1-cb-out', 'kg/h', 'ok'); }); }
    if (k === 7) a.flash('chm1-cb-r1');
  };
  S.push({
    level: 'core', id: 'chm-continuous-batch', title: '連続プラントとバッチプラント', pillar: '運転', file: 'continuous-batch.md',
    tag: '連続プラントは<b>定常状態で止まらず</b>運転し、バッチプラントは<b>サイクル</b>を繰り返し、洗浄を見込んで計画します。',
    code: cbL.join('\n'),
    html: cbHtml,
    steps: CHM.steps([
      { line: cbAt('# 連続プラントとバッチプラント', '製品の流れ方がプラントの運転方法を決める', '# 連続'),
        say: '製品がプラントをどう流れるかで、プラントの運転方法が決まります。まず<b>連続</b>プラントです。', wait: 3200 },
      { line: cbAt('- 原料が止まらずに流れ込み、流れ出る。24 時間'),
        say: '原料が流れ込み、製品が<b>止まらずに</b>流れ出ます。24 時間です。クラッカーのような大型の汎用品プラントはこの方式です。' },
      { line: cbAt('- 定常状態:温度、圧力、流量が一定に保たれる', '- 止めるのは数年ごとの計画的な定期修理だけ'),
        say: '目標は<b>定常状態</b>:温度、圧力、流量が一定であること。プラントが止まるのは数年ごとの計画的な<b>定期修理</b>だけです。', wait: 4000 },
      { line: cbAt('# バッチ', '- 反応器に仕込み、反応させ、抜き出し、洗浄し、繰り返す', '- 仕込み 1 h、昇温 1 h、反応 5 h、冷却 1 h、抜き出し 1 h'),
        say: '<b>バッチ</b>プラントは反応器に仕込み、反応させ、抜き出します。ここでは工程に <b>9 時間</b>かかり、そのうち反応そのものは 5 時間だけです。', wait: 4200 },
      { line: cbAt('- 完全洗浄 3 h → 12 h ごとに 1 バッチ'),
        say: 'その後、反応器を 3 時間<b>洗浄</b>する必要があるので、<b>サイクルタイム</b>は 1 バッチ 12 時間です。' },
      { line: cbAt('- 週 168 h ÷ 12 h = 14 バッチ × 2 t = 28 t'),
        say: '1 週間は 168 時間:2 t の<b>バッチが 14 回</b>、製品は <b>28 t</b> です。' },
      { line: cbAt('# キャンペーン', '- 製品切り替えには完全洗浄が必要。同じ製品ならすすぎ 1 h だけ'),
        say: '機能性化学品のプラントは 1 つの反応器で多くの製品を作ります。<b>完全洗浄</b>が必要なのは製品が変わるときだけで、同じ製品ならすすぎ 1 時間で済みます。', wait: 4200 },
      { line: cbAt('- 4 バッチのキャンペーン:9 + 1 + 9 + 1 + 9 + 1 + 9 + 3 = 42 h', '- 168 ÷ 42 = 4 キャンペーン = 16 バッチ = 週 32 t'),
        say: '同じ製品を 4 バッチ続ける<b>キャンペーン</b>を組み、その後に洗浄します。同じ反応器、同じ週で <b>16 バッチ、32 t</b>、14% 増です。', wait: 4400 },
      { line: cbAt('# キーワード', '- 定常状態、定期修理、サイクルタイム、キャンペーン'),
        say: 'トレードオフ:キャンペーンを長くすると生産量は増えますが、製品ごとの在庫も増えます。計画担当者は毎週その両方のバランスを取ります。', wait: 3800 },
      { say: '<b>連続プラントは止まるのを嫌い、バッチプラントは時計で動きます。</b>データ、システム、KPI が違うのも同じ理由です。', wait: 3400 }
    ], cbPaint)
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'chm-value-chain': {
      facts: [
        ['原料', 'プラントが変換する原料:ナフサ、エタン、天然ガス、塩、鉱物'],
        ['クラッカー', '炭化水素をエチレン、プロピレンなどの基礎化学品に分解する分解炉のプラント'],
        ['基礎化学品', 'エチレン、プロピレン、ベンゼン、塩素など、大量に作られる基礎原料'],
        ['川下', '最終顧客に近い側。川上は原料に近い側'],
        ['コンビナート', '多くのプラントがパイプライン、ユーティリティ、副産物を共有する拠点']
      ],
      pitfalls: [
        '「化学業界」を 1 つのビジネスとして扱うこと:クラッカーと塗料メーカーでは顧客もコストもリスクも違う。',
        '1 つのプラントだけを見ること:統合拠点では、1 つの装置を止めると隣の装置が原料不足や過剰になることがある。',
        '各段階でどれだけのノウハウとサービスが加わるかを考えずに、チェーン全体で kg 単価を比べること。'
      ],
      uses: [
        'システムやユースケースを提案する前に、顧客がチェーンのどこにいるかを整理する。',
        '原料価格の変化が、汎用品メーカーには数週間で、機能性化学品メーカーにはずっと後で効く理由を説明する。'
      ],
      interview: [
        { q: '化学プラントはなぜ統合拠点に集まるのですか?', a: 'パイプラインで基礎化学品を安く安全に運べ、蒸気などのユーティリティを共有でき、あるプラントの副産物が別のプラントの原料になるので、個別のプラントより拠点全体が安くなるからです。' },
        { q: '化学で「川下」とはどういう意味ですか?', a: 'チェーンを最終顧客の方へ進んだ側のことです。例えば、エチレンからポリエチレン、さらに包装フィルムへ。' }
      ]
    },
    'chm-commodity-specialty': {
      facts: [
        ['スプレッド', '単位あたりの製品価格から原料コストを引いたもの。汎用品の主な利益の源'],
        ['コストカーブ', 'すべてのプラントを現金コスト順に並べたもの。限界プラントが価格の下限を決める'],
        ['使用価値', '製造コストではなく、顧客のプロセスにとって製品が持つ価値'],
        ['処方', '塗料や接着剤のように、ある機能を果たすよう設計された原料の配合'],
        ['顧客の採用承認', '新しい材料を自社製品に使う前に顧客が行う試験']
      ],
      pitfalls: [
        '好調な 1 年だけで汎用品事業を判断すること:スプレッドは循環し、新設能力で半減することもある。',
        '機能性化学品をコストに上乗せして値付けし、生み出す価値を取り逃がすこと。',
        '機能性化学品の利益が、研究開発や技術サービスの人員という実コストを賄っていることを忘れること。'
      ],
      uses: [
        'KPI の選び方:汎用品の事業ならトンあたりコストと稼働率、機能性化学品の事業なら新製品売上と受注率。',
        'AI ユースケースの規模感:収率 1% の改善が最も効くのは、量が膨大で利益率が薄いところ。'
      ],
      interview: [
        { q: '利益率 10% の汎用品プラントで、スプレッドが半分になりました。何が起こりますか?', a: 'スプレッドが縮んでも加工費は残るので、利益はマイナスになりえます。プラントはコストを下げるか、コストカーブ上のより良い位置で運転するか、減産しなければなりません。' },
        { q: '機能性化学品が kg あたり 10 倍の価格をつけられるのはなぜですか?', a: '提供する性能で価格が決まり、ノウハウ、用途開発支援、顧客の採用承認に守られていて、置き換えにくいからです。' }
      ]
    },
    'chm-continuous-batch': {
      facts: [
        ['定常状態', 'プロセス値が時間とともに一定に保たれている状態。連続プラントの通常の目標'],
        ['定期修理', '点検と保全のための計画的な全面停止。通常は数年ごと'],
        ['サイクルタイム', 'あるバッチの開始から次のバッチの開始までの時間。洗浄を含む'],
        ['キャンペーン', '完全洗浄を減らすために、同じ製品のバッチを続けて作ること'],
        ['段取り替え', '設備をある製品から別の製品に切り替える作業']
      ],
      pitfalls: [
        '反応時間だけを能力として数えること:仕込み、昇温、冷却、洗浄のほうが長いことも多い。',
        'キャンペーンを長くしすぎて、製品ごとの在庫が積み上がり、ほかの注文が待たされること。',
        '連続プラントを頻繁に再起動すること:スタートアップとシャットダウンは規格外品を生み、安全リスクを高める。'
      ],
      uses: [
        '洗浄や昇温の工程を短くして、バッチプラントの隠れた能力を見つける。',
        '拠点全体と顧客が何か月も前に日程を知れるよう、定期修理を計画する。'
      ],
      interview: [
        { q: '1 バッチが 9 h、洗浄が 3 h です。1 週間に何バッチ入りますか?', a: '168 ÷ 12 = 14 バッチ。4 バッチのキャンペーンで、同じ製品の間はすすぎ 1 h にすれば 16 バッチ入ります。' },
        { q: '連続プラントが停止を避けるのはなぜですか?', a: 'スタートアップとシャットダウンは規格外品を生み、設備に負荷をかけ、安全上最も危険な時間であり、失った時間は取り戻せないからです。' }
      ]
    }
  });
})();
