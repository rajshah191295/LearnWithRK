/* Aerospace & Defence Basics track: Foundations lessons (level 'core').
 * How the industry makes money: who builds an aircraft, long programmes and the learning curve, the aftermarket.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; every notes line has a fixed key and steps find
 * their lines by key with `N.at('key')` (throws if a key is missing), so the Japanese copy stays aligned.
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest; wires() draws
 * exactly the listed wires), so a deep link or a jump lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * Sentences with numbers use f('text {0}', value), so each sentence is one string to translate.
 * People, companies and figures are fictional examples. General education, not investment advice.
 * CSS: core.css (shared kit classes aes-, this level's ids and classes aec-). */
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
  var li = function (html, cls) { return '<div class="aes-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; };
  var moral = function (id, x, y, w, text) { return I(id, x, y, '<span>' + text + '</span>', { w: w, cls: 'moral aes-moral hidden' }); };
  var box = function (id, x, y, w, h, title, sub, t) {
    return I(id, x, y, '<b>' + title + '</b>' + (sub ? '<small>' + sub + '</small>' : ''), { w: w, h: h, cls: 'aes-box ' + (t || 'gray') + ' hidden' });
  };
  var side = function (id, x, y, w) { return I(id, x, y, '', { w: w, cls: 'card gray aes-side hidden' }); };
  /* a Japanese term: kanji · reading · English */
  var jp = function (j, r, e) { return '<span class="aes-jp">' + j + '</span> <span class="aes-ro">' + r + '</span>' + (e ? ' <span class="aes-en">· ' + e + '</span>' : ''); };
  /* notes panel: rows of [key, text]; N.code for the panel, N.at('k1', 'k2') -> [line indexes] */
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0) throw new Error('aerospace ' + name + ': notes key not found: ' + arguments[k]);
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

  var S = [];

  /* ======================= 1. Who builds an aircraft ======================= */
  /* illustrative split of a fictional narrowbody's net price, $ million: [label, value, tone] */
  var VC_SPLIT = [['エンジン', 15, 'red'], ['システム', 18, 'blue'], ['構造', 12, 'purple'], ['機体メーカー', 15, 'green']];
  var VC_NET = sum(VC_SPLIT.map(function (r) { return r[1]; }));
  var VC_BOUGHT = VC_NET - VC_SPLIT[3][1];
  var VC_BPCT = Math.round(100 * VC_BOUGHT / VC_NET);
  var VC_PCT = VC_SPLIT.map(function (r) { return Math.round(100 * r[1] / VC_NET); });
  if (VC_NET !== 60 || VC_BOUGHT !== 45 || VC_BPCT !== 75 || VC_PCT.join() !== '25,30,20,25') throw new Error('aero-value-chain: data');
  var vc = notes('aero-value-chain', [
    ['h1', '# 航空機を作るのは誰か'],
    ['oem', '機体メーカー（OEM）：設計、組立、認証取得、販売'],
    ['eng', 'エンジンメーカー：少数の会社、多くは合弁で'],
    ['t1', 'Tier 1：主翼、降着装置、アビオニクス、客室システム'],
    ['t2', 'Tier 2と3：機械加工部品、鋳造品、素材'],
    ['b1', ''],
    ['h2', '# 誰が買うか'],
    ['cus', '航空会社とリース会社、防衛では政府'],
    ['pdp', '何年も前に発注 · 引き渡し前に前払金 · 引き渡し時に残金'],
    ['b2', ''],
    ['h3', f('# 正味価格${0}Mの行き先（架空）', VC_NET)],
    ['sp', f('エンジン{0} · システム{1} · 構造{2} · 機体メーカー{3}', VC_SPLIT[0][1], VC_SPLIT[1][1], VC_SPLIT[2][1], VC_SPLIT[3][1])],
    ['bp', f('外部からの購入：{1}のうち{0} = {2}%', VC_BOUGHT, VC_NET, VC_BPCT)],
    ['b3', ''],
    ['h4', '# 用語'],
    ['jp', '機体メーカー · エンジンメーカー · サプライヤー · 受注残']
  ]);
  var VC_T1 = [['主翼と胴体', '大型構造'], ['降着装置', 'とその他のシステム'], ['アビオニクスと客室', '電子機器、座席']];
  var VC_T1B = ids('aec-vc-k', 3), VC_BAR = ids('aec-vc-s', 4);
  var VC_W = ids('aec-vc-w', 6);
  var VC_ALL = VC_T1B.concat(VC_BAR, ['aec-vc-oem', 'aec-vc-eng', 'aec-vc-t2', 'aec-vc-t3', 'aec-vc-cus', 'aec-vc-cap', 'aec-vc-side', 'aec-vc-moral']);
  var VC_PX = 8, VC_X0 = 20;
  var vcBar = function () {
    var x = VC_X0;
    return VC_SPLIT.map(function (r, k) {
      var w = r[1] * VC_PX, html = I('aec-vc-s' + k, x, 354, '<span>' + r[0] + '</span><b>' + r[1] + '</b>', { w: w, h: 38, cls: 'aes-seg ' + r[2] + ' hidden' });
      x += w;
      return html;
    }).join('');
  };
  var VC_TREE = 'aec-vc-oem aec-vc-eng ' + VC_T1B.join(' ') + ' aec-vc-t2 aec-vc-t3';
  S.push({
    level: 'core', id: 'aero-value-chain', title: '航空機を作るのは誰か', pillar: 'ビジネス', file: 'value-chain.md',
    tag: '機体メーカーは<b>インテグレーター</b>です。航空機の価値の大半は、エンジンメーカーや何層ものサプライヤーから買っています。',
    code: vc.code,
    html: svg(
      wire('aec-vc-w0', 'M 138 284 L 138 254', {}) + wire('aec-vc-w1', 'M 389 284 L 389 254', {}) +
      wire('aec-vc-w2', 'M 98 192 L 120 166', {}) + wire('aec-vc-w3', 'M 264 192 L 236 166', {}) +
      wire('aec-vc-w4', 'M 290 136 L 266 136', {}) + wire('aec-vc-w5', 'M 150 102 L 190 72', {})) +
      box('aec-vc-cus', 150, 14, 230, 54, '航空会社とリース会社', '何年も前に発注 · 支払い · 運航', 'amber') +
      box('aec-vc-oem', 40, 104, 224, 60, '機体メーカー', '設計 · 組立 · 認証取得', 'green') +
      box('aec-vc-eng', 292, 104, 216, 60, 'エンジンメーカー', '多くは2種類のエンジンから選択', 'red') +
      VC_T1.map(function (r, k) { return box('aec-vc-k' + k, 20 + k * 166, 194, 156, 58, r[0], r[1], 'blue'); }).join('') +
      box('aec-vc-t2', 20, 286, 236, 54, 'Tier 2', '機械加工部品 · 鋳造品 · 配線', 'purple') +
      box('aec-vc-t3', 270, 286, 238, 54, 'Tier 3', 'アルミ · チタン · 炭素繊維', 'gray') +
      vcBar() +
      I('aec-vc-cap', VC_X0, 332, f('正味価格${0}M · 架空の内訳', VC_NET), { w: 480, cls: 'aes-cap hidden' }) +
      side('aec-vc-side', 524, 14, 260) +
      moral('aec-vc-moral', 0, 404, 800, '機体メーカーがまとめ上げ、価値の大半はサプライヤーから来る'),
    steps: [
      { line: vc.at('h1', 'oem'), say: '頂点にいるのが<b>機体メーカー</b>（OEM）です。航空機を設計し、組み立て、認証を取り、販売します。', run: function (a) {
        a.text('aec-vc-side', hd('機体メーカー') + li('大型ジェット機は、ほぼすべてを2社が納入しています。<b>エアバス</b>と<b>ボーイング</b>です。') +
          li('リージョナルジェット、ビジネスジェット、ヘリコプター、防衛用の機体には、それぞれのメーカーがあります。'));
        paint(a, VC_ALL, 'aec-vc-oem aec-vc-side');
        wires(a, VC_W, '');
      }, wait: 3600 },
      { line: vc.at('eng'), say: 'エンジンは別の<b>エンジンメーカー</b>が作ります。多くの機種では、航空会社が2種類のエンジンから1つを選びます。', run: function (a) {
        a.text('aec-vc-side', hd('エンジンメーカー') + li('大型ジェットエンジンを作れるのはごく少数の会社で、多くは<b>合弁</b>で作っています。') +
          li('エンジンは航空機で最も高価な単体部品です。'));
        paint(a, VC_ALL, 'aec-vc-oem aec-vc-eng aec-vc-side');
        wires(a, VC_W, 'aec-vc-w4');
      }, wait: 3600 },
      { line: vc.at('t1'), say: '<b>Tier 1</b>サプライヤーは、主翼、胴体セクション、降着装置、アビオニクス、客室など、構造やシステムを丸ごと納めます。', run: function (a) {
        a.text('aec-vc-side', hd('Tier 1') + li('大企業が多く、機体メーカーと<b>設計作業</b>やリスクを分担することもよくあります。') +
          li('各Tier 1は、より小さなサプライヤーの連鎖を自ら管理します。'));
        paint(a, VC_ALL, 'aec-vc-oem aec-vc-eng ' + VC_T1B.join(' ') + ' aec-vc-side');
        wires(a, VC_W, 'aec-vc-w2 aec-vc-w3 aec-vc-w4');
      }, wait: 3800 },
      { line: vc.at('t2'), say: '<b>Tier 2と3</b>は部品と素材を作ります。機械加工の金具、鋳造品、配線、金属や炭素繊維です。', run: function (a) {
        a.text('aec-vc-side', hd('Tier 2と3') + li('特別な技術と認定を持つ中小企業が多くあります。') +
          li('小さなサプライヤーの部品が1つ遅れるだけで、最終組立ラインが止まることがあります。'));
        paint(a, VC_ALL, VC_TREE + ' aec-vc-side');
        wires(a, VC_W, 'aec-vc-w0 aec-vc-w1 aec-vc-w2 aec-vc-w3 aec-vc-w4');
        a.flash('aec-vc-t2 aec-vc-t3');
      }, wait: 3800 },
      { line: vc.at('h2', 'cus', 'pdp'), say: '顧客は<b>航空会社とリース会社</b>です。何年も前に発注し、前払金を払い、残りを引き渡し時に払います。', run: function (a) {
        a.text('aec-vc-side', hd('受注と受注残') + li('未納の受注が<b>受注残</b>となり、多くは何年分もの生産量になります。') +
          li('大口の受注には大きな値引きがあるので、<b>正味価格</b>は定価よりかなり低くなります。'));
        paint(a, VC_ALL, VC_TREE + ' aec-vc-cus aec-vc-side');
        wires(a, VC_W, VC_W.join(' '));
        a.send('aec-vc-oem', 'aec-vc-cus', '引き渡し');
      }, wait: 4000 },
      { line: vc.at('h3', 'sp'), say: f('<b>${0}M</b>で売れた架空の機体1機で、お金の流れを追ってみましょう。1ドルずつ、どこへ行くでしょうか。', VC_NET), run: function (a) {
        a.text('aec-vc-side', hd('架空の内訳') + li(f('エンジン<b>{0}</b> · システム<b>{1}</b>', VC_SPLIT[0][1], VC_SPLIT[1][1])) +
          li(f('構造<b>{0}</b> · 機体メーカー自身の作業と利益<b>{1}</b>', VC_SPLIT[2][1], VC_SPLIT[3][1])) + li('金額はすべて百万ドル単位。'));
        paint(a, VC_ALL, VC_TREE + ' aec-vc-cus ' + VC_BAR.join(' ') + ' aec-vc-cap aec-vc-side');
        wires(a, VC_W, VC_W.join(' '));
        mark(a, VC_BAR, [], 'aes-dim');
      }, wait: 4000 },
      { line: vc.at('bp'), say: f('価格の<b>{0}%</b>は外部から購入しています。機体メーカーが加えるのは、設計、組立、認証、そしてブランドです。', VC_BPCT), run: function (a) {
        a.text('aec-vc-side', hd(f('{0}%を外部購入', VC_BPCT)) + li(f('{0} ÷ {1} = {2}%', VC_BOUGHT, VC_NET, VC_BPCT)) +
          li('だから機体メーカーの利益は、価格、品質、納期といった<b>サプライヤー管理</b>にかかっています。'));
        paint(a, VC_ALL, VC_TREE + ' aec-vc-cus ' + VC_BAR.join(' ') + ' aec-vc-cap aec-vc-side');
        wires(a, VC_W, VC_W.join(' '));
        mark(a, VC_BAR, ['aec-vc-s3'], 'aes-dim');
        a.flash('aec-vc-s0 aec-vc-s1 aec-vc-s2');
      }, wait: 4000 },
      { line: vc.at('h4', 'jp'), say: '日本では、サプライヤーとの会議や業界ニュースでこれらの言葉を耳にします。', run: function (a) {
        a.text('aec-vc-side', hd('日本語では') + li(jp('機体メーカー', 'kitai mēkā', 'airframer')) + li(jp('サプライヤー', 'sapuraiyā', 'supplier')) +
          li(jp('部品', 'buhin', 'part')) + li(jp('受注残', 'juchūzan', 'backlog')));
        paint(a, VC_ALL, VC_TREE + ' aec-vc-cus ' + VC_BAR.join(' ') + ' aec-vc-cap aec-vc-side');
        wires(a, VC_W, VC_W.join(' '));
        mark(a, VC_BAR, [], 'aes-dim');
      }, wait: 3800 },
      { line: vc.at('oem', 'bp'), say: 'まとめ：航空機は<b>会社の連鎖</b>です。機体メーカーが先頭に立ち、価値の大半はサプライヤーへ流れます。', run: function (a) {
        a.text('aec-vc-side', hd('覚えておくこと') + li('頂点に機体メーカーとエンジンメーカー、その下にTier 1、2、3。') +
          li('顧客は何年も前に発注するので、<b>受注残</b>が連鎖全体を動かします。'));
        paint(a, VC_ALL, VC_TREE + ' aec-vc-cus ' + VC_BAR.join(' ') + ' aec-vc-cap aec-vc-side aec-vc-moral');
        wires(a, VC_W, VC_W.join(' '));
        mark(a, VC_BAR, [], 'aes-dim');
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. Long programmes and the learning curve ======================= */
  /* fictional programme: yearly cash in $ bn, years 1..15 (1-5 development, 6+ production) */
  var PG_Y = [-1, -2, -3, -3, -2, -1, 0, 1, 2, 3, 3, 3, 3, 3, 3];
  var PG_C = []; PG_Y.reduce(function (s, v) { s += v; PG_C.push(s); return s; }, 0);
  var PG_DEV = -sum(PG_Y.slice(0, 5));
  var PG_LOW = Math.min.apply(null, PG_C);
  var PG_BE = PG_C.indexOf(0, PG_C.indexOf(PG_LOW)) + 1;   /* first year the cumulative cash is back to zero */
  var PG_END = PG_C[PG_C.length - 1];
  /* learning curve: labour hours (thousand) of unit 1, and the rate per doubling of cumulative units */
  var LC_T1 = 100, LC_R = 0.85, LC_U = [1, 2, 4, 8, 16, 32, 64, 128];
  var LC_H = LC_U.map(function (u, k) { return Math.round(LC_T1 * Math.pow(LC_R, k)); });
  var LC_LAST = Math.round(100 * Math.pow(LC_R, 7));
  if (PG_C.length !== 15 || PG_DEV !== 11 || PG_LOW !== -12 || PG_BE !== 12 || PG_END !== 9 ||
    LC_H.join() !== '100,85,72,61,52,44,38,32' || LC_LAST !== 32) throw new Error('aero-programme-economics: data');
  var pg = notes('aero-programme-economics', [
    ['h1', '# 新しい航空機プログラム（架空）'],
    ['dev', f('1〜5年目：設計、試験、認証 · −${0} bn、売上なし', PG_DEV)],
    ['ear', '初期の機体は価格より製造コストが高い'],
    ['low', f('最低点：6〜7年目に−${0} bn', -PG_LOW)],
    ['be', f('{0}年目にゼロへ回復 · 15年目までに+${1} bn', PG_BE, PG_END)],
    ['b1', ''],
    ['h2', '# 習熟曲線'],
    ['lc', f('機数が2倍になるごとに工数 × {0}', LC_R)],
    ['lcv', f('1号機：{0}千時間 · 128号機：{1}千時間（{2}%）', LC_H[0], LC_H[7], LC_LAST)],
    ['b2', ''],
    ['h3', '# なぜ重要か'],
    ['w1', '遅延や遅い増産は数十億ドルの損失'],
    ['w2', 'プログラムは20〜40年で評価される'],
    ['w3', 'サプライヤーも同じペースで増産しなければならない'],
    ['b3', ''],
    ['jp', '# 習熟曲線 shūjuku kyokusen · learning curve']
  ]);
  var PG_X0 = 30, PG_BW = 18, PG_GAP = 5, PG_ZERO = 170, PG_PX = 10;
  var PG_B = ids('aec-pg-b', 15), PG_L = ids('aec-pg-l', 15);
  var LC_X0 = 424, LC_BW = 34, LC_GAP = 10, LC_BASE = 284, LC_PX = 2;
  var LC_B = ids('aec-lc-b', 8), LC_V = ids('aec-lc-v', 8), LC_L = ids('aec-lc-l', 8);
  var PG_ALL = PG_B.concat(PG_L, LC_B, LC_V, LC_L, ['aec-pg-cap', 'aec-pg-axis', 'aec-pg-dev', 'aec-pg-prod', 'aec-pg-be', 'aec-lc-cap',
    'aec-lc-tag', 'aec-pg-note', 'aec-pg-moral']);
  var pgBars = function (n) { return PG_B.slice(0, n).concat(PG_L.slice(0, n)).join(' '); };
  var lcBars = function (n) { return LC_B.slice(0, n).concat(LC_V.slice(0, n), LC_L.slice(0, n)).join(' '); };
  var PG_FIX = 'aec-pg-cap aec-pg-axis aec-pg-note';
  S.push({
    level: 'core', id: 'aero-programme-economics', title: '長いプログラムと習熟曲線', pillar: 'ビジネス', file: 'programme.md',
    tag: '新しい航空機には<b>最初の販売の何年も前から</b>数十億ドルがかかります。それを取り戻す仕組みが習熟曲線です。',
    code: pg.code,
    html:
      I('aec-pg-cap', PG_X0, 30, '累積キャッシュ、$ bn · 架空のプログラム', { w: 360, cls: 'aes-cap hidden' }) +
      I('aec-pg-axis', PG_X0 - 6, PG_ZERO, '', { w: 15 * (PG_BW + PG_GAP) + 8, h: 2, cls: 'aes-axis hidden' }) +
      PG_C.map(function (c, k) {
        var x = PG_X0 + k * (PG_BW + PG_GAP), h = Math.max(3, Math.abs(c) * PG_PX), top = c >= 0 ? PG_ZERO - h : PG_ZERO + 2;
        return I('aec-pg-b' + k, x, top, '', { w: PG_BW, h: h, cls: 'aes-vbar ' + (k < 5 ? 'red' : c < 0 ? 'amber' : 'green') + ' hidden' }) +
          I('aec-pg-l' + k, x - 3, c < 0 ? PG_ZERO - 18 : PG_ZERO + 6, String(k + 1), { w: PG_BW + 6, cls: 'aes-tick hidden' });
      }).join('') +
      I('aec-pg-dev', PG_X0, 312, '開発', { w: 5 * (PG_BW + PG_GAP) - PG_GAP, cls: 'aes-tag red hidden' }) +
      I('aec-pg-prod', PG_X0 + 5 * (PG_BW + PG_GAP), 312, '生産と販売', { w: 10 * (PG_BW + PG_GAP) - PG_GAP, cls: 'aes-tag green hidden' }) +
      I('aec-pg-be', PG_X0 + 6 * (PG_BW + PG_GAP), 104, f('損益分岐 · {0}年目', PG_BE), { w: 132, cls: 'aes-tag purple hidden' }) +
      I('aec-lc-cap', LC_X0, 30, '1機あたりの作業工数（千時間）', { w: 352, cls: 'aes-cap hidden' }) +
      LC_H.map(function (v, k) {
        var x = LC_X0 + k * (LC_BW + LC_GAP), h = v * LC_PX;
        return I('aec-lc-b' + k, x, LC_BASE - h, '', { w: LC_BW, h: h, cls: 'aes-vbar blue hidden' }) +
          I('aec-lc-v' + k, x - 4, LC_BASE - h - 20, String(v), { w: LC_BW + 8, cls: 'aes-tick aes-tickv hidden' }) +
          I('aec-lc-l' + k, x - 4, LC_BASE + 6, '#' + LC_U[k], { w: LC_BW + 8, cls: 'aes-tick hidden' });
      }).join('') +
      I('aec-lc-tag', LC_X0, 312, f('機数が2倍になるごとに × {0}', LC_R), { w: 352, cls: 'aes-tag blue hidden' }) +
      I('aec-pg-note', 20, 350, '', { w: 760, cls: 'card gray aes-side hidden' }) +
      moral('aec-pg-moral', 0, 404, 800, '何年も投資し、コストが下がるにつれて1機ずつ取り戻す'),
    steps: [
      { line: pg.at('h1', 'dev'), say: f('新しい航空機には、何年もの設計、試験、認証が必要です。この架空のプログラムでは、1機も売れないうちに<b>${0} bn</b>が出ていきます。', PG_DEV), run: function (a) {
        a.text('aec-pg-note', li('各棒は、その年の終わりでのプログラムの<b>累積</b>キャッシュです。'));
        paint(a, PG_ALL, PG_FIX + ' ' + pgBars(5) + ' aec-pg-dev');
      }, wait: 4000 },
      { line: pg.at('ear', 'low'), say: f('6年目に引き渡しが始まりますが、初期の機体は価格より製造コストが高くなります。最低点は<b>−${0} bn</b>です。', -PG_LOW), run: function (a) {
        a.text('aec-pg-note', li('初期の機体には、新しい工具、新しい作業者、組立中に見つかった手直しなどで、多くの余分な工数がかかります。'));
        paint(a, PG_ALL, PG_FIX + ' ' + pgBars(7) + ' aec-pg-dev aec-pg-prod');
        a.flash('aec-pg-b6');
      }, wait: 4000 },
      { line: pg.at('h2', 'lc'), say: f('コストはなぜ下がるのでしょう。<b>習熟曲線</b>です。1号機は{0}千時間かかり、2号機はわずか{1}千時間です。', LC_H[0], LC_H[1]), run: function (a) {
        a.text('aec-pg-note', li('作業者、工具、工程は繰り返すほど上達します。航空宇宙産業では1930年代からこの効果を測ってきました。'));
        paint(a, PG_ALL, PG_FIX + ' ' + pgBars(7) + ' aec-pg-dev aec-pg-prod aec-lc-cap ' + lcBars(2));
      }, wait: 3800 },
      { line: pg.at('lc', 'lcv'), say: f('機数が<b>2倍</b>になるたびに、工数は{0}倍になります。128号機では1号機のわずか<b>{1}%</b>です。', LC_R, LC_LAST), run: function (a) {
        a.text('aec-pg-note', li(f('「{0}%曲線」：{1} → {2} → {3} → … → {4}千時間。', Math.round(LC_R * 100), LC_H[0], LC_H[1], LC_H[2], LC_H[7])));
        paint(a, PG_ALL, PG_FIX + ' ' + pgBars(7) + ' aec-pg-dev aec-pg-prod aec-lc-cap ' + lcBars(8) + ' aec-lc-tag');
      }, wait: 4200 },
      { line: pg.at('be'), say: '1機あたりのコストが価格を下回ると、毎年キャッシュが増えます。それでも累積の線は何年もゼロを下回ったままです。', run: function (a) {
        a.text('aec-pg-note', li('コストが下がるにつれて1機あたりの利益は増えますが、開発で掘った深い穴を埋めるには多くの引き渡しが必要です。'));
        paint(a, PG_ALL, PG_FIX + ' ' + pgBars(11) + ' aec-pg-dev aec-pg-prod aec-lc-cap ' + lcBars(8) + ' aec-lc-tag');
      }, wait: 3800 },
      { line: pg.at('be'), say: f('プログラムがゼロに戻るのは<b>{0}年目</b>になってからで、15年目までに${1} bnを稼ぎます。', PG_BE, PG_END), run: function (a) {
        a.text('aec-pg-note', li('成功したプログラムはその後も<b>何十年も</b>生産を続け、予備部品でも稼ぎます。'));
        paint(a, PG_ALL, PG_FIX + ' ' + pgBars(15) + ' aec-pg-dev aec-pg-prod aec-pg-be aec-lc-cap ' + lcBars(8) + ' aec-lc-tag');
        a.flash('aec-pg-b11');
      }, wait: 4000 },
      { line: pg.at('h3', 'w1'), say: 'この形を見れば、<b>遅延</b>がなぜこれほど高くつくかがわかります。1年遅れるごとに損益分岐点が先へ延びるのです。', run: function (a) {
        a.text('aec-pg-note', li('<b>生産の立ち上げ</b>が遅いと、毎年の機数も、習熟も、キャッシュも少なくなります。'));
        paint(a, PG_ALL, PG_FIX + ' ' + pgBars(15) + ' aec-pg-dev aec-pg-prod aec-pg-be aec-lc-cap ' + lcBars(8) + ' aec-lc-tag');
        a.flash('aec-pg-dev');
      }, wait: 3800 },
      { line: pg.at('w2', 'w3'), say: 'プログラムは<b>20〜40年</b>で評価され、連鎖の中のすべてのサプライヤーが同じペースで増産しなければなりません。', run: function (a) {
        a.text('aec-pg-note', li('機体メーカーが月産の<b>生産レート</b>を上げると、何千ものサプライヤーが人、機械、材料を増やす必要があります。'));
        paint(a, PG_ALL, PG_FIX + ' ' + pgBars(15) + ' aec-pg-dev aec-pg-prod aec-pg-be aec-lc-cap ' + lcBars(8) + ' aec-lc-tag');
      }, wait: 3800 },
      { line: pg.at('jp'), say: 'まとめ：航空宇宙は<b>長期戦</b>です。まず何年も投資し、その後は習熟がコストを下げ、キャッシュを取り戻します。', run: function (a) {
        paint(a, PG_ALL, 'aec-pg-cap aec-pg-axis ' + pgBars(15) + ' aec-pg-dev aec-pg-prod aec-pg-be aec-lc-cap ' + lcBars(8) + ' aec-lc-tag aec-pg-moral');
      }, wait: 4000 }
    ]
  });

  /* ======================= 3. The aftermarket ======================= */
  /* fictional engine programme: maker's profit per engine, $ tenths of a million, by period */
  var AM_P = [['販売', -20], ['1〜5年', 5], ['6〜10年', 30], ['11〜15年', 35], ['16〜20年', 30], ['21〜25年', 15]];
  var AM_C = []; AM_P.reduce(function (s, r) { s += r[1]; AM_C.push(s); return s; }, 0);
  var AM_AFTER = sum(AM_P.slice(1).map(function (r) { return r[1]; }));
  var AM_BEI = AM_C.indexOf(AM_C.filter(function (c) { return c >= 0; })[0]);
  /* pay-per-flight-hour example: $ per engine flight hour × hours a year */
  var AM_RATE = 250, AM_FH = 3200, AM_YEAR = AM_RATE * AM_FH;
  var t1 = function (v) { return (v / 10).toFixed(1); };
  if (AM_C.join() !== '-20,-15,15,50,80,95' || AM_AFTER !== 115 || AM_BEI !== 2 || AM_YEAR !== 800000) throw new Error('aero-aftermarket: data');
  var am = notes('aero-aftermarket', [
    ['h1', '# エンジン1台の25年（架空、$M）'],
    ['sale', f('原価割れで販売：{0}', t1(AM_P[0][1]))],
    ['after', f('25年間の部品とサービス：+{0}', t1(AM_AFTER))],
    ['life', f('生涯利益：+{0}', t1(AM_C[5]))],
    ['b1', ''],
    ['h2', '# MRO：整備、修理、オーバーホール'],
    ['line', 'ライン：空港での毎日の点検と小さな修理'],
    ['base', 'ベース：格納庫での重整備、1機あたり数週間'],
    ['engs', 'エンジンのショップビジット：最大の単独コスト'],
    ['comp', '装備品：車輪、ブレーキ、アビオニクス機器'],
    ['b2', ''],
    ['h3', '# 航空会社の支払い方'],
    ['tm', 'タイム・アンド・マテリアル：作業ごとに支払う'],
    ['pfh', f('飛行時間あたり：${0} × {1}時間 = 年間${2}', AM_RATE, num(AM_FH), num(AM_YEAR))],
    ['b3', ''],
    ['jp', '# 整備 seibi · maintenance · アフターマーケット']
  ]);
  var AM_X0 = 40, AM_BW = 50, AM_GAP = 16, AM_ZERO = 246, AM_PX = 2;
  var AM_B = ids('aec-am-b', 6), AM_V = ids('aec-am-v', 6), AM_L = ids('aec-am-l', 6);
  var AM_MRO = [['ライン', 'ゲートで', 'blue'], ['ベース', '格納庫での点検', 'purple'], ['エンジン', 'ショップビジット', 'red'], ['装備品', '修理工場', 'amber']];
  var AM_M = ids('aec-am-m', 4);
  var AM_ALL = AM_B.concat(AM_V, AM_L, AM_M, ['aec-am-cap', 'aec-am-axis', 'aec-am-be', 'aec-am-side', 'aec-am-moral']);
  var amBars = function (n) { return AM_B.slice(0, n).concat(AM_V.slice(0, n), AM_L.slice(0, n)).join(' '); };
  var AM_FIX = 'aec-am-cap aec-am-axis aec-am-side';
  S.push({
    level: 'core', id: 'aero-aftermarket', title: 'アフターマーケットとMROの経済', pillar: 'ビジネス', file: 'aftermarket.md',
    tag: 'エンジンは<b>原価割れ</b>で売られることが多く、利益は何十年にもわたる予備部品と整備から生まれます。',
    code: am.code,
    html:
      I('aec-am-cap', 20, 22, 'エンジン1台あたりの累積利益、$M · 架空', { w: 440, cls: 'aes-cap hidden' }) +
      I('aec-am-axis', 26, AM_ZERO, '', { w: 6 * (AM_BW + AM_GAP) + 10, h: 2, cls: 'aes-axis hidden' }) +
      AM_C.map(function (c, k) {
        var x = AM_X0 + k * (AM_BW + AM_GAP), h = Math.max(3, Math.abs(c) * AM_PX), top = c >= 0 ? AM_ZERO - h : AM_ZERO + 2;
        return I('aec-am-b' + k, x, top, '', { w: AM_BW, h: h, cls: 'aes-vbar ' + (c < 0 ? 'red' : 'green') + ' hidden' }) +
          I('aec-am-v' + k, x - 6, c >= 0 ? top - 20 : top + h + 4, (c > 0 ? '+' : '') + t1(c), { w: AM_BW + 12, cls: 'aes-tick aes-tickv hidden' }) +
          I('aec-am-l' + k, x - 8, 316, AM_P[k][0], { w: AM_BW + 16, cls: 'aes-tick hidden' });
      }).join('') +
      I('aec-am-be', AM_X0 + 2 * (AM_BW + AM_GAP) - 20, 140, '利益がプラスに', { w: 110, cls: 'aes-tag purple hidden' }) +
      AM_MRO.map(function (r, k) { return box('aec-am-m' + k, 20 + k * 112, 340, 104, 56, r[0], r[1], r[2]); }).join('') +
      side('aec-am-side', 480, 22, 300) +
      moral('aec-am-moral', 0, 404, 800, 'エンジンを売り、何十年もの運航で稼ぐ'),
    steps: [
      { line: am.at('h1', 'sale'), say: f('エンジンメーカーが、新しいエンジンを製造コストより<b>{0}百万ドル安く</b>売ります。なぜそんなことをするのでしょう。', t1(-AM_P[0][1])), run: function (a) {
        a.text('aec-am-side', hd('販売') + li('機体メーカーと航空会社は強く値下げを求め、ライバルのエンジンメーカーが1機ごとに競います。') +
          li('販売を勝ち取ることは、<b>稼働機材</b>を勝ち取ることです。25年以上飛び続けるエンジンです。'));
        paint(a, AM_ALL, AM_FIX + ' ' + amBars(1));
      }, wait: 4000 },
      { line: am.at('after'), say: '最初の数年はエンジンにほとんど作業が要らず、その多くは保証の範囲です。利益はゆっくり入ってきます。', run: function (a) {
        a.text('aec-am-side', hd('1〜5年目') + li('新しいエンジンは信頼性が高く、修理は少なく、保証作業は利益になりません。'));
        paint(a, AM_ALL, AM_FIX + ' ' + amBars(2));
      }, wait: 3600 },
      { line: am.at('after', 'engs'), say: '次に<b>ショップビジット</b>が来ます。エンジンを分解し、摩耗した部品を交換し、寿命が決まった部品を取り替えます。', run: function (a) {
        a.text('aec-am-side', hd('ショップビジット') + li('1回のビジットに数百万ドルかかることもあり、その多くはエンジンメーカーの<b>新品部品</b>です。') +
          li('一部の部品には飛行サイクルで決まった<b>寿命限界</b>があり、状態にかかわらず交換しなければなりません。'));
        paint(a, AM_ALL, AM_FIX + ' ' + amBars(3) + ' aec-am-be');
        a.flash('aec-am-b2');
      }, wait: 4000 },
      { line: am.at('life'), say: f('25年間でアフターマーケットは<b>+{0}</b>を稼ぎ、販売時の{1}の損失を大きく上回ります。', t1(AM_AFTER), t1(AM_P[0][1])), run: function (a) {
        a.text('aec-am-side', hd(f('生涯 +{0}', t1(AM_C[5]))) + li(f('{0} + {1} = {2} ($M)', t1(AM_P[0][1]), t1(AM_AFTER), t1(AM_C[5]))) +
          li('この「かみそりと替え刃」型のモデルがあるから、エンジンメーカーは<b>運航中の機材</b>をとても大切にします。'));
        paint(a, AM_ALL, AM_FIX + ' ' + amBars(6) + ' aec-am-be');
      }, wait: 4000 },
      { line: am.at('h2', 'line', 'base', 'engs', 'comp'), say: '航空機を飛ばし続ける仕事全体を<b>MRO</b>と呼びます。整備、修理、オーバーホールです。主に4種類あります。', run: function (a) {
        a.text('aec-am-side', hd('MROの4種類') + li('<b>ライン</b>：飛行の合間の機体外部点検と簡単な修理。') +
          li('<b>ベース</b>：格納庫での重整備。') + li('専門ショップでの<b>エンジン</b>のショップビジットと<b>装備品</b>の修理。'));
        paint(a, AM_ALL, AM_FIX + ' ' + amBars(6) + ' ' + AM_M.join(' '));
        mark(a, AM_M, [], 'aes-on');
      }, wait: 4200 },
      { line: am.at('engs'), say: 'エンジンは通常、航空会社の整備費の<b>最大の部分</b>を占めるので、アフターマーケットでいちばんの獲物になります。', run: function (a) {
        a.text('aec-am-side', hd('誰が作業するか') + li('エンジンメーカーと機体メーカー、航空会社系のMRO会社、<b>独立系</b>のMROショップが競い合います。') +
          li('承認された代替部品や中古の使用可能部品は、航空会社に安い選択肢を与えます。'));
        paint(a, AM_ALL, AM_FIX + ' ' + amBars(6) + ' ' + AM_M.join(' '));
        mark(a, AM_M, ['aec-am-m2'], 'aes-on');
      }, wait: 4000 },
      { line: am.at('h3', 'tm'), say: '航空会社の支払い方は主に2つです。<b>タイム・アンド・マテリアル</b>では作業ごとに払い、思わぬ出費のリスクを自分で負います。', run: function (a) {
        a.text('aec-am-side', hd('タイム・アンド・マテリアル') + li('ショップビジットは1回ずつ見積もり、請求されます。作業時間と部品代です。') +
          li('支出は波が大きく、何年もほとんど出費がないあと、非常に大きな請求が来ます。'));
        paint(a, AM_ALL, AM_FIX + ' ' + amBars(6) + ' ' + AM_M.join(' '));
        mark(a, AM_M, [], 'aes-on');
      }, wait: 3800 },
      { line: am.at('pfh'), say: f('あるいは<b>飛行時間あたり</b>の固定料金です。${0} × {1}時間 = 年間<b>${2}</b>で、リスクはメーカーが負います。', AM_RATE, num(AM_FH), num(AM_YEAR)), run: function (a) {
        a.text('aec-am-side', hd('飛行時間あたり') + li(f('エンジン1台あたり ${0} × {1}時間 = 年間${2}', AM_RATE, num(AM_FH), num(AM_YEAR))) +
          li('航空会社にとってはコストが平準化されます。エンジンの信頼性が高ければメーカーが得をし、低ければ損をします。'));
        paint(a, AM_ALL, AM_FIX + ' ' + amBars(6) + ' ' + AM_M.join(' '));
        mark(a, AM_M, [], 'aes-on');
      }, wait: 4000 },
      { line: am.at('jp'), say: 'まとめ：航空宇宙では、販売は始まりにすぎません。利益の多くは<b>アフターマーケット</b>で生まれます。', run: function (a) {
        a.text('aec-am-side', hd('日本語では') + li(jp('整備', 'seibi', 'maintenance')) + li(jp('部品交換', 'buhin kōkan', '部品交換')) +
          li(jp('アフターマーケット', 'afutā māketto', 'aftermarket')));
        paint(a, AM_ALL, AM_FIX + ' ' + amBars(6) + ' ' + AM_M.join(' ') + ' aec-am-moral');
        mark(a, AM_M, [], 'aes-on');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'aero-value-chain': {
      facts: [['機体メーカー（OEM）', '航空機全体を設計、組立、認証取得、販売する会社。'],
        ['Tier 1', '大きな構造やシステムを直接納めるサプライヤー。設計作業やリスクを分担することが多い。'],
        ['Tier 2 / Tier 3', '上の層に部品、加工、素材を納めるサプライヤー。'],
        ['受注残', '受注したがまだ引き渡していない注文。大型ジェット機では何年分もの生産になることが多い。'],
        ['正味価格', '値引き後に顧客が実際に払う価格。通常は定価よりかなり低い。']],
      pitfalls: ['機体メーカーが機体の大部分を自社で作ると考えること。価値の大半は外部から買っています。',
        '定価を実際の価格だと読むこと。大口受注には大きな非公開の値引きがあります。',
        '小さなサプライヤー1社が最終組立ライン全体を止めうることを忘れること。'],
      uses: ['各Tier 1の背後にいるTier 2と3のサプライヤーを可視化するサプライヤーリスクのダッシュボード。',
        '受注残、前払金、引き渡し日を追う営業・財務チーム。'],
      interview: [{ q: '機体メーカーがインテグレーターと呼ばれるのはなぜですか。', a: '航空機全体を設計し、組み立て、認証を取りますが、価値の大半（エンジン、システム、構造）はサプライヤーから買っているからです。強みは統合、サプライヤー管理、認証にあります。' },
        { q: '受注残とは何で、なぜ重要ですか。', a: '未納の受注です。何年分もの将来の生産を示し、サプライヤーの能力と投資の目安になり、投資家にも注目されます。' }]
    },
    'aero-programme-economics': {
      facts: [['プログラム', '1つの航空機またはエンジンのファミリー。立ち上げから生産とサポートの終了まで。'],
        ['習熟曲線', '累積生産数が2倍になるごとに、1台あたりのコストや工数が一定の割合で下がること。'],
        ['85%曲線', '機数が2倍になるごとに、工数が前の85%に下がる。'],
        ['生産レート', '1か月に作る機数。上げることを増産（ランプアップ）と呼ぶ。'],
        ['損益分岐', 'プログラムの累積キャッシュがゼロに戻る年。']],
      pitfalls: ['プログラム全体ではなく、1年分の結果で評価すること。',
        '習熟曲線が自然に続くと思い込むこと。設計変更や人の入れ替わりで元に戻ります。',
        'サプライヤーがついて来られるか確かめずに増産を計画すること。'],
      uses: ['初期の機体や長期契約の価格設定。', '生産レート、人員、サプライヤーの能力の計画。',
        'プログラムが初期に赤字になる理由を投資家に説明すること。'],
      interview: [{ q: '85%の習熟曲線を説明してください。', a: '累積の機数が2倍になるたびに、1台あたりの工数が前の85%になります。1号機に100の手間がかかるなら、2号機は85、4号機は約72です。' },
        { q: '航空機プログラムの遅延がこれほど高くつくのはなぜですか。', a: '開発費はすでに使われ、売上は先送りになり、顧客への違約金が発生することもあり、1年遅れるごとに損益分岐点が先へ延びるからです。' }]
    },
    'aero-aftermarket': {
      facts: [['アフターマーケット', '製品の引き渡し後に販売される予備部品、修理、サービス。'],
        ['MRO', '整備、修理、オーバーホール。'],
        ['ショップビジット', 'エンジンを取り卸してショップへ運び、分解して修復すること。'],
        ['時間限界部品（LLP）', '飛行サイクルや時間に厳格な上限がある部品。上限に達したら交換する。'],
        ['飛行時間あたりの契約', '航空会社が飛行1時間あたりの固定料金を払い、整備は提供者が引き受ける。']],
      pitfalls: ['販売時の利益率だけでエンジンプログラムを評価すること。',
        '飛行時間あたりの契約では、信頼性のリスクが提供者に移ることを忘れること。',
        '独立系ショップや代替部品との競争を無視すること。'],
      uses: ['サービス契約や機材サポートチームを作るエンジンメーカー。',
        'タイム・アンド・マテリアルの見積もりと飛行時間あたりの提案を比べる航空会社。', '整備状態で機体を評価するリース会社。'],
      interview: [{ q: 'エンジンが赤字で売られることがあるのはなぜですか。', a: '機体への搭載を勝ち取り、稼働機材を築くためです。25年以上の予備部品とサービスが、販売時の損失をはるかに上回る利益をもたらします。' },
        { q: 'MROの主な4種類を挙げてください。', a: 'ライン整備、ベース（重）整備、エンジンのショップビジット、装備品の修理です。' }]
    }
  });
})();
