/* Travel & Airlines track: Real world lessons (level 'pro'): Japan's air travel market, a client case (an agency goes NDC) and a typhoon-day incident.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; steps find their note lines by fixed keys
 * (notes().at), so the Japanese copy stays aligned. Every step paints its full end state (kit().paint shows
 * exactly the listed items), so a deep link lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples (Hoshi Air, airline code ZZ). CSS: core.css + realworld.css (prefix tvl-). */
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

  /* ======================= 1. Japan's air travel market ======================= */
  var N1 = notes('ta-japan-market', [
    ['h', '# 日本の航空市場'],
    ['fsc', '2つのフルサービスグループ：JAL と ANA'],
    ['lcc', 'LCCと地域航空会社がすき間を埋める'],
    ['hub', '東京：羽田（都心に近く、発着枠が少ない）と成田'],
    ['b1', ''],
    ['h2', '# 航空 vs 新幹線'],
    ['wall', '経験則：列車で約4時間未満なら鉄道が勝つ'],
    ['b2', ''],
    ['h3', '# 訪日旅行'],
    ['inb', '訪日外国人：2019年 3,190万人、2024年は過去最高の 3,690万人'],
    ['goal', '政府目標：2030年に年間 6,000万人'],
    ['peak', 'ピーク：年末年始、ゴールデンウィーク（春）、お盆（8月）'],
    ['it', 'ITプロジェクトでは：多言語、ピーク負荷、鉄道と航空の組み合わせ']
  ]);
  /* approximate fastest Shinkansen times from Tokyo, minutes (rounded) */
  var J_RT = [['東京–名古屋', 100], ['東京–大阪', 150], ['東京–広島', 230], ['東京–福岡', 300]];
  var J_WALL = 240;
  var J_IN = [['2019', 31.9, 'blue'], ['2024', 36.9, 'green'], ['2030年目標', 60, 'purple']];
  if (J_RT.filter(function (r) { return r[1] < J_WALL; }).length !== 3 || J_IN[1][1] <= J_IN[0][1] || J_IN[2][1] !== 60) throw new Error('ta-japan-market: data drifted');
  var kj = kit('j');
  var jh = function (m) { return '≈ ' + Math.floor(m / 60) + ' h ' + (m % 60 < 10 ? '0' : '') + (m % 60); };
  var jNode = function (k, x, y, title, sub, tone) { return kj.box(k, x, y, '<b>' + title + '</b><small>' + sub + '</small>', { w: 170, h: 52, cls: 'tvl-node ' + tone }); };
  var J_PX = 0.8, J_BX = 540;
  var jHtml = '';
  J_RT.forEach(function (r, k) {
    jHtml += kj.box('rl' + k, 400, 58 + 40 * k, r[0], { w: 134, cls: 'tvl-lab tvl-r' });
    jHtml += kj.box('rb' + k, J_BX, 52 + 40 * k, jh(r[1]), { w: Math.round(r[1] * J_PX), h: 26, cls: 'tvl-bar ' + (r[1] < J_WALL ? 'green' : 'blue') });
  });
  var J_IPX = 4;
  J_IN.forEach(function (r, k) {
    jHtml += kj.box('il' + k, 20, 296 + 30 * k, r[0], { w: 90, cls: 'tvl-lab tvl-r' });
    jHtml += kj.box('ib' + k, 118, 292 + 30 * k, r[1] + ' M', { w: Math.round(r[1] * J_IPX), h: 24, cls: 'tvl-bar ' + r[2] + (k === 2 ? ' tvl-hollow' : '') });
  });
  var J_MAP = 'mz jal ana lcc reg', J_AP = 'hnd nrt', J_CH = 'ch rl0 rl1 rl2 rl3 rb0 rb1 rb2 rb3', J_INB = 'ih il0 il1 il2 ib0 ib1';
  S.push({
    level: 'pro', id: 'ta-japan-market', title: '日本の航空旅行市場', pillar: '日本市場', file: 'japan-market.md',
    tag: '日本には2つの大きな航空グループ、短距離で勝つ高速鉄道、そして<b>過去最高の訪日ブーム</b>があります。どれも航空ITの仕事を形づくります。',
    code: N1.code,
    html:
      kj.box('mz', 20, 18, '航空会社と東京の空港', { w: 360, cls: 'tvl-zl' }) +
      jNode('jal', 20, 40, 'JALグループ', 'フルサービス · ワンワールド', 'red') +
      jNode('ana', 205, 40, 'ANAグループ', 'フルサービス · スターアライアンス', 'blue') +
      jNode('lcc', 20, 104, 'LCC（格安航空会社）', '例：Peach、Zipair', 'amber') +
      jNode('reg', 205, 104, '地域航空会社', '地方都市、離島', 'gray') +
      jNode('hnd', 20, 172, '羽田（HND）', '都心に近い · 発着枠が少ない', 'purple') +
      jNode('nrt', 205, 172, '成田（NRT）', '国際線 · LCCの拠点', 'purple') +
      kj.box('ch', 400, 18, '東京からの新幹線の最速所要時間（目安）', { w: 380, cls: 'tvl-zl' }) +
      kj.box('wl', J_BX + Math.round(J_WALL * J_PX), 44, '', { w: 2, h: 170, cls: 'tvl-vline red' }) +
      kj.box('wt', 560, 216, '4時間の線：左は鉄道が強く、右は航空', { w: 220, cls: 'tvl-cap' }) +
      kj.box('ih', 20, 266, '訪日外国人旅行者数（年間、百万人）', { w: 360, cls: 'tvl-zl' }) +
      jHtml +
      kj.box('pk', 400, 270, hd('ピークシーズン') + li('年末年始 · ゴールデンウィーク · お盆') + li('訪日客には桜と紅葉の時期'), { w: 380, cls: 'card amber tvl-card' }) +
      kj.box('itx', 400, 270, hd('ITにとっての意味') + li('日本語、英語、中国語、韓国語など') + li('ピーク日の負荷テスト、鉄道 + 航空 + ホテルを1つの旅行に'), { w: 380, cls: 'card blue tvl-card' }) +
      kj.moral('システムを設計する前に市場を知る', 404),
    steps: [
      { line: N1.at('h', 'fsc'), say: '日本の市場をリードするのは2つの<b>フルサービスグループ</b>、JAL と ANA です。どちらも世界的なアライアンスに加盟し、それぞれ子会社を持っています。', run: function (a) {
        kj.paint(a, 'mz jal ana');
      }, wait: 3800 },
      { line: N1.at('lcc'), say: '<b>LCC</b>（いくつかは大手グループ傘下）と<b>地域航空会社</b>が、価格に敏感な旅行者、地方都市、多くの離島を結んでいます。', run: function (a) {
        kj.paint(a, J_MAP);
      }, wait: 3800 },
      { line: N1.at('hub'), say: '東京には2つの空港があります。<b>羽田</b>は都心に近い国内線の拠点で、発着枠は少なく貴重です。<b>成田</b>は国際線の多くと多数のLCCを扱います。', run: function (a) {
        kj.paint(a, J_MAP + ' ' + J_AP); a.flash(kj.id('hnd'));
      }, wait: 4200 },
      { line: N1.at('h2', 'wall'), say: '航空会社は<b>新幹線</b>とも競争しています。東京–大阪は列車で都心から都心まで約2.5時間で、飛行機が勝つのは困難です。', run: function (a) {
        kj.paint(a, J_MAP + ' ' + J_AP + ' ' + J_CH);
      }, wait: 4200 },
      { line: N1.at('wall'), say: '日本でよく言われる経験則が<b>「4時間の壁」</b>です。列車で約4時間未満なら鉄道が多くの旅客を取り、東京–福岡や札幌のようにそれを超えると航空が優勢です。', run: function (a) {
        kj.paint(a, J_MAP + ' ' + J_AP + ' ' + J_CH + ' wl wt');
      }, wait: 4400 },
      { line: N1.at('h3', 'inb'), say: f('訪日旅行は急増し、2024年は過去最高の<b>{0} 百万人</b>と、2019年の {1} 百万人を上回りました。円安も追い風でした。', J_IN[1][1], J_IN[0][1]), run: function (a) {
        kj.paint(a, J_MAP + ' ' + J_AP + ' ' + J_CH + ' wl wt ' + J_INB);
      }, wait: 4200 },
      { line: N1.at('goal'), say: f('政府は2030年に年間<b>{0} 百万人</b>の訪日客を目標にしています。訪日客が増えれば、多言語販売、地方空港への乗り継ぎ、予測すべき需要が増えます。', J_IN[2][1]), run: function (a) {
        kj.paint(a, J_MAP + ' ' + J_AP + ' ' + J_CH + ' wl wt ' + J_INB + ' il2 ib2');
      }, wait: 4200 },
      { line: N1.at('peak'), say: '需要は季節によって大きく変わります。国内は<b>年末年始</b>、<b>ゴールデンウィーク</b>、<b>お盆</b>がピークで、訪日客には桜と紅葉の時期のピークもあります。システムはこうした日を乗り切らなければなりません。', run: function (a) {
        kj.paint(a, J_MAP + ' ' + J_AP + ' ' + J_CH + ' wl wt ' + J_INB + ' il2 ib2 pk');
      }, wait: 4200 },
      { line: N1.at('it'), say: 'ITプロジェクトにとっての意味：多言語、<b>ピーク日の負荷テスト</b>、鉄道・航空・ホテルを組み合わせた旅行、そして丁寧な仕様とテストを期待する顧客です。', run: function (a) {
        kj.paint(a, J_MAP + ' ' + J_AP + ' ' + J_CH + ' wl wt ' + J_INB + ' il2 ib2 itx moral');
      }, wait: 4400 }
    ]
  });

  /* ======================= 2. Client case: an agency goes NDC ======================= */
  var N2 = notes('ta-ndc-case', [
    ['h', '# 顧客：Kumo Travel、大阪のオンライン旅行会社'],
    ['goal', '目標：GDS運賃だけでなく Hoshi Air の NDC バンドルを売る'],
    ['base', '現状：年間10万件の航空予約、すべてGDS経由'],
    ['b1', ''],
    ['h2', '# 開発とパイロット'],
    ['arch', 'GDSの横に NDC 接続を追加。ミッドオフィスもオーダーを読めるように'],
    ['mvp', 'MVP：検索、価格、注文、支払い'],
    ['pilot', '1年目：NDC予約24,000件、1件あたり +¥450 の利益'],
    ['gap', 'ギャップ：8%に変更や払い戻しが必要で、手作業'],
    ['b2', ''],
    ['h3', '# 予約の翌日からを直す'],
    ['case', 'ビジネスケース：回収期間3.0年 → 遅すぎる'],
    ['fix', 'アフターサービスを自動化：手作業 8% → 2%、回収期間2.2年']
  ]);
  var C = { all: 100000, ndc: 24000, mgn: 450, man: 0.08, man2: 0.02, mcost: 2500, build: 18e6, build2: 3e6 };
  var C_BEN = C.ndc * C.mgn;
  var C_MAN = Math.round(C.ndc * C.man), C_MAN2 = Math.round(C.ndc * C.man2);
  var C_MC = C_MAN * C.mcost, C_MC2 = C_MAN2 * C.mcost;
  var C_NET = C_BEN - C_MC, C_NET2 = C_BEN - C_MC2;
  var C_PB = (C.build / C_NET).toFixed(1), C_PB2 = ((C.build + C.build2) / C_NET2).toFixed(1);
  if (C_BEN !== 10.8e6 || C_MAN !== 1920 || C_MC !== 4.8e6 || C_NET !== 6e6 || C_PB !== '3.0' || C_MAN2 !== 480 || C_MC2 !== 1.2e6 || C_NET2 !== 9.6e6 || C_PB2 !== '2.2') throw new Error('ta-ndc-case: data drifted');
  var kc = kit('c');
  var CM = function (n) { return '¥' + (n / 1e6).toFixed(1) + ' M'; };
  var C_PH = ['調査', 'MVP開発', 'パイロット', 'アフター改善', '展開'];
  var cHtml = C_PH.map(function (p, k) { return kc.box('ph' + k, 20 + 154 * k, 18, '<b>' + p + '</b>', { w: 142, h: 40, cls: 'tvl-node ' + ['gray', 'blue', 'amber', 'red', 'green'][k] }); }).join('');
  var cNode = function (k, x, y, w, title, sub, tone) { return kc.box(k, x, y, '<b>' + title + '</b><small>' + sub + '</small>', { w: w, h: 50, cls: 'tvl-node ' + tone }); };
  cHtml += cNode('web', 20, 90, 120, 'Kumo のサイト', '検索と予約', 'blue') +
    cNode('gds', 175, 78, 110, 'GDS', '多くの航空会社', 'purple') +
    cNode('ndc', 175, 150, 110, 'NDC接続', 'Hoshi Air API', 'amber') +
    cNode('air', 305, 112, 80, '航空会社', 'オファー', 'gray') +
    cNode('mid', 20, 206, 265, 'ミッドオフィス', '会計 · 変更 · 払い戻し', 'green');
  var C_W = [['w0', 'M 140 110 L 175 102'], ['w1', 'M 140 120 L 175 172'], ['w2', 'M 285 102 L 305 132'], ['w3', 'M 285 175 L 305 145'], ['w4', 'M 80 140 L 80 206']];
  var cCase = function (a, s) {
    var rows = [['NDC予約 / 年', num(C.ndc)], ['追加利益（1件 ¥450）', s > 0 ? CM(C_BEN) : '–']];
    if (s > 1) rows.push(['手作業のアフター（1件 ¥2,500）', '− ' + CM(s > 2 ? C_MC2 : C_MC)]);
    if (s > 1) rows.push(['<b>純効果 / 年</b>', CM(s > 2 ? C_NET2 : C_NET)]);
    if (s > 1) rows.push(['開発費', CM(s > 2 ? C.build + C.build2 : C.build)]);
    if (s > 1) rows.push(['<b>回収期間</b>', (s > 2 ? C_PB2 : C_PB) + ' 年']);
    a.text(kc.id('bc'), hd('ビジネスケース · NDC経由の Hoshi Air') + rows.map(function (r) { return fld(r[0], r[1]); }).join(''));
    kc.tone(a, 'bc', s === 2 ? 'red' : (s === 3 ? 'green' : 'blue'));
  };
  var C_ARCH = 'web gds air', C_PHS = 'ph0 ph1 ph2 ph3 ph4';
  S.push({
    level: 'pro', id: 'ta-ndc-case', title: '事例：旅行会社のNDC対応', pillar: '顧客プロジェクト', file: 'ndc-case.md',
    tag: '旅行会社が航空会社の NDC コンテンツを追加します。販売は簡単な部分で、ビジネスケースを決めるのは予約の<b>アフターサービス</b>です。',
    code: N2.code,
    html: svg(C_W.map(function (w) { return kc.wire(w[0], w[1], { marker: 'fill' }); }).join('')) + cHtml +
      kc.box('bc', 410, 78, hd('ビジネスケース · NDC経由の Hoshi Air'), { w: 370, cls: 'card blue tvl-card' }) +
      kc.box('base', 20, 272, f('現状：年間 {0} 件の航空予約、すべてGDS経由', num(C.all)), { w: 370, cls: 'tvl-tag gray' }) +
      kc.box('gap', 20, 272, hd('アフターサービスのギャップ') + li(f('{1} 件中 {0} 件が変更または払い戻し', num(C_MAN), num(C.ndc)), 'bad') + li('担当者が航空会社のポータルで手作業でやり直す'), { w: 370, cls: 'card red tvl-card' }) +
      kc.box('fix', 20, 272, hd('改善：アフターサービスを自動化（+¥3.0 M）') + li('APIによるオーダー変更と払い戻し', 'ok') + li('スケジュール変更メッセージでオーダーを更新', 'ok'), { w: 370, cls: 'card green tvl-card' }) +
      kc.moral('流通では、予約の翌日からを計画する', 408),
    steps: [
      { line: N2.at('h', 'goal'), say: '顧客：<b>Kumo Travel</b>（架空）、大阪のオンライン旅行会社。Hoshi Air はバンドルと最安運賃を<b>NDC</b>だけで売るようになったため、Kumo は接続したいと考えています。', run: function (a) {
        kc.paint(a, C_PHS + ' ' + C_ARCH); kc.wires(a, 'w0 w2'); kc.mark(a, C_PHS, 'ph0', 'tvl-on'); cCase(a, 0);
      }, wait: 4200 },
      { line: N2.at('base'), say: f('調査：現在 Kumo は年間<b>{0}</b>件の航空予約を、すべて1つのGDS経由で行っています。そのうち約30%が Hoshi Air です。', num(C.all)), run: function (a) {
        kc.paint(a, C_PHS + ' ' + C_ARCH + ' base'); kc.wires(a, 'w0 w2'); kc.mark(a, C_PHS, 'ph0', 'tvl-on'); cCase(a, 0);
      }, wait: 4000 },
      { line: N2.at('h2', 'arch'), say: '設計：ほかの航空会社には GDS を残し、その横に<b>NDC接続</b>を追加します。<b>ミッドオフィス</b>（会計、変更、払い戻し）も、航空券だけでなく NDC のオーダーを読めなければなりません。', run: function (a) {
        kc.paint(a, C_PHS + ' ' + C_ARCH + ' ndc mid base'); kc.wires(a, 'w0 w1 w2 w3 w4'); kc.mark(a, C_PHS, 'ph1', 'tvl-on'); cCase(a, 0);
      }, wait: 4400 },
      { line: N2.at('mvp'), say: 'MVP は販売の流れをカバーします：<b>検索、価格、注文、支払い</b>。4か月の開発の後、パイロットとして稼働します。', run: function (a) {
        kc.paint(a, C_PHS + ' ' + C_ARCH + ' ndc mid base'); kc.wires(a, 'w0 w1 w2 w3 w4'); kc.mark(a, C_PHS, 'ph1', 'tvl-on'); cCase(a, 0);
        a.send(kc.id('web'), kc.id('ndc'), 'オーダー');
      }, wait: 3800 },
      { line: N2.at('pilot'), say: f('パイロットの1年：NDC予約は<b>{0}</b>件、それぞれ約<b>¥{1}</b>多く稼ぎます（バンドル、付帯、より良い価格）。年間<b>{2}</b>です。', num(C.ndc), C.mgn, CM(C_BEN)), run: function (a) {
        kc.paint(a, C_PHS + ' ' + C_ARCH + ' ndc mid bc'); kc.wires(a, 'w0 w1 w2 w3 w4'); kc.mark(a, C_PHS, 'ph2', 'tvl-on'); cCase(a, 1);
      }, wait: 4200 },
      { line: N2.at('gap'), say: f('そこで想定外のことが起きます。<b>{0}</b>件（{1}%）に変更や払い戻しが必要なのに、MVP では対応できません。担当者が1件約 ¥{2} かけて手作業でやり直します。', num(C_MAN), Math.round(100 * C.man), num(C.mcost)), run: function (a) {
        kc.paint(a, C_PHS + ' ' + C_ARCH + ' ndc mid bc gap'); kc.wires(a, 'w0 w1 w2 w3 w4'); kc.mark(a, C_PHS, 'ph2', 'tvl-on'); cCase(a, 1); a.flash(kc.id('mid'));
      }, wait: 4400 },
      { line: N2.at('h3', 'case'), say: f('本当のビジネスケース：{0} から手作業の {1} を引くと、年間<b>{2}</b>。{3} の開発費に対して回収期間は<b>{4} 年</b>で、顧客には遅すぎます。', CM(C_BEN), CM(C_MC), CM(C_NET), CM(C.build), C_PB), run: function (a) {
        kc.paint(a, C_PHS + ' ' + C_ARCH + ' ndc mid bc gap'); kc.wires(a, 'w0 w1 w2 w3 w4'); kc.mark(a, C_PHS, 'ph2', 'tvl-on'); cCase(a, 2);
      }, wait: 4400 },
      { line: N2.at('fix'), say: f('フェーズ2では、オーダーAPIとスケジュール変更メッセージでアフターサービスを自動化します。手作業は {0}% に減り、純効果は<b>{1}</b>に増え、回収期間は<b>{2} 年</b>になります。', Math.round(100 * C.man2), CM(C_NET2), C_PB2), run: function (a) {
        kc.paint(a, C_PHS + ' ' + C_ARCH + ' ndc mid bc fix'); kc.wires(a, 'w0 w1 w2 w3 w4'); kc.mark(a, C_PHS, 'ph3', 'tvl-on'); cCase(a, 3);
      }, wait: 4400 },
      { line: N2.at('fix'), say: 'アフターサービスが整い、Kumo は NDC をほかの航空会社にも広げます。次のプロジェクトへの教訓：<b>変更、払い戻し、スケジュール変更</b>はパイロット後ではなく、初日からスコープに入れること。', run: function (a) {
        kc.paint(a, C_PHS + ' ' + C_ARCH + ' ndc mid bc fix moral'); kc.wires(a, 'w0 w1 w2 w3 w4'); kc.mark(a, C_PHS, 'ph4', 'tvl-on'); cCase(a, 3);
      }, wait: 4400 }
    ]
  });

  /* ======================= 3. Incident: typhoon day ======================= */
  var N3 = notes('ta-typhoon-day', [
    ['h', '# 東京に台風予報 · Hoshi Air'],
    ['fc', 'T−36 h：明日午後、羽田で強風'],
    ['dec', 'T−24 h：羽田の120便のうち42便を事前に欠航'],
    ['why', '早めに：機体と乗員をリカバリーに必要な場所に残す'],
    ['b1', ''],
    ['h2', '# 6,300人を振り替える'],
    ['seat', '後の便の空席：3,888'],
    ['xtra', '臨時便6便を追加：+1,080席'],
    ['rest', '残り：払い戻し、または手数料免除で後日へ変更'],
    ['b2', ''],
    ['h3', '# 当日を回し、学ぶ'],
    ['msg', 'まずアプリとメールで旅客に知らせ、次に電話窓口を厚くする'],
    ['rev', 'ブレームレス・レビュー：次の台風までに何を自動化するか']
  ]);
  var Y = { sch: 120, cxl: 42, pax: 150, seats: 180, lf: 0.82, xtra: 6, refund: 900, msg: 0.9 };
  var Y_PAX = Y.cxl * Y.pax, Y_FREE = Math.round(Y.sch * Y.seats * (1 - Y.lf)), Y_X = Y.xtra * Y.seats, Y_RB = Y_FREE + Y_X;
  var Y_LATE = Y_PAX - Y_RB - Y.refund, Y_MSG = Math.round(Y_PAX * Y.msg);
  if (Y_PAX !== 6300 || Y_FREE !== 3888 || Y_X !== 1080 || Y_RB !== 4968 || Y_LATE !== 432 || Y_MSG !== 5670) throw new Error('ta-typhoon-day: data drifted');
  var ky = kit('y');
  var Y_TL = ['T−36 h', 'T−24 h', '当日', '事後'];
  var yHtml = Y_TL.map(function (t, k) { return ky.box('tl' + k, 20 + 96 * k, 16, '<b>' + t + '</b>', { w: 88, h: 34, cls: 'tvl-node ' + ['gray', 'amber', 'red', 'green'][k] }); }).join('');
  /* flight board: [flight, route, time, status index] — statuses: 0 scheduled, 1 cancelled, 2 extra */
  var Y_ST = ['予定どおり', '欠航', '臨時便'];
  var Y_FL = [['ZZ 101', 'HND→CTS', '09:00', 0], ['ZZ 103', 'HND→CTS', '13:00', 1], ['ZZ 211', 'HND→FUK', '14:30', 1], ['ZZ 305', 'HND→OKA', '16:00', 1], ['ZZ 107', 'HND→CTS', '19:00', 1], ['ZZ 9103', 'HND→CTS', '07:30 +1', 2]];
  Y_FL.forEach(function (r, k) {
    yHtml += ky.box('f' + k, 20, 66 + 36 * k, '<span>' + r[0] + '</span><small>' + r[1] + ' · ' + r[2] + '</small><span class="tvl-st">' + Y_ST[0] + '</span>', { w: 380, h: 30, cls: 'tvl-row gray' });
  });
  var yBoard = function (a, on) {
    Y_FL.forEach(function (r, k) {
      var st = on ? r[3] : 0;
      a.text(ky.id('f' + k), '<span>' + r[0] + '</span><small>' + r[1] + ' · ' + r[2] + '</small><span class="tvl-st">' + Y_ST[st] + '</span>');
      ky.tone(a, 'f' + k, ['gray', 'red', 'green'][st]);
    });
  };
  var Y_SEG = [['後の便（空席）', Y_FREE, 'blue'], ['臨時便', Y_X, 'green'], ['払い戻し', Y.refund, 'gray'], ['後日へ変更、手数料免除', Y_LATE, 'amber']];
  var Y_BW = 360, Y_BPX = Y_BW / Y_PAX, yx = 420;
  Y_SEG.forEach(function (s, k) {
    var w = Math.round(s[1] * Y_BPX);
    yHtml += ky.box('s' + k, yx, 96, '', { w: w, h: 26, cls: 'tvl-bar ' + s[2] });
    yHtml += ky.box('g' + k, 420, 132 + 36 * k, fld(s[0], num(s[1])), { w: 360, cls: 'card ' + s[2] + ' tvl-met tvl-card' });
    yx += w;
  });
  var Y_F = 'f0 f1 f2 f3 f4 f5', Y_TLS = 'tl0 tl1 tl2 tl3';
  S.push({
    level: 'pro', id: 'ta-typhoon-day', title: 'インシデント：羽田の台風の日', pillar: '運航', file: 'typhoon-day.md',
    tag: '台風が来ます。<b>早めに欠航を決め</b>、数千人の旅客を振り替え、まず旅客に知らせ、そしてその日から学びます。',
    code: N3.code,
    html: yHtml +
      ky.box('fc', 420, 16, '台風予報：明日12:00–20:00 羽田で強風', { w: 360, cls: 'tvl-tag amber' }) +
      ky.box('tot', 420, 60, f('欠航 <b>{0}</b> 便 × 旅客 {1} 人 = <b>{2}</b> 人を振替', Y.cxl, Y.pax, num(Y_PAX)), { w: 360, cls: 'tvl-tag red' }) +
      ky.box('why', 20, 290, hd('なぜ前日に欠航を決めるのか？') + li('機体と乗員をリカバリーに必要な場所に残せる') + li('旅客がターミナルに押し寄せず、家にいられる'), { w: 380, cls: 'card amber tvl-card' }) +
      ky.box('msg', 20, 290, hd('まず旅客に知らせる') + li(f('{1} 人中 {0} 人に1時間以内にアプリかメールで連絡', num(Y_MSG), num(Y_PAX)), 'ok') + li('振替の提案はアプリで、残りは電話で'), { w: 380, cls: 'card blue tvl-card' }) +
      ky.box('rev', 420, 290, hd('ブレームレス・レビュー') + li('アプリでの自動振替が受け入れられた') + li('次回：短距離路線では鉄道の切符を提案'), { w: 360, cls: 'card green tvl-card' }) +
      ky.moral('早く決め、まず旅客に知らせ、責めずに学ぶ', 408),
    steps: [
      { line: N3.at('h', 'fc'), say: '36時間前、予報が一致します。台風で明日の午後<b>羽田に強風</b>が吹きます。Hoshi Air のオペレーション・コントロール・センターが計画を始めます。', run: function (a) {
        ky.paint(a, Y_TLS + ' f0 f1 f2 f3 f4 fc'); ky.mark(a, Y_TLS, 'tl0', 'tvl-on'); yBoard(a, false);
      }, wait: 4000 },
      { line: N3.at('dec'), say: f('T−24 h に<b>計画欠航</b>を決めます。暴風の時間帯にかかる羽田の {1} 便のうち {0} 便です。運航案内は前日の夕方に変わります。', Y.cxl, Y.sch), run: function (a) {
        ky.paint(a, Y_TLS + ' f0 f1 f2 f3 f4 fc tot'); ky.mark(a, Y_TLS, 'tl1', 'tvl-on'); yBoard(a, true);
      }, wait: 4200 },
      { line: N3.at('why'), say: '様子を見ないのはなぜか？早めに欠航すれば<b>機体と乗員</b>を明日のリカバリーに必要な場所に残せ、旅客を混雑したターミナルから遠ざけられます。', run: function (a) {
        ky.paint(a, Y_TLS + ' f0 f1 f2 f3 f4 fc tot why'); ky.mark(a, Y_TLS, 'tl1', 'tvl-on'); yBoard(a, true);
      }, wait: 4200 },
      { line: N3.at('h2', 'seat'), say: f('<b>{0} 人</b>を振り替える必要があります。後の便の空席は<b>{1}</b>席（{2} 便 × {3} 席の18%）。足りません。', num(Y_PAX), num(Y_FREE), Y.sch, Y.seats), run: function (a) {
        ky.paint(a, Y_TLS + ' f0 f1 f2 f3 f4 tot s0 g0'); ky.mark(a, Y_TLS, 'tl1', 'tvl-on'); yBoard(a, true);
      }, wait: 4200 },
      { line: N3.at('xtra'), say: f('欠航で空いた機体と乗員で、翌朝に<b>臨時便 {0} 便</b>を飛ばします：+{1} 席。', Y.xtra, num(Y_X)), run: function (a) {
        ky.paint(a, Y_TLS + ' ' + Y_F + ' tot s0 s1 g0 g1'); ky.mark(a, Y_TLS, 'tl2', 'tvl-on'); yBoard(a, true); a.flash(ky.id('f5'));
      }, wait: 4000 },
      { line: N3.at('rest'), say: f('残りの旅客は<b>払い戻し</b>（{0} 人）か、変更手数料免除での<b>後日への変更</b>（{1} 人）を選びます。全員に行き先が決まりました：合計 {2} 人。', num(Y.refund), num(Y_LATE), num(Y_PAX)), run: function (a) {
        ky.paint(a, Y_TLS + ' ' + Y_F + ' tot s0 s1 s2 s3 g0 g1 g2 g3'); ky.mark(a, Y_TLS, 'tl2', 'tvl-on'); yBoard(a, true);
      }, wait: 4200 },
      { line: N3.at('h3', 'msg'), say: f('電話が鳴る<b>前に</b>メッセージを送ります。{0} 人に1時間以内にアプリかメールで連絡が届き、振替の提案をアプリで受け入れられます。', num(Y_MSG)), run: function (a) {
        ky.paint(a, Y_TLS + ' ' + Y_F + ' tot s0 s1 s2 s3 g0 g1 g2 g3 msg'); ky.mark(a, Y_TLS, 'tl2', 'tvl-on'); yBoard(a, true);
      }, wait: 4200 },
      { line: N3.at('rev'), say: 'その後、<b>ブレームレス・レビュー</b>で何がうまくいき、何を自動化するかを話し合います。たとえば欠航時に短距離路線で鉄道の切符を提案することです。', run: function (a) {
        ky.paint(a, Y_TLS + ' ' + Y_F + ' tot s0 s1 s2 s3 g0 g1 g2 g3 msg rev'); ky.mark(a, Y_TLS, 'tl3', 'tvl-on'); yBoard(a, true);
      }, wait: 4200 },
      { line: N3.at('dec', 'msg', 'rev'), say: '日本には毎年台風が来ます。多くは夏の終わりから秋にかけてです。<b>早く決め、まず旅客に知らせ、学ぶ</b>航空会社は、悪い1日を信頼に変えます。', run: function (a) {
        ky.paint(a, Y_TLS + ' ' + Y_F + ' tot s0 s1 s2 s3 g0 g1 g2 g3 msg rev moral'); ky.mark(a, Y_TLS, 'tl3', 'tvl-on'); yBoard(a, true);
      }, wait: 4400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ta-japan-market': {
      facts: [['羽田（HND）', '都心に近い東京の空港で国内線の主要拠点。発着枠が少ない'], ['成田（NRT）', '東京の大規模な国際空港で、LCCの拠点'], ['4時間の壁', '経験則：列車で約4時間未満なら鉄道が優勢'], ['訪日旅行（インバウンド）', '訪日外国人：2024年に過去最高。2030年の目標は6,000万人'], ['ピークシーズン', '年末年始、ゴールデンウィーク、お盆']],
      pitfalls: ['ゴールデンウィークやお盆のピークではなく、平均的な日に合わせて設計する。', '国内需要の予測で新幹線を無視する。', '訪日客の多くがアジアからなのに、日本語と英語しか用意しない。'],
      uses: ['航空会社はピークシーズンと訪日需要に合わせて供給を計画する。', '旅行会社は鉄道 + 航空 + ホテルのパッケージを売る。', 'ITベンダーは連休の販売開始前に予約サイトの負荷テストを行う。'],
      interview: [{ q: '航空会社が東京–大阪を減便し、東京–札幌を増便するのはなぜでしょう？', a: '東京–大阪は新幹線で都心から都心まで約2.5時間なので、鉄道が多くの旅客を取ります。東京–札幌には速い鉄道の代わりがないので、航空の需要が強いままです。' }]
    },
    'ta-ndc-case': {
      facts: [['NDC', 'APIを通じた航空会社のオファーとオーダーのためのIATA標準'], ['アグリゲーター', '旅行会社を多くの航空会社の NDC API につなぐ事業者'], ['ミッドオフィス', '会計、変更、払い戻し、レポートのための旅行会社のシステム'], ['アフターサービス（サービシング）', '販売後のすべて：変更、払い戻し、スケジュール変更'], ['回収期間', '開発費 ÷ 年間の純効果']],
      pitfalls: ['販売の流れ（検索、注文、支払い）だけをスコープにする。', '手作業のアフターサービスのコストを入れずに粗利を数える。', 'すべてのオーダーを更新するスケジュール変更メッセージを忘れる。'],
      uses: ['旅行会社は航空会社のバンドルと最安運賃を得るために NDC を追加する。', 'コンサルタントはアフターサービスのコストを含めてビジネスケースを作る。', '航空会社は旅行会社のパートナーと NDC プログラムを進める。'],
      interview: [{ q: 'NDC のパイロットは売れているのに、担当者が不満を持っています。まずどこを見ますか？', a: 'アフターサービスです。新しい流れで扱えない変更、払い戻し、スケジュール変更を担当者が手作業でやり直しているはずです。手作業の割合とコストを測り、最も多いケースから自動化します。' }]
    },
    'ta-typhoon-day': {
      facts: [['計画欠航', '荒天が予報されたときに事前に便を欠航にすること'], ['振替（リアコモデーション）', '欠航便の旅客を別の便に移すこと'], ['手数料免除', 'イレギュラー時の無料の変更や払い戻し'], ['リカバリー', '機体、乗員、旅客を計画どおりに戻すこと'], ['ブレームレス・レビュー', '人ではなく仕組みに注目する事後レビュー']],
      pitfalls: ['待ちすぎて、機体と乗員が間違った場所に取り残される。', '先回りのメッセージではなく電話窓口に頼る。', '後の便の空席には限りがあることを忘れる。'],
      uses: ['オペレーション・コントロール・センターは嵐の前に欠航を計画する。', '顧客部門はメッセージと振替のルールを準備する。', 'ITチームは自動振替とアプリ通知を作る。'],
      interview: [{ q: '台風の進路が変わるかもしれないのに、なぜ前日に欠航を決めるのですか？', a: '早めの判断で機体と乗員をリカバリーに備えて配置でき、旅客は落ち着いて予定を変えられます。直前の欠航は機体、乗員、旅客を立ち往生させます。早めの判断が外れた場合のコストのほうが、たいてい小さくて済みます。' }]
    }
  });
})();
