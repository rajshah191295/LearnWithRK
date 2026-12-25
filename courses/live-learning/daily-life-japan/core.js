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
    ['空港', 'kūkō', 'airport'],
    ['住まい', 'sumai', 'a home'],
    ['転入届', 'tennyū', 'move-in'],
    ['住民票', 'jūminhyō', 'record'],
    ['保険', 'hoken', 'insurance'],
    ['銀行', 'ginkō', 'bank'],
    ['携帯', 'keitai', 'phone']
  ];
  var C1 = [
    ['在留カード', 'residence card'],
    ['住所', 'an address'],
    ['住民票', 'residence record'],
    ['マイナンバー', 'My Number'],
    ['健康保険', 'health insurance'],
    ['キャッシュカード', 'bank cash card'],
    ['携帯番号', 'phone number']
  ];
  var MOVE_DAY = 3, CITY_DAY = 10, LIMIT = 14;
  var USED = CITY_DAY - MOVE_DAY;
  if (N1.length !== 7 || C1.length !== 7 || USED !== 7 || USED > LIMIT) throw new Error('first-weeks: data drifted');
  var nx = function (k) { return 10 + k * 112; };
  var pre1 = [];
  var fx1 = function (k) { return [nx(k) + 22, 4]; };
  pre1.push(K.card('wal', 10, 228, 500, hd('In your hands · 手元にあるもの'), 'gray', 150));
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
  it1.push(K.box('dll', 546, 364, 224, sm('day ' + MOVE_DAY + ' → day ' + CITY_DAY + ': ' + USED + ' of ' + LIMIT + ' days used'), ''));
  var cx = function (k) { return nx(k) + 52; };
  it1.push(K.wire('w0', 'M' + cx(0) + ' 196 Q' + (cx(0) + cx(2)) / 2 + ' 218 ' + (cx(2) - 6) + ' 198'));
  it1.push(K.wire('w1', 'M' + cx(1) + ' 196 Q' + (cx(1) + cx(2)) / 2 + ' 212 ' + (cx(2) - 2) + ' 198'));
  it1.push(K.wire('w2', 'M' + (cx(2) + 2) + ' 196 Q' + (cx(2) + cx(5)) / 2 + ' 220 ' + cx(5) + ' 198'));
  it1.push(K.wire('w3', 'M' + (cx(2) + 6) + ' 196 Q' + (cx(2) + cx(6)) / 2 + ' 222 ' + cx(6) + ' 198'));
  var need = function (h, body) { return hd(h) + sm(body); };
  S.push(K.lesson({
    level: 'core', id: 'dlj-first-weeks', short: 'c1', title: 'Your First Weeks: The Order of Things', pillar: 'Arrival',
    tag: 'Seven steps after you land, and why <b>the order matters</b>: each one needs something from the step before.',
    notes: [
      { key: 'h', t: '# The first weeks · 最初の数週間' },
      { key: 'a1', t: '1. Airport: 在留カード zairyū kādo (residence card)' },
      { key: 'a2', t: '2. Home: 住所 jūsho (address)' },
      { key: 'a3', t: '3. City hall, within 14 days: 転入届 tennyū todoke' },
      { key: 'a4', t: '4. Same visit: 住民票 jūminhyō · マイナンバー' },
      { key: 'a5', t: '5. Insurance 保険 hoken · pension 年金 nenkin' },
      { key: 'a6', t: '6. Bank: 銀行口座 ginkō kōza' },
      { key: 'a7', t: '7. Phone: 携帯 keitai' },
      { t: '' },
      { key: 'w', t: '# Why this order' },
      { key: 'w1', t: '- Each step needs the card or the address' },
      { key: 'w2', t: '- Bank and phone ask for a registered address' },
      { t: '' },
      { key: 't', t: '# Takeaway' },
      { key: 't1', t: '- Card → address → city hall → bank → phone' },
      { key: 't2', t: '- Rules change: check your city and the official immigration site' }
    ],
    items: it1,
    moral: 'Card → address → city hall (14 days) → bank → phone',
    steps: [
      { at: 'h a1', on: 'n0 you wal c0 need', tone: { n0: 'blue' },
        text: { need: need('This step needs', 'A passport with a mid- to long-term visa. At major airports the card is issued when you land; elsewhere it is mailed after you register an address.') },
        say: 'Day 1. At a major airport, mid- to long-term residents get the <b>在留カード</b> (zairyū kādo, residence card) at immigration.' },
      { at: 'a2', add: 'n1 c1', pos: { you: fx1(1) }, tone: { n0: 'green', n1: 'blue' },
        text: { need: need('This step needs', 'A place to live: a lease, a company apartment or a share house. Everything after this asks for its address.') },
        say: 'Next you need a <b>住所</b> (jūsho, address). A card issued at the airport has no address on it yet.' },
      { at: 'a3', add: 'n2 dl dlf dll', pos: { you: fx1(2) }, tone: { n1: 'green', n2: 'blue' }, css: { dlf: { width: Math.round(224 * USED / LIMIT) + 'px' } },
        text: { need: need('This step needs', 'Your residence card and passport, at the city or ward office (市役所 / 区役所), within 14 days of moving in.') },
        say: 'Within <b>14 days</b> of moving in, file a 転入届 (tennyū todoke, moving-in notice) at city hall. Priya went on day ' + CITY_DAY + ', so ' + USED + ' days used.' },
      { at: 'a4', add: 'n3 c2 c3', off: 'dl dlf dll', pos: { you: fx1(3) }, tone: { n2: 'green', n3: 'blue' },
        text: { need: need('This step needs', 'Nothing new: it happens in the same visit. Your 12-digit My Number is then mailed to your registered address.') },
        say: 'City hall records you in the <b>住民票</b> (jūminhyō, residence record). Your <b>マイナンバー</b> (My Number) comes by mail.' },
      { at: 'a5', add: 'n4 c4', pos: { you: fx1(4) }, tone: { n3: 'green', n4: 'blue' },
        text: { need: need('This step needs', 'If your employer does not enroll you, join National Health Insurance (国民健康保険) and the National Pension (国民年金) at city hall.') },
        say: 'Everyone living here must have <b>health insurance</b> and join the <b>pension</b>: through the employer, or at city hall.' },
      { at: 'a6', add: 'n5 c5', pos: { you: fx1(5) }, tone: { n4: 'green', n5: 'blue' },
        text: { need: need('This step needs', 'The residence card with your address, a phone number, sometimes a seal (hanko). Some banks ask how long you have lived here.') },
        say: 'Then a <b>銀行口座</b> (ginkō kōza, bank account) for your salary, rent and bills.' },
      { at: 'a7', add: 'n6 c6', pos: { you: fx1(6) }, tone: { n5: 'green', n6: 'blue' },
        text: { need: need('This step needs', 'The residence card and a way to pay: a bank account or a credit card. If a bank wants a phone number first, a budget SIM paid by card can come first.') },
        say: 'Last, a <b>携帯</b> (keitai, phone) plan. Most plans are paid by bank account or credit card.' },
      { at: 'w w1 w2', add: 'w0 w1 w2 w3', tone: { n6: 'green', n2: 'amber' }, cls: { n3: 'tdailylifej-dim', n4: 'tdailylifej-dim', n2: 'tdailylifej-on' },
        text: { need: need('Why this order', 'The card and the address unlock city hall. The registered address then unlocks the bank and the phone.') },
        say: 'Why this order? The card and the address unlock <b>city hall</b>, and the registered address unlocks the bank and the phone.' },
      { at: 't t1 t2', add: 'moral', cls: { n3: '', n4: '', n2: '' }, tone: { n2: 'green' },
        text: { need: need('Check first', 'Rules and documents differ by city and change over time. Check your city office and the Immigration Services Agency site.') },
        say: 'Keep the order and the <b>14-day</b> limit in mind. Details differ by city: always check the official source.' }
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
    idf('no', 346, 46, 160, 'カード番号 · card no.', CARD_NO),
    idf('nm', 30, 88, 320, '氏名 · NAME', 'NAIR PRIYA'),
    idf('bd', 30, 128, 200, '生年月日 · DATE OF BIRTH', '1996年04月12日'),
    idf('sx', 238, 128, 112, '性別 · SEX', '女 F'),
    idf('nt', 30, 168, 320, '国籍・地域 · NATIONALITY', 'INDIA'),
    idf('ad', 30, 208, 320, '住居地 · ADDRESS', '(blank when issued at the airport)'),
    idf('st', 30, 248, 320, '在留資格 · STATUS', '技術・人文知識・国際業務'),
    idf('wk', 30, 288, 320, '就労制限の有無 · WORK', '在留資格に基づく就労活動のみ可'),
    idf('pd', 362, 238, 146, '在留期間（満了日）', '3年 (' + ymd(EXP) + ')'),
    K.box('ph', 388, 92, 110, '', 'tdailylifej-photo', '', 134),
    K.box('back', 16, 36, 500, '', 'tdailylifej-idc', '', 300),
    idf('b1', 30, 56, 472, '住居地記載欄 · address entries', '2026年12月10日 · 星見市青葉町1-2-3 · 星見市長 (stamp)', 70),
    idf('b2', 30, 146, 472, '資格外活動許可欄 · permission for other activity', '—', 60),
    idf('b3', 30, 226, 472, '在留期間更新等許可申請欄 · renewal application', '—', 60),
    K.card('ex', 532, 36, 252, '', 'blue', 300)
  ];
  var ex2 = function (a, b) { return a + '<div style="margin-top:8px">' + sm(b) + '</div>'; };
  var ONF = function (keys) {
    var c = {};
    'ttl no nm bd sx nt ad st wk pd b1 b2 b3'.split(' ').forEach(function (k) { c[k] = split(keys).indexOf(k) >= 0 ? 'tdailylifej-on' : ''; });
    return c;
  };
  S.push(K.lesson({
    level: 'core', id: 'dlj-residence-card', short: 'c2', title: 'Reading Your Residence Card', pillar: 'Documents',
    tag: 'Front and back of the <b>在留カード</b>: which line says what, and the dates you must not miss.',
    notes: [
      { key: 'h', t: '# 在留カード zairyū kādo · residence card' },
      { key: 'h1', t: '- For mid- to long-term residents; carry it always' },
      { t: '' },
      { key: 'f', t: '# Front · 表 omote' },
      { key: 'n1', t: '- 氏名 shimei name · 生年月日 seinengappi birth date' },
      { key: 's1', t: '- 在留資格 zairyū shikaku · status of residence' },
      { key: 's2', t: '- 就労制限の有無 · which work is allowed' },
      { key: 's3', t: '- 在留期間（満了日）· period of stay, expiry' },
      { key: 's4', t: '- Renewal: apply from about 3 months before' },
      { key: 'n2', t: '- カード番号 · card number, 12 characters' },
      { t: '' },
      { key: 'b', t: '# Back · 裏 ura' },
      { key: 'b1', t: '- 住居地記載欄 · address written by city hall' },
      { key: 'b2', t: '- 資格外活動許可欄 · permission for other work' },
      { t: '' },
      { key: 't', t: '# Takeaway' },
      { key: 't1', t: '- Put the expiry date in your calendar' },
      { key: 't2', t: '- Details: Immigration Services Agency site' }
    ],
    items: it2,
    moral: 'Carry it, know your expiry date, report every move',
    steps: [
      { at: 'h h1', on: FRONT + ' ex', cls: ONF('ttl'),
        text: { ex: ex2(jp('在留カード', 'zairyū kādo', 'residence card'), 'A sample card for a fictional person. Mid- to long-term residents must carry theirs at all times.') },
        say: 'This is a sample residence card for a fictional person. Mid- to long-term residents must <b>carry it at all times</b>.' },
      { at: 'f n1', cls: ONF('nm bd sx nt'),
        text: { ex: ex2(jp('氏名 · 生年月日', 'shimei · seinengappi', 'name · date of birth'), 'Dates run year → month → day: 年 nen (year), 月 gatsu (month), 日 nichi (day).') },
        say: 'Name, birth date, sex and nationality. Japanese dates run <b>year → month → day</b>: 1996年04月12日.' },
      { at: 's1', cls: ONF('st'),
        text: { ex: ex2(jp('在留資格', 'zairyū shikaku', 'status of residence'), 'It decides what you may do in Japan. This one is a common work status for engineers and office staff.') },
        say: 'The <b>在留資格</b> (zairyū shikaku) is your status of residence. It decides what you are allowed to do here.' },
      { at: 's2', cls: ONF('wk'),
        text: { ex: ex2(jp('就労制限の有無', 'shūrō seigen no umu', 'work limits: yes or no'), '“Only the work this status allows.” A student’s card says 就労不可 (no work) here instead.') },
        say: 'The work line says <b>which work</b> is allowed. Here: only the work this status permits.' },
      { at: 's3 s4', cls: ONF('pd'),
        text: { ex: ex2(jp('在留期間（満了日）', 'zairyū kikan (manryōbi)', 'period of stay (expiry)'), 'Expiry: ' + ymd(EXP) + '. You can usually apply to renew from about 3 months before: from ' + ymd(OPEN) + '.') },
        say: 'The most important date is the <b>expiry</b>. You can usually apply to renew from about <b>3 months before</b> it.' },
      { at: 'n2', cls: ONF('no'),
        text: { ex: ex2(jp('カード番号', 'kādo bangō', 'card number'), '12 characters: 2 letters, 8 digits, 2 letters. Bank, phone and job forms often ask for it.') },
        say: 'Top right is the <b>card number</b>. Bank, phone and job forms often ask you to copy it.' },
      { at: 'b b1', on: BACK + ' ex', cls: ONF('b1'),
        text: { ex: ex2(jp('住居地記載欄', 'jūkyochi kisairan', 'address entries'), 'Blank at the airport. City hall writes your address here when you register, and again when you move.') },
        say: 'Turn it over. City hall writes your <b>address</b> on the back when you register, and again each time you move.' },
      { at: 'b2', cls: ONF('b2'),
        text: { ex: ex2(jp('資格外活動許可', 'shikakugai katsudō kyoka', 'permission for other activity'), 'For example, a student allowed to work part-time: generally up to 28 hours a week. Check the official source.') },
        say: 'This box shows <b>permission for other activity</b>, such as part-time work for students.' },
      { at: 't t1 t2', on: FRONT + ' ex moral', cls: ONF('pd'),
        text: { ex: ex2(jp('3つの習慣', 'mittsu no shūkan', 'three habits'), 'Carry the card. Put ' + ymd(OPEN) + ' in your calendar. Report a new address at city hall within 14 days.') },
        say: 'Three habits: carry it, put the renewal window in your <b>calendar</b>, and register every move.' }
    ]
  }));

  /* ======================= 3. At city hall: registering your address ======================= */
  var TICKET = 43, BOARD0 = 41, FEE = 300, COPIES = 2;
  if (TICKET - BOARD0 !== 2 || FEE * COPIES !== 600) throw new Error('city-hall: data drifted');
  var tno = function (n) { return ('00' + n).slice(-3); };
  var FORM = function (pre, head) {
    return hd('転入届 · moving-in notice') + fd('氏名 name', 'NAIR PRIYA') + fd('生年月日 birth', '1996-04-12') +
      fd('新住所 new address', '星見市青葉町1-2-3') + fd('前住所 old address', pre) + fd('世帯主 head of household', head);
  };
  var it3 = [
    K.card('bd', 20, 20, 170, '', 'gray'),
    K.card('tk', 20, 116, 170, hd('番号札 · ticket') + '<div class="tdailylifej-big">' + tno(TICKET) + '</div>', 'amber'),
    K.card('fm', 206, 10, 380, '', 'blue'),
    K.card('win', 600, 20, 184, '', 'purple'),
    K.card('fee', 600, 116, 184, hd('住民票の写し') + sm('1通 (one copy) ' + yen(FEE) + ' × ' + COPIES + ' = <b>' + yen(FEE * COPIES) + '</b>') + sm('example fee; it differs by city'), 'green'),
    K.box('ctr', 0, 384, 800, '', 'tdailylifej-counter', '', 10),
    K.fig('you', 70, 296, 'Priya', 'you', 'blue'),
    K.fig('clerk', 670, 296, 'Clerk', '窓口 counter', 'purple'),
    K.bub('yb', 30, 214, 370, 'bl', 'blue'),
    K.bub('cb', 410, 214, 370, 'br', 'purple')
  ];
  var board = function (n) { return '<div class="tdailylifej-board">' + hd('呼出番号') + sm('now serving') + '<div class="tdailylifej-big">' + tno(n) + '</div></div>'; };
  var win = function (n, what) { return hd(n + '番窓口') + sm('window ' + n + ' · ' + what); };
  S.push(K.lesson({
    level: 'core', id: 'dlj-city-hall', short: 'c3', title: 'At City Hall: Registering Your Address', pillar: 'City hall',
    tag: 'From number ticket to finished form: the <b>phrases</b> you need at the city hall counter.',
    notes: [
      { key: 'h', t: '# 市役所 shiyakusho · city hall' },
      { key: 'q1', t: '1. Take a ticket: 番号札 bangō-fuda' },
      { key: 'q2', t: '2. Wait for your window: 〇番窓口 madoguchi' },
      { t: '' },
      { key: 'p', t: '# Phrases at the counter' },
      { key: 'p1', t: '転入届を出したいんですが。 (I’d like to file…)' },
      { key: 'p2', t: 'お持ちですか。 (Do you have…?)' },
      { key: 'p3', t: 'ご記入ください。 (Please fill in.)' },
      { key: 'p4', t: '「世帯主」は何ですか。 (What is…?)' },
      { key: 'p5', t: '住民票の写しを2通お願いします。' },
      { key: 'p6', t: 'もう一度お願いします。 (Once more, please.)' },
      { t: '' },
      { key: 'f', t: '# Form words' },
      { key: 'f1', t: '氏名 name · 新住所 new address · 前住所 old address' },
      { t: '' },
      { key: 't', t: '# Takeaway' },
      { key: 't1', t: '- Bring card + passport; ask when a word is new' }
    ],
    items: it3,
    moral: '〜たいんですが · 〜は何ですか · もう一度お願いします',
    steps: [
      { at: 'h q1', on: 'bd tk you clerk ctr', text: { bd: board(BOARD0) },
        say: 'At the city or ward office, first take a <b>番号札</b> (bangō-fuda, number ticket), then wait for your number.' },
      { at: 'q2', add: 'win', text: { bd: board(TICKET), win: win(3, 'resident registration (住民登録)') }, flash: 'bd',
        say: 'Your number appears with a window: <b>3番窓口</b> (san-ban madoguchi, window 3). Priya walks over.' },
      { at: 'p1', add: 'yb', text: { yb: jp('すみません、転入届を出したいんですが。', 'sumimasen, tennyū todoke o dashitai n desu ga', '“Excuse me, I’d like to file a moving-in notice.”') },
        say: '〜たいんですが (…-tai n desu ga) is the soft way to say what you came for. The clerk takes it from there.' },
      { at: 'p2', add: 'cb', text: { cb: jp('在留カードとパスポートをお持ちですか。', 'zairyū kādo to pasupōto o omochi desu ka', '“Do you have your residence card and passport?”'), yb: jp('はい、これです。', 'hai, kore desu', '“Yes, here they are.”') },
        say: 'お持ちですか (omochi desu ka) is the polite “do you have…?”. Hand over both documents.' },
      { at: 'p3 f f1', add: 'fm', off: 'yb', text: { fm: FORM('—', '—'), cb: jp('こちらにご記入ください。', 'kochira ni go-kinyū kudasai', '“Please fill this in here.”') },
        say: 'ご記入ください (go-kinyū kudasai) means “please fill in”: name, birth date, new address…' },
      { at: 'p4', add: 'yb', text: { yb: jp('すみません、「世帯主」は何ですか。', 'sumimasen, “setainushi” wa nan desu ka', '“Sorry, what does 世帯主 mean?”'),
        cb: jp('世帯の代表の人です。一人なら、ご本人です。', 'setai no daihyō no hito desu. hitori nara, go-honnin desu', '“The head of the household. If you live alone, it’s you.”'), fm: FORM('インド (国外 abroad)', '本人 (self)') },
        say: 'Stuck on a word? 「〜は何ですか」 (…wa nan desu ka) works anywhere. Living alone, you are the 世帯主 yourself.' },
      { at: 'p5', add: 'fee', text: { yb: jp('住民票の写しを2通お願いします。', 'jūminhyō no utsushi o ni-tsū onegai shimasu', '“Two copies of my residence record, please.”'), cb: jp('はい、少々お待ちください。', 'hai, shōshō omachi kudasai', '“Certainly, one moment please.”') },
        say: 'Need proof of address for the bank? Ask for a 住民票の写し (copy). 通 (tsū) counts documents; ' + COPIES + ' copies cost ' + yen(FEE * COPIES) + ' here.' },
      { at: 'p6', off: 'fee', text: { win: win(5, 'health insurance (国民健康保険)'), cb: jp('保険の手続きは、5番窓口でお願いします。', 'hoken no tetsuzuki wa, go-ban madoguchi de onegai shimasu', '“For insurance, please go to window 5.”'), yb: jp('すみません、もう一度お願いします。', 'sumimasen, mō ichido onegai shimasu', '“Sorry, could you say that again?”') },
        flash: 'win', say: 'Didn’t catch it? <b>もう一度お願いします</b> (mō ichido onegai shimasu). Insurance is often at another window.' },
      { at: 't t1', add: 'moral', off: 'yb cb you clerk ctr',
        say: 'Three phrases cover almost any counter: say what you came for, ask what a word means, and ask to hear it again.' }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'dlj-first-weeks': {
      facts: [['在留カード zairyū kādo', 'Residence card for mid- to long-term residents'], ['転入届 tennyū todoke', 'Moving-in notice, filed at city hall within 14 days of moving in'],
        ['住民票 jūminhyō', 'Your residence record at the city; a copy proves your address'], ['マイナンバー', 'A 12-digit personal number used for tax, social insurance and work']],
      pitfalls: ['Waiting for the bank before registering the address: most banks want the registered address first.', 'Missing the 14-day limit because the move was busy. Put it in your calendar on day one.'],
      uses: ['HR at a new job asks for your My Number and bank account in the first week.', 'A landlord or phone shop may ask for a copy of your 住民票 as proof of address.'],
      interview: [{ q: 'A friend lands in Japan next month. What should they do in the first two weeks?', a: 'Get the residence card at the airport, find a place, register the address at city hall within 14 days (this also sorts the residence record, My Number and insurance), then open a bank account and get a phone.' }]
    },
    'dlj-residence-card': {
      facts: [['在留資格 zairyū shikaku', 'Status of residence: decides what you may do'], ['在留期間 zairyū kikan', 'Period of stay, ending on the 満了日 (expiry date)'],
        ['就労不可 shūrō fuka', 'No work allowed (seen on student and dependent cards)'], ['資格外活動許可', 'Permission to do activity outside your status, such as part-time work']],
      pitfalls: ['Letting the card expire: start the renewal early, not in the last week.', 'Working outside what the card allows, even a small side job. Check first.'],
      uses: ['Employers copy the card to confirm you may do the job.', 'Banks, phone shops and real estate agents check it as ID.'],
      interview: [{ q: 'Where on the card do you check whether a person may work?', a: 'The 就労制限の有無 line on the front, plus the 資格外活動許可 box on the back for permission outside the status.' }]
    },
    'dlj-city-hall': {
      facts: [['番号札 bangō-fuda', 'Number ticket for the queue'], ['窓口 madoguchi', 'Service counter or window'],
        ['世帯主 setainushi', 'Head of household; yourself if you live alone'], ['〜通 tsū', 'Counter word for documents and letters']],
      pitfalls: ['Coming without the residence card or passport, then queueing twice.', 'Nodding when you did not understand. Ask もう一度お願いします.'],
      uses: ['The same phrases work at the post office, the bank and the ward tax counter.', 'Copies of the 住民票 are asked for by banks, landlords and some employers.'],
      interview: [{ q: 'How do you politely say why you came to a counter?', a: 'Name the thing and add 〜たいんですが, e.g. 転入届を出したいんですが. The soft ending invites the clerk to help.' }]
    }
  });
})();
