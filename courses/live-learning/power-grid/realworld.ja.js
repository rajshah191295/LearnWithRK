/* Power Grid & Transmission track: Real-world lessons (level 'pro'):
 * Japan's 50 Hz / 60 Hz split and its links, Japan's power market reform (OCCTO, JEPX, unbundling),
 * and a client case: a smart meter data platform incident.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; step `line` numbers are 0-indexed note lines.
 * Every step paints its full end state, so a deep link or a jump lands on the same picture as playback.
 * Every number on stage comes from the fixed data below, with checks that throw if it drifts.
 * Japan facts are stated as of the mid-2020s, in outline; check current figures before quoting them.
 * Client, vendor, people and figures in the case are fictional examples.
 * Every class and id starts with tpowergrid- (shared kit in core.css, lesson styles in realworld.css). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'tpowergrid-';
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
  var S = [];

  /* ======================= 10. Japan's 50 Hz / 60 Hz split ======================= */
  (function () {
    var p = P + 'r1-', ids = mk(p);
    /* [key, area, x, y, Hz] (a schematic, not a map) */
    var AR = [
      ['hk', '北海道', 446, 30, 50], ['th', '東北', 440, 110, 50], ['tk', '東京', 420, 200, 50],
      ['hr', '北陸', 290, 140, 60], ['cb', '中部', 300, 215, 60], ['ks', '関西', 190, 250, 60],
      ['cg', '中国', 80, 215, 60], ['sk', '四国', 150, 322, 60], ['ky', '九州', 20, 290, 60], ['ok', '沖縄', 20, 372, 60]
    ];
    var A = {};
    AR.forEach(function (r) { A[r[0]] = r; });
    var LINKS = [['hk', 'th'], ['th', 'tk'], ['tk', 'cb'], ['cb', 'hr'], ['cb', 'ks'], ['hr', 'ks'], ['ks', 'cg'], ['ks', 'sk'], ['cg', 'sk'], ['cg', 'ky']];
    /* frequency converter stations between east and west, MW */
    var FC = [['佐久間', 300], ['新信濃', 600], ['東清水', 300], ['飛騨信濃', 900]];
    var FCT = FC.reduce(function (s, f) { return s + f[1]; }, 0), HKL = 900, PLAN = 3000;
    var EAST = AR.filter(function (r) { return r[4] === 50; }).length;
    if (AR.length !== 10 || EAST !== 3 || FCT !== 2100 || LINKS.length !== 10) throw new Error('japan-50-60: data');

    var c = function (k) { return { x: A[k][2] + 48, y: A[k][3] + 19 }; };
    var LW = LINKS.map(function (l, k) { return p + 'w' + k; });
    var html = svg(LINKS.map(function (l, k) {
      var a = c(l[0]), b = c(l[1]);
      return wire(LW[k], 'M ' + a.x + ' ' + a.y + ' L ' + b.x + ' ' + b.y, { cls: P + 'wm ' + P + 'thick', marker: 'none' });
    }).join('') + wire(p + 'edge', 'M 408 104 L 408 300', { cls: P + 'wr ' + P + 'dash', marker: 'none' }));
    var AI = AR.map(function (r) { return p + r[0]; });
    AR.forEach(function (r, k) { html += I(AI[k], r[2], r[3], '<b>' + r[1] + '</b>', { w: 96, h: 38, cls: 'card gray ' + p + 'area hidden' }); });
    html += I(p + 'h60', 318, 304, '← 60 Hz', { w: 82, cls: P + 'chip amber hidden' });
    html += I(p + 'h50', 416, 304, '50 Hz →', { w: 82, cls: P + 'chip blue hidden' });
    html += I(p + 'conv', 420, 252, 'AC → DC → AC', { w: 124, cls: P + 'chip red hidden' });
    html += I(p + 'hvdc', 300, 62, tf('直流連系 {0} MW', HKL), { w: 136, cls: P + 'chip purple hidden' });
    html += box(p + 'hist', 560, 30, 224, hd('なぜ周波数が2つ?') + '<small>1890年代、東京は50 Hz用のドイツ製発電機を、大阪は60 Hz用のアメリカ製発電機を購入しました。それぞれの系統は最初の機械を中心に広がりました。</small>', 'gray');
    html += box(p + 'fc', 560, 30, 224, hd('周波数変換所') + FC.map(function (f) {
      return tf('<div class="{0}row red"><b>', P) + f[0] + tf('</b><span>{0} MW</span></div><span class="{1}hbar"><i style="--v:{2}"></i></span>', f[1], P, Math.round(100 * f[1] / 900));
    }).join('') + field('合計', fmt(FCT) + ' MW') + tf('<small>計画:2020年代後半に約{0} MW</small>', fmt(PLAN)), 'red');
    html += box(p + 'y11', 560, 276, 224, hd('2011年3月') + '<small>震災後、東日本では多くの発電所が停止しました。西日本には予備の電力がありましたが、融通できたのは約1,000 MWだけで、東京エリアでは計画停電が行われました。</small>', 'amber');
    html += box(p + 'hkb', 560, 276, 224, hd('その他の弱い連系') + '<small>北海道と本州は約900 MWの海底直流ケーブルでしかつながっていません。OCCTOの長期計画でエリア間の容量が増強されます。</small>', 'purple');
    html += I(p + 'note', 20, 420, '模式図(縮尺不正確)', { cls: P + 'lbl hidden' });
    html += moral(p + 'moral', '一国に二つの周波数:連系線がボトルネック。');

    var MAP = AR.map(function (r) { return r[0]; }).concat(['note']);
    var ALL = ids(MAP.concat(['h60', 'h50', 'conv', 'hvdc', 'hist', 'fc', 'y11', 'hkb', 'moral']));
    var FCW = LW[2], HKW = LW[0];
    /* hz: 0 = all gray, 1 = east coloured, 2 = both coloured */
    var st = function (a, on, hz, edge, hi) {
      paint(a, ALL, ids(MAP.concat(on)));
      wires(a, LW.concat([p + 'edge']), LW.concat(edge ? [p + 'edge'] : []));
      AR.forEach(function (r, k) { tone(a, AI[k], hz === 0 ? 'gray' : r[4] === 50 ? 'blue' : hz === 2 ? 'amber' : 'gray'); });
      LW.forEach(function (w) { a.rm(w, P + 'wr ' + P + 'wp'); a.add(w, P + 'wm'); });
      if (hi === 'fc') { a.rm(FCW, P + 'wm'); a.add(FCW, P + 'wr'); }
      if (hi === 'hk') { a.rm(HKW, P + 'wm'); a.add(HKW, P + 'wp'); }
      mark(a, AI.slice(0, 1), hi === 'hk' ? AI.slice(0, 1) : [], P + 'hl');
    };

    S.push({
      level: 'pro', id: 'japan-50-60', title: '日本の50 Hz / 60 Hz分断', pillar: '日本', file: 'japan-50-60.md',
      tag: '東日本は<b>50 Hz</b>、西日本は<b>60 Hz</b>で運用されています。両者は周波数変換所で結ばれており、その容量の小ささが電力融通の範囲を左右します。',
      code: [
        '# 10のエリア',
        '各エリアに送配電事業者があり、自エリアの需給を調整',
        '9エリアは連系、沖縄は独立',
        '',
        '# 二つの周波数',
        '東、50 Hz:北海道、東北、東京',
        '西、60 Hz:中部、北陸、関西、中国、四国、九州、沖縄',
        '境界:おおむね富士川(静岡)から糸魚川(新潟)',
        '理由:1890年代の輸入、ドイツ製50 Hz(東京)、米国製60 Hz(大阪)',
        '',
        '# 東西をつなぐ',
        '50 Hzと60 Hzの交流は直接接続不可',
        '周波数変換所(FC):交流 → 直流 → 交流',
        '佐久間 300 · 新信濃 600 · 東清水 300',
        '  飛騨信濃 900 → 合計約2,100 MW(2021年以降)',
        '',
        '# 2011年の教訓',
        '融通は約1,000 MWのみ → 東日本で計画停電',
        '計画:2020年代後半にFC容量約3,000 MW',
        '北海道 ↔ 本州:海底直流連系、約900 MW',
        '',
        '要点:一国に二つの周波数、連系線がボトルネック'
      ].join('\n'),
      html: html,
      steps: [
        { line: [0, 1, 2], say: '日本の電力系統は<b>10のエリア</b>に分かれています。各エリアには需給を調整する送配電事業者があります。9エリアは連系していますが、沖縄は独立しています。',
          run: function (a) { st(a, [], 0, false); }, wait: 4000 },
        { line: [4, 5], say: '北海道、東北、東京は<b>50 Hz</b>です。',
          run: function (a) { st(a, ['h50'], 1, false); }, wait: 3200 },
        { line: [6, 7], say: '残りの7エリアは<b>60 Hz</b>です。境界はおおむね静岡の富士川から新潟の糸魚川にかけてです。',
          run: function (a) { st(a, ['h50', 'h60'], 2, true); }, wait: 4200 },
        { line: [8], say: 'なぜでしょうか。1890年代、東京は50 Hz用の<b>ドイツ製</b>発電機を、大阪は60 Hz用の<b>米国製</b>発電機を購入しました。それぞれの系統は最初の機械を中心に発展したのです。',
          run: function (a) { st(a, ['h50', 'h60', 'hist'], 2, true); }, wait: 4400 },
        { line: [10, 11, 12], say: '50 Hzと60 Hzの交流は直接つなげません。<b>周波数変換所</b>で交流を直流に変え、もう一方の周波数の交流に戻します。',
          run: function (a) { st(a, ['h50', 'h60', 'conv'], 2, true, 'fc'); a.send(p + 'tk', p + 'cb', '50→60'); }, wait: 4200 },
        { line: [13, 14], say: '東西は佐久間、新信濃、東清水、飛騨信濃の4つの変換所で結ばれています。2021年に飛騨信濃が運開して以来、合計は約<b>2,100 MW</b>です。',
          run: function (a) { st(a, ['h50', 'h60', 'conv', 'fc'], 2, true, 'fc'); }, wait: 4600 },
        { line: [16, 17, 18], say: '2011年3月、東日本では多くの発電所が停止しました。西日本には余力がありましたが、融通できたのは約<b>1,000 MW</b>だけで、東京エリアでは計画停電が行われました。現在は約3,000 MWを目指す計画です。',
          run: function (a) { st(a, ['h50', 'h60', 'conv', 'fc', 'y11'], 2, true, 'fc'); a.flash(p + 'y11'); }, wait: 4800 },
        { line: [19], say: '他の連系も細いままです。北海道と本州は<b>約900 MWの海底直流ケーブル</b>でしかつながっていません。OCCTOの長期計画でエリア間の容量が増強されます。',
          run: function (a) { st(a, ['h50', 'h60', 'hvdc', 'fc', 'hkb'], 2, true, 'hk'); }, wait: 4400 },
        { line: [21], say: '一国に二つの周波数があり、エリア間の連系線がボトルネックです。日本の電力系統に関わるプロジェクトでは、自分が境界のどちら側にいるかを把握しておきましょう。',
          run: function (a) { st(a, ['h50', 'h60', 'fc', 'hkb', 'moral'], 2, true, 'hk'); }, wait: 3800 }
      ]
    });
  })();

  /* ======================= 11. Japan's power market: OCCTO and unbundling ======================= */
  (function () {
    var p = P + 'r2-', ids = mk(p);
    /* timeline: [year, label] */
    var TL = [[1951, '9電力会社'], [2000, '大口需要家が選択可能に'], [2005, 'JEPX開設'], [2015, 'OCCTO設立'],
      [2016, '全家庭が選択可能に'], [2020, '送配電を分離'], [2021, '需給調整市場'], [2024, '容量市場の実需給']];
    /* one balancing group, one 30-minute slot (example figures) */
    var PLANMWH = 50, ACTMWH = 54, IMB = 40;
    var SHORT = ACTMWH - PLANMWH, CHARGE = SHORT * 1000 * IMB;
    if (TL.length !== 8 || SHORT !== 4 || CHARGE !== 160000) throw new Error('japan-market: data');

    var TX = function (k) { return 20 + 97 * k; };
    var TI = TL.map(function (t, k) { return p + 't' + k; });
    var html = svg(wire(p + 'axis', 'M 30 52 L 790 52', { cls: P + 'wm', marker: 'none' }) +
      wire(p + 'g1', 'M 192 192 L 236 192', { cls: P + 'wm' }) + wire(p + 'g2', 'M 368 192 L 416 192', { cls: P + 'wm' }) + wire(p + 'g3', 'M 568 192 L 616 192', { cls: P + 'wm' }));
    TL.forEach(function (t, k) {
      html += I(TI[k], TX(k), 38, tf('<b>{0}</b>', t[0]) + '<small>' + t[1] + '</small>', { w: 90, cls: p + 'tick hidden' });
    });
    html += box(p + 'old', 40, 150, 330, hd('旧一般電気事業者 · ×10') +
      tf('<div class="{0}row purple"><i class="{0}sw"></i>', P) + '<b>発電</b></div>' +
      tf('<div class="{0}row blue"><i class="{0}sw"></i>', P) + '<b>送配電</b></div>' +
      tf('<div class="{0}row green"><i class="{0}sw"></i>', P) + '<b>小売</b></div>' +
      '<small>1エリア1社、すべてを保有</small>', 'gray');
    html += box(p + 'gen', 40, 160, 150, hd('発電事業者') + '<small>旧電力会社 + 新規参入</small>', 'purple');
    html += box(p + 'jepx', 240, 160, 126, hd('JEPX') + '<small>卸電力市場、30分コマ</small>', 'amber');
    html += box(p + 'ret', 420, 160, 146, hd('小売事業者') + '<small>2016年以降、数百社</small>', 'green');
    html += box(p + 'cus', 620, 160, 164, hd('需要家') + '<small>切り替え自由</small>', 'gray');
    html += box(p + 'tso', 40, 250, 744, hd('送配電事業者(中立)') + '<small>送配電網を保有、各エリアの需給をリアルタイムで調整、検針、全小売事業者に同一の託送料金を請求</small>', 'blue');
    html += box(p + 'occ', 40, 322, 744, hd('OCCTO') + '<small>エリアをまたぐ系統計画、緊急時の広域融通指示、計画の受付、スイッチング支援システムの運用</small>', 'red');
    html += box(p + 'bg', 40, 150, 380, hd('バランシンググループ · そら電気') +
      field('コマ', '18:00–18:30') + field('提出計画', PLANMWH + ' MWh') + field('実績(計量値)', ACTMWH + ' MWh') +
      tf('<div id="{0}imb">', p) + field('不足', SHORT + ' MWh') + field('インバランス料金(例)', '¥' + IMB + '/kWh') + field('請求額', '¥' + fmt(CHARGE)) + '</div>', 'amber');
    html += box(p + 'rule', 440, 150, 344, hd('30分ごとに計画 = 実績') + '<small>2016年以降、各バランシンググループはコマごとに計画を提出します(計画値同時同量)。差分は送配電事業者がリアルタイムで補い、インバランス料金で精算します。</small>', 'gray');
    html += box(p + 'mkts', 440, 150, 344, hd('新しい市場') +
      tf('<div class="{0}row blue">', P) + '<b>需給調整市場</b><span>2021 →</span></div>' +
      tf('<div class="{0}row purple">', P) + '<b>容量市場</b><span>2024年度 →</span></div>' +
      tf('<div class="{0}row green">', P) + '<b>非化石価値取引</b><span>証書</span></div>' +
      '<small>調整力、数年先の供給力、環境価値への対価</small>', 'gray');
    html += moral(p + 'moral', '両端に競争、中央に中立の送配電、エリア横断のOCCTO。');

    var NEW = ['gen', 'jepx', 'ret', 'cus', 'tso', 'occ'];
    var ALL = TI.concat(ids(['old', 'bg', 'rule', 'mkts', 'imb', 'moral'].concat(NEW)));
    var GW = ids('g1 g2 g3');
    var st = function (a, n, on, flow) {
      paint(a, ALL, TI.slice(0, n).concat(ids(on)));
      wires(a, [p + 'axis'].concat(GW), [p + 'axis'].concat(flow ? GW : []));
      mark(a, TI, n ? [TI[n - 1]] : [], P + 'hl');
    };

    S.push({
      level: 'pro', id: 'japan-market', title: '日本の電力市場:OCCTOと発送電分離', pillar: '日本の市場', file: 'japan-market.md',
      tag: '日本は2000年以降段階的に、発電と小売を競争に開放し、<b>OCCTO</b>と<b>JEPX</b>を設立し、送配電を<b>中立の会社</b>として分離しました。',
      code: [
        '# 改革前',
        '1951年:9電力会社(沖縄は1972年に加わる)',
        '2000年:大口需要家が供給者を選択可能に',
        '2004–2005年:大半の事業者に拡大、JEPX開設(2005年)',
        '2015年:OCCTO設立(広域調整)',
        '2016年:小売全面自由化、全家庭が選択可能に',
        '2020年:法的分離、送配電が別会社に',
        '  (大手電力会社、沖縄を除く)',
        '',
        '# バランシンググループ',
        '30分コマごとの計画、計画 = 実績',
        '差分は送配電事業者が補填、インバランス料金で精算',
        '例:計画 50 MWh、実績 54 → 4 MWh × ¥40 = ¥160,000',
        '',
        '# 新しい市場',
        '需給調整市場(2021) · 容量市場(実需給 2024年度)',
        '非化石価値取引',
        '要点:両端に競争、中央に中立の送配電'
      ].join('\n'),
      html: html,
      steps: [
        { line: [0, 1], say: '1951年以降、各地域では1社が発電、送配電、小売のすべてを担っていました。1972年に沖縄が加わり、<b>10エリア、10の独占</b>となりました。',
          run: function (a) { st(a, 1, ['old']); }, wait: 4200 },
        { line: [2, 3], say: '改革は段階的に進みました。2000年から大口需要家が供給者を選べるようになり、2005年までに大半の事業者が選べるようになりました。卸電力取引所<b>JEPX</b>は2005年に開設されました。',
          run: function (a) { st(a, 3, ['old']); }, wait: 4400 },
        { line: [4], say: '2011年以降、改革は加速しました。<b>OCCTO</b>(2015年)はエリアをまたいで系統を計画し、緊急時には広域融通を指示でき、スイッチング支援システムを運用しています。',
          run: function (a) { st(a, 4, ['old', 'occ']); a.flash(p + 'occ'); }, wait: 4400 },
        { line: [5], say: '2016年4月以降、すべての家庭が小売事業者を選べるようになり、数百社の新規小売事業者が登録しています。',
          run: function (a) { st(a, 5, ['gen', 'jepx', 'ret', 'cus', 'occ'], true); }, wait: 3800 },
        { line: [6, 7], say: '2020年4月、大手電力会社は送配電部門を別会社に移しました。これが<b>法的分離</b>です。送配電事業者はすべての発電事業者と小売事業者を平等に扱わなければなりません。',
          run: function (a) { st(a, 6, NEW, true); a.flash(p + 'tso'); }, wait: 4600 },
        { line: [9, 10], say: 'すべての小売事業者と発電事業者は<b>バランシンググループ</b>に属し、30分コマごとに計画を提出します。計画と実績は一致しなければなりません。',
          run: function (a) { st(a, 6, ['bg', 'rule']); }, wait: 4200 },
        { line: [11, 12], say: 'そら電気は18:00–18:30に50 MWhを計画しましたが、顧客の使用量は54でした。送配電事業者が<b>4 MWh</b>の不足を補い、仮に¥40/kWhとすると<b>¥160,000</b>の費用になります。',
          run: function (a) { st(a, 6, ['bg', 'rule', 'imb']); a.flash(p + 'imb'); }, wait: 4800 },
        { line: [14, 15, 16], say: '新しい市場は、電力量の販売だけでは得られない価値に対価を支払います。調整力のための<b>需給調整市場</b>(2021年)、<b>容量市場</b>(2024年度から実需給)、そして非化石証書です。',
          run: function (a) { st(a, 8, ['bg', 'imb', 'mkts']); }, wait: 4600 },
        { line: [17], say: '両端に競争、中央に中立の送配電、エリアを横断するOCCTO。日本の電力IT案件の多くは、この図のどこかに位置しています。',
          run: function (a) { st(a, 8, NEW.concat(['moral']), true); }, wait: 3800 }
      ]
    });
  })();

  /* ======================= 12. Client case: a smart meter data platform ======================= */
  (function () {
    var p = P + 'r3-', ids = mk(p);
    var METERS = 2500000, SLOTS = 48;
    var READS = METERS * SLOTS;
    /* read rates in basis points (1/100 of a percent) */
    var BP1 = 9800, BP2 = 9995;
    var MISS1 = READS * (10000 - BP1) / 10000, MISS2 = READS * (10000 - BP2) / 10000;
    var pct = function (bp) { return (bp / 100).toFixed(bp % 100 ? 2 : 1) + '%'; };
    if (READS !== 120000000 || MISS1 !== 2400000 || MISS2 !== 60000 || pct(BP1) !== '98.0%' || pct(BP2) !== '99.95%') throw new Error('client-case: data');

    /* pipeline boxes: [key, name, sub, x] */
    var PB = [['met', 'スマートメーター', '2.5 M', 20], ['hes', 'HES', '収集', 152], ['que', 'キュー', '一時保管', 284], ['mdm', '新MDMS', '検証', 416]];
    var PI = PB.map(function (b) { return p + b[0]; });
    var html = svg(wire(p + 'w0', 'M 134 66 L 148 66', { cls: P + 'wg' }) + wire(p + 'w1', 'M 266 66 L 280 66', { cls: P + 'wg' }) +
      wire(p + 'w2', 'M 398 66 L 412 66', { cls: P + 'wg' }) + wire(p + 'w3', 'M 474 100 L 474 140', { cls: P + 'wg' }) +
      wire(p + 'w4', 'M 338 100 L 338 145', { cls: P + 'wm ' + P + 'dash' }));
    PB.forEach(function (b, k) { html += box(PI[k], b[3], 36, 114, hd(b[1]) + '<small>' + b[2] + '</small>', 'green', P + 'node'); });
    html += box(p + 'out', 416, 144, 124, hd('精算') + '<small>小売事業者、請求</small>', 'blue', P + 'node');
    html += box(p + 'old', 270, 150, 136, hd('旧MDMS') + '<small>並行稼働</small>', 'gray', P + 'node');
    html += I(p + 'cmp', 270, 226, '出力を毎日比較', { w: 136, cls: P + 'chip gray hidden' });
    html += box(p + 'prj', 560, 30, 224, hd('プロジェクト') + field('顧客', 'みなとグリッド') + field('ベンダー', 'サクラシステムズ') +
      '<small>250万台のメーターのデータ管理システム(MDMS)を刷新</small>', 'gray');
    html += box(p + 'req', 560, 176, 224, hd('要件') + '<small>精算・小売事業者向けデータを毎朝期限内に(目標例:06:00までに99.9%) · 完全な監査証跡 · 重要インフラのセキュリティ</small>', 'amber');
    html += box(p + 'vol', 20, 280, 250, hd('毎日') + field('メーター', fmt(METERS)) + field('1台あたり計量値', SLOTS) + field('必要な計量値', fmt(READS)), 'gray');
    html += box(p + 'inc', 290, 280, 250, hd('3日目 06:00') + tf('<div id="{0}rate">', p) + '</div>', 'red');
    html += box(p + 'pm', 560, 176, 224, hd('障害報告書') + '<small><b>原因:</b>深夜のピーク時にキューのコンシューマーが停止、キュー遅延のアラートなし。<br><b>対策:</b>遅延アラート、ピーク負荷試験、バックフィル手順書。</small>', 'purple');
    html += moral(p + 'moral', '送配電事業者ではデータの遅れがコストに直結:初日からバックフィルを設計に。');

    var ALL = PI.concat(ids('out old cmp prj req vol inc pm moral'));
    var W = ids('w0 w1 w2 w3 w4');
    var rate = function (a, s) {
      var html2 = s === 0 ? field('受信済み', pct(BP1)) + field('欠測', fmt(MISS1))
        : s === 1 ? field('受信済み', pct(BP2)) + field('欠測', fmt(MISS2))
          : field('受信済み', pct(BP2)) + field('推定値(VEE)', fmt(MISS2)) + '<small>「推定」フラグ付き、実測値の到着時に置換</small>';
      a.text(p + 'rate', html2);
      tone(a, p + 'inc', s === 0 ? 'red' : s === 1 ? 'amber' : 'green');
    };
    var st = function (a, on, w, q) {
      paint(a, ALL, ids(on));
      wires(a, W, ids(w));
      tone(a, p + 'que', q ? 'red' : 'green');
    };
    var PIPE = ['met', 'hes', 'que', 'mdm', 'out'];

    S.push({
      level: 'pro', id: 'client-case', title: '顧客事例:メーターデータ基盤', pillar: '顧客プロジェクト', file: 'client-case.md',
      tag: 'ベンダーが送配電事業者のメーターデータシステムを刷新します。3日目にキューが停止し、<b>240万件の計量値</b>が遅延しました。チームがどう復旧し、何を改善したかを見ていきます。',
      code: [
        '# プロジェクト(架空)',
        '顧客:みなとグリッド · ベンダー:サクラシステムズ',
        '250万台のスマートメーター向けMDMSを刷新',
        '',
        '250万台 × 48コマ = 1日120,000,000件の計量値',
        'メーター → HES → キュー → 新MDMS → 精算、小売事業者',
        '',
        '# 要件',
        '毎朝期限内(目標例:06:00までに99.9%)',
        '監査証跡 · 重要インフラのセキュリティ',
        '',
        '# 切り替え:並行稼働',
        '新旧MDMSを並行稼働、出力を毎日比較',
        '',
        '# 3日目の障害',
        'キューが2時間停止 → 受信98.0%、欠測2,400,000件',
        'メーターから再収集 → 99.95%、欠測60,000件',
        '残りはVEEで推定、推定フラグ付き',
        '',
        '# 障害報告書',
        '原因、影響、対策:遅延アラート、ピーク負荷試験、手順書',
        '要点:データの遅れはコスト、バックフィルを設計に'
      ].join('\n'),
      html: html,
      steps: [
        { line: [0, 1, 2], say: '架空の送配電事業者みなとグリッドは、250万台のスマートメーター向け<b>メーターデータ管理システム</b>(MDMS)の刷新をサクラシステムズに依頼します。',
          run: function (a) { st(a, ['prj', 'met'], ''); }, wait: 4000 },
        { line: [4, 5], say: '250万台 × 48コマ = <b>1日120,000,000件の計量値</b>です。データはメーターからヘッドエンドとキューを経てMDMSに入り、精算や小売事業者へと渡ります。',
          run: function (a) { st(a, ['prj', 'vol'].concat(PIPE), 'w0 w1 w2 w3'); a.send(p + 'met', p + 'mdm', 'kWh'); }, wait: 4600 },
        { line: [7, 8, 9], say: 'このデータは業務に直結しています。スイッチング、請求、インバランス精算のすべてがこのデータを待っています。契約では期限内の目標、監査証跡、厳格なセキュリティが定められています。',
          run: function (a) { st(a, ['prj', 'vol', 'req'].concat(PIPE), 'w0 w1 w2 w3'); a.flash(p + 'req'); }, wait: 4400 },
        { line: [11, 12], say: '切り替えに向けて、チームは<b>新旧MDMSを並行稼働</b>させ、移行前に毎日出力を比較します。',
          run: function (a) { st(a, ['prj', 'vol', 'req', 'old', 'cmp'].concat(PIPE), 'w0 w1 w2 w3 w4'); }, wait: 4200 },
        { line: [14, 15], say: '3日目、深夜のピーク時にキューが2時間停止します。06:00の時点で計量値は<b>98.0%</b>しか届いておらず、<b>2,400,000</b>件が欠測しています。',
          run: function (a) { st(a, ['prj', 'vol', 'req', 'inc'].concat(PIPE), 'w0 w1', true); rate(a, 0); a.flash(p + 'que'); }, wait: 4400 },
        { line: [16], say: 'メーターは直近の計量値を保持しているため、ヘッドエンドが欠測分を再要求します。再収集の結果<b>99.95%</b>がそろいましたが、まだ60,000件が欠測しています。',
          run: function (a) { st(a, ['prj', 'vol', 'req', 'inc'].concat(PIPE), 'w0 w1 w2 w3'); rate(a, 1); a.send(p + 'hes', p + 'met', '再送?'); }, wait: 4400 },
        { line: [17], say: '<b>VEE</b>(検証・推定・編集)が、各メーターの履歴から残りの60,000件を補完します。これらには推定フラグが付き、実測値が届いた時点で置き換えられます。',
          run: function (a) { st(a, ['prj', 'vol', 'req', 'inc'].concat(PIPE), 'w0 w1 w2 w3'); rate(a, 2); }, wait: 4400 },
        { line: [19, 20], say: '顧客は正式な<b>障害報告書</b>を求めます。原因、影響、対策を記載します。今回の対策は、遅延アラート、深夜ピークでの負荷試験、バックフィル手順書です。',
          run: function (a) { st(a, ['prj', 'vol', 'inc', 'pm'].concat(PIPE), 'w0 w1 w2 w3'); rate(a, 2); a.flash(p + 'pm'); }, wait: 4600 },
        { line: [21], say: '送配電事業者では、データの遅れがコストに直結します。初日からバックフィルを設計に組み込み、サーバーだけでなくキューも監視しましょう。',
          run: function (a) { st(a, ['prj', 'vol', 'inc', 'pm', 'moral'].concat(PIPE), 'w0 w1 w2 w3'); rate(a, 2); }, wait: 3800 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'japan-50-60': {
      facts: [
        ['50 Hzエリア', '北海道、東北、東京。'],
        ['60 Hzエリア', '中部、北陸、関西、中国、四国、九州、沖縄。'],
        ['周波数変換所(FC)', '交流を直流に変換して再び交流に戻し、50 Hzと60 Hzのエリア間で電力をやり取りできるようにする設備です。'],
        ['東西FC容量', '2021年以降は約2.1 GWで、約3 GWへの増強が計画されています(最新のOCCTO計画を確認してください)。'],
        ['北海道–本州間連系', '合計約900 MWの海底直流連系です。']
      ],
      pitfalls: [
        '一方の周波数用の機器がもう一方でも同じように動くと思い込むこと。モーター、時計、家電の一部は設定変更や対応機種が必要です。',
        '日本を一つの市場として扱うこと。連系線の制約により、エリア間で価格が分かれることがよくあります。',
        '古いFC容量の数値を引用すること。2011年以降増加しており、増強も進行中です。'
      ],
      uses: [
        '連系線が混雑するとJEPXの価格がエリア間で分かれるため、トレーダーは連系線の制約を注視しています。',
        '機器メーカーは日本市場向けに50/60 Hz両対応の製品を設計しています。'
      ],
      interview: [
        { q: '2011年、西日本の余剰電力で東日本の不足を解消できなかったのはなぜですか?', a: '50 Hzと60 Hzのエリア間の電力は周波数変換所を通る必要があり、当時その容量は約1 GWしかなかったためです。' },
        { q: '周波数変換所はどのように機能しますか?', a: '一方の側で交流を直流に整流し、もう一方の周波数の交流に逆変換します。そのため二つの系統の周波数は独立したままです。' }
      ]
    },
    'japan-market': {
      facts: [
        ['OCCTO(電力広域的運営推進機関)', '電力広域的運営推進機関。2015年に設立されました。'],
        ['JEPX', '日本卸電力取引所。2005年から30分コマ単位で卸取引を行っています。'],
        ['小売全面自由化', '2016年4月以降、家庭を含むすべての需要家が小売事業者を選べます。'],
        ['法的分離', '2020年4月以降、大手電力会社の送配電部門は別会社になっています。'],
        ['計画値同時同量', 'バランシンググループは30分コマごとに計画を提出し、差分はインバランス料金で精算されます。'],
        ['監視機関', '電力・ガス取引監視等委員会が公正な競争を監視しています。']
      ],
      pitfalls: [
        '送配電事業者を「電力会社」と呼ぶこと。日本では現在、小売事業者、発電事業者、送配電事業者は別々の会社です。',
        '小売プランの価格設定でインバランスリスクを無視すること。暑い夕方が一度あるだけで、1か月分の利益が吹き飛ぶことがあります。',
        '容量市場(将来の供給力への支払い)と需給調整市場(調整力への支払い)を混同すること。'
      ],
      uses: [
        '新規小売事業者は、インバランス料金を抑えるために需要予測と計画提出のシステムを構築しています。',
        'ITベンダーは、小売事業者や送配電事業者をOCCTOのスイッチング支援システムに接続しています。'
      ],
      interview: [
        { q: '単独の送配電事業者にはできず、OCCTOが行うことは何ですか?', a: '全エリアを横断して計画・調整を行います。連系線の利用、エリア間の緊急融通、長期の系統計画、供給者の切り替えなどです。' },
        { q: 'インバランスとは何で、誰が負担しますか?', a: 'バランシンググループの30分ごとの計画と計量された実績との差です。送配電事業者がリアルタイムで補い、インバランス料金でグループに請求します。' }
      ]
    },
    'client-case': {
      facts: [
        ['MDMS', 'メーターデータ管理システム。計量値を検証・保存・共有します。'],
        ['VEE', '検証・推定・編集。計量値をチェックし、欠測をフラグ付きの推定値で補います。'],
        ['再収集', '収集に失敗した後、メーターがまだ保持している計量値を再度要求することです。'],
        ['並行稼働', '切り替え前に新旧システムを並行して動かし、出力を比較することです。'],
        ['障害報告書', '障害報告書。サービス障害の後に日本の顧客が求める正式な報告書です。']
      ],
      pitfalls: [
        'サーバーだけを監視してデータを監視しないこと。キューが膨らむ間もCPUは正常に見えていました。',
        '平均的な量で負荷試験をすること。メーターデータはピークで届き、深夜0時直後に集中することがよくあります。',
        '実測値を推定値で上書きしたり、「推定」フラグを失ったりすること。精算の監査が成り立たなくなります。'
      ],
      uses: [
        '送配電事業者とベンダーは、主要なシステム変更のたびに並行稼働と切り替えリハーサルを実施しています。',
        '日本の顧客は通常、当日中の第一報と、その後すぐに対策を含む正式な障害報告書を求めます。'
      ],
      interview: [
        { q: '06:00の時点で200万件の計量値が欠測しています。まず何をしますか?', a: 'まず被害の拡大を止め(コンシューマーを再起動)、顧客に連絡し、ヘッドエンドから再収集します。そのうえで残りをフラグ付きで推定し、精算が期限どおりに行えるようにします。' },
        { q: '再発をどう防ぎますか?', a: 'キューの遅延とデータの充足率にアラートを設定し、実際のピークで負荷試験を行い、検証済みのバックフィル手順書を用意しておきます。' }
      ]
    }
  });
})();
