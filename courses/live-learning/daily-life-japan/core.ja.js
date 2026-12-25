/* Japanese for Daily Life in Japan track: Foundations lessons (level 'core') + the small scene kit the
 * other three level files reuse (window.TDLJ, defined here because core.js loads first).
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; each step names its note lines by key.
 * How the kit works: a lesson lists its items and its steps; every step says which items are visible
 * (on / add / off) and what changed (text, tone, cls, pos, css). The kit adds the changes up, so each step
 * paints its full end state and a jump lands on the same picture as playback.
 * Every class and id starts with tdailylifej- (CSS: core.css holds the shared styles).
 * People, companies, addresses and figures are fictional examples. Rules change: general education only,
 * check your city office and the official Immigration Services Agency site. */
(function () {
  'use strict';
  var I = LL.item;
  var P = 'tdailylifej-';
  var TONES = 'gray blue green red amber purple';
  var K = window.TDLJ = { P: P };

  var split = function (s) { return String(s || '').split(/\s+/).filter(Boolean); };

  /* ---------- markup helpers ---------- */
  K.jp = function (j, r, e) {
    return '<span class="tdailylifej-jp">' + j + '</span>' + (r ? '<span class="tdailylifej-ro">' + r + '</span>' : '') +
      (e ? '<span class="tdailylifej-en">' + e + '</span>' : '');
  };
  K.hd = function (h) { return '<div class="hd">' + h + '</div>'; };
  K.fd = function (l, v) { return '<div class="tdailylifej-fd"><i>' + l + '</i><b>' + v + '</b></div>'; };
  K.li = function (h) { return '<div class="tdailylifej-li">' + h + '</div>'; };
  K.sm = function (h) { return '<div class="tdailylifej-small">' + h + '</div>'; };
  K.yen = function (n) { return '¥' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };

  /* ---------- item builders (an item is placed on the stage; key is unique in the lesson) ---------- */
  K.box = function (key, x, y, w, html, cls, tone, h) { return { key: key, x: x, y: y, w: w, h: h, html: html, cls: cls || '', tone: tone || '' }; };
  K.card = function (key, x, y, w, html, tone, h) { return K.box(key, x, y, w, html, 'card tdailylifej-box', tone || 'gray', h); };
  K.tag = function (key, x, y, w, html, tone) { return K.box(key, x, y, w, html, 'tdailylifej-tag', tone || 'gray'); };
  K.bub = function (key, x, y, w, tail, tone) { return K.box(key, x, y, w, '', 'tdailylifej-bub tdailylifej-' + tail, tone || 'gray'); };
  var FIG = '<svg class="tdailylifej-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="tdailylifej-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<circle class="tdailylifej-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="tdailylifej-eye" cx="27" cy="18.5" r="1.8"/><circle class="tdailylifej-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="tdailylifej-mo tdailylifej-mo-hap" d="M26 25 Q32 30 38 25"/>' +
    '<path class="tdailylifej-mo tdailylifej-mo-sad" d="M26 29 Q32 24 38 29"/></svg>';
  K.fig = function (key, x, y, name, role, tone) {
    return K.box(key, x, y, 60, FIG + '<b>' + name + '</b><small>' + (role || '') + '</small>', 'tdailylifej-fig', tone || 'gray');
  };
  K.wire = function (key, d, cls) { return { key: key, wire: d, cls: 'tdailylifej-wire ' + (cls || '') }; };

  /* ---------- the lesson builder ---------- */
  var MAPS = ['text', 'tone', 'cls', 'pos', 'css'];
  K.lesson = function (d) {
    var pre = P + d.short + '-';
    var items = d.items.slice();
    if (d.moral) items.push(K.box('moral', 0, 398, 800, '<span>' + d.moral + '</span>', 'moral'));
    var by = {};
    items.forEach(function (it) { if (by[it.key]) throw new Error(d.id + ': duplicate item ' + it.key); by[it.key] = it; });
    var idOf = function (k) { if (!by[k]) throw new Error(d.id + ': unknown item ' + k); return pre + k; };
    var lineOf = {};
    d.notes.forEach(function (n, i) {
      if (!n.key) return;
      if (n.key in lineOf) throw new Error(d.id + ': duplicate note key ' + n.key);
      lineOf[n.key] = i;
    });
    var at = function (keys) {
      return split(keys).map(function (k) { if (!(k in lineOf)) throw new Error(d.id + ': no note line ' + k); return lineOf[k]; });
    };
    /* add the steps up into full states */
    var cur = { on: [] };
    MAPS.forEach(function (m) { cur[m] = {}; });
    var clsAll = {};
    var states = d.steps.map(function (s) {
      var n = { on: cur.on.slice() };
      MAPS.forEach(function (m) { n[m] = Object.assign({}, cur[m]); });
      if (s.on !== undefined) n.on = split(s.on);
      split(s.add).forEach(function (k) { if (n.on.indexOf(k) < 0) n.on.push(k); });
      split(s.off).forEach(function (k) { n.on = n.on.filter(function (x) { return x !== k; }); });
      MAPS.forEach(function (m) {
        if (!s[m]) return;
        Object.keys(s[m]).forEach(function (k) {
          idOf(k);
          n[m][k] = m === 'css' ? Object.assign({}, n.css[k], s.css[k]) : s[m][k];
          if (m === 'cls') clsAll[k] = (clsAll[k] || []).concat(split(s.cls[k]));
        });
      });
      n.on.forEach(idOf);
      at(s.at);
      cur = n;
      return n;
    });
    var all = items.map(function (it) { return pre + it.key; });
    var wires = items.filter(function (it) { return it.wire; }).map(function (it) { return it.key; });
    var apply = function (a, k) {
      var s = states[k], p = k > 0 ? states[k - 1] : null;
      var on = s.on.map(idOf);
      var off = all.filter(function (x) { return on.indexOf(x) < 0; });
      if (off.length) a.hide(off);
      if (on.length) a.show(on);
      wires.forEach(function (w) { if (s.on.indexOf(w) >= 0) a.add(pre + w, 'drawn'); else a.rm(pre + w, 'drawn'); });
      Object.keys(s.text).forEach(function (q) { if (!p || p.text[q] !== s.text[q]) a.text(pre + q, s.text[q]); });
      Object.keys(s.tone).forEach(function (q) {
        if (p && p.tone[q] === s.tone[q]) return;
        a.rm(pre + q, TONES);
        if (s.tone[q]) a.add(pre + q, s.tone[q]);
      });
      Object.keys(s.cls).forEach(function (q) {
        if (p && p.cls[q] === s.cls[q]) return;
        if (clsAll[q].length) a.rm(pre + q, clsAll[q].join(' '));
        if (split(s.cls[q]).length) a.add(pre + q, split(s.cls[q]).join(' '));
      });
      Object.keys(s.pos).forEach(function (q) { if (!p || p.pos[q] !== s.pos[q]) a.move(pre + q, s.pos[q][0], s.pos[q][1]); });
      Object.keys(s.css).forEach(function (q) {
        Object.keys(s.css[q]).forEach(function (prop) {
          if (!p || !p.css[q] || p.css[q][prop] !== s.css[q][prop]) a.css(pre + q, prop, s.css[q][prop]);
        });
      });
      var st = d.steps[k];
      if (st.flash) a.flash(split(st.flash).map(idOf));
      if (st.fx) st.fx(a, idOf);
    };
    var plain = items.filter(function (it) { return !it.wire; });
    return {
      level: d.level, id: d.id, title: d.title, pillar: d.pillar, file: d.id + '.md', tag: d.tag,
      code: d.notes.map(function (n) { return n.t; }).join('\n'),
      html: plain.map(function (it) {
        return I(pre + it.key, it.x, it.y, it.html, { w: it.w, h: it.h, cls: [it.cls, it.tone, 'hidden'].join(' ') });
      }).join('') + (wires.length ? LL.svg(items.filter(function (it) { return it.wire; }).map(function (it) {
        return LL.wire(pre + it.key, it.wire, { cls: it.cls + ' hidden' });
      }).join('')) : ''),
      steps: d.steps.map(function (s, k) {
        return { line: at(s.at), say: s.say, wait: s.wait || 3800, run: function (a) { apply(a, k); } };
      })
    };
  };

  var jp = K.jp, hd = K.hd, fd = K.fd, sm = K.sm, yen = K.yen;
  var S = [];

  /* ======================= 1. The first weeks: the order of things ======================= */
  var N1 = [
    ['空港', 'kūkō', '到着'],
    ['住まい', 'sumai', '住まい'],
    ['転入届', 'tennyū', '届け出'],
    ['住民票', 'jūminhyō', '記録'],
    ['保険', 'hoken', '加入'],
    ['銀行', 'ginkō', '口座'],
    ['携帯', 'keitai', '契約']
  ];
  var C1 = [
    ['在留カード', 'ざいりゅうカード'],
    ['住所', '住所'],
    ['住民票', 'じゅうみんひょう'],
    ['マイナンバー', 'マイナンバー'],
    ['健康保険', 'けんこうほけん'],
    ['キャッシュカード', 'キャッシュカード'],
    ['携帯番号', 'でんわばんごう']
  ];
  var MOVE_DAY = 3, CITY_DAY = 10, LIMIT = 14;
  var USED = CITY_DAY - MOVE_DAY;
  if (N1.length !== 7 || C1.length !== 7 || USED !== 7 || USED > LIMIT) throw new Error('first-weeks: data drifted');
  var nx = function (k) { return 10 + k * 112; };
  var pre1 = [];
  var fx1 = function (k) { return [nx(k) + 22, 4]; };
  pre1.push(K.card('wal', 10, 228, 500, hd('手元にあるもの'), 'gray', 150));
  pre1.push(K.card('need', 530, 228, 256, '', 'blue', 160));
  var it1 = pre1.concat(N1.map(function (n, k) {
    return K.card('n' + k, nx(k), 92, 104, '<div class="tdailylifej-node"><span class="tdailylifej-n">' + (k + 1) + '</span>' + jp(n[0], n[1], n[2]) + '</div>', 'gray');
  }));
  it1 = it1.concat(C1.map(function (c, k) {
    return K.box('c' + k, 22 + (k % 4) * 121, 268 + Math.floor(k / 4) * 58, 114, '<b>' + c[0] + '</b><br>' + c[1], 'tdailylifej-chip', 'green');
  }));
  it1.push(K.fig('you', fx1(0)[0], fx1(0)[1], 'Priya', '', 'blue'));
  it1.push(K.box('dl', 546, 352, 224, '', 'tdailylifej-bar', 'gray', 10));
  it1.push(K.box('dlf', 546, 352, 0, '', 'tdailylifej-bar', 'green', 10));
  it1.push(K.box('dll', 546, 364, 224, sm('' + MOVE_DAY + ' → ' + CITY_DAY + ': ' + USED + ' / ' + LIMIT + ' 日を使用'), ''));
  var cx = function (k) { return nx(k) + 52; };
  it1.push(K.wire('w0', 'M' + cx(0) + ' 196 Q' + (cx(0) + cx(2)) / 2 + ' 218 ' + (cx(2) - 6) + ' 198'));
  it1.push(K.wire('w1', 'M' + cx(1) + ' 196 Q' + (cx(1) + cx(2)) / 2 + ' 212 ' + (cx(2) - 2) + ' 198'));
  it1.push(K.wire('w2', 'M' + (cx(2) + 2) + ' 196 Q' + (cx(2) + cx(5)) / 2 + ' 220 ' + cx(5) + ' 198'));
  it1.push(K.wire('w3', 'M' + (cx(2) + 6) + ' 196 Q' + (cx(2) + cx(6)) / 2 + ' 222 ' + cx(6) + ' 198'));
  var need = function (h, body) { return hd(h) + sm(body); };
  S.push(K.lesson({
    level: 'core', id: 'dlj-first-weeks', short: 'c1', title: '最初の数週間: 手続きの順番', pillar: '到着',
    tag: '到着後の7つのステップと、<b>順番が大事</b>な理由。どのステップも前のステップで得たものが必要です。',
    notes: [
      { key: 'h', t: '# 最初の数週間' },
      { key: 'a1', t: '1. 空港: 在留カード（ざいりゅうカード）' },
      { key: 'a2', t: '2. 住まい: 住所（じゅうしょ）' },
      { key: 'a3', t: '3. 市役所へ、14日以内: 転入届（てんにゅうとどけ）' },
      { key: 'a4', t: '4. 同じ手続きで: 住民票 · マイナンバー' },
      { key: 'a5', t: '5. 保険（ほけん）· 年金（ねんきん）' },
      { key: 'a6', t: '6. 銀行: 銀行口座（ぎんこうこうざ）' },
      { key: 'a7', t: '7. 携帯: 携帯電話の契約' },
      { t: '' },
      { key: 'w', t: '# この順番の理由' },
      { key: 'w1', t: '- どのステップにもカードか住所が必要' },
      { key: 'w2', t: '- 銀行と携帯は登録した住所を求める' },
      { t: '' },
      { key: 't', t: '# まとめ' },
      { key: 't1', t: '- カード → 住所 → 市役所 → 銀行 → 携帯' },
      { key: 't2', t: '- ルールは変わる: 自分の市と出入国在留管理庁のサイトで確認' }
    ],
    items: it1,
    moral: 'カード → 住所 → 市役所（14日以内）→ 銀行 → 携帯',
    steps: [
      { at: 'h a1', on: 'n0 you wal c0 need', tone: { n0: 'blue' },
        text: { need: need('このステップに必要なもの', '中長期の在留資格のパスポート。主な空港では入国時にカードが交付されます。それ以外は住所を届け出た後に郵送されます。') },
        say: '1日目。主な空港では、中長期在留者は入国審査で<b>在留カード</b>を受け取ります。' },
      { at: 'a2', add: 'n1 c1', pos: { you: fx1(1) }, tone: { n0: 'green', n1: 'blue' },
        text: { need: need('このステップに必要なもの', '住む場所: 賃貸、社宅、シェアハウスなど。この後の手続きはすべてその住所を求めます。') },
        say: '次に<b>住所</b>が必要です。空港で交付されたカードには、まだ住所が書かれていません。' },
      { at: 'a3', add: 'n2 dl dlf dll', pos: { you: fx1(2) }, tone: { n1: 'green', n2: 'blue' }, css: { dlf: { width: Math.round(224 * USED / LIMIT) + 'px' } },
        text: { need: need('このステップに必要なもの', '在留カードとパスポートを持って、引っ越してから14日以内に市役所・区役所へ。') },
        say: '引っ越してから<b>14日以内</b>に、市役所で転入届を出します。プリヤさんは ' + CITY_DAY + '日目に行ったので、 ' + USED + ' 日を使いました。' },
      { at: 'a4', add: 'n3 c2 c3', off: 'dl dlf dll', pos: { you: fx1(3) }, tone: { n2: 'green', n3: 'blue' },
        text: { need: need('このステップに必要なもの', '新しいものは不要です。同じ手続きの中で行われます。12桁のマイナンバーは後で登録住所に郵送されます。') },
        say: '市役所で<b>住民票</b>に記録されます。<b>マイナンバー</b>は郵便で届きます。' },
      { at: 'a5', add: 'n4 c4', pos: { you: fx1(4) }, tone: { n3: 'green', n4: 'blue' },
        text: { need: need('このステップに必要なもの', '会社で加入しない場合は、市役所で国民健康保険と国民年金に加入します。') },
        say: '日本に住む人は全員、<b>健康保険</b>と<b>年金</b>に加入します。会社経由か、市役所で手続きします。' },
      { at: 'a6', add: 'n5 c5', pos: { you: fx1(5) }, tone: { n4: 'green', n5: 'blue' },
        text: { need: need('このステップに必要なもの', '住所が書かれた在留カード、電話番号、ときには印鑑。日本に住んでいる期間を聞く銀行もあります。') },
        say: '次に、給料・家賃・料金の支払いのための<b>銀行口座</b>を作ります。' },
      { at: 'a7', add: 'n6 c6', pos: { you: fx1(6) }, tone: { n5: 'green', n6: 'blue' },
        text: { need: need('このステップに必要なもの', '在留カードと支払い方法（銀行口座かクレジットカード）。銀行が先に電話番号を求めるなら、カード払いの格安SIMを先にすることもできます。') },
        say: '最後に<b>携帯</b>の契約です。多くのプランは銀行口座かクレジットカードで払います。' },
      { at: 'w w1 w2', add: 'w0 w1 w2 w3', tone: { n6: 'green', n2: 'amber' }, cls: { n3: 'tdailylifej-dim', n4: 'tdailylifej-dim', n2: 'tdailylifej-on' },
        text: { need: need('この順番の理由', 'カードと住所で市役所の手続きができ、登録した住所で銀行と携帯の手続きができます。') },
        say: 'なぜこの順番？ カードと住所で<b>市役所</b>の手続きができ、登録した住所で銀行と携帯の手続きができるからです。' },
      { at: 't t1 t2', add: 'moral', cls: { n3: '', n4: '', n2: '' }, tone: { n2: 'green' },
        text: { need: need('まず確認', 'ルールや必要書類は市によって違い、時期によっても変わります。市役所と出入国在留管理庁のサイトで確認しましょう。') },
        say: '順番と<b>14日</b>の期限を覚えておきましょう。細かい点は市によって違うので、必ず公式の情報を確認してください。' }
    ]
  }));

  /* ======================= 2. Reading your residence card ======================= */
  var CARD_NO = 'AB12345678CD';
  if (!/^[A-Z]{2}\d{8}[A-Z]{2}$/.test(CARD_NO)) throw new Error('residence-card: card number format');
  var EXP = [2029, 11, 20], OPEN = [2029, 8, 20];
  if ((EXP[0] - OPEN[0]) * 12 + EXP[1] - OPEN[1] !== 3 || EXP[2] !== OPEN[2]) throw new Error('residence-card: renewal window');
  var ymd = function (d) { return d[0] + '年' + d[1] + '月' + d[2] + '日'; };
  var idf = function (key, x, y, w, label, value, h) { return K.box(key, x, y, w, '<i>' + label + '</i><b>' + value + '</b>', 'tdailylifej-idf', 'blue', h); };
  var FRONT = 'card ttl no nm bd sx nt ad st wk pd ph';
  var BACK = 'back b1 b2 b3';
  var it2 = [
    K.box('card', 16, 36, 500, '', 'tdailylifej-idc', '', 300),
    idf('ttl', 30, 46, 300, '在留カード', 'RESIDENCE CARD'),
    idf('no', 346, 46, 160, 'カード番号', CARD_NO),
    idf('nm', 30, 88, 320, '氏名 · NAME', 'NAIR PRIYA'),
    idf('bd', 30, 128, 200, '生年月日 · DATE OF BIRTH', '1996年04月12日'),
    idf('sx', 238, 128, 112, '性別 · SEX', '女 F'),
    idf('nt', 30, 168, 320, '国籍・地域 · NATIONALITY', 'INDIA'),
    idf('ad', 30, 208, 320, '住居地 · ADDRESS', '（空港で交付された時点では空欄）'),
    idf('st', 30, 248, 320, '在留資格 · STATUS', '技術・人文知識・国際業務'),
    idf('wk', 30, 288, 320, '就労制限の有無', '在留資格に基づく就労活動のみ可'),
    idf('pd', 362, 238, 146, '在留期間（満了日）', '3年 (' + ymd(EXP) + ')'),
    K.box('ph', 388, 92, 110, '', 'tdailylifej-photo', '', 134),
    K.box('back', 16, 36, 500, '', 'tdailylifej-idc', '', 300),
    idf('b1', 30, 56, 472, '住居地記載欄', '2026年12月10日 · 星見市青葉町1-2-3 · 星見市長（印）', 70),
    idf('b2', 30, 146, 472, '資格外活動許可欄', '—', 60),
    idf('b3', 30, 226, 472, '在留期間更新等許可申請欄', '—', 60),
    K.card('ex', 532, 36, 252, '', 'blue', 300)
  ];
  var ex2 = function (a, b) { return a + '<div style="margin-top:8px">' + sm(b) + '</div>'; };
  var ONF = function (keys) {
    var c = {};
    'ttl no nm bd sx nt ad st wk pd b1 b2 b3'.split(' ').forEach(function (k) { c[k] = split(keys).indexOf(k) >= 0 ? 'tdailylifej-on' : ''; });
    return c;
  };
  S.push(K.lesson({
    level: 'core', id: 'dlj-residence-card', short: 'c2', title: '在留カードを読む', pillar: '書類',
    tag: '<b>在留カード</b>の表と裏: どの欄に何が書いてあるか、見落としてはいけない日付。',
    notes: [
      { key: 'h', t: '# 在留カード · 中長期在留者のカード' },
      { key: 'h1', t: '- 中長期在留者に交付。いつも持ち歩く' },
      { t: '' },
      { key: 'f', t: '# 表（おもて）' },
      { key: 'n1', t: '- 氏名（しめい）· 生年月日（せいねんがっぴ）' },
      { key: 's1', t: '- 在留資格 · 日本でできる活動' },
      { key: 's2', t: '- 就労制限の有無 · どの仕事ができるか' },
      { key: 's3', t: '- 在留期間（満了日）· 在留できる期間と期限' },
      { key: 's4', t: '- 更新: 満了の約3か月前から申請できる' },
      { key: 'n2', t: '- カード番号 · 12文字' },
      { t: '' },
      { key: 'b', t: '# 裏（うら）' },
      { key: 'b1', t: '- 住居地記載欄 · 市役所が住所を記入' },
      { key: 'b2', t: '- 資格外活動許可欄 · 資格外の仕事の許可' },
      { t: '' },
      { key: 't', t: '# まとめ' },
      { key: 't1', t: '- 満了日をカレンダーに入れる' },
      { key: 't2', t: '- 詳しくは出入国在留管理庁のサイトへ' }
    ],
    items: it2,
    moral: 'いつも持つ、満了日を知る、引っ越しは必ず届け出る',
    steps: [
      { at: 'h h1', on: FRONT + ' ex', cls: ONF('ttl'),
        text: { ex: ex2(jp('在留カード', 'zairyū kādo', 'ざいりゅうカード'), '架空の人物のサンプルカードです。中長期在留者はいつも携帯しなければなりません。') },
        say: 'これは架空の人物の在留カードのサンプルです。中長期在留者は<b>いつも携帯</b>しなければなりません。' },
      { at: 'f n1', cls: ONF('nm bd sx nt'),
        text: { ex: ex2(jp('氏名 · 生年月日', 'shimei · seinengappi', '氏名 · 生年月日'), '日付は年 → 月 → 日の順: 年（ねん）、月（がつ）、日（にち）。') },
        say: '氏名、生年月日、性別、国籍。日本の日付は<b>年 → 月 → 日</b>の順です: 1996年04月12日。' },
      { at: 's1', cls: ONF('st'),
        text: { ex: ex2(jp('在留資格', 'zairyū shikaku', '在留資格'), '日本でできることを決めるものです。これはエンジニアや事務職によくある就労の在留資格です。') },
        say: '<b>在留資格</b>は、日本でできる活動を決めるものです。' },
      { at: 's2', cls: ONF('wk'),
        text: { ex: ex2(jp('就労制限の有無', 'shūrō seigen no umu', '就労の制限があるかどうか'), '「在留資格に基づく就労活動のみ可」。留学生のカードでは、ここが就労不可になります。') },
        say: '就労の欄は<b>どの仕事</b>ができるかを示します。ここでは、この在留資格で認められた仕事だけです。' },
      { at: 's3 s4', cls: ONF('pd'),
        text: { ex: ex2(jp('在留期間（満了日）', 'zairyū kikan (manryōbi)', '在留期間（満了日）'), '満了日: ' + ymd(EXP) + '。更新の申請はふつう約3か月前からできます: ' + ymd(OPEN) + '.') },
        say: 'いちばん大事な日付は<b>満了日</b>です。更新の申請はふつう<b>約3か月前</b>からできます。' },
      { at: 'n2', cls: ONF('no'),
        text: { ex: ex2(jp('カード番号', 'kādo bangō', 'カード番号'), '12文字: 英字2つ、数字8つ、英字2つ。銀行、携帯、仕事の書類でよく聞かれます。') },
        say: '右上は<b>カード番号</b>です。銀行、携帯、仕事の書類で書き写すことがよくあります。' },
      { at: 'b b1', on: BACK + ' ex', cls: ONF('b1'),
        text: { ex: ex2(jp('住居地記載欄', 'jūkyochi kisairan', '住所の記載'), '空港では空欄。住所を届け出ると市役所がここに記入し、引っ越すたびにまた記入します。') },
        say: '裏返します。住所を届け出ると、市役所が裏に<b>住所</b>を記入します。引っ越すたびに記入されます。' },
      { at: 'b2', cls: ONF('b2'),
        text: { ex: ex2(jp('資格外活動許可', 'shikakugai katsudō kyoka', '資格外活動許可'), '例: アルバイトが許可された留学生。原則として週28時間まで。公式の情報で確認してください。') },
        say: 'この欄には、留学生のアルバイトなどの<b>資格外活動許可</b>が示されます。' },
      { at: 't t1 t2', on: FRONT + ' ex moral', cls: ONF('pd'),
        text: { ex: ex2(jp('3つの習慣', 'mittsu no shūkan', '3つの習慣'), 'カードを持ち歩く。カレンダーに ' + ymd(OPEN) + ' を入れる。新しい住所は14日以内に市役所へ届け出る。') },
        say: '3つの習慣: いつも持つ、更新できる時期を<b>カレンダー</b>に入れる、引っ越しは必ず届け出る。' }
    ]
  }));

  /* ======================= 3. At city hall: registering your address ======================= */
  var TICKET = 43, BOARD0 = 41, FEE = 300, COPIES = 2;
  if (TICKET - BOARD0 !== 2 || FEE * COPIES !== 600) throw new Error('city-hall: data drifted');
  var tno = function (n) { return ('00' + n).slice(-3); };
  var FORM = function (pre, head) {
    return hd('転入届') + fd('氏名', 'NAIR PRIYA') + fd('生年月日', '1996-04-12') +
      fd('新住所', '星見市青葉町1-2-3') + fd('前住所', pre) + fd('世帯主', head);
  };
  var it3 = [
    K.card('bd', 20, 20, 170, '', 'gray'),
    K.card('tk', 20, 116, 170, hd('番号札') + '<div class="tdailylifej-big">' + tno(TICKET) + '</div>', 'amber'),
    K.card('fm', 206, 10, 380, '', 'blue'),
    K.card('win', 600, 20, 184, '', 'purple'),
    K.card('fee', 600, 116, 184, hd('住民票の写し') + sm('1通 ' + yen(FEE) + ' × ' + COPIES + ' = <b>' + yen(FEE * COPIES) + '</b>') + sm('手数料の例。市によって違います'), 'green'),
    K.box('ctr', 0, 384, 800, '', 'tdailylifej-counter', '', 10),
    K.fig('you', 70, 296, 'Priya', 'you', 'blue'),
    K.fig('clerk', 670, 296, '窓口の職員', '窓口', 'purple'),
    K.bub('yb', 30, 214, 370, 'bl', 'blue'),
    K.bub('cb', 410, 214, 370, 'br', 'purple')
  ];
  var board = function (n) { return '<div class="tdailylifej-board">' + hd('呼出番号') + sm('呼び出し中') + '<div class="tdailylifej-big">' + tno(n) + '</div></div>'; };
  var win = function (n, what) { return hd(n + '番窓口') + sm('窓口 ' + n + ' · ' + what); };
  S.push(K.lesson({
    level: 'core', id: 'dlj-city-hall', short: 'c3', title: '市役所で住所を届け出る', pillar: '市役所',
    tag: '番号札から記入済みの用紙まで: 市役所の窓口で使う<b>フレーズ</b>。',
    notes: [
      { key: 'h', t: '# 市役所（しやくしょ）' },
      { key: 'q1', t: '1. 番号札（ばんごうふだ）を取る' },
      { key: 'q2', t: '2. 自分の窓口（まどぐち）を待つ: 〇番窓口' },
      { t: '' },
      { key: 'p', t: '# 窓口のフレーズ' },
      { key: 'p1', t: '転入届を出したいんですが。（用件を伝える）' },
      { key: 'p2', t: 'お持ちですか。（持っているか聞かれる）' },
      { key: 'p3', t: 'ご記入ください。（記入を頼まれる）' },
      { key: 'p4', t: '「世帯主」は何ですか。（言葉の意味を聞く）' },
      { key: 'p5', t: '住民票の写しを2通お願いします。' },
      { key: 'p6', t: 'もう一度お願いします。（聞き返す）' },
      { t: '' },
      { key: 'f', t: '# 用紙の言葉' },
      { key: 'f1', t: '氏名 · 新住所 · 前住所' },
      { t: '' },
      { key: 't', t: '# まとめ' },
      { key: 't1', t: '- カードとパスポートを持参。知らない言葉は聞く' }
    ],
    items: it3,
    moral: '〜たいんですが · 〜は何ですか · もう一度お願いします',
    steps: [
      { at: 'h q1', on: 'bd tk you clerk ctr', text: { bd: board(BOARD0) },
        say: '市役所・区役所では、まず<b>番号札</b>を取って、番号を待ちます。' },
      { at: 'q2', add: 'win', text: { bd: board(TICKET), win: win(3, '住民登録') }, flash: 'bd',
        say: '番号と窓口が表示されます: <b>3番窓口</b>。プリヤさんが向かいます。' },
      { at: 'p1', add: 'yb', text: { yb: jp('すみません、転入届を出したいんですが。', 'sumimasen, tennyū todoke o dashitai n desu ga', '「すみません、転入届を出したいんですが。」') },
        say: '〜たいんですがは、用件をやわらかく伝える言い方です。あとは職員が案内してくれます。' },
      { at: 'p2', add: 'cb', text: { cb: jp('在留カードとパスポートをお持ちですか。', 'zairyū kādo to pasupōto o omochi desu ka', '「在留カードとパスポートをお持ちですか。」'), yb: jp('はい、これです。', 'hai, kore desu', '「はい、これです。」') },
        say: 'お持ちですかは「持っていますか」の丁寧な言い方です。両方の書類を渡します。' },
      { at: 'p3 f f1', add: 'fm', off: 'yb', text: { fm: FORM('—', '—'), cb: jp('こちらにご記入ください。', 'kochira ni go-kinyū kudasai', '「こちらにご記入ください。」') },
        say: 'ご記入くださいは「書いてください」という意味です: 氏名、生年月日、新住所…' },
      { at: 'p4', add: 'yb', text: { yb: jp('すみません、「世帯主」は何ですか。', 'sumimasen, “setainushi” wa nan desu ka', '「すみません、世帯主は何ですか。」'),
        cb: jp('世帯の代表の人です。一人なら、ご本人です。', 'setai no daihyō no hito desu. hitori nara, go-honnin desu', '「世帯の代表の人です。一人暮らしならご本人です。」'), fm: FORM('インド（国外）', '本人') },
        say: '言葉がわからないときは「〜は何ですか」がどこでも使えます。一人暮らしなら、自分が世帯主です。' },
      { at: 'p5', add: 'fee', text: { yb: jp('住民票の写しを2通お願いします。', 'jūminhyō no utsushi o ni-tsū onegai shimasu', '「住民票の写しを2通お願いします。」'), cb: jp('はい、少々お待ちください。', 'hai, shōshō omachi kudasai', '「はい、少々お待ちください。」') },
        say: '銀行で住所の証明が必要なら、住民票の写しを頼みます。通は書類を数える言葉です。 ' + COPIES + ' 通で ' + yen(FEE * COPIES) + ' です。' },
      { at: 'p6', off: 'fee', text: { win: win(5, '国民健康保険'), cb: jp('保険の手続きは、5番窓口でお願いします。', 'hoken no tetsuzuki wa, go-ban madoguchi de onegai shimasu', '「保険の手続きは5番窓口でお願いします。」'), yb: jp('すみません、もう一度お願いします。', 'sumimasen, mō ichido onegai shimasu', '「すみません、もう一度お願いします。」') },
        flash: 'win', say: '聞き取れなかったら<b>もう一度お願いします</b>。保険は別の窓口のことが多いです。' },
      { at: 't t1', add: 'moral', off: 'yb cb you clerk ctr',
        say: '3つのフレーズでほとんどの窓口に対応できます: 用件を言う、言葉の意味を聞く、もう一度聞く。' }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'dlj-first-weeks': {
      facts: [['在留カード', '中長期在留者のためのカード'], ['転入届', '引っ越しから14日以内に市役所に出す届け'],
        ['住民票', '市の住民の記録。写しで住所を証明できる'], ['マイナンバー', '税、社会保険、仕事で使う12桁の個人番号']],
      pitfalls: ['住所の届け出の前に銀行に行く: 多くの銀行は先に登録住所を求めます。', '引っ越しが忙しくて14日の期限を過ぎる。1日目にカレンダーに入れましょう。'],
      uses: ['新しい職場の人事は、最初の週にマイナンバーと銀行口座を聞きます。', '大家さんや携帯ショップが、住所の証明に住民票の写しを求めることがあります。'],
      interview: [{ q: '友人が来月日本に来ます。最初の2週間で何をすべきですか。', a: '空港で在留カードを受け取り、住む場所を決め、14日以内に市役所で住所を届け出ます（住民票、マイナンバー、保険もこのときに）。その後、銀行口座を作り、携帯を契約します。' }]
    },
    'dlj-residence-card': {
      facts: [['在留資格', '在留資格: 日本でできる活動を決める'], ['在留期間', '在留できる期間。満了日で終わる'],
        ['就労不可', '仕事はできない（留学生や家族滞在のカードで見られる）'], ['資格外活動許可', '在留資格の外の活動（アルバイトなど）をするための許可']],
      pitfalls: ['カードの期限を切らす: 更新は最後の週ではなく早めに始めましょう。', 'カードで認められていない仕事をする（小さな副業でも）。まず確認しましょう。'],
      uses: ['会社はカードをコピーして、その仕事ができるか確認します。', '銀行、携帯ショップ、不動産会社は本人確認書類としてチェックします。'],
      interview: [{ q: 'その人が働けるかどうかは、カードのどこで確認しますか。', a: '表の就労制限の有無の欄と、裏の資格外活動許可欄（資格外の許可）です。' }]
    },
    'dlj-city-hall': {
      facts: [['番号札', '順番待ちの番号札'], ['窓口', '受付のカウンター'],
        ['世帯主', '世帯の代表。一人暮らしなら自分'], ['〜通', '書類や手紙を数える言葉']],
      pitfalls: ['在留カードやパスポートを忘れて、2回並ぶ。', 'わからないのにうなずく。もう一度お願いしますと聞きましょう。'],
      uses: ['同じフレーズは郵便局、銀行、区役所の税の窓口でも使えます。', '住民票の写しは、銀行、大家さん、一部の会社から求められます。'],
      interview: [{ q: '窓口で用件を丁寧に伝えるにはどう言いますか。', a: '用件の名前に〜たいんですがを付けます。例: 転入届を出したいんですが。やわらかい終わり方なので、職員が案内しやすくなります。' }]
    }
  });
})();
