/* Smart Cities track: Foundations lessons (level 'core').
 * What a smart city is (and is not), who pays for it, the value chain of players, and a project that pays back.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; every notes line has a fixed key and steps find
 * their lines by key with `N.at('key')` (throws if a key is missing), so the Japanese copy stays aligned.
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest; wires() draws
 * exactly the listed wires), so a deep link or a jump lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * Sentences with numbers use f('text {0}', value), so each sentence is one string to translate.
 * People, cities, companies and figures are fictional examples; prices are example prices.
 * CSS: core.css (shared kit classes smc-, this level's ids smc1-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  /* ---------- kit (the same block opens every level file) ---------- */
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var f = function (s) { var v = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return v[+k + 1]; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var num = function (v, d) { var s = (d ? v.toFixed(d) : String(Math.round(v))); return s.replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (html, cls) { return '<div class="smc-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; };
  var moral = function (id, text) { return I(id, 0, 402, '<span>' + text + '</span>', { w: 800, cls: 'moral smc-moral hidden' }); };
  var side = function (id) { return I(id, 508, 16, '', { w: 274, cls: 'card gray smc-side hidden' }); };
  var box = function (id, x, y, w, h, html, t) { return I(id, x, y, html, { w: w, h: h, cls: 'smc-box ' + (t || 'gray') + ' hidden' }); };
  var tag = function (id, x, y, w, html, t) { return I(id, x, y, html, { w: w, cls: 'smc-tag ' + (t || 'gray') + ' hidden' }); };
  var bt = function (b, s) { return '<b>' + b + '</b>' + (s ? '<small>' + s + '</small>' : ''); };
  /* notes panel: rows of [key, text]; N.code for the panel, N.at('k1', 'k2') -> [line indexes] */
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0) throw new Error('smart-cities ' + name + ': notes key not found: ' + arguments[k]);
          out.push(i);
        }
        return out;
      }
    };
  };
  /* show exactly the ids in `on` (space separated) among `all` */
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };
  /* draw exactly the wires in `on` among `all` */
  var wires = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
  };
  /* add class c to exactly the ids in `on` among `all` */
  var mark = function (a, all, on, c) {
    var keep = {};
    on.forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
  };
  var sideSet = function (a, id, title, lines) { a.text(id, hd(title) + lines.map(function (l) { return li(l); }).join('')); };

  var S = [];

  /* ======================= 1. What a smart city is (and is not) ======================= */
  /* two pilots in Aokawa City (fictional): [sensors, cost ¥ million, users] */
  var WA = { sens: 2000, cost: 180, users: 12 }, WB = { sens: 40, cost: 15, users: 9000 };
  var WA_PER = WA.cost * 1e6 / WA.users, WB_PER = Math.round(WB.cost * 1e6 / WB.users);
  if (WA_PER !== 15000000 || WB_PER !== 1667 || WA.sens / WB.sens !== 50) throw new Error('sc-what-is: data');
  var wi = notes('sc-what-is', [
    ['h1', '# スマートシティとは'],
    ['d1', 'データとつながる技術を使い'],
    ['d2', '公共サービスをより良く運営する都市'],
    ['d3', '住民にとっての成果で評価される'],
    ['b1', ''],
    ['h2', '# スマートシティでないもの'],
    ['n1', 'センサーの数でも、ショーケース地区でもない'],
    ['n2', '1社のベンダーの基盤でもない'],
    ['n3', 'サービスの担当部署がない技術プロジェクトでもない'],
    ['b2', ''],
    ['h3', '# 青川市（架空）・2つの実証'],
    ['pa', f('実証A：センサー{0}台、サービス担当なし', num(WA.sens))],
    ['pb', f('実証B：課題は1つ、センサー{0}台、バス担当チーム', WB.sens)],
    ['b3', ''],
    ['h4', '# 4つの層、上から読む'],
    ['l1', '課題 → サービス → データ → 機器'],
    ['b4', ''],
    ['h5', '# まとめ'],
    ['t1', '機器ではなく、住民の課題から始める']
  ]);
  var WI_CH = ids('smc1-wi-c', 3), WI_NO = ids('smc1-wi-n', 3), WI_LY = ids('smc1-wi-l', 4);
  var WI_W = ['smc1-wi-wd', 'smc1-wi-wu'];
  var WI_ALL = WI_CH.concat(WI_NO, WI_LY, ['smc1-wi-a', 'smc1-wi-b', 'smc1-wi-ka', 'smc1-wi-kb', 'smc1-wi-ld', 'smc1-wi-lu', 'smc1-wi-side', 'smc1-wi-moral']);
  var WI_LT = [['課題', '住民が困っていること', 'red'], ['サービス', '住民にとって何が変わるか', 'amber'],
    ['データ', '知る必要があること', 'blue'], ['機器', 'センサー、カメラ、メーター', 'purple']];
  var WI_LB = ['バスが遅れ、待ち時間がわからない', '停留所とアプリでのリアルタイム到着時刻', '15秒ごとのバスのGPS位置',
    f('バスのGPS端末{0}台', WB.sens)];
  var wiCard = function (k, d, title, outcome) {
    return hd(title) + '<div class="field"><i>センサー</i><b>' + num(d.sens) + '</b></div>' +
      '<div class="field"><i>費用</i><b>' + f('¥{0}M', d.cost) + '</b></div>' + '<div class="field"><i>サービス担当</i><b>' + outcome + '</b></div>';
  };
  var wiLayers = function (a, filled) {
    WI_LT.forEach(function (r, k) { a.text('smc1-wi-l' + k, bt(r[0], filled ? WI_LB[k] : r[1])); });
  };
  S.push({
    level: 'core', id: 'sc-what-is', title: 'スマートシティとは何か（何でないか）', pillar: '基礎', file: 'what-is.md',
    tag: 'スマートシティはセンサーの山ではありません。データで<b>住民の課題を解決</b>し、それを示せる都市です。',
    code: wi.code,
    html: svg(wire('smc1-wi-wd', 'M 40 70 L 40 344', {}) + wire('smc1-wi-wu', 'M 470 344 L 470 70', { cls: 'smc-red' })) +
      I('smc1-wi-c0', 20, 20, 'データ', { w: 140, cls: 'smc-tag blue hidden' }) +
      I('smc1-wi-c1', 175, 20, 'サービス', { w: 140, cls: 'smc-tag amber hidden' }) +
      I('smc1-wi-c2', 330, 20, '成果', { w: 140, cls: 'smc-tag green hidden' }) +
      tag('smc1-wi-n0', 20, 300, 150, '✕ センサーの数', 'red') +
      tag('smc1-wi-n1', 175, 300, 150, '✕ 1社のベンダー', 'red') +
      tag('smc1-wi-n2', 330, 300, 150, '✕ 担当なし', 'red') +
      I('smc1-wi-a', 20, 70, wiCard(0, WA, '実証A・市内全域のセンサー', 'なし'), { w: 225, cls: 'card gray smc-card hidden' }) +
      I('smc1-wi-b', 258, 70, wiCard(1, WB, '実証B・遅れるバス', 'バス担当チーム'), { w: 225, cls: 'card gray smc-card hidden' }) +
      tag('smc1-wi-ka', 20, 236, 225, f('ダッシュボード利用者は月{0}人', WA.users), 'red') +
      tag('smc1-wi-kb', 258, 236, 225, f('毎日{0}人の乗客が利用', num(WB.users)), 'green') +
      WI_LT.map(function (r, k) { return box('smc1-wi-l' + k, 60, 70 + k * 70, 390, 58, '', r[2]); }).join('') +
      I('smc1-wi-ld', 50, 350, '課題起点：上から下へ読む', { w: 200, cls: 'smc-cap hidden' }) +
      I('smc1-wi-lu', 260, 350, '技術起点：下から積み上げ、データで止まる', { w: 220, cls: 'smc-cap smc-r hidden' }) +
      side('smc1-wi-side') +
      moral('smc1-wi-moral', '機器ではなく、住民の課題から始める'),
    steps: [
      { line: wi.at('h1', 'd1', 'd2', 'd3'), say: '<b>スマートシティ</b>は、データとつながる技術で公共サービスをより良く運営し、住民にとって何が変わったかで評価されます。', run: function (a) {
        sideSet(a, 'smc1-wi-side', '3つの要素', ['<b>データ</b>：センサー、システム、人から。', '<b>サービス</b>：バス、街路灯、ごみ、警報。',
          '<b>成果</b>：待ち時間の短縮、安全な道路、コスト削減。']);
        paint(a, WI_ALL, WI_CH.join(' ') + ' smc1-wi-side'); wires(a, WI_W, '');
        a.flash(WI_CH.join(' '));
      }, wait: 3800 },
      { line: wi.at('h2', 'n1', 'n2', 'n3'), say: 'センサーの数でも、ショーケース地区でも、1社のベンダーの基盤でも<b>ありません</b>。それらは手段であって、目的ではありません。', run: function (a) {
        sideSet(a, 'smc1-wi-side', 'よくある落とし穴', ['成果ではなく機器の数を数える。', '1社から「スマートシティ一式」を丸ごと買う。',
          'サービスを担う部署がなく、IT部門だけで進める。']);
        paint(a, WI_ALL, WI_CH.join(' ') + ' ' + WI_NO.join(' ') + ' smc1-wi-side'); wires(a, WI_W, '');
      }, wait: 3800 },
      { line: wi.at('h3', 'pa'), say: f('青川市（架空）は2つの実証を行いました。実証Aは{1}百万円をかけて市内に<b>{0}</b>台のセンサーを設置しました。', num(WA.sens), WA.cost), run: function (a) {
        sideSet(a, 'smc1-wi-side', '実証A', ['大気、騒音、人流、駐車のセンサーをあちこちに。', 'すべてのデータが1つのダッシュボードへ。',
          'どの部署も求めておらず、それを使うサービスもない。']);
        paint(a, WI_ALL, 'smc1-wi-a smc1-wi-side'); wires(a, WI_W, '');
      }, wait: 3600 },
      { line: wi.at('pa'), say: f('1年後、ダッシュボード利用者は月<b>{0}</b>人。利用者1人あたり¥{1}の支出です。データは多いのに、サービスがありません。', WA.users, num(WA_PER)), run: function (a) {
        sideSet(a, 'smc1-wi-side', 'サービスのないデータ', ['誰の日常業務も変わらず、誰も見なかった。', 'センサーはずれ、電池は切れ、誰も直さない。',
          '予算査定で、実証は成果を示せない。']);
        paint(a, WI_ALL, 'smc1-wi-a smc1-wi-ka smc1-wi-side'); wires(a, WI_W, '');
        a.flash('smc1-wi-ka');
      }, wait: 3800 },
      { line: wi.at('pb'), say: f('実証Bは1つの苦情から始まりました。<b>バスが遅れ、待ち時間がわからない</b>。必要なGPS端末は{0}台だけでした。', WB.sens), run: function (a) {
        sideSet(a, 'smc1-wi-side', '実証B', ['担当：市のバス担当チーム。', '問いは1つ：「バスはいつ来る？」',
          f('費用：{0}百万円、実証Aより機器が{1}分の1。', WB.cost, WA.sens / WB.sens)]);
        paint(a, WI_ALL, 'smc1-wi-a smc1-wi-ka smc1-wi-b smc1-wi-side'); wires(a, WI_W, '');
      }, wait: 3800 },
      { line: wi.at('pb'), say: f('結果：毎日<b>{0}</b>人の乗客が到着時刻を確認し、1人あたり約¥{1}。小さく、担当がいて、使われています。', num(WB.users), num(WB_PER)), run: function (a) {
        sideSet(a, 'smc1-wi-side', '成功した理由', ['日々のニーズを持つ担当者が明確。', '住民に見える変化。',
          '報告できる数字：利用者数と待ち時間の短縮。']);
        paint(a, WI_ALL, 'smc1-wi-a smc1-wi-ka smc1-wi-b smc1-wi-kb smc1-wi-side'); wires(a, WI_W, '');
        a.flash('smc1-wi-kb');
      }, wait: 3800 },
      { line: wi.at('h4', 'l1'), say: '4つの層で考えます。良いプロジェクトは課題から<b>下へ</b>読み、失敗するものは機器から<b>上へ</b>積み上げてデータで止まります。', run: function (a) {
        wiLayers(a, false);
        sideSet(a, 'smc1-wi-side', '4つの層', ['<b>課題</b>が<b>サービス</b>を決める。', 'サービスが必要な<b>データ</b>を決める。',
          'それから<b>機器</b>を選ぶ。たいてい一番安い部分。']);
        paint(a, WI_ALL, WI_LY.join(' ') + ' smc1-wi-ld smc1-wi-lu smc1-wi-side'); wires(a, WI_W, WI_W.join(' '));
      }, wait: 4000 },
      { line: wi.at('l1'), say: '実証Bを層ごとに見ると、実際の課題、乗客に見えるサービス、最小限のデータ、少数の安い機器です。', run: function (a) {
        wiLayers(a, true);
        sideSet(a, 'smc1-wi-side', '実証B、上から読む', ['各層が1つ上の層に答える。', '「念のため」に集めるものはない。',
          'データが少なければプライバシーのリスクも小さい。']);
        paint(a, WI_ALL, WI_LY.join(' ') + ' smc1-wi-ld smc1-wi-side'); wires(a, WI_W, 'smc1-wi-wd');
        a.flash(WI_LY.join(' '));
      }, wait: 4000 },
      { line: wi.at('h5', 't1'), say: 'まとめ：スマートシティは住民の課題とサービスの担当者から始まります。技術は最後です。', run: function (a) {
        wiLayers(a, true);
        sideSet(a, 'smc1-wi-side', '最初に問う', ['誰の課題か？', '誰がサービスを担うか？', 'うまくいったとどうわかるか？']);
        paint(a, WI_ALL, WI_LY.join(' ') + ' smc1-wi-ld smc1-wi-side smc1-wi-moral'); wires(a, WI_W, 'smc1-wi-wd');
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. Who pays: budgets, PPPs and grants ======================= */
  /* Aokawa smart bus-stop programme, ¥ million per year, years 1-5 */
  var WP_CAPEX = [120, 40, 0, 0, 0], WP_OPEX = [10, 25, 30, 30, 30];
  var WP_GRANT = [60, 20, 0, 0, 0], WP_PART = [30, 10, 8, 8, 8], WP_CITY = [40, 35, 22, 22, 22];
  var WP_COST = WP_CAPEX.map(function (c, k) { return c + WP_OPEX[k]; });
  WP_COST.forEach(function (c, k) { if (WP_GRANT[k] + WP_PART[k] + WP_CITY[k] !== c) throw new Error('sc-who-pays: year ' + (k + 1)); });
  var WP_T = { cost: sum(WP_COST), grant: sum(WP_GRANT), part: sum(WP_PART), city: sum(WP_CITY), capex: sum(WP_CAPEX) };
  var WP_PCT = function (v) { return Math.round(100 * v / WP_T.cost); };
  var WP_LATE = WP_OPEX[4] * 8;   /* running cost years 3-10 */
  if (WP_T.cost !== 285 || WP_T.grant !== 80 || WP_T.part !== 64 || WP_T.city !== 141 || WP_PCT(WP_T.grant) !== 28 || WP_PCT(WP_T.part) !== 22 ||
    WP_PCT(WP_T.city) !== 49 || WP_T.capex !== 160 || WP_LATE !== 240) throw new Error('sc-who-pays: data');
  var wp = notes('sc-who-pays', [
    ['h1', '# スマートシティの費用は誰が払うか'],
    ['s1', '市の予算：税金、毎年の予算を通じて'],
    ['s2', '国の交付金：整備費、条件付き'],
    ['s3', '民間パートナー（PPP）：見返りを求めて投資'],
    ['s4', '利用者と料金：駐車場、広告、データサービス'],
    ['b1', ''],
    ['h2', '# 青川市のスマートバス停・百万円'],
    ['c1', f('整備（設備投資）{0}・運営（運営費）{1}/年', WP_T.capex, WP_OPEX[4])],
    ['c2', f('5年間の費用 {0}', WP_T.cost)],
    ['f1', f('交付金 {0}・パートナー {1}・市 {2}', WP_T.grant, WP_T.part, WP_T.city)],
    ['b2', ''],
    ['h3', '# 交付金の崖'],
    ['g1', '交付金は終わるが、運営費は終わらない'],
    ['g2', f('3〜10年目の運営費：{0}', WP_LATE)],
    ['b3', ''],
    ['h4', '# まとめ'],
    ['t1', '立ち上げだけでなく、運営費の財源を確保する']
  ]);
  var WP_PX = 2, WP_BASE = 360, WP_X0 = 60, WP_BW = 62, WP_GAP = 86;
  var WP_SRC = [['g', WP_GRANT, 'purple'], ['p', WP_PART, 'blue'], ['c', WP_CITY, 'amber']];
  var WP_BARS = [];
  var wpHtml = '';
  WP_COST.forEach(function (c, k) {
    var x = WP_X0 + k * WP_GAP, y = WP_BASE;
    wpHtml += I('smc1-wp-o' + k, x, WP_BASE - c * WP_PX, '<span>' + c + '</span>', { w: WP_BW, h: c * WP_PX, cls: 'smc-out hidden' });
    WP_SRC.forEach(function (s) {
      var v = s[1][k];
      if (!v) return;
      y -= v * WP_PX;
      WP_BARS.push('smc1-wp-' + s[0] + k);
      wpHtml += I('smc1-wp-' + s[0] + k, x, y, '<span>' + v + '</span>', { w: WP_BW, h: v * WP_PX, cls: 'smc-seg ' + s[2] + ' hidden' });
    });
    wpHtml += I('smc1-wp-y' + k, x, WP_BASE + 6, f('{0}年目', k + 1), { w: WP_BW, cls: 'smc-cap smc-c hidden' });
  });
  var WP_O = ids('smc1-wp-o', 5), WP_Y = ids('smc1-wp-y', 5);
  var segs = function (p) { return WP_BARS.filter(function (b) { return b.indexOf('smc1-wp-' + p) === 0; }); };
  var WP_ALL = WP_O.concat(WP_Y, WP_BARS, ['smc1-wp-axis', 'smc1-wp-lg', 'smc1-wp-tot', 'smc1-wp-cliff', 'smc1-wp-side', 'smc1-wp-moral']);
  var WP_AX = 'smc1-wp-axis ' + WP_Y.join(' ');
  S.push({
    level: 'core', id: 'sc-who-pays', title: '誰が払うか：予算、PPP、交付金', pillar: 'ビジネス', file: 'who-pays.md',
    tag: '交付金が払うのは<b>整備</b>、その後毎年<b>運営</b>を払うのは市です。始める前に両方を計画しましょう。',
    code: wp.code,
    html:
      I('smc1-wp-axis', 40, WP_BASE, '', { w: 450, h: 2, cls: 'smc-axis hidden' }) + wpHtml +
      I('smc1-wp-lg', 20, 8, '<i class="smc-sw purple"></i>交付金 <i class="smc-sw blue"></i>パートナー（PPP） <i class="smc-sw amber"></i>市の予算', { w: 470, cls: 'smc-cap hidden' }) +
      tag('smc1-wp-tot', 20, 40, 470, f('5年間：交付金{0}%・パートナー{1}%・市{2}%', WP_PCT(WP_T.grant), WP_PCT(WP_T.part), WP_PCT(WP_T.city)), 'gray') +
      I('smc1-wp-cliff', 228, 200, f('交付金の後：市が毎年{0}を負担', WP_CITY[4]), { w: 250, h: 50, cls: 'smc-alert hidden' }) +
      side('smc1-wp-side') +
      moral('smc1-wp-moral', '立ち上げだけでなく、運営費の財源を確保する'),
    steps: [
      { line: wp.at('h1', 's1', 's2', 's3', 's4'), say: '市のプロジェクトは4つの財布から払われます。<b>市の予算</b>、<b>国の交付金</b>、<b>民間パートナー</b>、そして<b>利用料</b>です。', run: function (a) {
        sideSet(a, 'smc1-wp-side', '4つの財布', ['<b>予算</b>：年に1度、議会が決める。', '<b>交付金</b>：国の省庁から、決まった目的に。',
          '<b>PPP</b>：企業が投資し、長期契約で収益を得る。', '<b>料金</b>：費用に比べるとたいてい小さい。']);
        paint(a, WP_ALL, WP_AX + ' smc1-wp-side');
      }, wait: 4000 },
      { line: wp.at('h2', 'c1', 'c2'), say: f('青川市のスマートバス停は、整備に{0}百万円、運営に年{1}百万円かかります。5年間で<b>{2}百万円</b>です。', WP_T.capex, WP_OPEX[4], WP_T.cost), run: function (a) {
        sideSet(a, 'smc1-wp-side', '設備投資と運営費', ['<b>設備投資</b>：表示板、センサー、設置、ソフト開発。', '<b>運営費</b>：通信、クラウド、修理、人員、ライセンス。',
          '整備費は最初に集中し、運営費は残り続ける。']);
        paint(a, WP_ALL, WP_AX + ' ' + WP_O.join(' ') + ' smc1-wp-side');
      }, wait: 3800 },
      { line: wp.at('s2', 'f1'), say: f('国の<b>交付金</b>が整備費の半分を負担します。1年目と2年目で{0}百万円、その後はゼロです。', WP_T.grant), run: function (a) {
        sideSet(a, 'smc1-wp-side', '交付金', ['たいてい整備に使え、運営には使えない。', 'ルール付き：目的、スケジュール、報告、監査。',
          '市は通常、自己負担分を出す必要がある。']);
        paint(a, WP_ALL, WP_AX + ' ' + WP_O.join(' ') + ' ' + segs('g').join(' ') + ' smc1-wp-lg smc1-wp-side');
        a.flash(segs('g').join(' '));
      }, wait: 3800 },
      { line: wp.at('s3', 'f1'), say: f('<b>民間パートナー</b>は、バス停の表示板で広告を売る見返りに、整備費の4分の1と年{0}百万円を負担します。', WP_PART[4]), run: function (a) {
        sideSet(a, 'smc1-wp-side', '官民連携', ['パートナーは資産から稼げるから投資する（広告、料金、データサービス）。', '長期契約でリスクを分担する：広告収入が落ちたら誰が払う？',
          '日本にはこの種の契約のためのPFIの制度がある。']);
        paint(a, WP_ALL, WP_AX + ' ' + WP_O.join(' ') + ' ' + segs('g').concat(segs('p')).join(' ') + ' smc1-wp-lg smc1-wp-side');
        a.flash(segs('p').join(' '));
      }, wait: 4000 },
      { line: wp.at('s1', 'f1'), say: f('<b>市の予算</b>が残りを埋めます。5年間で{0}百万円です。', WP_T.city), run: function (a) {
        sideSet(a, 'smc1-wp-side', '市の予算', ['学校、道路、福祉と予算を取り合う。', '1年ずつ承認されるため、複数年の計画には政治的な支持が必要。',
          '地方債で整備費をまかなう方法もある。']);
        paint(a, WP_ALL, WP_AX + ' ' + WP_BARS.join(' ') + ' smc1-wp-lg smc1-wp-side');
        a.flash(segs('c').join(' '));
      }, wait: 3800 },
      { line: wp.at('f1'), say: f('5年間で見ると、市はなお<b>{0}%</b>を負担します。報道発表の見出しになる交付金は{1}%にすぎません。', WP_PCT(WP_T.city), WP_PCT(WP_T.grant)), run: function (a) {
        sideSet(a, 'smc1-wp-side', '期間全体を読む', ['「交付金で半分」のプロジェクトは、全期間で見れば半分にはならない。', '市の負担を年ごとに必ず示す。']);
        paint(a, WP_ALL, WP_AX + ' ' + WP_BARS.join(' ') + ' smc1-wp-lg smc1-wp-tot smc1-wp-side');
      }, wait: 3800 },
      { line: wp.at('h3', 'g1', 'g2'), say: f('3年目から交付金はなくなり、市が<b>毎年</b>{0}百万円を払います。3〜10年目の費用は{1}百万円で、整備費より大きくなります。', WP_CITY[4], WP_LATE), run: function (a) {
        sideSet(a, 'smc1-wp-side', '交付金の崖', ['多くの実証がここで止まる：交付金で作り、運営費が予算に載ると停止。',
          f('8年間の運営費（{0}）は整備費（{1}）より大きい。', WP_LATE, WP_T.capex)]);
        paint(a, WP_ALL, WP_AX + ' ' + WP_BARS.join(' ') + ' smc1-wp-lg smc1-wp-cliff smc1-wp-side');
        a.flash('smc1-wp-cliff');
      }, wait: 4200 },
      { line: wp.at('s4', 'g1'), say: '抜け道：運営費をまかなう削減効果、近隣自治体との共同利用、パートナー収入、そして整備<b>前</b>に合意した予算項目です。', run: function (a) {
        sideSet(a, 'smc1-wp-side', '長期の財源', ['お金を節約できるプロジェクトを選ぶ（照明、エネルギー、ルート）。', '基盤と人員を近隣自治体と共有する。',
          '交付金を申請する前に、運営予算を計画に書く。']);
        paint(a, WP_ALL, WP_AX + ' ' + WP_BARS.join(' ') + ' smc1-wp-lg smc1-wp-cliff smc1-wp-side');
      }, wait: 4000 },
      { line: wp.at('h4', 't1'), say: 'まとめ：交付金は始まりであってビジネスモデルではありません。6年目に誰が<b>運営</b>費を払うかを計画しましょう。', run: function (a) {
        sideSet(a, 'smc1-wp-side', '契約する前に', ['5年間と10年間の費用、年ごと。', '各項目を誰が払うか、文書で。', 'パートナーが撤退したらどうなるか。']);
        paint(a, WP_ALL, WP_AX + ' ' + WP_BARS.join(' ') + ' smc1-wp-lg smc1-wp-tot smc1-wp-side smc1-wp-moral');
      }, wait: 4000 }
    ]
  });

  /* ======================= 3. The value chain ======================= */
  /* a ¥100 million contract, split by who receives the money: [label, ¥ million, tone] */
  var VC_SPLIT = [['機器', 25, 'purple'], ['通信', 10, 'blue'], ['基盤', 20, 'green'], ['アプリ', 15, 'amber'], ['統合とPM', 30, 'red']];
  var VC_TOT = sum(VC_SPLIT.map(function (r) { return r[1]; }));
  if (VC_TOT !== 100 || VC_SPLIT[4][1] !== 30) throw new Error('sc-value-chain: data');
  var vc = notes('sc-value-chain', [
    ['h1', '# スマートシティ事業の関係者'],
    ['p1', '機器メーカー：センサー、カメラ、メーター'],
    ['p2', '通信事業者：モバイル、LPWA、光回線'],
    ['p3', '基盤事業者：都市のデータハブ'],
    ['p4', 'アプリ・サービス事業者'],
    ['p5', 'システムインテグレーター（SI）：構築し、つなぐ'],
    ['p6', 'データ保有者：交通、電力・ガス、店舗'],
    ['b1', ''],
    ['h2', '# 2つの流れ'],
    ['fd', 'データは機器から住民へ上に流れる'],
    ['fm', 'お金は市から供給者へ下に流れる'],
    ['b2', ''],
    ['h3', '# 1億円の契約（例）'],
    ['sp', '機器25・通信10・基盤20・アプリ15・SI 30'],
    ['b3', ''],
    ['h4', '# まとめ'],
    ['t1', '市は成果を買い、データの権利を手元に残す']
  ]);
  var VC_N = [['機器', 'センサー・カメラ', 'purple'], ['通信', 'モバイル・LPWA', 'blue'], ['基盤', 'データハブ', 'green'],
    ['アプリ', 'サービス', 'amber'], ['住民', 'と事業者', 'gray']];
  var VC_B = ids('smc1-vc-n', 5);
  var VC_DW = ids('smc1-vc-d', 4);
  var VC_MW = ['smc1-vc-m0', 'smc1-vc-m1'];
  var VC_SB = ids('smc1-vc-s', 5);
  var VC_ALL = VC_B.concat(VC_SB, ['smc1-vc-city', 'smc1-vc-si', 'smc1-vc-dh', 'smc1-vc-ld', 'smc1-vc-lm', 'smc1-vc-sc', 'smc1-vc-side', 'smc1-vc-moral']);
  var VC_WALL = VC_DW.concat(VC_MW, ['smc1-vc-dx']);
  var vcSplit = '';
  (function () {
    var x = 20;
    VC_SPLIT.forEach(function (r, k) {
      var w = Math.round(r[1] * 4.6);
      vcSplit += I('smc1-vc-s' + k, x, 330, '<span>' + r[1] + '</span>', { w: w - 2, h: 34, cls: 'smc-seg smc-segh ' + r[2] + ' hidden' });
      x += w;
    });
  })();
  S.push({
    level: 'core', id: 'sc-value-chain', title: 'スマートシティのバリューチェーン', pillar: 'ビジネス', file: 'value-chain.md',
    tag: 'データは機器から住民へ<b>上に</b>流れ、お金は市からインテグレーターを通じて供給者へ<b>下に</b>流れます。',
    code: vc.code,
    html: svg(VC_DW.map(function (id, k) { return wire(id, 'M ' + (102 + k * 96) + ' 150 L ' + (114 + k * 96) + ' 150', { cls: 'smc-blue' }); }).join('') +
      wire('smc1-vc-m0', 'M 70 62 L 70 82', { cls: 'smc-amber' }) + wire('smc1-vc-m1', 'M 444 114 L 444 37 L 226 37', { cls: 'smc-amber' }) +
      wire('smc1-vc-dx', 'M 300 236 L 262 186', { cls: 'smc-blue dashed', marker: 'none' })) +
      I('smc1-vc-city', 20, 14, bt('市の各部署', '所有者で購入者'), { w: 200, h: 46, cls: 'smc-box red hidden' }) +
      VC_N.map(function (r, k) { return box('smc1-vc-n' + k, 18 + k * 96, 118, 84, 64, bt(r[0], r[1]), r[2]); }).join('') +
      I('smc1-vc-si', 18, 84, 'システムインテグレーター（SI）・全体を構築しつなぐ', { w: 372, cls: 'smc-band hidden' }) +
      box('smc1-vc-dh', 250, 236, 170, 50, bt('データ保有者', 'バス・電力・店舗'), 'blue') +
      I('smc1-vc-ld', 20, 196, '→ データは住民へ上に流れる', { w: 220, cls: 'smc-cap hidden' }) +
      I('smc1-vc-lm', 20, 236, '↓ お金は市から下へ。住民は税金を払う', { w: 220, cls: 'smc-cap hidden' }) +
      I('smc1-vc-sc', 20, 300, f('{0}百万円の契約の行き先', VC_TOT), { w: 470, cls: 'smc-cap hidden' }) + vcSplit +
      side('smc1-vc-side') +
      moral('smc1-vc-moral', '市は成果を買い、データの権利を手元に残す'),
    steps: [
      { line: vc.at('h1', 'p1'), say: '下から始めます。<b>機器メーカー</b>はセンサー、カメラ、スマートメーターを売ります。ハードウェアは一度きりの販売と予備品です。', run: function (a) {
        sideSet(a, 'smc1-vc-side', '機器メーカー', ['ハードウェアを販売、数年の保証付きが多い。', '利幅は薄く、製品は似通っている。', '買い手を囲い込むため「基盤」一式も売る会社が多い。']);
        paint(a, VC_ALL, 'smc1-vc-n0 smc1-vc-side'); wires(a, VC_WALL, '');
      }, wait: 3600 },
      { line: vc.at('p2', 'p3'), say: 'データには<b>通信</b>（モバイル、LPWA、光回線）と、データを保存してAPIで提供する<b>基盤</b>が必要です。', run: function (a) {
        sideSet(a, 'smc1-vc-side', '通信と基盤', ['<b>通信</b>：機器ごとの月額料金か自営網。', '<b>基盤</b>：年間ライセンスかクラウド料金。', 'どちらも供給者には<b>継続</b>収入、市には継続費用。']);
        paint(a, VC_ALL, 'smc1-vc-n0 smc1-vc-n1 smc1-vc-n2 smc1-vc-side'); wires(a, VC_WALL, 'smc1-vc-d0 smc1-vc-d1');
      }, wait: 3800 },
      { line: vc.at('p4', 'fd'), say: '<b>アプリとサービス</b>がデータを住民の使うものに変えます。バスの時刻、警報、壊れた街路灯の通報などです。', run: function (a) {
        sideSet(a, 'smc1-vc-side', 'アプリが人に届く', ['住民に見えるのはこの層だけ。', '地元の小さな会社やスタートアップが多い。', 'データはチェーンを上ってここに届く。']);
        paint(a, VC_ALL, VC_B.join(' ') + ' smc1-vc-ld smc1-vc-side'); wires(a, VC_WALL, VC_DW.join(' '));
        a.send('smc1-vc-n0', 'smc1-vc-n4', 'データ');
      }, wait: 3800 },
      { line: vc.at('p6', 'fd'), say: '役立つデータの多くは市のものではありません。バス事業者、電力・ガス会社、店舗です。<b>データ保有者</b>は合意した条件でのみ共有します。', run: function (a) {
        sideSet(a, 'smc1-vc-side', 'データ保有者', ['交通事業者、電力・ガス、通信会社、小売店。', '彼らは問う：見返りは何か、誰がデータを見られるのか？', '契約で目的、形式、料金を決める。']);
        paint(a, VC_ALL, VC_B.join(' ') + ' smc1-vc-ld smc1-vc-dh smc1-vc-side'); wires(a, VC_WALL, VC_DW.join(' ') + ' smc1-vc-dx');
      }, wait: 4000 },
      { line: vc.at('p5', 'fm'), say: '<b>市</b>が購入者です。通常は<b>システムインテグレーター</b>と1本の契約を結び、SIが他のすべてから調達します。', run: function (a) {
        sideSet(a, 'smc1-vc-side', '元請けとしてのSI', ['契約1本のほうが市は管理しやすい。', 'SIが機器、通信、アプリを下請けに出す。', '日本では大手SIerが元請けとして公共事業を率いることが多い。']);
        paint(a, VC_ALL, VC_B.join(' ') + ' smc1-vc-city smc1-vc-si smc1-vc-ld smc1-vc-lm smc1-vc-dh smc1-vc-side');
        wires(a, VC_WALL, VC_DW.join(' ') + ' smc1-vc-dx smc1-vc-m0');
      }, wait: 4000 },
      { line: vc.at('h2', 'fd', 'fm'), say: '2つの流れ。住民へ<b>上に流れるデータ</b>と、市の予算から<b>下に流れるお金</b>。その予算は住民の税金です。', run: function (a) {
        sideSet(a, 'smc1-vc-side', '両方の流れを追う', ['住民は払い（税金）、恩恵を受ける（サービス）。', '各供給者は1つ上の者から支払われる。', 'データの価値は上で生まれ、コストは下にある。']);
        paint(a, VC_ALL, VC_B.join(' ') + ' smc1-vc-city smc1-vc-si smc1-vc-ld smc1-vc-lm smc1-vc-dh smc1-vc-side');
        wires(a, VC_WALL, VC_DW.join(' ') + ' smc1-vc-dx ' + VC_MW.join(' '));
      }, wait: 3800 },
      { line: vc.at('h3', 'sp'), say: f('{0}百万円の契約（例）では、機器に{1}、SIは設計、統合、プロジェクト管理のために<b>{2}</b>を受け取ります。', VC_TOT, VC_SPLIT[0][1], VC_SPLIT[4][1]), run: function (a) {
        sideSet(a, 'smc1-vc-side', 'お金の行き先', ['統合とプロジェクト作業が最大の割合になりがち。', '機器は思われているより小さい部分。', '継続料金（通信、基盤）が毎年上乗せされる。']);
        paint(a, VC_ALL, VC_B.join(' ') + ' smc1-vc-city smc1-vc-si smc1-vc-sc ' + VC_SB.join(' ') + ' smc1-vc-side');
        wires(a, VC_WALL, VC_DW.join(' ') + ' ' + VC_MW.join(' '));
      }, wait: 4000 },
      { line: vc.at('p3', 't1'), say: 'リスク：契約で供給者にデータとAPIを渡すと、市は後から供給者を変えられません。それが<b>ロックイン</b>です。', run: function (a) {
        sideSet(a, 'smc1-vc-side', '市を守る', ['データは市のもの。オープンな形式で出力できる。', '公開され文書化されたAPIを契約条件に。', '可能なら基盤とアプリの契約を分ける。']);
        paint(a, VC_ALL, VC_B.join(' ') + ' smc1-vc-city smc1-vc-si smc1-vc-side');
        wires(a, VC_WALL, VC_DW.join(' ') + ' ' + VC_MW.join(' '));
        tone(a, 'smc1-vc-n2', 'red'); a.flash('smc1-vc-n2');
      }, wait: 4000 },
      { line: vc.at('h4', 't1'), say: 'まとめ：各層で誰が稼ぐかを知り、成果を買い、データの権利は市に残しましょう。', run: function (a) {
        tone(a, 'smc1-vc-n2', 'green');
        sideSet(a, 'smc1-vc-side', '覚えておく', ['一度きり：機器、統合。', '継続：通信、基盤、アプリ、修理。', 'データの権利：すべての契約に書く。']);
        paint(a, VC_ALL, VC_B.join(' ') + ' smc1-vc-city smc1-vc-si smc1-vc-dh smc1-vc-side smc1-vc-moral');
        wires(a, VC_WALL, VC_DW.join(' ') + ' smc1-vc-dx ' + VC_MW.join(' '));
      }, wait: 4000 }
    ]
  });
  /* the lock-in step recolours the platform box; every other step restores it */
  S[S.length - 1].steps.forEach(function (st, k) {
    if (k === 7 || k === 8) return;
    var run = st.run;
    st.run = function (a) { tone(a, 'smc1-vc-n2', 'green'); run(a); };
  });

  /* ======================= 4. Smart streetlights pay back ======================= */
  /* 8,000 lights; watts; hours a year; example price ¥/kWh; maintenance ¥/light/yr; cost ¥/light */
  var SL = { n: 8000, wOld: 120, wLed: 50, dim: 0.3, hours: 4200, price: 30, mOld: 6000, mNew: 2500, unit: 45000, platform: 20 };
  var SL_WNEW = SL.wLed * (1 - SL.dim);
  var SL_KWH_OLD = SL.n * SL.wOld * SL.hours / 1000, SL_KWH_NEW = SL.n * SL_WNEW * SL.hours / 1000;
  var SL_KWH_SAVE = SL_KWH_OLD - SL_KWH_NEW;
  var SL_E = SL_KWH_SAVE * SL.price / 1e6;                       /* ¥ million a year */
  var SL_M = SL.n * (SL.mOld - SL.mNew) / 1e6;
  var SL_SAVE = SL_E + SL_M;
  var SL_COST = SL.n * SL.unit / 1e6 + SL.platform;
  var SL_PAY = SL_COST / SL_SAVE;
  var SL_CITY = SL_SAVE * 0.25;
  var SL_PCT = Math.round(100 * SL_KWH_SAVE / SL_KWH_OLD);
  if (SL_WNEW !== 35 || SL_KWH_OLD !== 4032000 || SL_KWH_NEW !== 1176000 || Math.abs(SL_E - 85.68) > 1e-9 || SL_M !== 28 ||
    Math.abs(SL_SAVE - 113.68) > 1e-9 || SL_COST !== 380 || SL_PAY.toFixed(1) !== '3.3' || SL_PCT !== 71 || SL_CITY.toFixed(0) !== '28') throw new Error('sc-streetlights: data');
  var sl = notes('sc-streetlights', [
    ['h1', '# スマート街路灯・青川市（例）'],
    ['n', f('街路灯{0}基、年{1}時間点灯', num(SL.n), num(SL.hours))],
    ['w', f('旧ランプ{0} W → LED {1} W、深夜は減光で ≈ {2} W', SL.wOld, SL.wLed, SL_WNEW)],
    ['b1', ''],
    ['h2', '# 年間の削減'],
    ['e', f('電力量：{0} → {1} kWh（−{2}%）', num(SL_KWH_OLD), num(SL_KWH_NEW), SL_PCT)],
    ['ey', f('¥{0}/kWhで：{1}百万円', SL.price, SL_E.toFixed(1))],
    ['m', f('修理：遠隔の故障通知で{0}百万円の削減', SL_M)],
    ['b2', ''],
    ['h3', '# 事業性'],
    ['c', f('費用{0}百万円・削減 年{1}百万円', SL_COST, SL_SAVE.toFixed(0))],
    ['p', f('単純回収期間 ≈ {0}年', SL_PAY.toFixed(1))],
    ['es', 'シェアード・セイビングス：パートナーが払い、削減額から回収'],
    ['b3', ''],
    ['h4', '# まとめ'],
    ['t1', '自ら元が取れるプロジェクトから始める']
  ]);
  var SL_L = ids('smc1-sl-l', 5);
  var SL_ALL = SL_L.concat(['smc1-sl-road', 'smc1-sl-bo', 'smc1-sl-bn', 'smc1-sl-lo', 'smc1-sl-ln', 'smc1-sl-k0', 'smc1-sl-k1', 'smc1-sl-k2', 'smc1-sl-fault',
    'smc1-sl-es', 'smc1-sl-side', 'smc1-sl-moral']);
  var SL_PX = 400 / SL_KWH_OLD;
  var slLamps = function (a, mode) {   /* 0 old, 1 LED, 2 LED dimmed, 3 one faulty */
    SL_L.forEach(function (id, k) {
      a.rm(id, 'smc-old smc-led smc-dim smc-bad');
      a.add(id, mode === 0 ? 'smc-old' : mode === 2 ? 'smc-dim' : (mode === 3 && k === 2) ? 'smc-bad' : 'smc-led');
    });
  };
  S.push({
    level: 'core', id: 'sc-streetlights', title: 'スマート街路灯：元が取れるプロジェクト', pillar: 'ビジネス', file: 'streetlights.md',
    tag: '遠隔制御付きのLED照明は電気代と修理費を大きく減らし、数年で<b>元が取れます</b>。',
    code: sl.code,
    html:
      I('smc1-sl-road', 20, 128, '', { w: 470, h: 10, cls: 'smc-road hidden' }) +
      SL_L.map(function (id, k) { return I(id, 40 + k * 96, 30, '<i></i>', { w: 30, h: 100, cls: 'smc-lamp smc-old hidden' }); }).join('') +
      I('smc1-sl-lo', 20, 160, '旧ランプ・年間kWh', { w: 470, cls: 'smc-cap hidden' }) +
      I('smc1-sl-bo', 20, 182, '<span>' + num(SL_KWH_OLD) + '</span>', { w: Math.round(SL_KWH_OLD * SL_PX), h: 28, cls: 'smc-bar amber hidden' }) +
      I('smc1-sl-ln', 20, 218, 'LED＋減光・年間kWh', { w: 470, cls: 'smc-cap hidden' }) +
      I('smc1-sl-bn', 20, 240, '<span>' + num(SL_KWH_NEW) + '</span>', { w: Math.round(SL_KWH_NEW * SL_PX), h: 28, cls: 'smc-bar green hidden' }) +
      I('smc1-sl-fault', 150, 4, '故障通知：ランプ3', { w: 170, cls: 'smc-tag red hidden' }) +
      I('smc1-sl-k0', 20, 284, '<small>年間の削減</small><b>' + f('¥{0}M', SL_SAVE.toFixed(0)) + '</b><i>' + f('電力{0}＋修理{1}', SL_E.toFixed(0), SL_M) + '</i>', { w: 150, cls: 'smc-kpi green hidden' }) +
      I('smc1-sl-k1', 180, 284, '<small>費用</small><b>' + f('¥{0}M', SL_COST) + '</b><i>' + f('1基¥{0}＋基盤', num(SL.unit)) + '</i>', { w: 150, cls: 'smc-kpi amber hidden' }) +
      I('smc1-sl-k2', 340, 284, '<small>回収期間</small><b>' + f('{0}年', SL_PAY.toFixed(1)) + '</b><i>費用 ÷ 削減額</i>', { w: 150, cls: 'smc-kpi blue hidden' }) +
      I('smc1-sl-es', 20, 284, f('シェアード・セイビングス：パートナーが{0}百万円を払い、一定期間は削減額の75%を受け取ります。市は初日から年約{1}百万円を得ます。', SL_COST, SL_CITY.toFixed(0)), { w: 470, cls: 'smc-tag purple hidden' }) +
      side('smc1-sl-side') +
      moral('smc1-sl-moral', '自ら元が取れるプロジェクトから始める'),
    steps: [
      { line: sl.at('h1', 'n', 'w'), say: f('青川市には古い{1} Wランプの街路灯が<b>{0}</b>基あり、年に約{2}時間点灯しています。', num(SL.n), SL.wOld, num(SL.hours)), run: function (a) {
        slLamps(a, 0);
        sideSet(a, 'smc1-sl-side', 'なぜ照明から始めるか', ['どの市も数千基の街路灯を持つ。', '電気代と修理費はわかっていて、測られている。', '削減額は同じ予算に戻ってくる。']);
        paint(a, SL_ALL, SL_L.join(' ') + ' smc1-sl-road smc1-sl-side');
      }, wait: 3600 },
      { line: sl.at('e'), say: f('旧ランプは年に<b>{0} kWh</b>を使います。灯数 × ワット × 時間 ÷ 1,000 です。', num(SL_KWH_OLD)), run: function (a) {
        slLamps(a, 0);
        sideSet(a, 'smc1-sl-side', '電力使用量', [f('{0} × {1} W × {2} h ÷ 1,000', num(SL.n), SL.wOld, num(SL.hours)), f('= {0} kWh', num(SL_KWH_OLD))]);
        paint(a, SL_ALL, SL_L.join(' ') + ' smc1-sl-road smc1-sl-lo smc1-sl-bo smc1-sl-side');
      }, wait: 3600 },
      { line: sl.at('w'), say: f('LEDランプは<b>{0} W</b>で同じ明るさを出します。各ランプにはネットワークにつながる小さな制御器が付きます。', SL.wLed), run: function (a) {
        slLamps(a, 1);
        sideSet(a, 'smc1-sl-side', 'LED＋制御器', ['LEDは半分以下の電力で、はるかに長持ち。', 'ランプごとの制御器が状態を報告し、指令を受ける。', 'これが照明を「スマート」にする。']);
        paint(a, SL_ALL, SL_L.join(' ') + ' smc1-sl-road smc1-sl-lo smc1-sl-bo smc1-sl-side');
      }, wait: 3600 },
      { line: sl.at('w', 'e'), say: f('深夜、人通りがないときはランプを{0}%減光します。平均電力 ≈ {1} W、電力量は<b>{2}%</b>減ります。', SL.dim * 100, SL_WNEW, SL_PCT), run: function (a) {
        slLamps(a, 2);
        sideSet(a, 'smc1-sl-side', 'スケジュールによる減光', ['夕方は全灯、深夜0時以降は減光。', '人の動きを感知すると再び明るくする市もある。', '安全基準が最低限の明るさを決める。']);
        paint(a, SL_ALL, SL_L.join(' ') + ' smc1-sl-road smc1-sl-lo smc1-sl-bo smc1-sl-ln smc1-sl-bn smc1-sl-side');
      }, wait: 3800 },
      { line: sl.at('ey'), say: f('例として¥{0}/kWhの価格なら、年に<b>{1}百万円</b>の電気代削減です。', SL.price, SL_E.toFixed(1)), run: function (a) {
        slLamps(a, 2);
        sideSet(a, 'smc1-sl-side', '電力の削減', [f('{0} kWhの削減', num(SL_KWH_SAVE)), f('× ¥{0} = 年{1}百万円', SL.price, SL_E.toFixed(1)), '電気料金は変わるので、低い価格と高い価格で試す。']);
        paint(a, SL_ALL, SL_L.join(' ') + ' smc1-sl-road smc1-sl-lo smc1-sl-bo smc1-sl-ln smc1-sl-bn smc1-sl-side');
      }, wait: 3800 },
      { line: sl.at('m'), say: f('故障したランプは<b>自ら報告</b>します。夜間巡回は不要になり、トラックの出動も減ります。修理費は1基¥{0}から¥{1}に下がり、{2}百万円の削減です。', num(SL.mOld), num(SL.mNew), SL_M), run: function (a) {
        slLamps(a, 3);
        sideSet(a, 'smc1-sl-side', '遠隔の故障通知', ['以前：夜間巡回と住民からの電話。', '以後：ランプが故障と場所を報告。', '作業班は1回の出動で複数を修理する。']);
        paint(a, SL_ALL, SL_L.join(' ') + ' smc1-sl-road smc1-sl-fault smc1-sl-lo smc1-sl-bo smc1-sl-ln smc1-sl-bn smc1-sl-side');
        a.flash('smc1-sl-l2 smc1-sl-fault');
      }, wait: 4000 },
      { line: sl.at('h3', 'c', 'p'), say: f('費用{0}百万円、削減額は年{1}百万円。プロジェクトは約<b>{2}年</b>で元が取れます。', SL_COST, SL_SAVE.toFixed(0), SL_PAY.toFixed(1)), run: function (a) {
        slLamps(a, 2);
        sideSet(a, 'smc1-sl-side', '単純回収期間', ['回収期間 = 費用 ÷ 年間削減額。', 'LEDは回収期間よりずっと長持ちする。', '本格的な試算では資金調達コストや価格変動も含める。']);
        paint(a, SL_ALL, SL_L.join(' ') + ' smc1-sl-road smc1-sl-lo smc1-sl-bo smc1-sl-ln smc1-sl-bn smc1-sl-k0 smc1-sl-k1 smc1-sl-k2 smc1-sl-side');
        a.flash('smc1-sl-k2');
      }, wait: 4000 },
      { line: sl.at('es'), say: '整備するお金がない？<b>シェアード・セイビングス</b>なら、パートナーが費用を払い、一定期間の削減額から回収します。', run: function (a) {
        slLamps(a, 2);
        sideSet(a, 'smc1-sl-side', 'シェアード・セイビングス（ESCO型）', ['市の初期費用はゼロ。', '削減額が足りないリスクはパートナーが負う。', '期間終了後、削減額はすべて市に残る。']);
        paint(a, SL_ALL, SL_L.join(' ') + ' smc1-sl-road smc1-sl-lo smc1-sl-bo smc1-sl-ln smc1-sl-bn smc1-sl-es smc1-sl-side');
      }, wait: 4200 },
      { line: sl.at('h4', 't1'), say: 'まとめ：自ら元が取れるプロジェクトから始めましょう。街路灯のネットワークは後で他のセンサーも載せられます。', run: function (a) {
        slLamps(a, 2);
        sideSet(a, 'smc1-sl-side', '最初の一歩', ['削減額で運営費をまかなう。', 'ポールと電源は他のセンサーの土台になる。', 'ポール上のカメラは特に注意：プライバシーのレッスンを参照。']);
        paint(a, SL_ALL, SL_L.join(' ') + ' smc1-sl-road smc1-sl-lo smc1-sl-bo smc1-sl-ln smc1-sl-bn smc1-sl-k0 smc1-sl-k1 smc1-sl-k2 smc1-sl-side smc1-sl-moral');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'sc-what-is': {
      facts: [['スマートシティ', 'データとつながる技術でサービスを改善し、成果で評価される都市'], ['サービス担当', 'サービスを運営し、その結果に責任を持つ部署'],
        ['技術起点', '先に機器を買い、使い道を後で探すこと'], ['課題起点', '住民のニーズから始め、データと機器へと下りていくこと']],
      pitfalls: ['設置したセンサーの数を成功として報告すること。', '担当のない実証：予算か推進者がいなくなると終わる。', '「念のため」のデータ収集：お金がかかり、プライバシーのリスクも上がる。'],
      uses: ['住民の課題と測れる成果から始まるプロジェクト憲章を書く。', 'ベンダーの提案を、各機器がどのサービスと担当に役立つかを問いながら審査する。'],
      interview: [{ q: '良いスマートシティ事業とショーケースをどう見分けますか？', a: '良い事業は、住民の課題、サービスを担う部署、必要最小限のデータ、ベースライン付きの測れる成果を挙げます。ショーケースは機器とダッシュボードを前面に出し、住民にとって何が変わったかを言えません。' }]
    },
    'sc-who-pays': {
      facts: [['設備投資／運営費', '一度きりの整備費／毎年の運営費'], ['交付金', '決まった目的のための国の資金。主に整備用で、報告ルールがある'],
        ['PPP／PFI', '官民連携：企業が投資し長期契約で収益を得る。PFIはそのための日本の制度'], ['交付金の崖', '交付金が終わり、運営費が市の予算にのしかかる年']],
      pitfalls: ['計画で交付金の割合だけを示すこと。', '整備前に運営予算が合意されていないこと。', 'パートナーの収入が落ちたときのリスクを市に残すPPP契約。'],
      uses: ['年ごと・負担者ごとの10年間の費用表を、すべての交付金申請に添付する。', '基盤と人員を近隣自治体と共有し、運営費を下げる。'],
      interview: [{ q: '市長が来年、交付金で実証をしたいと言っています。何を尋ねますか？', a: '交付金の後の運営費はいくらか、それをどの予算から誰が払うか、どんな結果なら継続に値するか、そして止めた場合に機器とデータはどうなるか、です。' }]
    },
    'sc-value-chain': {
      facts: [['システムインテグレーター（SI）', '部品を設計、構築し、つなぐ。元請けになることが多い'], ['基盤事業者', 'データハブを運営：保存、API、アクセス制御'],
        ['データ保有者', '市がデータを求める組織：交通、電力・ガス、店舗'], ['ロックイン', 'データやインターフェースが閉じていて、供給者を変えるコストが高すぎる状態']],
      pitfalls: ['データの所有者を定めていない契約。', 'すべてを1本の契約にして、部品を差し替えられないこと。', '継続料金を忘れること：通信、ライセンス、クラウド。'],
      uses: ['調達の前に、すべての供給者と各社が受け取るお金とデータを整理する。', 'データの所有権、出力形式、オープンなAPIを調達仕様に書く。'],
      interview: [{ q: 'なぜ自治体は企業よりもロックインを心配するのですか？', a: '公共調達は時間がかかり契約も長いため、供給者の変更が難しいからです。さらに住民のデータとサービスは、どのベンダーよりも長く続かなければなりません。オープンなAPI、データ出力の権利、契約の分割でリスクを減らせます。' }]
    },
    'sc-streetlights': {
      facts: [['電力量（kWh）', '灯数 × ワット × 時間 ÷ 1,000'], ['単純回収期間', '費用 ÷ 年間削減額'], ['シェアード・セイビングス（ESCO）', 'パートナーが更新費用を払い、削減額から回収する'],
        ['遠隔監視', '各ランプが故障を報告し、減光の指令を受ける']],
      pitfalls: ['電気料金を1つだけ使うこと。幅で試す。', '道路や横断歩道で安全な明るさより暗くすること。', '通信と基盤の運営費を忘れること。'],
      uses: ['LEDへの更新は、自治体の最初のプロジェクトとして最も一般的なものの1つ。', 'ポールと電源を、後のセンサーの取り付け場所として使う。'],
      interview: [{ q: 'なぜ街路灯はスマートシティの最初のプロジェクトとして人気なのですか？', a: '費用と削減額が測りやすく、資産を市が持ち、削減額が同じ予算に戻り、制御器のネットワークを後で他のサービスにも使えるからです。' }]
    }
  });
})();
