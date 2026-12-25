/* Electricity Markets & Retail track: Intermediate lessons (level 'mid'):
 * core processes, systems, data and KPIs: forecasting, plans and imbalance; the meter-to-cash system map
 * (the track's sample architecture diagram); and a retail KPI dashboard.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; notes lines are found by key (N.at('k')).
 * Every step paints its full end state, so a deep link or a jump lands on the same picture as playback.
 * Every number on stage comes from the fixed data below, with checks that throw if it drifts.
 * People, companies and figures are fictional examples; prices are example prices.
 * Every class and id starts with telectricit- (kit in core.css, this level in intermediate.css). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'telectricit-';
  var TONES = 'gray blue green red amber purple';
  var lst = function (s) { return Array.isArray(s) ? s : String(s).split(/\s+/).filter(Boolean); };
  var mk = function (p) { return function (keys) { return lst(keys).map(function (k) { return p + k; }); }; };
  var paint = function (a, all, on) {
    var keep = {};
    on.forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.length) a.show(on);
  };
  var wires = function (a, all, on) {
    var keep = {};
    on.forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
  };
  var mark = function (a, all, on, c) {
    var keep = {};
    on.forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
  };
  var tone = function (a, id, t) { a.rm(id, TONES); if (t) a.add(id, t); };
  var tf = function (tpl) { var args = arguments; return tpl.replace(/\{(\d)\}/g, function (m, n) { return args[+n + 1]; }); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var box = function (id, x, y, w, html, t, more) { return I(id, x, y, html, { w: w, cls: 'card ' + (t || 'gray') + ' ' + P + 'box hidden' + (more ? ' ' + more : '') }); };
  var chip = function (id, x, y, w, html, t) { return I(id, x, y, html, { w: w, cls: P + 'chip ' + (t || 'gray') + ' hidden' }); };
  var moral = function (id, text) { return I(id, 40, 398, '<span>' + text + '</span>', { w: 720, cls: 'moral hidden' }); };
  var field = function (label, val, vid) { return '<div class="field"><i>' + label + '</i>' + tf('<b id="{0}">', vid || '') + val + '</b></div>'; };
  var fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var r1 = function (x) { return Math.round(x * 10) / 10; };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  /* notes panel: rows of [key, text]; N.code for the panel, N.at('k1', 'k2') -> line indexes */
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0) throw new Error('electricity-markets ' + name + ': notes key not found: ' + arguments[k]);
          out.push(i);
        }
        return out;
      }
    };
  };
  var S = [];

  /* ======================= 1. Forecast, plan and imbalance ======================= */
  (function () {
    var p = P + 'm1-', ids = mk(p);
    var HOURS = ['17:00', '17:30', '18:00', '18:30', '19:00', '19:30'];
    var F = [4.8, 5.2, 5.6, 5.7, 5.5, 5.0];        /* plan (MWh per slot) */
    var A = [4.9, 5.5, 5.9, 5.6, 5.4, 5.1];        /* metered actual (MWh) */
    var SP = [17, 19, 24, 22, 17, 14];             /* JEPX spot price, ¥/kWh */
    var IP = [20, 26, 35, 21, 15, 13];             /* imbalance price, ¥/kWh */
    var D = A.map(function (v, i) { return r1(v - F[i]); });   /* + = short (used more than planned) */
    var SHORT = r1(sum(D.filter(function (d) { return d > 0; })));
    var LONG = r1(-sum(D.filter(function (d) { return d < 0; })));
    var PAY = Math.round(sum(D.map(function (d, i) { return d > 0 ? d * 1000 * IP[i] : 0; })));
    var GET = Math.round(sum(D.map(function (d, i) { return d < 0 ? -d * 1000 * IP[i] : 0; })));
    var NET = PAY - GET;
    var ATSPOT = Math.round(sum(D.map(function (d, i) { return d * 1000 * SP[i]; })));
    var EXTRA = NET - ATSPOT;
    var ABS = r1(sum(D.map(Math.abs))), TOT = r1(sum(A));
    var ERR = r1(100 * ABS / TOT);
    if (D.join() !== '0.1,0.3,0.3,-0.1,-0.1,0.1' || SHORT !== 0.8 || LONG !== 0.2 || PAY !== 21600 || GET !== 3600 ||
      NET !== 18000 || ATSPOT !== 12100 || EXTRA !== 5900 || ABS !== 1 || TOT !== 32.4 || ERR !== 3.1) throw new Error('em-forecast: data');

    var BASE = 352, K = 30, GX = function (g) { return 44 + 72 * g; };
    var PB = HOURS.map(function (h, g) { return p + 'p' + g; }), AB = HOURS.map(function (h, g) { return p + 'a' + g; });
    var DC = HOURS.map(function (h, g) { return p + 'd' + g; }), PR = HOURS.map(function (h, g) { return p + 'i' + g; });
    var W = ids('w0 w1 w2');
    var ALL = ids('inp fc bid gc axl lgp lga sh lo net moral').concat(PB, AB, DC, PR);
    var html = svg(
      wire(W[0], 'M 178 50 L 200 50', { cls: P + 'wm' }) +
      wire(W[1], 'M 372 50 L 394 50', { cls: P + 'wm' }) +
      wire(W[2], 'M 566 50 L 588 50', { cls: P + 'wm' }) +
      tf('<path id="{0}axis" class="{1}axis" d="M 36 352 L 480 352"></path>', p, P));
    html += box(p + 'inp', 14, 14, 164, hd('入力') + '<small>天気、暦、過去の30分値</small>', 'gray');
    html += box(p + 'fc', 202, 14, 170, hd('予測') + '<small>48コマそれぞれのMWh</small>', 'blue');
    html += box(p + 'bid', 396, 14, 170, hd('前日に調達') + '<small>JEPXスポット、入札は前日10:00締切</small>', 'purple');
    html += box(p + 'gc', 590, 14, 196, hd('広域機関へ計画') + '<small>各コマの1時間前のゲートクローズで確定</small>', 'amber');
    HOURS.forEach(function (h, g) {
      var x = GX(g), hp = Math.round(K * F[g]), ha = Math.round(K * A[g]);
      html += I(PB[g], x, BASE - hp, '', { w: 26, h: hp, cls: P + 'blk gray ' + p + 'plan hidden' });
      html += I(AB[g], x + 28, BASE - ha, '', { w: 26, h: ha, cls: P + 'blk blue hidden' });
      html += I(DC[g], x - 4, BASE - Math.max(hp, ha) - 26, (D[g] > 0 ? '+' : '−') + Math.abs(D[g]).toFixed(1), { w: 62, cls: P + 'lbl ' + P + 'c ' + p + 'dv hidden' });
      html += I(PR[g], x - 4, 374, '¥' + IP[g], { w: 62, cls: P + 'lbl ' + P + 'c ' + p + 'ip hidden' });
    });
    html += I(p + 'axl', 40, 356, HOURS.map(function (h, g) {
      return tf('<span class="{0}lbl" style="position:absolute;left:{1}px;width:62px;text-align:center">{2}</span>', P, 72 * g, h);
    }).join(''), { w: 440, cls: 'hidden' });
    html += chip(p + 'lgp', 40, 110, 150, '灰：計画', 'gray');
    html += chip(p + 'lga', 200, 110, 150, '青：実績', 'blue');
    html += box(p + 'sh', 500, 106, 286, hd('不足 0.8 MWh') + field('インバランス価格で支払い', '¥' + fmt(PAY)), 'red');
    html += box(p + 'lo', 500, 196, 286, hd('余剰 0.2 MWh') + field('受け取り', '¥' + fmt(GET)), 'green');
    html += box(p + 'net', 500, 286, 286, field('差し引き支払い', '¥' + fmt(NET)) + field('スポットで買っていたら', '¥' + fmt(ATSPOT)) +
      field('外れの代償', '+¥' + fmt(EXTRA)), 'purple');
    html += moral(p + 'moral', '外れた1kWhは、自分で選べない価格で精算されます。');

    var N = notes('em-forecast', [
      ['h1', '# 予測、計画、インバランス'],
      ['in', '入力：天気、暦、過去の30分値'],
      ['fc', '予測：48コマそれぞれのMWh'],
      ['b1', ''],
      ['h2', '# 調達と計画'],
      ['da', '前日市場：JEPXスポットの入札は前日10:00締切'],
      ['id', '時間前市場：コマの1時間前のゲートクローズまで調整'],
      ['pl', 'バランシンググループの計画を広域機関へ提出'],
      ['b2', ''],
      ['h3', '# 17:00–20:00、計画と実績（MWh）'],
      ['pv', '計画   4.8 5.2 5.6 5.7 5.5 5.0'],
      ['av', '実績   4.9 5.5 5.9 5.6 5.4 5.1'],
      ['b3', ''],
      ['h4', '# インバランスはインバランス価格で精算'],
      ['sh', '不足 0.8 MWh：¥21,600を支払う'],
      ['lo', '余剰 0.2 MWh：¥3,600を受け取る'],
      ['nt', '差し引き¥18,000、スポットなら¥12,100：+¥5,900'],
      ['er', '予測誤差 1.0 ÷ 32.4 = 3.1%'],
      ['b4', ''],
      ['h5', '# まとめ'],
      ['tk', '外れた1kWhは、自分で選べない価格で精算される']
    ]);
    var chart = ['axl', 'lgp', 'lga'];
    var st = function (a, on, w, bars, extra) {
      var show = ids(on);
      if (bars) show = show.concat(ids(chart), PB);
      if (bars === 2) show = show.concat(AB, DC);
      if (extra) show = show.concat(PR);
      paint(a, ALL, show);
      wires(a, W, ids(w));
      if (bars) a.show(p + 'axis'); else a.hide(p + 'axis');
      AB.forEach(function (id, g) { tone(a, id, extra === 'short' && D[g] > 0 ? 'red' : extra === 'long' && D[g] < 0 ? 'green' : extra === 'all' ? (D[g] > 0 ? 'red' : 'green') : 'blue'); });
    };
    var top = 'inp fc bid gc', W3 = 'w0 w1 w2';

    S.push({
      level: 'mid', id: 'em-forecast', title: '予測、計画、インバランス', pillar: '業務', file: 'forecast-imbalance.md',
      tag: '小売事業者はコマごとに予測し、その予測に合わせて調達し、<b>計画</b>を提出します。顧客の使用量が計画より多くても少なくても、その差は<b>インバランス価格</b>で精算されます。',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h1', 'in', 'fc'), say: 'ほしぞら電気のチームは毎日、天気、暦、過去のメーターデータから、明日の48コマそれぞれの需要を<b>予測</b>します。',
          run: function (a) { st(a, 'inp fc', 'w0'); a.flash(p + 'fc'); }, wait: 4000 },
        { line: N.at('h2', 'da'), say: 'その電気の大半はJEPXの<b>前日市場</b>（スポット市場）で買います。48コマすべての入札は、受け渡し前日の10:00に締め切られます。',
          run: function (a) { st(a, 'inp fc bid', 'w0 w1'); a.flash(p + 'bid'); }, wait: 4200 },
        { line: N.at('id', 'pl'), say: '天気予報が変われば<b>時間前市場</b>で取引します。各コマの1時間前の<b>ゲートクローズ</b>で、広域機関への計画が確定します。',
          run: function (a) { st(a, top, W3); a.flash(p + 'gc'); }, wait: 4400 },
        { line: N.at('h3', 'pv'), say: '寒い夕方、17:00から20:00の計画です。6コマで、それぞれ4.8から5.7 MWhです。',
          run: function (a) { st(a, top, W3, 1); }, wait: 3600 },
        { line: N.at('av'), say: '翌朝、送配電事業者から<b>計量した実績</b>が届きます。顧客は4コマで計画より少し多く、2コマで少なく使いました。',
          run: function (a) { st(a, top, W3, 2); }, wait: 4200 },
        { line: N.at('h4', 'sh'), say: '使用量が計画を上回ったコマでは、ほしぞら電気は合計0.8 MWhの<b>不足</b>でした。送配電事業者が補い、ほしぞら電気はそのコマの<b>インバランス価格</b>で¥21,600を払います。',
          run: function (a) { st(a, top, W3, 2, 'short'); a.flash(p + 'sh'); }, wait: 4800 },
        { line: N.at('lo'), say: '使用量が計画を下回ったコマでは0.2 MWhの<b>余剰</b>となり、その分はインバランス価格で¥3,600を受け取ります。',
          run: function (a) { st(a, top + ' sh lo', W3, 2, 'long'); a.flash(p + 'lo'); }, wait: 4200 },
        { line: N.at('nt', 'er'), say: '差し引き¥18,000。同じ量をスポットで買えば¥12,100だったので、わずか<b>3.1%</b>の予測誤差で、3時間に<b>¥5,900</b>を失いました。',
          run: function (a) { st(a, top + ' sh lo net', W3, 2, 'all'); a.flash(p + 'net'); }, wait: 4800 },
        { line: N.at('h5', 'tk'), say: 'インバランス価格は、不足しているときにこそ不利になりがちです。コマごとに、より良い予測はお金になります。',
          run: function (a) { st(a, top + ' sh lo net moral', W3, 2, 'all'); }, wait: 3800 }
      ]
    });
  })();

  /* ======================= 2. The meter-to-cash system map ======================= */
  (function () {
    var p = P + 'm2-', ids = mk(p);
    var CUST = 20000, SLOTS = 48, DAYS = 30;
    var DAY = CUST * SLOTS, MONTH = DAY * DAYS;
    if (DAY !== 960000 || MONTH !== 28800000) throw new Error('em-systems: data');

    var W = ids('w0 w1 w2 w3 w4 w5 w6 w7 w8 w9');
    var NODES = ids('cust web cis occto grid dp bill pay etrm jepx');
    var ALL = ids('frame moral').concat(NODES);
    var html = svg(
      wire(W[0], 'M 608 76 L 564 76', { cls: P + 'wb' }) +
      wire(W[1], 'M 408 76 L 394 76', { cls: P + 'wb' }) +
      wire(W[2], 'M 240 76 L 182 76', { cls: P + 'wa' }) +
      wire(W[3], 'M 96 112 L 96 160', { cls: P + 'wa' }) +
      wire(W[4], 'M 182 196 L 238 196', { cls: P + 'wg' }) +
      wire(W[5], 'M 394 196 L 406 196', { cls: P + 'wg' }) +
      wire(W[6], 'M 564 196 L 606 196', { cls: P + 'wg' }) +
      wire(W[7], 'M 316 232 L 316 278', { cls: P + 'wp' }) +
      wire(W[8], 'M 394 312 L 606 312', { cls: P + 'wp' }) +
      wire(W[9], 'M 240 330 L 200 330 L 200 100 L 184 100', { cls: P + 'wa' }));
    html += I(p + 'frame', 220, 14, '<span class="region-l">小売事業者：ほしぞら電気</span>', { w: 362, h: 360, cls: 'region hidden' });
    html += box(p + 'cust', 610, 40, 176, hd('顧客') + '<small>スマートメーターのある家庭</small>', 'blue');
    html += box(p + 'web', 410, 40, 154, hd('Webとアプリ') + '<small>申込み、マイページ</small>', 'blue');
    html += box(p + 'cis', 240, 40, 154, hd('CIS / CRM') + '<small>顧客、契約、料金メニュー</small>', 'green');
    html += box(p + 'occto', 14, 40, 168, hd('広域機関（OCCTO）') + '<small>スイッチングシステム、計画</small>', 'amber');
    html += box(p + 'grid', 14, 160, 168, hd('一般送配電事業者') + '<small>メーター、送配電網、30分値</small>', 'gray');
    html += box(p + 'dp', 240, 160, 154, hd('データ基盤') + '<small>30分値</small>', 'purple');
    html += box(p + 'bill', 410, 160, 154, hd('料金計算') + '<small>単価 × kWh、請求書</small>', 'green');
    html += box(p + 'pay', 610, 160, 176, hd('支払い') + '<small>口座振替、カード、コンビニ</small>', 'gray');
    html += box(p + 'etrm', 240, 278, 154, hd('予測と取引') + '<small>入札、ポジション</small>', 'purple');
    html += box(p + 'jepx', 610, 278, 176, hd('JEPX') + '<small>前日市場と時間前市場</small>', 'purple');
    html += moral(p + 'moral', '一つのメーター値が、料金計算、予測、精算を支えます。');

    var N = notes('em-systems', [
      ['h1', '# 申込みから入金まで'],
      ['su', '申込み：Webやアプリ → CIS（顧客、契約、料金メニュー）'],
      ['sw', 'スイッチング：広域機関のスイッチング支援システムで申請'],
      ['id', '  キー：22桁の供給地点特定番号'],
      ['b1', ''],
      ['h2', '# データ'],
      ['md', '送配電事業者 → 全顧客の30分値'],
      ['nm', '20,000 × 48 = 1日960,000件（月28.8M件）'],
      ['bl', '料金計算：検針日ごとに 料金表 × kWh'],
      ['py', '支払い：口座振替、カード、コンビニ'],
      ['b2', ''],
      ['h3', '# 供給側'],
      ['fc', '履歴 → 予測 → JEPXへの入札'],
      ['pl', '計画 → ゲートクローズ前に広域機関へ'],
      ['b3', ''],
      ['h4', '# 記録の基幹システム'],
      ['sr', 'CIS：顧客がだれか · データ基盤：何を使ったか'],
      ['tk', 'まとめ：一つのメーター値が多くのシステムを支える']
    ]);
    var st = function (a, on, w, hl) {
      paint(a, ALL, ids('frame ' + on));
      wires(a, W, ids(w));
      mark(a, NODES, ids(hl || ''), P + 'hl');
    };
    var all = 'cust web cis occto grid dp bill pay etrm jepx';

    S.push({
      level: 'mid', id: 'em-systems', title: 'メーターから入金まで：小売のシステム地図', pillar: 'システム', file: 'system-map.md',
      tag: '小売事業者はいくつかの基幹システムで動いています。顧客の<b>CIS</b>、30分値の<b>データ基盤</b>、<b>料金計算</b>、<b>予測と取引</b>で、広域機関、送配電事業者、JEPXとつながっています。',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h1', 'su'), say: 'ある家族がほしぞら電気のWebサイトで申し込みます。<b>CIS</b>（顧客情報システム）に、だれなのか、契約、料金メニューが記録されます。',
          run: function (a) { st(a, 'cust web cis', 'w0 w1', 'cis'); a.send(p + 'cust', p + 'web', '申込み'); }, wait: 4200 },
        { line: N.at('sw', 'id'), say: '供給を引き継ぐため、ほしぞら電気は広域機関のスイッチング支援システムで<b>スイッチング申請</b>をします。キーは、以前の請求書に載っている22桁の供給地点特定番号です。',
          run: function (a) { st(a, 'cust web cis occto', 'w0 w1 w2', 'occto'); a.send(p + 'cis', p + 'occto', '切替'); }, wait: 4600 },
        { line: N.at('sw'), say: '申請はメーターと電線を持つ<b>送配電事業者</b>に届きます。家では何も変わりません。電気は同じ電線で届きます。',
          run: function (a) { st(a, 'cust web cis occto grid', 'w0 w1 w2 w3', 'grid'); }, wait: 4000 },
        { line: N.at('h2', 'md', 'nm'), say: 'それ以降、送配電事業者は全顧客の<b>30分値</b>を送ってきます。20,000世帯なら1日960,000件、月2,880万件です。',
          run: function (a) { st(a, 'cust web cis occto grid dp', 'w0 w1 w2 w3 w4', 'dp'); a.send(p + 'grid', p + 'dp', '30分値'); }, wait: 4600 },
        { line: N.at('bl'), say: '顧客ごとの検針日に、<b>料金計算</b>がデータ基盤からその月のkWhを、CISから料金メニューを取り、請求書を作ります。',
          run: function (a) { st(a, 'cust web cis occto grid dp bill', 'w0 w1 w2 w3 w4 w5', 'bill'); }, wait: 4400 },
        { line: N.at('py'), say: '入金は口座振替、カード、コンビニで払う払込票です。未払いになると回収の手続きが始まります。',
          run: function (a) { st(a, 'cust web cis occto grid dp bill pay', 'w0 w1 w2 w3 w4 w5 w6', 'pay'); a.send(p + 'bill', p + 'pay', '¥'); }, wait: 4200 },
        { line: N.at('h3', 'fc'), say: '同じメーター値で<b>予測</b>を学習します。取引担当はそれを明日の48コマのJEPXへの入札にします。',
          run: function (a) { st(a, all, 'w0 w1 w2 w3 w4 w5 w6 w7 w8', 'etrm jepx'); a.send(p + 'etrm', p + 'jepx', '入札'); }, wait: 4400 },
        { line: N.at('pl'), say: 'そして最終的な<b>計画</b>をゲートクローズ前に広域機関へ出します。インバランスのレッスンとつながります。',
          run: function (a) { st(a, all, 'w0 w1 w2 w3 w4 w5 w6 w7 w8 w9', 'occto etrm'); }, wait: 4000 },
        { line: N.at('h4', 'sr', 'tk'), say: '二つの基幹システムが全体を支えます。<b>CIS</b>は顧客がだれかを、<b>データ基盤</b>は何を使ったかを知っています。どちらのデータが悪くても、誤った請求として表に出ます。',
          run: function (a) { st(a, all + ' moral', 'w0 w1 w2 w3 w4 w5 w6 w7 w8 w9', 'cis dp'); }, wait: 4400 }
      ]
    });
  })();

  /* ======================= 3. Retail KPIs ======================= */
  (function () {
    var p = P + 'm3-', ids = mk(p);
    var CUST = 20000, LEFT = 300, KWH = 250, MARGIN = 2.0, OWN = 4.0, CAC = 12000;
    var BILLED = 170, BADPCT = 0.4;                        /* ¥M billed a month, bad debt % */
    var PAID = 12.7, AVG = 11.8, ERR = 3.1;
    var CHURN = r1(100 * LEFT / CUST);
    var PERCUST = KWH * MARGIN;
    var LTV = Math.round(PERCUST / (CHURN / 100) / 100) * 100;
    var PAYBACK = CAC / PERCUST;
    var SERVE = KWH * OWN;
    var PREM = r1(100 * (PAID - AVG) / AVG);
    var BAD = Math.round(BILLED * 1e6 * BADPCT / 100);
    var RATIO = r1(LTV / CAC);
    var CHURN2 = CHURN * 2, LTV2 = Math.round(PERCUST / (CHURN2 / 100) / 100) * 100, RATIO2 = r1(LTV2 / CAC);
    if (CHURN !== 1.5 || PERCUST !== 500 || LTV !== 33300 || PAYBACK !== 24 || SERVE !== 1000 || PREM !== 7.6 ||
      BAD !== 680000 || RATIO !== 2.8 || LTV2 !== 16700 || RATIO2 !== 1.4) throw new Error('em-kpis: data');

    /* [key, name, value, formula, tone] */
    var T = [
      ['mg', '1kWhあたり利益', '¥' + MARGIN.toFixed(1), '価格 − 全費用', 'green'],
      ['ch', '解約率', CHURN + '%', '月 300 ÷ 20,000', 'amber'],
      ['lt', '顧客生涯価値', '¥' + fmt(LTV), '¥500 ÷ 1.5%', 'blue'],
      ['pb', 'CAC回収期間', PAYBACK + 'か月', '¥12,000 ÷ ¥500', 'blue'],
      ['cs', '顧客対応コスト', '¥' + fmt(SERVE), '1顧客・1か月あたり', 'gray'],
      ['fe', '予測誤差', ERR + '%', '外れ ÷ 実績kWh', 'purple'],
      ['pp', '調達プレミアム', '+' + PREM + '%', '¥12.7 vs ¥11.8', 'purple'],
      ['bd', '貸倒れ', '¥' + fmt(BAD), '¥170Mの0.4%', 'red']
    ];
    var TI = T.map(function (t) { return p + t[0]; });
    var ALL = ids('wi moral').concat(TI);
    var html = '';
    T.forEach(function (t, k) {
      html += box(TI[k], 14 + 196 * (k % 4), 18 + 142 * Math.floor(k / 4), 184,
        hd(t[1]) + tf('<div class="{0}big" id="{1}v">{2}</div>', p, TI[k], t[2]) + '<small>' + t[3] + '</small>', t[4]);
    });
    html += box(p + 'wi', 14, 302, 772, hd('解約率が倍の3%になったら？') +
      tf('<div class="{0}row" style="margin:0"><b>顧客生涯価値 ¥33,300 → ¥16,700 · LTV ÷ CAC 2.8 → 1.4</b></div>', P), 'red');
    html += moral(p + 'moral', 'KPIは一つずつではなく、まとめて読みましょう。');

    var N = notes('em-kpis', [
      ['h1', '# 小売のKPI：ほしぞら電気の1か月'],
      ['mg', '1kWhあたり利益：価格 − 全費用 = ¥2.0'],
      ['ch', '解約率：解約300 ÷ 20,000 = 月1.5%'],
      ['pc', '顧客あたり利益：250 kWh × ¥2 = ¥500'],
      ['lt', '顧客生涯価値：¥500 ÷ 1.5% ≈ ¥33,300'],
      ['pb', 'CAC ¥12,000 → 回収24か月'],
      ['cs', '顧客対応コスト：250 × ¥4.0 = 月¥1,000'],
      ['b1', ''],
      ['h2', '# 供給側'],
      ['fe', '予測誤差：3.1%'],
      ['pp', '調達プレミアム：¥12.7 対 ¥11.8 = +7.6%'],
      ['b2', ''],
      ['h3', '# 現金'],
      ['bd', '貸倒れ：請求¥170Mの0.4% = ¥680,000'],
      ['b3', ''],
      ['h4', '# 解約率が倍になったら？'],
      ['wi', '解約率3%：LTV ≈ ¥16,700、LTV ÷ CAC 2.8 → 1.4'],
      ['b4', ''],
      ['tk', 'まとめ：KPIは一つずつではなく、まとめて読む']
    ]);
    var st = function (a, n, more, hl, bad) {
      paint(a, ALL, TI.slice(0, n).concat(ids(more || '')));
      mark(a, TI, ids(hl || ''), P + 'hl');
      a.text(TI[1] + 'v', (bad ? CHURN2 : CHURN) + '%');
      a.text(TI[2] + 'v', '¥' + fmt(bad ? LTV2 : LTV));
      tone(a, TI[1], bad ? 'red' : 'amber');
      tone(a, TI[2], bad ? 'red' : 'blue');
    };

    S.push({
      level: 'mid', id: 'em-kpis', title: '小売のKPI：利益、解約率、顧客生涯価値', pillar: 'KPI', file: 'retail-kpis.md',
      tag: '小売事業者が見る数字は多くありません。<b>1kWhあたり利益</b>、<b>解約率</b>、獲得コストと比べた<b>顧客生涯価値</b>、予測誤差、貸倒れです。',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h1', 'mg'), say: 'まず<b>1kWhあたり利益</b>。¥34から電力量、託送、受け渡し費用、自社の費用を引いて残る¥2.0です（最初のレッスンのコスト構成）。',
          run: function (a) { st(a, 1, '', 'mg'); }, wait: 4000 },
        { line: N.at('ch'), say: '<b>解約率</b>は毎月離れていく顧客の割合で、20,000のうち300なら1.5%です。日本ではスイッチングに費用がかからないので、解約は常に脅威です。',
          run: function (a) { st(a, 2, '', 'ch'); }, wait: 4200 },
        { line: N.at('pc', 'lt'), say: '250 kWhを使う家庭は月¥500の利益をもたらします。解約率1.5%なら顧客は平均約67か月とどまるので、<b>顧客生涯価値</b>は約¥33,300です。',
          run: function (a) { st(a, 3, '', 'lt'); }, wait: 4600 },
        { line: N.at('pb'), say: '顧客1人の獲得（広告、比較サイトの手数料、営業）には¥12,000かかります。これが<b>CAC</b>です。月¥500なら回収に<b>24か月</b>かかります。',
          run: function (a) { st(a, 4, '', 'pb'); }, wait: 4400 },
        { line: N.at('cs'), say: '<b>顧客対応コスト</b>：請求、コールセンター、システムを合わせると、1顧客あたり月¥1,000です。デジタルのセルフサービスで下げられます。',
          run: function (a) { st(a, 5, '', 'cs'); }, wait: 4200 },
        { line: N.at('h2', 'fe', 'pp'), say: '供給側では、<b>予測誤差</b>がインバランス費用を左右します。<b>調達プレミアム</b>は、夕方に偏った需要のせいで、ほしぞら電気が市場の単純平均より7.6%高く払ったことを示します。',
          run: function (a) { st(a, 7, '', 'fe pp'); }, wait: 4800 },
        { line: N.at('h3', 'bd'), say: '<b>貸倒れ</b>：請求¥170Mの0.4%で月¥680,000、月の利益¥10Mの約7%です。回収は大切です。',
          run: function (a) { st(a, 8, '', 'bd'); }, wait: 4400 },
        { line: N.at('h4', 'wi'), say: 'ここで解約率を倍の3%にしてみます。顧客のとどまる期間は半分になり、<b>顧客生涯価値も半分</b>の¥16,700、LTV ÷ CACは2.8から1.4に下がります。成長してもほとんど割に合いません。',
          run: function (a) { st(a, 8, 'wi', 'ch lt', true); a.flash(p + 'wi'); }, wait: 4800 },
        { line: N.at('tk'), say: '一つの数字だけでは全体は分かりません。安いプランは顧客を集めても、解約、CAC、インバランスを数えると赤字になることがあります。',
          run: function (a) { st(a, 8, 'wi moral', 'ch lt', true); }, wait: 3800 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'em-forecast': {
      facts: [['バランシンググループ（BG）', '一つの小売事業者がまとめて計画・精算する顧客と供給のまとまり'],
        ['ゲートクローズ（GC）', '各コマの1時間前の締切。それ以降は計画を変えられない'],
        ['インバランス', '1コマの計量した使用量から計画した供給を引いた差。不足または余剰'],
        ['インバランス価格', '各コマのインバランスを精算する価格。需給が厳しいときは高くなりやすい'],
        ['前日市場／時間前市場', '翌日分のJEPXスポット市場と、ゲートクローズまで調整するための市場']],
      pitfalls: ['予測を1日の合計で評価すること。誤差は1日で打ち消し合っても、精算はコマごとです。',
        '前日市場の後の天気予報の更新を無視し、時間前市場で取引しないこと。',
        'インバランスを小さな端数扱いすること。需給の厳しい週には1か月の利益を超えることもあります。'],
      uses: ['取引担当は一日を通して予測し直し、ゲートクローズ前にポジションを調整します。',
        '財務部門は1kWhあたりのインバランス費用を、調達コストと並ぶKPIとして追います。',
        'データチームは新しい予測モデルを、本番で使う前に過去のコマで試します。'],
      interview: [{ q: '3%の予測誤差が、電力調達費の3%より高くつくのはなぜですか？', a: '誤差はインバランス価格で精算され、その価格はたいてい不利だからです。不足のときは高く、余剰のときは低い。外れはコマごとにその差の分だけ損になります。' }]
    },
    'em-systems': {
      facts: [['CIS', '顧客情報システム：顧客、契約、料金メニュー、供給地点'],
        ['MDM／データ基盤', '料金計算と予測のために30分値を保存・検証する'],
        ['供給地点特定番号', '一つの供給地点を特定する22桁の番号。スイッチングのキー'],
        ['スイッチング支援システム', '小売事業者がスイッチング申請をする広域機関のシステム'],
        ['ETRM', 'エネルギー取引・リスク管理：ポジション、入札、ヘッジとその評価']],
      pitfalls: ['顧客を供給地点特定番号ではなく氏名と住所で管理すること。スイッチングが壊れます。',
        '検証していない生のメーターデータを料金計算に使うこと。欠測が誤った請求になります。',
        '料金計算用とずれていく別コピーのメーターデータで予測を作ること。'],
      uses: ['システムインテグレーターが、新しい小売事業者のためにCIS、料金計算、データ基盤の連携を設計します。',
        '業務チームが毎日、スイッチング申請、メーターデータ、請求を突き合わせます。',
        'アナリストはデータ基盤を使い、実際の30分ごとの使い方から新しいプランの価格を決めます。'],
      interview: [{ q: '電力小売で最も守るべき二つのシステムはどれですか？ その理由は？', a: 'CISです。各供給地点がどの顧客と契約に属するかを知っているからです。そしてメーターデータ基盤です。すべての請求と予測がその30分値から始まるからです。' }]
    },
    'em-kpis': {
      facts: [['解約率', '期間中に失った顧客 ÷ 期首の顧客'],
        ['CAC', '顧客獲得コスト：マーケティングと営業の費用 ÷ 獲得した顧客'],
        ['LTV', '顧客生涯価値：顧客あたり月の利益 ÷ 月の解約率（簡易式）'],
        ['顧客対応コスト', '顧客あたりの自社の運営費：請求、サービス、システム'],
        ['調達プレミアム', '1kWhあたりの支払いを市場の単純平均と比べたもの']],
      pitfalls: ['LTV ÷ CACが1前後を割っているのに、顧客の増加を喜ぶこと。',
        '1kWhあたり利益を平均的な月だけで測り、寒い月で測らないこと。',
        '解約率を、チャネル別・プラン別ではなく一つの数字だけで追うこと。'],
      uses: ['毎月の経営資料では、利益、解約率、インバランスを並べて示します。',
        'マーケティング部門はLTVと回収期間から獲得予算を決めます。',
        '与信チームは貸倒れが増えると、保証金や支払い方法を見直します。'],
      interview: [{ q: '安いプランで申込みが倍になりました。それでもCFOが喜ばないのはなぜでしょう？', a: 'その顧客がすぐ解約したり、獲得に費用がかかったり、高い時間帯に電気を使ったりすると、顧客生涯価値が獲得コストを下回り、成長が価値を壊すからです。' }]
    }
  });
})();
