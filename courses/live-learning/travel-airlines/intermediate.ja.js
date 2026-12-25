/* Travel & Airlines track: Intermediate lessons (level 'mid'): the life of a booking, the airline systems map and the KPIs an airline runs on.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; steps find their note lines by fixed keys
 * (notes().at), so the Japanese copy stays aligned. Every step paints its full end state (kit().paint shows
 * exactly the listed items), so a deep link lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples (Hoshi Air, airline code ZZ). CSS: core.css + intermediate.css (prefix tvl-). */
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

  /* ======================= 1. Life of a booking ======================= */
  var N1 = notes('ta-pnr-life', [
    ['h', '# 予約は PNR'],
    ['name', '氏名：誰が旅行するか（予約番号：6文字）'],
    ['seg', '旅程：便、日付、クラス、ステータス（HK = 確定）'],
    ['ctc', '連絡先と発券期限（TKTL）'],
    ['b1', ''],
    ['h2', '# 航空券と支払い'],
    ['tkt', '電子航空券：13桁、1便につきクーポン1枚'],
    ['emd', 'EMD：座席や手荷物などの付帯サービス'],
    ['b2', ''],
    ['h3', '# 旅行当日'],
    ['ci', 'チェックイン（DCS）：座席、手荷物、搭乗券'],
    ['brd', '搭乗スキャン：クーポンのステータス → 搭乗済み → 飛行済み'],
    ['acc', '収入になるのはクーポンが飛行済みになったときだけ']
  ]);
  /* fictional booking: round trip in class K (fare from the core lesson), plus a paid seat */
  var P_FARE = 17000, P_COUPONS = 2, P_SEAT = 1000;
  var P_TKT = P_FARE * P_COUPONS, P_ALL = P_TKT + P_SEAT;
  var P_EARN = P_FARE + P_SEAT, P_LEFT = P_ALL - P_EARN;
  var P_TNO = '999-2400118735';
  if (P_TKT !== 34000 || P_ALL !== 35000 || P_EARN !== 18000 || P_LEFT !== 17000 || P_TNO.replace('-', '').length !== 13) throw new Error('ta-pnr-life: data drifted');
  var kp = kit('p');
  var P_LN = [
    '1.TANAKA/HANAMI MS',
    '2 ZZ 101 K 14MAR HNDCTS HK1 0900 1035',
    '3 ZZ 108 K 17MAR CTSHND HK1 1800 1935',
    'CTCE HANAMI.T//EXAMPLE.JP',
    'TKTL 10MAR',
    'SSR SEAT 12A · EMD 999-8800042216'
  ];
  var P_FA = 'FA ' + P_TNO + ' · ' + yen(P_TKT);
  var P_ST = ['予約', '発券', 'チェックイン済み', '搭乗済み', '飛行済み'];
  var P_CST = ['未発券', '未使用（有効）', 'チェックイン済み', '搭乗済み', '飛行済み'];
  var P_SX = function (k) { return 20 + 154 * k; };
  var pStrip = P_ST.map(function (s, k) {
    return kp.box('s' + k, P_SX(k), 300, '<b>' + s + '</b><small>' + ['PNR', '支払い', 'DCS', 'ゲートスキャン', '会計'][k] + '</small>', { w: 142, h: 54, cls: 'tvl-node ' + ['gray', 'blue', 'purple', 'amber', 'green'][k] });
  }).join('');
  var P_ALLS = 's0 s1 s2 s3 s4';
  var pLines = P_LN.map(function (t, k) { return kp.box('l' + k, 32, 58 + 28 * k, t, { w: 386, cls: 'tvl-ln' }); }).join('');
  var pCoupon = function (k, flt) { return kp.box('c' + k, 450, 20 + 78 * k, hd(f('クーポン {0} · {1}', k + 1, flt)) + fld('ステータス', P_CST[0]), { w: 330, cls: 'card ' + (k ? 'gray' : 'blue') + ' tvl-card' }); };
  var pMoney = function (a, un, ea) { a.text(kp.id('m'), hd('収入会計') + fld('未実現（販売済み・未搭乗）', yen(un)) + fld('実現した収入', yen(ea))); };
  var pState = function (a, o) {
    a.text(kp.id('l4'), o.tk ? P_FA : P_LN[4]);
    kp.mark(a, 'l4', o.tk ? 'l4' : '', 'tvl-on');
    a.text(kp.id('c0'), hd(f('クーポン {0} · {1}', 1, 'ZZ 101 HND–CTS')) + fld('ステータス', P_CST[o.c1]));
    a.text(kp.id('c1'), hd(f('クーポン {0} · {1}', 2, 'ZZ 108 CTS–HND')) + fld('ステータス', P_CST[o.tk ? 1 : 0]));
    pMoney(a, o.un, o.ea);
    kp.mark(a, P_ALLS, 's' + o.st, 'tvl-on');
  };
  S.push({
    level: 'mid', id: 'ta-pnr-life', title: '予約のライフサイクル：PNRから飛行済みクーポンまで', pillar: '業務プロセス', file: 'pnr-life.md',
    tag: '予約は<b>約束</b>（PNR）から<b>支払い</b>（航空券）、そして<b>収入</b>（飛行済みクーポン）へと進みます。',
    code: N1.code,
    html:
      kp.box('term', 20, 16, hd('PNR Q7XK2M · Hoshi Air'), { w: 410, h: 236, cls: 'card gray tvl-card tvl-term' }) +
      pLines + pCoupon(0, 'ZZ 101 HND–CTS') + pCoupon(1, 'ZZ 108 CTS–HND') +
      kp.box('m', 450, 176, hd('収入会計'), { w: 330, cls: 'card green tvl-card' }) +
      pStrip +
      kp.moral('PNR = 約束 · 航空券 = 支払い · 飛行済みクーポン = 収入'),
    steps: [
      { line: N1.at('h', 'name'), say: '予約は航空会社の予約システムの<b>PNR</b>（旅客予約記録）から始まります。6文字の<b>予約番号</b>が付きます。ここでは Q7XK2M です。', run: function (a) {
        kp.paint(a, 'term l0 ' + P_ALLS); pState(a, { tk: 0, c1: 0, un: 0, ea: 0, st: 0 });
      }, wait: 3800 },
      { line: N1.at('seg'), say: '旅程には1便ごとに1行あります。便名、クラス<b>K</b>、日付、空港、ステータス<b>HK</b>（確定）です。在庫システムは各便のK席を1つずつ確保しました。', run: function (a) {
        kp.paint(a, 'term l0 l1 l2 ' + P_ALLS); pState(a, { tk: 0, c1: 0, un: 0, ea: 0, st: 0 });
      }, wait: 4000 },
      { line: N1.at('ctc'), say: '連絡先と<b>発券期限</b>で PNR が完成します。支払うまで予約は約束にすぎず、期限を過ぎると席は販売に戻ります。', run: function (a) {
        kp.paint(a, 'term l0 l1 l2 l3 l4 ' + P_ALLS); pState(a, { tk: 0, c1: 0, un: 0, ea: 0, st: 0 }); a.flash(kp.id('l4'));
      }, wait: 4000 },
      { line: N1.at('h2', 'tkt'), say: f('支払うと<b>電子航空券</b>が発行されます。13桁の番号で、先頭3桁が航空会社を表します。<b>1便につきクーポン1枚</b>を持ち、どちらも「未使用」です。{0} はまだ収入ではありません。', yen(P_TKT)), run: function (a) {
        kp.paint(a, 'term l0 l1 l2 l3 l4 c0 c1 m ' + P_ALLS); pState(a, { tk: 1, c1: 1, un: P_TKT, ea: 0, st: 1 });
      }, wait: 4200 },
      { line: N1.at('emd'), say: f('Hanami さんは {0} で座席 12A を追加します。付帯サービスは航空券にひも付く<b>EMD</b>（電子雑費証票）で販売されます。未実現の金額：<b>{1}</b>。', yen(P_SEAT), yen(P_ALL)), run: function (a) {
        kp.paint(a, 'term l0 l1 l2 l3 l4 l5 c0 c1 m ' + P_ALLS); pState(a, { tk: 1, c1: 1, un: P_ALL, ea: 0, st: 1 }); a.flash(kp.id('l5'));
      }, wait: 4000 },
      { line: N1.at('h3', 'ci'), say: '当日、<b>出発管理システム（DCS）</b>でチェックインします。座席確定、手荷物タグ、搭乗券の発行。クーポン1は「チェックイン済み」になります。', run: function (a) {
        kp.paint(a, 'term l0 l1 l2 l3 l4 l5 c0 c1 m ' + P_ALLS); pState(a, { tk: 1, c1: 2, un: P_ALL, ea: 0, st: 2 });
      }, wait: 4000 },
      { line: N1.at('brd'), say: 'ゲートで搭乗券がスキャンされ、クーポン1は<b>搭乗済み</b>になります。DCS はロードシートのために誰が乗っているかを正確に把握し、ドアを閉められます。', run: function (a) {
        kp.paint(a, 'term l0 l1 l2 l3 l4 l5 c0 c1 m ' + P_ALLS); pState(a, { tk: 1, c1: 3, un: P_ALL, ea: 0, st: 3 }); a.flash(kp.id('c0'));
      }, wait: 4000 },
      { line: N1.at('acc'), say: f('出発後クーポンは<b>飛行済み</b>になり、収入会計は<b>{0}</b>（運賃 + 座席）を実現した収入に移します。復路クーポンの {1} は、帰りの便に乗るまで未実現のままです。', yen(P_EARN), yen(P_LEFT)), run: function (a) {
        kp.paint(a, 'term l0 l1 l2 l3 l4 l5 c0 c1 m ' + P_ALLS); pState(a, { tk: 1, c1: 4, un: P_LEFT, ea: P_EARN, st: 4 }); a.flash(kp.id('m'));
      }, wait: 4400 },
      { line: N1.at('h', 'tkt', 'acc'), say: '3つの記録、3つの問い：PNR は<b>誰がどの席か</b>、航空券は<b>支払い済み</b>、飛行済みクーポンは<b>収入になった</b>ことを示します。航空ITのバグの多くは、この間のすき間に潜んでいます。', run: function (a) {
        kp.paint(a, 'term l0 l1 l2 l3 l4 l5 c0 c1 m moral ' + P_ALLS); pState(a, { tk: 1, c1: 4, un: P_LEFT, ea: P_EARN, st: 4 });
      }, wait: 4400 }
    ]
  });

  /* ======================= 2. Airline systems map ======================= */
  var N2 = notes('ta-systems-map', [
    ['h', '# 予約はどこから来るか'],
    ['chan', '自社サイトとアプリ · GDS経由の旅行会社 · NDC API経由の旅行会社'],
    ['b1', ''],
    ['h2', '# PSS：心臓部'],
    ['pss', '予約（PNR、航空券）· 在庫 · 出発管理'],
    ['shop', '検索：運賃 + 空席。上限はレベニューマネジメントが決める'],
    ['book', '予約：PNR、支払い、航空券'],
    ['ndc', 'GDSは届け出運賃を売り、NDCでは航空会社がリッチなオファーを送れる'],
    ['b2', ''],
    ['h3', '# 予約の後'],
    ['dcs', 'DCSが旅客数と手荷物数を運航部門に送る'],
    ['acc', '飛行済みクーポンが収入会計とロイヤルティに流れる'],
    ['data', 'データ基盤が予測をレベニューマネジメントに返す']
  ]);
  var Y_SEARCH = 2000000, Y_BOOK = 4000, Y_L2B = Y_SEARCH / Y_BOOK;
  if (Y_L2B !== 500) throw new Error('ta-systems-map: data drifted');
  var ks = kit('s');
  var sNode = function (k, x, y, w, h, ico, title, sub, tone) {
    return ks.box(k, x, y, (ico ? '<span class="tvl-ico">' + ico + '</span>' : '') + '<b>' + title + '</b><small>' + sub + '</small>', { w: w, h: h, cls: 'tvl-node ' + tone });
  };
  var S_W = [
    ['w0', 'M 150 67 L 320 78'], ['w1', 'M 150 147 L 172 147'], ['w2', 'M 278 140 L 320 88'], ['w3', 'M 150 222 L 320 98'],
    ['w4', 'M 600 50 L 520 150'], ['w5', 'M 600 108 L 520 82'], ['w6', 'M 600 168 L 520 92'], ['w7', 'M 520 226 L 600 228'],
    ['w8', 'M 420 250 L 420 300'], ['w9', 'M 520 244 L 690 300'], ['w10', 'M 690 354 L 690 372 L 150 372 L 150 354']
  ];
  var S_CH = 'web ota gds api', S_PSS = 'zone zl res inv dcs';
  S.push({
    level: 'mid', id: 'ta-systems-map', title: '航空会社のシステム地図', pillar: 'システム', file: 'systems-map.md',
    tag: '航空会社のシステムはすべて1つの心臓部、<b>PSS</b>につながっています。ITプロジェクトの多くは、その間のつなぎ目の仕事です。',
    code: N2.code,
    html: svg(S_W.map(function (w) { return ks.wire(w[0], w[1], { marker: 'fill' }); }).join('')) +
      sNode('web', 20, 40, 130, 54, '💻', '自社サイトとアプリ', '直販', 'blue') +
      sNode('ota', 20, 120, 130, 54, '🧳', '旅行会社', 'GDS経由', 'amber') +
      sNode('api', 20, 200, 130, 54, '🔌', '旅行会社', 'NDC API経由', 'amber') +
      sNode('gds', 172, 120, 106, 54, '🔀', 'GDS', 'ネットワーク', 'purple') +
      ks.box('zone', 300, 20, '', { w: 240, h: 254, cls: 'tvl-zone' }) +
      ks.box('zl', 312, 28, 'PSS · 旅客サービスシステム', { w: 220, cls: 'tvl-zl' }) +
      sNode('res', 320, 54, 200, 56, '', '予約', 'PNR · 航空券 · EMD', 'blue') +
      sNode('inv', 320, 124, 200, 56, '', '在庫', '便とクラスごとの座席', 'blue') +
      sNode('dcs', 320, 194, 200, 56, '', '出発管理', 'チェックイン · 搭乗 · 重量', 'blue') +
      sNode('rm', 600, 24, 180, 50, '', 'レベニューマネジメント', '予測 · 上限', 'green') +
      sNode('far', 600, 84, 180, 50, '', '運賃と価格設定', '届け出運賃 · ルール', 'green') +
      sNode('pay', 600, 144, 180, 50, '', '決済', 'カード · 不正チェック', 'red') +
      sNode('loy', 600, 204, 180, 50, '', 'ロイヤルティ', 'マイル · ステータス', 'purple') +
      sNode('ops', 300, 300, 240, 54, '', '運航', '便 · 乗員 · ロードシート', 'gray') +
      sNode('acc', 600, 300, 180, 54, '', '収入会計', '飛行済みクーポン', 'green') +
      sNode('dat', 20, 300, 260, 54, '', 'データ基盤', '予約 · 搭乗実績 · 運航データ', 'purple') +
      ks.box('l2b', 20, 262, f('検索 {0} 件 → 予約 {1} 件（{2} : 1）', num(Y_SEARCH), num(Y_BOOK), Y_L2B), { w: 270, cls: 'tvl-tag green' }) +
      ks.box('fb', 20, 262, '↺ 予測をレベニューマネジメントへ返す', { w: 270, cls: 'tvl-tag purple' }) +
      ks.moral('PSSが心臓部：プロジェクトはつなぎ目にある'),
    steps: [
      { line: N2.at('h', 'chan'), say: '予約は3種類のチャネルから届きます。航空会社自身の<b>サイトとアプリ</b>、<b>GDS</b>経由の旅行会社、そして<b>NDC API</b>で直接つながる旅行会社です。', run: function (a) {
        ks.paint(a, S_CH); ks.wires(a, 'w1'); ks.mark(a, 'res inv dcs', '', 'tvl-on');
      }, wait: 4000 },
      { line: N2.at('h2', 'pss'), say: 'どれも<b>PSS</b>（旅客サービスシステム）に届きます。<b>予約</b>はPNRと航空券を持ち、<b>在庫</b>はクラスごとの席を数え、<b>出発管理</b>は空港業務を動かします。', run: function (a) {
        ks.paint(a, S_CH + ' ' + S_PSS); ks.wires(a, 'w0 w1 w2 w3'); ks.mark(a, 'res inv dcs', 'res inv dcs', 'tvl-on');
      }, wait: 4200 },
      { line: N2.at('shop'), say: f('検索は<b>運賃</b>と<b>空席</b>を組み合わせ、各クラスが何席売れるかは<b>レベニューマネジメント</b>が決めます。検索は予約よりはるかに多く、ここでは<b>{0} : 1</b>なので、結果はキャッシュから返すことが多くなります。', Y_L2B), run: function (a) {
        ks.paint(a, S_CH + ' ' + S_PSS + ' rm far l2b'); ks.wires(a, 'w0 w1 w2 w3 w4 w5'); ks.mark(a, 'res inv dcs', 'inv', 'tvl-on');
        a.send(ks.id('web'), ks.id('res'), '検索');
      }, wait: 4400 },
      { line: N2.at('book'), say: '予約するとPNRが作られ、カード情報が<b>決済</b>（不正チェック付き）に送られ、航空券が発行されます。1回のクリックで4つのシステムが動きます。', run: function (a) {
        ks.paint(a, S_CH + ' ' + S_PSS + ' rm far pay'); ks.wires(a, 'w0 w1 w2 w3 w4 w5 w6'); ks.mark(a, 'res inv dcs', 'res', 'tvl-on');
        a.send(ks.id('pay'), ks.id('res'), '支払い済み');
      }, wait: 4000 },
      { line: N2.at('ndc'), say: 'GDSは航空会社の<b>届け出運賃</b>と空席を標準形式で表示します。<b>NDC</b>（IATAのメッセージ標準）では、航空会社が自らオファーを組みます。バンドル、座席表、写真です。', run: function (a) {
        ks.paint(a, S_CH + ' ' + S_PSS + ' rm far pay'); ks.wires(a, 'w0 w1 w2 w3 w4 w5 w6'); ks.mark(a, 'res inv dcs', '', 'tvl-on');
        a.flash(ks.id('gds')); a.flash(ks.id('api'));
      }, wait: 4400 },
      { line: N2.at('h3', 'dcs'), say: '当日、<b>出発管理</b>が旅客のチェックインと搭乗を行い、ロードシート（重量と重心）のために旅客数と手荷物数を<b>運航</b>に送ります。', run: function (a) {
        ks.paint(a, S_CH + ' ' + S_PSS + ' rm far pay ops'); ks.wires(a, 'w0 w1 w2 w3 w4 w5 w6 w8'); ks.mark(a, 'res inv dcs', 'dcs', 'tvl-on');
      }, wait: 4000 },
      { line: N2.at('acc'), say: '飛行後、飛行済みクーポンは<b>収入会計</b>に送られ、収入を実現して旅行会社や提携先と精算します。また<b>ロイヤルティ</b>にも送られ、マイルが加算されます。', run: function (a) {
        ks.paint(a, S_CH + ' ' + S_PSS + ' rm far pay ops acc loy'); ks.wires(a, 'w0 w1 w2 w3 w4 w5 w6 w7 w8 w9'); ks.mark(a, 'res inv dcs', 'dcs', 'tvl-on');
      }, wait: 4000 },
      { line: N2.at('data'), say: '<b>データ基盤</b>は予約、搭乗実績、運航データを集め、需要予測をレベニューマネジメントに返します。これで輪が閉じます。', run: function (a) {
        ks.paint(a, S_CH + ' ' + S_PSS + ' rm far pay ops acc loy dat fb'); ks.wires(a, 'w0 w1 w2 w3 w4 w5 w6 w7 w8 w9 w10'); ks.mark(a, 'res inv dcs', '', 'tvl-on');
        a.flash(ks.id('rm'));
      }, wait: 4000 },
      { line: N2.at('pss', 'data'), say: '航空ITの仕事の多くは<b>つなぎ目</b>にあります。スケジュール変更、払い戻し、新しいチャネルは、旅客1人も1円も失わずにすべての箱を通らなければなりません。', run: function (a) {
        ks.paint(a, S_CH + ' ' + S_PSS + ' rm far pay ops acc loy dat fb moral'); ks.wires(a, 'w0 w1 w2 w3 w4 w5 w6 w7 w8 w9 w10'); ks.mark(a, 'res inv dcs', 'res inv dcs', 'tvl-on');
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. Airline KPIs ======================= */
  var N3 = notes('ta-airline-kpis', [
    ['h', '# Hoshi Air 国内線の1週間'],
    ['otp', '定時運航率 = 定時（15分以内）÷ 運航便数'],
    ['cf', '就航率 = 運航便数 ÷ 計画便数'],
    ['bag', '旅客1,000人あたりの手荷物事故'],
    ['b1', ''],
    ['h2', '# 営業'],
    ['lf', '搭乗率 = RPK ÷ ASK · イールド = 旅客収入 ÷ RPK'],
    ['rask', 'RASK = 全収入 ÷ ASK · 旅客1人あたり付帯収入'],
    ['b2', ''],
    ['h3', '# 費用と結果'],
    ['cask', 'CASK と燃料を除いた CASK'],
    ['mgn', '利益率 = (RASK − CASK) ÷ RASK'],
    ['pair', 'KPIはペアで読む：1つだけではごまかせる']
  ]);
  var K = { sch: 840, opr: 834, ontime: 717, pax: 168000, bags: 210, ask: 120e6, rpk: 99.6e6, prev: 1743e6, anc: 168e6, oth: 9e6, cost: 1800e6, fuel: 540e6, extra: 10 };
  var K_REV = K.prev + K.anc + K.oth;
  var K_OTP = (100 * K.ontime / K.opr).toFixed(1), K_CF = (100 * K.opr / K.sch).toFixed(1), K_BAG = (1000 * K.bags / K.pax).toFixed(2);
  var K_LF = (100 * K.rpk / K.ask).toFixed(1), K_YLD = (K.prev / K.rpk).toFixed(1), K_RASK = (K_REV / K.ask).toFixed(1), K_ANC = K.anc / K.pax;
  var K_CASK = (K.cost / K.ask).toFixed(1), K_CXF = ((K.cost - K.fuel) / K.ask).toFixed(1), K_FUEL = Math.round(100 * K.fuel / K.cost);
  var K_MGN = (100 * (K_REV - K.cost) / K_REV).toFixed(1);
  var K_OTP2 = (100 * K.ontime / (K.opr - K.extra)).toFixed(1), K_CF2 = (100 * (K.opr - K.extra) / K.sch).toFixed(1);
  if (K_REV !== 1920e6 || K_OTP !== '86.0' || K_CF !== '99.3' || K_BAG !== '1.25' || K_LF !== '83.0' || K_YLD !== '17.5' || K_RASK !== '16.0' ||
      K_ANC !== 1000 || K_CASK !== '15.0' || K_CXF !== '10.5' || K_FUEL !== 30 || K_MGN !== '6.3' || K_OTP2 !== '87.0' || K_CF2 !== '98.1') throw new Error('ta-airline-kpis: data drifted');
  var kk = kit('k');
  var M = function (n) { return '¥' + num(n / 1e6) + ' M'; };
  var KX = [20, 215, 410, 605], KY = [44, 142, 240];
  var tile = function (k, c, r, name, val, form, tone) {
    return kk.box(k, KX[c], KY[r], hd(name) + '<div class="tvl-kv">' + val + '</div><div class="tvl-kf">' + form + '</div>', { w: 175, style: 'min-height:88px', cls: 'card ' + tone + ' tvl-card tvl-tile' });
  };
  var K_T = 'otp cf bag lf yld rask anc cask cxf mgn';
  S.push({
    level: 'mid', id: 'ta-airline-kpis', title: '航空会社のKPI：数字で見る1週間', pillar: 'KPIs', file: 'airline-kpis.md',
    tag: '航空会社は少数の<b>KPI</b>で動いています。運航、顧客、営業、費用。いつもペアで読みます。',
    code: N3.code,
    html:
      kk.box('head', 20, 6, f('Hoshi Air · 1週間 · 計画 {0} 便 · 旅客 {1} 人', K.sch, num(K.pax)), { w: 760, cls: 'tvl-tag gray' }) +
      tile('otp', 0, 0, '定時運航率', K_OTP + '%', f('{0} ÷ {1}、15分以内', K.ontime, K.opr), 'blue') +
      tile('cf', 1, 0, '就航率', K_CF + '%', f('{0} ÷ {1} 便', K.opr, K.sch), 'blue') +
      tile('bag', 2, 0, '手荷物事故', K_BAG, f('{0} 件 ÷ {1} 人 × 1,000', K.bags, num(K.pax)), 'blue') +
      tile('lf', 3, 0, '搭乗率', K_LF + '%', 'RPK 99.6 M ÷ ASK 120 M', 'green') +
      tile('yld', 0, 1, 'イールド', '¥' + K_YLD, f('旅客収入 {0} ÷ RPK', M(K.prev)), 'green') +
      tile('rask', 1, 1, 'RASK', '¥' + K_RASK, f('全収入 {0} ÷ ASK', M(K_REV)), 'green') +
      tile('anc', 2, 1, '旅客1人あたり付帯収入', yen(K_ANC), f('{0} ÷ {1} 人', M(K.anc), num(K.pax)), 'green') +
      tile('cask', 3, 1, 'CASK', '¥' + K_CASK, f('費用 {0} ÷ ASK', M(K.cost)), 'red') +
      tile('cxf', 0, 2, '燃料を除く CASK', '¥' + K_CXF, f('燃料は費用の {0}%', K_FUEL), 'red') +
      tile('mgn', 1, 2, '営業利益率', K_MGN + '%', f('(¥{0} − ¥{1}) ÷ ¥{0}', K_RASK, K_CASK), 'purple') +
      kk.box('trap', 410, 240, hd('わな：遅れた10便を欠航にする') + fld('定時', K_OTP + '% → ' + K_OTP2 + '%') + fld('就航', K_CF + '% → ' + K_CF2 + '%'), { w: 370, cls: 'card red tvl-card' }) +
      kk.moral('KPIはペアで読む：1つの数字だけではごまかせる'),
    steps: [
      { line: N3.at('h'), say: f('Hoshi Air 国内線の1週間：計画<b>{0} 便</b>、旅客<b>{1} 人</b>。このボードのタイルはすべてこの1週間から計算しています。', K.sch, num(K.pax)), run: function (a) {
        kk.paint(a, 'head'); kk.mark(a, K_T, '', 'tvl-on');
      }, wait: 3600 },
      { line: N3.at('otp'), say: f('<b>定時運航率</b>：計画から<b>15分以内</b>に到着した便 ÷ 運航した便。{1} 便中 {0} 便 = <b>{2}%</b>。', K.ontime, K.opr, K_OTP), run: function (a) {
        kk.paint(a, 'head otp'); kk.mark(a, K_T, 'otp', 'tvl-on');
      }, wait: 3800 },
      { line: N3.at('cf'), say: f('<b>就航率</b>：運航便数 ÷ 計画便数 = <b>{0}%</b>。{1} 便が欠航し、欠航便は定時運航率にまったく含まれません。', K_CF, K.sch - K.opr), run: function (a) {
        kk.paint(a, 'head otp cf'); kk.mark(a, K_T, 'cf', 'tvl-on');
      }, wait: 4000 },
      { line: N3.at('bag'), say: f('旅客1,000人あたりの<b>手荷物事故</b>（遅延、紛失、破損）：旅客 {1} 人に対して {0} 件 = <b>{2}</b>。', K.bags, num(K.pax), K_BAG), run: function (a) {
        kk.paint(a, 'head otp cf bag'); kk.mark(a, K_T, 'bag', 'tvl-on');
      }, wait: 3600 },
      { line: N3.at('h2', 'lf'), say: f('営業：<b>搭乗率 {0}%</b>はどれだけ埋まったか、旅客キロあたり<b>イールド ¥{1}</b>はいくらで売ったかを示します。片方だけではほとんど何もわかりません。', K_LF, K_YLD), run: function (a) {
        kk.paint(a, 'head otp cf bag lf yld'); kk.mark(a, K_T, 'lf yld', 'tvl-on');
      }, wait: 4000 },
      { line: N3.at('rask'), say: f('<b>RASK ¥{0}</b>は、旅客1人あたり {1} の<b>付帯収入</b>（手荷物、座席、アップグレード）や貨物を含む全収入を、すべての座席キロに割り振ったものです。', K_RASK, yen(K_ANC)), run: function (a) {
        kk.paint(a, 'head otp cf bag lf yld rask anc'); kk.mark(a, K_T, 'rask anc', 'tvl-on');
      }, wait: 4000 },
      { line: N3.at('h3', 'cask'), say: f('<b>CASK</b>は ¥{0}。燃料は費用の {1}% で、原油価格と円相場で大きく動くため、アナリストはコスト管理を見るのに<b>燃料を除く CASK</b>（¥{2}）も見ます。', K_CASK, K_FUEL, K_CXF), run: function (a) {
        kk.paint(a, 'head otp cf bag lf yld rask anc cask cxf'); kk.mark(a, K_T, 'cask cxf', 'tvl-on');
      }, wait: 4200 },
      { line: N3.at('mgn'), say: f('<b>営業利益率</b> = (RASK − CASK) ÷ RASK = <b>{0}%</b>。座席キロあたり1円の差が、この週の利益のすべてです。', K_MGN), run: function (a) {
        kk.paint(a, 'head ' + K_T); kk.mark(a, K_T, 'mgn', 'tvl-on');
      }, wait: 3800 },
      { line: N3.at('pair'), say: f('なぜペアか？遅れた {0} 便を欠航にすると、定時運航率は {1}% に<b>上がり</b>、就航率は {2}% に下がります。定時運航率は就航率と、搭乗率はイールドと一緒に読みます。', K.extra, K_OTP2, K_CF2), run: function (a) {
        kk.paint(a, 'head ' + K_T + ' trap moral'); kk.mark(a, K_T, 'otp cf', 'tvl-on');
      }, wait: 4600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ta-pnr-life': {
      facts: [['PNR', '旅客予約記録：氏名、旅程、連絡先、発券データ'], ['予約番号（レコードロケーター）', 'PNRを探すための短いコード（6文字）'], ['電子航空券', '13桁の書類。先頭3桁は航空会社の発券コード'], ['クーポン', '1便に1枚。ステータスは未使用 → チェックイン済み → 搭乗済み → 飛行済み'], ['EMD', '付帯サービス用の電子雑費証票：座席、手荷物、手数料']],
      pitfalls: ['PNRを支払い済みとみなす：航空券がなければ予約にすぎない。', '販売時に収入計上する：収入はクーポンが飛行済みになったときに実現する。', 'PNRを変更して航空券を再発行せず、両者が食い違う。'],
      uses: ['旅行会社とコールセンターは一日中PNRを読み、編集している。', '収入会計は飛行済みクーポンを航空券と照合して収入を実現する。', '顧客向けアプリはPNRとクーポンのデータから旅程の状況を表示する。'],
      interview: [{ q: 'お客様は席が確定しているのに、ゲートで有効な航空券がないと言われました。何が問題でしょう？', a: 'PNRはHKでも、航空券が発行されていない、無効にされた、または変更後にクーポンが便と合っていない（再発行なし）可能性があります。PNRだけでなく航空券とクーポンのステータスを確認します。' }]
    },
    'ta-systems-map': {
      facts: [['PSS', '旅客サービスシステム：予約、在庫、出発管理'], ['GDS', '航空会社と旅行会社をつなぐグローバル流通システム'], ['NDC', 'IATAのNew Distribution Capability：航空会社のオファーとオーダーのためのXML/API標準'], ['DCS', '出発管理：チェックイン、搭乗、重量管理'], ['ルック・トゥ・ブック', '予約1件あたりの検索数。比率が高いとキャッシュが必要になる']],
      pitfalls: ['統合を甘く見る：新しいチャネルは在庫、決済、航空券、会計に関わる。', 'キャッシュせずにすべての検索をPSSに送る。', 'スケジュール変更を忘れる。変更はPNR、航空券、提携先まで流す必要がある。'],
      uses: ['アーキテクトは航空ITプロジェクトの前にこの地図を描く。', 'PSSの移行（新しいホストへの切り替え）は航空会社で最もリスクの高いプロジェクトの1つ。', 'データチームは予約、搭乗実績、運航データを結合して予測やレポートを作る。'],
      interview: [{ q: '新しい販売チャネルを追加するとき、いちばん難しいのは何ですか？', a: '検索ではなくアフターサービスです。変更、払い戻し、スケジュール変更、会計が新しいチャネルのオーダーでも動き、流れの中のすべてのシステムが一致しなければなりません。' }]
    },
    'ta-airline-kpis': {
      facts: [['OTP', '定時運航率。通常は計画から15分以内の到着'], ['就航率', '計画便のうち実際に運航した割合'], ['手荷物事故', '旅客1,000人あたりの遅延、紛失、破損、盗難の手荷物'], ['燃料を除く CASK', '燃料を除いたユニットコスト。コスト管理を比べるため'], ['付帯収入', '手荷物、座席、アップグレード、機内販売、手数料']],
      pitfalls: ['就航率なしで定時運航率を報告する。', '飛行距離が大きく違う航空会社の CASK を比べる。', '出発と到着の定時の定義を1つのレポートで混ぜる。'],
      uses: ['オペレーション・コントロール・センターは定時運航率と就航率をリアルタイムで見ている。', '取締役会と投資家は四半期ごとに RASK、CASK、利益率を追う。', '顧客部門は手荷物事故率と苦情率を追う。'],
      interview: [{ q: '今月、定時運航率が84%から88%に改善しました。ほかに何を確認しますか？', a: '就航率（遅れた便を欠航にしていないか）、ブロックタイムを長くしてスケジュールに余裕を足していないか、天候や混雑の条件です。本当の改善なら、就航率とブロックタイムが安定したまま数字が上がります。' }]
    }
  });
})();
