/* Japanese Culture track — Real world lessons (level 'pro'): business cards & meetings, ho-ren-so & nemawashi,
 * email & phone manners, working well with a Japanese team.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates (0-indexed, looked up by text with `at`).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest), so a
 * deep link or fast-forward lands on the same picture as live playback.
 * People are simple schematic SVG figures; all names and companies are fictional.
 * CSS: realworld.css (every class and id prefixed jc4-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };

  /* step line lookup: at('text a', 'text b') -> index (or array of indexes) of the first note line containing each text */
  var finder = function (lines) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error('japanese-culture realworld: note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };

  /* show exactly the ids in `on` (space separated) among the toggleable ids `all` */
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };

  /* ---- a person: head, body, eyes, three mouths (ok / happy / sad), optional tie for managers ---- */
  var FIG = '<svg class="jc4-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="jc4-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<path class="jc4-tie" d="M32 40 L28.5 46 L32 58 L35.5 46 Z"/>' +
    '<circle class="jc4-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="jc4-eye" cx="27" cy="18.5" r="1.8"/><circle class="jc4-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="jc4-mo jc4-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="jc4-mo jc4-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="jc4-mo jc4-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b>' + (role ? '<small>' + role + '</small>' : ''), { w: 64, cls: 'jc4-fig ' + (cls || 'gray') + ' hidden' });
  };
  var mood = function (a, id, m) { a.rm(id, 'jc4-hap jc4-sad'); if (m) a.add(id, 'jc4-' + m); };
  var bow = function (a, ids, on) { if (on) a.add(ids, 'jc4-bow'); else a.rm(ids, 'jc4-bow'); };
  /* speech bubble; tail: bl / br (down-left / down-right) */
  var bub = function (id, x, y, w, tail, cls) { return I(id, x, y, '', { w: w, cls: 'jc4-bub jc4-' + tail + ' ' + (cls || 'gray') + ' hidden' }); };
  /* a key phrase: Japanese, romaji, English */
  var jp = function (j, r, e) {
    return '<span class="jc4-jp">' + j + '</span>' + (r ? '<span class="jc4-ro">' + r + '</span>' : '') + (e ? '<span class="jc4-en">' + e + '</span>' : '');
  };
  /* big phrase strip at the top of the stage */
  var strip = function (id, x, y, w) { return I(id, x, y, '', { w: w, cls: 'jc4-strip purple hidden' }); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };

  var S = [];

  /* ======================= 1. Business cards & meetings ======================= */
  var mmCode = [
    '# Meishi koukan 名刺交換 · card exchange',
    'Visitor offers first; seniors go first',
    'Introduce your own boss first (no -san)',
    '',
    '# Giving your card',
    'はじめまして hajimemashite · nice to meet you',
    '- Say company + name, then bow',
    '- Two hands, text facing them',
    '- Hold yours a little lower than theirs',
    'よろしくお願いします yoroshiku onegai shimasu',
    '',
    '# Receiving their card',
    '頂戴いたします choudai itashimasu · I gladly receive it',
    '- Read the name and title; ask how to read it',
    '',
    '# Seating · 上座 kamiza / 下座 shimoza',
    'Kamiza: far from the door → guests, seniors',
    'Shimoza: near the door → hosts, juniors',
    '- Wait to be shown to your seat',
    '',
    '# During the meeting',
    '- Cards on the table, in seat order',
    '- The top card rests on your card case',
    '✗ Never write on it, fold it or fidget with it',
    '✗ Don’t pocket it the moment you get it',
    '- At the end: into your card case, then bow'
  ];
  var mmAt = finder(mmCode);
  /* card home positions (greeting view) */
  var MM_CA = { x: 252, y: 286 }, MM_CT = { x: 400, y: 286 }, MM_LOW = 18;
  /* seats in the room view: [id key, label, role, x, y, tone] — seniors sit farther from the door (door is bottom-right) */
  var MM_SEATS = [
    ['K', 'Kim', 'guest · buchō', 150, 74, 'blue'],
    ['A', 'Alex', 'guest', 280, 74, 'blue'],
    ['T', 'Tanaka', 'host · kachō', 150, 272, 'purple'],
    ['Y', 'Yamada', 'host', 280, 272, 'purple']
  ];
  var MM_DOOR = { x: 400, y: 362 };
  /* check: each senior must sit farther from the door than their junior */
  (function () {
    var d = function (s) { return Math.hypot(s[3] + 23 - MM_DOOR.x, s[4] + 23 - MM_DOOR.y); };
    if (!(d(MM_SEATS[0]) > d(MM_SEATS[1]) && d(MM_SEATS[2]) > d(MM_SEATS[3]))) throw new Error('meishi-meetings: seating data');
  })();
  var MM_ALL = ['m1-rule', 'm1-chips', 'm1-g1', 'm1-g2', 'm1-kim', 'm1-alex', 'm1-tan', 'm1-yam', 'm1-ba', 'm1-bt', 'm1-ca', 'm1-ct',
    'm1-tg1', 'm1-tg2', 'm1-room', 'm1-tbl', 'm1-door', 'm1-kz', 'm1-sz', 'm1-case', 'm1-mc0', 'm1-mc1', 'm1-side', 'm1-moral']
    .concat(ids('m1-s', MM_SEATS.length));
  var MM_GREET = 'm1-rule m1-g1 m1-g2 m1-kim m1-alex m1-tan m1-yam';
  var MM_ROOM = 'm1-room m1-tbl m1-door m1-kz m1-sz m1-side ' + ids('m1-s', MM_SEATS.length).join(' ');
  var mmRule = function (a, html) { a.text('m1-rule', html); };
  var mmCards = function (a, ca, ct, held) {
    a.move('m1-ca', ca.x, ca.y); a.move('m1-ct', ct.x, ct.y);
    if (held) a.add('m1-ca m1-ct', 'jc4-held'); else a.rm('m1-ca m1-ct', 'jc4-held');
  };
  var mmPeople = function (a, bowing) { bow(a, 'm1-alex m1-tan', bowing); mood(a, 'm1-alex m1-tan', 'hap'); };
  S.push({
    level: 'pro', id: 'meishi-meetings', title: 'Business Cards & Meetings', pillar: 'Business', file: 'first-meeting.md',
    tag: 'Exchange <b>meishi</b> with two hands, sit where you are shown, and let rank set the order.',
    code: mmCode.join('\n'),
    html: strip('m1-rule', 110, 16, 580) +
      I('m1-chips', 40, 96, '<span class="chip blue">① visitor offers first</span><span class="chip purple">② seniors go first</span><span class="chip amber">③ introduce your own side first</span>', { w: 720, cls: 'jc4-row hidden' }) +
      I('m1-g1', 30, 244, 'Bluebridge · visitors', { w: 220, cls: 'jc4-lab blue jc4-c hidden' }) +
      I('m1-g2', 566, 244, 'Sakura Systems · hosts', { w: 220, cls: 'jc4-lab purple jc4-c hidden' }) +
      fig('m1-kim', 50, 268, 'Kim', 'buchō · dept head', 'blue jc4-mgr') +
      fig('m1-alex', 166, 268, 'Alex', 'sales', 'blue') +
      fig('m1-tan', 604, 268, 'Tanaka', 'kachō · section mgr', 'purple jc4-mgr') +
      fig('m1-yam', 712, 268, 'Yamada', 'staff', 'purple') +
      bub('m1-ba', 130, 160, 330, 'bl', 'blue') +
      bub('m1-bt', 330, 160, 330, 'br', 'purple') +
      I('m1-ca', MM_CA.x, MM_CA.y, '<i class="jc4-hand jc4-hl"></i><i class="jc4-hand jc4-hr"></i><small>Bluebridge Ltd.</small><b>Alex Morgan</b><em>Sales</em>', { w: 134, h: 62, cls: 'jc4-meishi blue hidden' }) +
      I('m1-ct', MM_CT.x, MM_CT.y, '<i class="jc4-hand jc4-hl"></i><i class="jc4-hand jc4-hr"></i><small>サクラシステムズ</small><b>田中 健</b><em>課長 · section mgr</em>', { w: 134, h: 62, cls: 'jc4-meishi purple hidden' }) +
      I('m1-tg1', 220, 384, '両手 ryōte · two hands, text facing them', { w: 360, cls: 'jc4-tag blue hidden' }) +
      I('m1-tg2', 220, 384, '↓ hold yours a little lower than theirs', { w: 360, cls: 'jc4-tag amber hidden' }) +
      /* room view */
      I('m1-room', 30, 16, '<span class="region-l">meeting room · seen from above</span>', { w: 440, h: 362, cls: 'region hidden' }) +
      I('m1-tbl', 110, 140, '<span>table</span>', { w: 280, h: 116, cls: 'jc4-table hidden' }) +
      MM_SEATS.map(function (s, k) {
        return I('m1-s' + k, s[3], s[4], '<b>' + s[0] + '</b><small>' + s[1] + ' · ' + s[2] + '</small>', { w: 46, h: 46, cls: 'jc4-seat ' + s[5] + ' hidden' });
      }).join('') +
      I('m1-door', MM_DOOR.x - 10, MM_DOOR.y, 'door', { w: 62, cls: 'jc4-door hidden' }) +
      I('m1-kz', 46, 46, '上座 kamiza · far from the door → guests', { cls: 'jc4-lab blue hidden' }) +
      I('m1-sz', 46, 342, '下座 shimoza · near the door → hosts', { cls: 'jc4-lab purple hidden' }) +
      I('m1-case', 254, 144, '', { w: 62, h: 42, cls: 'jc4-case hidden' }) +
      I('m1-mc0', 258, 148, '田中', { w: 54, h: 30, cls: 'jc4-mini purple hidden' }) +
      I('m1-mc1', 322, 148, '山田', { w: 54, h: 30, cls: 'jc4-mini purple hidden' }) +
      I('m1-side', 492, 40, '', { w: 288, cls: 'card gray jc4-side hidden' }) +
      moral('m1-moral', 'Respect the card, the seat and the order — it shows respect for the person'),
    steps: [
      { line: mmAt('Visitor offers', 'Introduce your own'), say: 'Before any card moves, think <b>order</b>: the visitor offers first, seniors go first, and you introduce your own side first.', run: function (a) {
        mmRule(a, jp('こちらは部長のキムです', 'kochira wa buchō no Kimu desu', '“This is Kim, our department head.”'));
        a.text('m1-ba', 'Our own boss: just <b>Kim</b>, no -san, when speaking to the client.');
        paint(a, MM_ALL, MM_GREET + ' m1-chips m1-ba');
        mmPeople(a, false); mood(a, 'm1-alex m1-tan', null);
      }, wait: 3600 },
      { line: mmAt('はじめまして', '- Say company'), say: 'First words: <b>hajimemashite</b>, then your company and name, with a bow.', run: function (a) {
        mmRule(a, jp('はじめまして', 'hajimemashite', '“Nice to meet you” (first meeting only)'));
        a.text('m1-ba', jp('ブルーブリッジのアレックスと申します。', 'Burūburijji no Arekkusu to mōshimasu', '“I am Alex from Bluebridge.”'));
        paint(a, MM_ALL, MM_GREET + ' m1-ba');
        mmPeople(a, true);
      }, wait: 3400 },
      { line: mmAt('- Two hands'), say: 'Hold your card with <b>both hands</b>, turned so the text faces <b>them</b>.', run: function (a) {
        mmRule(a, jp('名刺 meishi', 'meishi', 'a business card — treated as part of the person'));
        mmCards(a, MM_CA, MM_CT, true);
        paint(a, MM_ALL, MM_GREET + ' m1-ca m1-tg1');
        mmPeople(a, false);
      }, wait: 3200 },
      { line: mmAt('- Hold yours', 'よろしくお願いします'), say: 'Both offer at once: keep yours a little <b>lower</b> than theirs — a quiet sign of humility.', run: function (a) {
        mmRule(a, jp('よろしくお願いします', 'yoroshiku onegai shimasu', '“I look forward to working with you.”'));
        mmCards(a, { x: MM_CA.x, y: MM_CA.y + MM_LOW }, { x: MM_CT.x, y: MM_CT.y - MM_LOW }, true);
        a.text('m1-ba', 'よろしくお願いします。');
        paint(a, MM_ALL, MM_GREET + ' m1-ca m1-ct m1-tg2 m1-ba');
        mmPeople(a, true);
      }, wait: 3400 },
      { line: mmAt('頂戴いたします', '- Read the name'), say: 'Receive theirs with both hands, say <b>choudai itashimasu</b>, and actually <b>read</b> it.', run: function (a) {
        mmRule(a, jp('頂戴いたします', 'choudai itashimasu', '“I gladly receive it.”'));
        mmCards(a, MM_CT, MM_CA, true);
        a.text('m1-ba', '田中様… 課長でいらっしゃいますね。<small>Not sure how to read a name? Ask politely.</small>');
        paint(a, MM_ALL, MM_GREET + ' m1-ca m1-ct m1-ba');
        mmPeople(a, false);
      }, wait: 3600 },
      { line: mmAt('Kamiza:', 'Shimoza:', '- Wait to be'), say: 'In the room, <b>kamiza</b> (far from the door) is for guests and seniors; hosts sit near the door.', run: function (a) {
        a.text('m1-side', '<div class="hd">Seating</div>' +
          '<div class="jc4-li">' + jp('上座 kamiza', '', 'seat of honour, far from the door') + '</div>' +
          '<div class="jc4-li">' + jp('下座 shimoza', '', 'near the door: hosts, juniors') + '</div>' +
          '<div class="jc4-li">Wait until the host shows you your seat.</div>');
        paint(a, MM_ALL, MM_ROOM);
      }, wait: 3600 },
      { line: mmAt('- Cards on the table', '- The top card'), say: 'Lay the cards on the table <b>in seat order</b>; the most senior person’s card rests on your card case.', run: function (a) {
        a.text('m1-side', '<div class="hd">During the meeting</div>' +
          '<div class="jc4-li">Cards match where people sit: 田中 left, 山田 right.</div>' +
          '<div class="jc4-li">' + jp('名刺入れ meishi-ire', '', 'card case — the senior card sits on it') + '</div>' +
          '<div class="jc4-li">Now you can use names correctly.</div>');
        paint(a, MM_ALL, MM_ROOM + ' m1-case m1-mc0 m1-mc1');
      }, wait: 3600 },
      { line: mmAt('✗ Never write', '✗ Don’t pocket'), say: 'Treat the card like the person: <b>no notes on it</b>, no fidgeting, no stuffing it straight into a pocket.', run: function (a) {
        a.text('m1-side', '<div class="hd">Avoid</div>' +
          '<div class="jc4-li jc4-no">✗ writing notes on the card</div>' +
          '<div class="jc4-li jc4-no">✗ folding it or playing with it</div>' +
          '<div class="jc4-li jc4-no">✗ pocketing it right away</div>' +
          '<div class="jc4-li jc4-no">✗ a back trouser pocket — ever</div>');
        paint(a, MM_ALL, MM_ROOM + ' m1-case m1-mc0 m1-mc1');
      }, wait: 3600 },
      { line: mmAt('- At the end'), say: 'At the end, collect the cards into your case, stand, bow and thank them.', run: function (a) {
        a.text('m1-side', '<div class="hd">Closing</div>' +
          '<div class="jc4-li">Cards go into your card case.</div>' +
          '<div class="jc4-li">' + jp('本日はありがとうございました', 'honjitsu wa arigatō gozaimashita', '“Thank you for today.”') + '</div>');
        paint(a, MM_ALL, MM_ROOM + ' m1-moral');
      }, wait: 3800 }
    ]
  });

  /* ======================= 2. Ho-Ren-So & Nemawashi ======================= */
  var hnCode = [
    '# 報連相 Ho-Ren-So (sounds like “spinach”)',
    '報告 houkoku · report progress and results',
    '連絡 renraku · inform the team of facts',
    '相談 soudan · consult before you decide',
    '',
    '# Why bosses expect frequent updates',
    '- No surprises: share bad news early',
    '- Small updates, even when not asked',
    '- The team shares responsibility',
    '',
    '# 根回し nemawashi · “preparing the roots”',
    '- Talk to each stakeholder one by one',
    '- Hear concerns, adjust the plan early',
    '',
    '# 稟議 ringi · approval by stamps',
    '- A ringi-sho form circulates up the chain',
    '- Each approver adds a hanko (stamp)',
    '',
    '# The meeting',
    '- Often confirms a decision already agreed',
    '- Surprises in the meeting feel like pressure'
  ];
  var hnAt = finder(hnCode);
  var HN_TASKS = [1, 1, 1, 0, 0];   /* 1 = done */
  var HN_PCT = Math.round(100 * HN_TASKS.reduce(function (s, v) { return s + v; }, 0) / HN_TASKS.length);
  if (HN_PCT !== 60) throw new Error('horenso-nemawashi: task data');
  var HN_TILES = [
    ['報告', 'houkoku', 'report', 'progress & results, to your boss', 'blue'],
    ['連絡', 'renraku', 'inform', 'facts & changes, to all involved', 'green'],
    ['相談', 'soudan', 'consult', 'ask advice before deciding', 'amber']
  ];
  /* weekly updates: 0 none, 1 update, 2 problem raised early, 3 surprise at the end */
  var HN_TL = [
    { n: 'silent until the deadline', w: [0, 0, 0, 0, 3] },
    { n: 'ho-ren-so', w: [1, 2, 1, 1, 1] }
  ];
  var hnUpdates = HN_TL.map(function (r) { return r.w.filter(function (v) { return v === 1 || v === 2; }).length; });
  if (hnUpdates[0] !== 0 || hnUpdates[1] !== 5) throw new Error('horenso-nemawashi: timeline data');
  var HN_DOT = { 0: ['gray', '—'], 1: ['green', 'update'], 2: ['amber', 'problem → soudan'], 3: ['red', 'surprise: late!'] };
  var HN_K = [
    ['Mori', 'Sales', 80, 140, 'cost?'],
    ['Ota', 'Finance', 252, 92, 'budget?'],
    ['Ishii', 'IT', 484, 92, 'security?'],
    ['Abe', 'Support', 656, 140, 'training?']
  ];
  var HN_STAMPS = [['担当', 'tantō', 'staff'], ['課長', 'kachō', 'section mgr'], ['部長', 'buchō', 'dept head'], ['役員', 'yakuin', 'executive']];
  var hnTl = function () {
    return '<div class="hd">Same project, two habits · 5 weeks</div>' + HN_TL.map(function (r, i) {
      return '<div class="jc4-tl"><span class="jc4-tln">' + r.n + '</span>' + r.w.map(function (v, k) {
        return '<span class="jc4-wk ' + HN_DOT[v][0] + '"><i></i><em>W' + (k + 1) + '</em><small>' + HN_DOT[v][1] + '</small></span>';
      }).join('') + '<b class="jc4-tlc">' + hnUpdates[i] + ' updates</b></div>';
    }).join('');
  };
  var HN_ALL = ['m2-t0', 'm2-t1', 'm2-t2', 'm2-alex', 'm2-sato', 'm2-mia', 'm2-ken', 'm2-ba', 'm2-bs', 'm2-tl',
    'm2-hd', 'm2-me', 'm2-cnt', 'm2-doc', 'm2-note', 'm2-mt', 'm2-vs', 'm2-moral']
    .concat(ids('m2-k', 4), ids('m2-q', 4));
  var HN_HRS = 'm2-t0 m2-t1 m2-t2 m2-alex m2-sato m2-mia m2-ken';
  var HN_NEM = 'm2-hd m2-me m2-cnt ' + ids('m2-k', 4).join(' ') + ' ' + ids('m2-q', 4).join(' ');
  var hnTile = function (a, k) { a.rm(ids('m2-t', 3), 'jc4-on'); if (k >= 0) a.add('m2-t' + k, 'jc4-on'); };
  var hnWires = function (a, n) { range(4).forEach(function (k) { if (k < n) a.draw('m2-w' + k); else a.rm('m2-w' + k, 'drawn'); }); };
  /* nemawashi status: n stakeholders done */
  var hnNem = function (a, n) {
    HN_K.forEach(function (s, k) {
      a.text('m2-q' + k, k < n ? '✓ agreed' : s[4]);
      tone(a, 'm2-q' + k, k < n ? 'green' : 'amber');
      mood(a, 'm2-k' + k, k < n ? 'hap' : null);
    });
    a.text('m2-cnt', n + ' / ' + HN_K.length + ' agreed before the meeting');
    tone(a, 'm2-cnt', n === HN_K.length ? 'green' : 'amber');
  };
  var hnStamps = function (a, n) { range(HN_STAMPS.length).forEach(function (k) { if (k < n) a.add('m2-p' + k, 'jc4-on'); else a.rm('m2-p' + k, 'jc4-on'); }); };
  S.push({
    level: 'pro', id: 'horenso-nemawashi', title: 'Ho-Ren-So & Nemawashi', pillar: 'Business', file: 'decisions.md',
    tag: 'Keep your boss <b>informed</b> with ho-ren-so, and win agreement <b>before</b> the meeting with nemawashi.',
    code: hnCode.join('\n'),
    html: svg(HN_K.map(function (s, k) {
      return wire('m2-w' + k, 'M 400 252 L ' + (s[2] + 32) + ' ' + (s[3] + 130), { cls: 'dashed', marker: 'none' });
    }).join('')) +
      HN_TILES.map(function (t, k) {
        return I('m2-t' + k, 30 + k * 222, 16, '<b>' + t[0] + '</b><span>' + t[1] + ' · ' + t[2] + '</span><small>' + t[3] + '</small>', { w: 204, h: 84, cls: 'jc4-tile ' + t[4] + ' hidden' });
      }).join('') +
      fig('m2-alex', 90, 276, 'Alex', 'you', 'blue') +
      fig('m2-sato', 380, 276, 'Sato', 'your boss · kachō', 'amber jc4-mgr') +
      fig('m2-mia', 600, 276, 'Mia', 'team', 'green') +
      fig('m2-ken', 700, 276, 'Ken', 'team', 'green') +
      bub('m2-ba', 40, 128, 330, 'bl', 'blue') +
      bub('m2-bs', 400, 128, 300, 'bl', 'amber') +
      I('m2-tl', 40, 124, '', { w: 720, cls: 'card gray hidden' }) +
      /* nemawashi view */
      I('m2-hd', 150, 6, jp('根回し', 'nemawashi', '“preparing the roots” — agree one by one, before the meeting'), { w: 500, cls: 'jc4-strip green hidden' }) +
      HN_K.map(function (s, k) {
        return fig('m2-k' + k, s[2], s[3], s[0], s[1], 'purple') +
          I('m2-q' + k, s[2] - 18, s[3] + 104, s[4], { w: 100, cls: 'jc4-tag amber hidden' });
      }).join('') +
      fig('m2-me', 368, 250, 'Alex', 'proposal: new CRM tool', 'blue') +
      I('m2-cnt', 250, 362, '', { w: 300, cls: 'jc4-tag amber hidden' }) +
      I('m2-doc', 150, 40, '<div class="jc4-doch">' + jp('稟議書', 'ringi-sho', 'approval request') + '</div>' +
        '<div class="jc4-docl">Subject: introduce a new CRM tool · cost and plan attached</div>' +
        '<div class="jc4-stamps">' + HN_STAMPS.map(function (p, k) {
          return '<span id="m2-p' + k + '" class="jc4-stamp"><b>' + p[0] + '</b><small>' + p[1] + ' · ' + p[2] + '</small><i>印</i></span>';
        }).join('') + '</div>', { w: 500, cls: 'jc4-doc hidden' }) +
      I('m2-note', 110, 306, 'Many companies now do this in an e-approval system (電子稟議 denshi ringi).', { w: 580, cls: 'jc4-tag gray hidden' }) +
      I('m2-mt', 150, 40, '<div class="hd">会議 kaigi · the meeting</div>' + HN_K.map(function (s) {
        return '<div class="jc4-li"><b>' + s[0] + '</b> (' + s[1] + ') ✓ already agreed</div>';
      }).join('') + '<div class="jc4-li jc4-yes">Decision confirmed in 10 minutes — no surprises</div>', { w: 500, cls: 'card green hidden' }) +
      I('m2-vs', 150, 306, 'Without nemawashi: silence, “kentou shimasu”, decision delayed', { w: 500, cls: 'jc4-tag red hidden' }) +
      moral('m2-moral', 'Update often, agree early — the meeting just makes it official'),
    steps: [
      { line: hnAt('# 報連相'), say: '<b>Ho-Ren-So</b> (報連相) is the basic habit of Japanese teamwork: report, inform, consult.', run: function (a) {
        hnTile(a, -1); hnWires(a, 0);
        paint(a, HN_ALL, HN_HRS);
      }, wait: 3200 },
      { line: hnAt('報告 houkoku'), say: '<b>Houkoku</b>: report progress and results to your boss — without waiting to be asked.', run: function (a) {
        hnTile(a, 0); hnWires(a, 0);
        a.text('m2-ba', jp('ご報告です。進捗は' + HN_PCT + '%です。', 'go-hōkoku desu. shinchoku wa ' + HN_PCT + ' pāsento desu', '“A quick report: we are ' + HN_PCT + '% done.”'));
        paint(a, HN_ALL, HN_HRS + ' m2-ba');
        a.send('m2-alex', 'm2-sato', HN_PCT + '% done');
      }, wait: 3400 },
      { line: hnAt('連絡 renraku'), say: '<b>Renraku</b>: pass on facts and changes to everyone affected, quickly.', run: function (a) {
        hnTile(a, 1);
        a.text('m2-ba', jp('ご連絡です。打ち合わせは木曜日に変更になりました。', 'go-renraku desu…', '“FYI: the client meeting moved to Thursday.”'));
        paint(a, HN_ALL, HN_HRS + ' m2-ba');
        a.send('m2-alex', 'm2-mia', 'moved to Thu');
        a.later(250, function () { a.send('m2-alex', 'm2-ken', 'moved to Thu'); });
        a.later(250, function () { a.send('m2-alex', 'm2-sato', 'moved to Thu'); });
      }, wait: 3400 },
      { line: hnAt('相談 soudan'), say: '<b>Soudan</b>: consult <b>before</b> you decide — the boss expects to be part of the choice.', run: function (a) {
        hnTile(a, 2);
        a.text('m2-ba', jp('ご相談があります。A案とB案、どちらがよいでしょうか。', 'go-sōdan ga arimasu…', '“Can I ask your advice: plan A or plan B?”'));
        a.text('m2-bs', '“Let’s look together. A — but check the budget first.”');
        paint(a, HN_ALL, HN_HRS + ' m2-ba');
        a.send('m2-alex', 'm2-sato', 'A or B?');
        a.later(700, function () { a.show('m2-bs'); a.flash('m2-bs'); });
      }, wait: 3800 },
      { line: hnAt('- No surprises', '- Small updates', '- The team shares'), say: 'Why so many updates? A late surprise hurts the whole team; a problem raised in week 2 can still be fixed.', run: function (a) {
        hnTile(a, -1);
        a.text('m2-tl', hnTl());
        paint(a, HN_ALL, 'm2-t0 m2-t1 m2-t2 m2-tl');
      }, wait: 4200 },
      { line: hnAt('# 根回し', '- Talk to each'), say: '<b>Nemawashi</b>: before the meeting, Alex visits each stakeholder <b>one by one</b>.', run: function (a) {
        hnWires(a, 2); hnNem(a, 0);
        paint(a, HN_ALL, HN_NEM);
        a.send('m2-me', 'm2-k0', 'proposal');
        a.later(400, function () { a.send('m2-me', 'm2-k1', 'proposal'); });
        a.later(900, function () { hnNem(a, 2); });
      }, wait: 3800 },
      { line: hnAt('- Hear concerns'), say: 'Each concern is heard in private and the plan is adjusted — so nobody is surprised later.', run: function (a) {
        hnWires(a, 4); hnNem(a, 2);
        paint(a, HN_ALL, HN_NEM);
        a.send('m2-me', 'm2-k2', 'plan v2');
        a.later(400, function () { a.send('m2-me', 'm2-k3', 'plan v2'); });
        a.later(900, function () { hnNem(a, HN_K.length); });
      }, wait: 3800 },
      { line: hnAt('# 稟議', '- A ringi-sho', '- Each approver'), say: 'Formal approval: a <b>ringi-sho</b> moves up the chain and each approver adds a <b>hanko</b> stamp.', run: function (a) {
        hnWires(a, 0); hnStamps(a, 0);
        paint(a, HN_ALL, 'm2-doc m2-note');
        range(HN_STAMPS.length).forEach(function (k) { a.later(300 + k * 450, function () { hnStamps(a, k + 1); a.flash('m2-p' + k); }); });
      }, wait: 3800 },
      { line: hnAt('- Often confirms', '- Surprises in'), say: 'So the meeting itself is often short: it <b>confirms</b> what was already agreed.', run: function (a) {
        hnWires(a, 0); hnStamps(a, HN_STAMPS.length);
        paint(a, HN_ALL, 'm2-mt m2-vs m2-moral');
      }, wait: 4000 }
    ]
  });

  /* ======================= 3. Email & phone manners ======================= */
  var epCode = [
    '# Business email',
    'To: company + name + 様 sama',
    '  株式会社サクラシステムズ 田中様',
    'Opening: いつもお世話になっております',
    '  itsumo osewa ni natte orimasu',
    'Name: say who you are',
    '  ブルーブリッジのアレックスです',
    'Body: purpose first, short, clear dates',
    'Closing: よろしくお願いいたします',
    '  yoroshiku onegai itashimasu',
    'Signature: name, company, team, phone',
    '',
    '# Phone',
    '✗ もしもし moshi moshi (too casual here)',
    '✓ はい、ブルーブリッジでございます',
    '  hai, Burūburijji de gozaimasu',
    '- Then: お世話になっております',
    '- Repeat details back: 復唱 fukushou',
    '- Your own colleague: no -san',
    '  佐藤は席を外しております',
    '  Satō wa seki o hazushite orimasu'
  ];
  var epAt = finder(epCode);
  /* the meeting date in the email and the call: computed, and checked to really be a Thursday */
  var EP_DATE = new Date(2027, 0, 14), EP_HOUR = 15;
  var EP_WD = ['日', '月', '火', '水', '木', '金', '土'], EP_WDE = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  if (EP_DATE.getDay() !== 4) throw new Error('email-phone: date data');
  var EP_JD = (EP_DATE.getMonth() + 1) + '月' + EP_DATE.getDate() + '日(' + EP_WD[EP_DATE.getDay()] + ')';
  var EP_ED = EP_WDE[EP_DATE.getDay()] + ', Jan ' + EP_DATE.getDate();
  var EP_ROWS = [
    ['株式会社サクラシステムズ<br>営業部 田中様', 'Sakura Systems, Sales Dept., Tanaka-sama'],
    ['いつもお世話になっております。', '“Thank you for your continued support.”'],
    ['ブルーブリッジのアレックスです。', '“This is Alex from Bluebridge.”'],
    ['打ち合わせ資料をお送りします。<br>' + EP_JD + 'までにご確認いただけますと幸いです。', '“Here are the meeting slides. Could you check them by ' + EP_ED + '?”'],
    ['よろしくお願いいたします。', '“Thank you in advance.” (closing)'],
    ['――――――――<br>Alex Morgan(アレックス・モーガン)<br>Bluebridge Ltd. 営業部 · Tel 03-0000-0000', 'signature block']
  ];
  var EP_NOTES = [
    ['① Recipient', 'Company, department, then name + <b>様 sama</b>. In writing, 様 is more formal than さん san.'],
    ['② Opening', '<b>いつもお世話になっております</b> — the standard first line to anyone outside your company.'],
    ['③ Who you are', 'Company + your name, before anything else.'],
    ['④ Body', 'Purpose first. Short lines. Dates with the weekday, so nothing is misread.'],
    ['⑤ Closing', '<b>よろしくお願いいたします</b> — a polite “thank you in advance” that closes almost every email.'],
    ['⑥ Signature', 'Name, company, team, phone. Some people add their name in katakana.']
  ];
  var EP_ALL = ['m3-mail', 'm3-ann', 'm3-alex', 'm3-tan', 'm3-ba', 'm3-bt', 'm3-rule', 'm3-no', 'm3-memo', 'm3-moral'];
  var epRow = function (a, k) { range(EP_ROWS.length).forEach(function (j) { a.rm('m3-e' + j, 'jc4-on'); if (j <= k) a.rm('m3-e' + j, 'jc4-off'); else a.add('m3-e' + j, 'jc4-off'); }); if (k >= 0) a.add('m3-e' + k, 'jc4-on'); };
  var epAnn = function (a, k) { a.text('m3-ann', '<div class="hd">' + EP_NOTES[k][0] + '</div><div class="jc4-p">' + EP_NOTES[k][1] + '</div>'); };
  var EP_MEMO = [['from', 'Tanaka-sama (Sakura)'], ['when', EP_JD + ' ' + EP_HOUR + ':00'], ['note', 'call back: Sato']];
  var epMemo = function (a, n) { range(EP_MEMO.length).forEach(function (k) { a.text('m3-m' + k, k < n ? EP_MEMO[k][1] : '…'); }); };
  var epStep = function (k, say) {
    return { line: epAt(['To:', 'Opening:', 'Name:', 'Body:', 'Closing:', 'Signature:'][k]), say: say, run: function (a) {
      epRow(a, k); epAnn(a, k);
      paint(a, EP_ALL, 'm3-mail m3-ann');
    }, wait: 3200 };
  };
  var EP_PHONE = 'm3-alex m3-tan m3-rule m3-memo';
  S.push({
    level: 'pro', id: 'email-phone', title: 'Email & Phone Manners', pillar: 'Business', file: 'email-phone.md',
    tag: 'Japanese business email follows a <b>fixed frame</b>; on the phone, name your company and <b>repeat details back</b>.',
    code: epCode.join('\n'),
    html: I('m3-mail', 24, 14, '<div class="jc4-mailh"><span>To: tanaka@sakura-systems.example</span><span>件名 Subject: 打ち合わせ資料の送付</span></div>' +
        EP_ROWS.map(function (r, k) { return '<div id="m3-e' + k + '" class="jc4-mrow jc4-off"><span class="jc4-mj">' + r[0] + '</span><span class="jc4-me">' + r[1] + '</span></div>'; }).join(''),
        { w: 470, cls: 'jc4-mail hidden' }) +
      I('m3-ann', 516, 60, '', { w: 262, cls: 'card purple hidden' }) +
      /* phone view */
      strip('m3-rule', 110, 14, 580) +
      I('m3-no', 430, 120, '✗ もしもし moshi moshi — for private calls', { w: 330, cls: 'jc4-tag red hidden' }) +
      fig('m3-alex', 80, 266, 'Alex', 'Bluebridge', 'blue') +
      fig('m3-tan', 680, 266, 'Tanaka', 'Sakura Systems', 'purple jc4-mgr') +
      bub('m3-ba', 36, 104, 340, 'bl', 'blue') +
      bub('m3-bt', 424, 104, 340, 'br', 'purple') +
      I('m3-memo', 266, 206, '<div class="hd">memo</div>' + EP_MEMO.map(function (m, k) {
        return '<div class="field"><i>' + m[0] + '</i><b id="m3-m' + k + '">…</b></div>';
      }).join(''), { w: 268, cls: 'card amber hidden' }) +
      moral('m3-moral', 'Fixed phrases make you sound polite; repeating details back keeps you accurate'),
    steps: [
      epStep(0, 'Start with the recipient: company, department and the name with <b>様 sama</b>.'),
      epStep(1, 'The first line is almost always <b>itsumo osewa ni natte orimasu</b> — a set phrase, not literal thanks.'),
      epStep(2, 'Then say who you are: company and name.'),
      epStep(3, 'The body: <b>purpose first</b>, short lines, dates with the weekday.'),
      epStep(4, 'Close with <b>yoroshiku onegai itashimasu</b> — the polite “thank you in advance”.'),
      epStep(5, 'End with a full signature so they can call you back.'),
      { line: epAt('✗ もしもし', '✓ はい'), say: 'At work, answer with your <b>company name</b>, not <b>moshi moshi</b>.', run: function (a) {
        epMemo(a, 0);
        a.text('m3-rule', jp('はい、ブルーブリッジでございます', 'hai, Burūburijji de gozaimasu', '“Hello, Bluebridge speaking.”'));
        a.text('m3-ba', 'はい、ブルーブリッジでございます。');
        paint(a, EP_ALL, EP_PHONE + ' m3-ba m3-no');
      }, wait: 3400 },
      { line: epAt('- Then: お世話'), say: 'Both sides use <b>osewa ni natte orimasu</b> again — the same set phrase as in email.', run: function (a) {
        epMemo(a, 1);
        a.text('m3-rule', jp('こちらこそお世話になっております', 'kochira koso osewa ni natte orimasu', '“Likewise, thank you for your support.”'));
        a.text('m3-bt', 'サクラシステムズの田中です。いつもお世話になっております。');
        a.text('m3-ba', 'こちらこそお世話になっております。');
        paint(a, EP_ALL, EP_PHONE + ' m3-bt m3-ba');
      }, wait: 3600 },
      { line: epAt('- Repeat details'), say: 'Repeat dates and times back (<b>fukushou</b>) — it prevents mistakes and shows care.', run: function (a) {
        epMemo(a, 2);
        a.text('m3-rule', jp('復唱いたします', 'fukushō itashimasu', '“Let me repeat that back.”'));
        a.text('m3-bt', EP_JD.replace(/^\d+月/, '') + 'の' + EP_HOUR + '時はいかがでしょうか。');
        a.text('m3-ba', '復唱いたします。' + EP_JD + ' ' + EP_HOUR + '時ですね。');
        paint(a, EP_ALL, EP_PHONE + ' m3-bt m3-ba');
      }, wait: 3800 },
      { line: epAt('- Your own colleague', '佐藤は席', 'Satō wa'), say: 'To a client, your own colleague gets <b>no -san</b>: “Sato is away from the desk.”', run: function (a) {
        epMemo(a, 3);
        a.text('m3-rule', jp('佐藤は席を外しております', 'Satō wa seki o hazushite orimasu', '“Sato is away from the desk right now.”'));
        a.text('m3-bt', '佐藤さんはいらっしゃいますか。');
        a.text('m3-ba', '申し訳ございません。佐藤はただいま席を外しております。');
        paint(a, EP_ALL, EP_PHONE + ' m3-bt m3-ba m3-moral');
      }, wait: 4000 }
    ]
  });

  /* ======================= 4. Working well with a Japanese team ======================= */
  var wtCode = [
    '# Working well with a Japanese team',
    '(common patterns — not true of everyone)',
    '',
    '# Silence ≠ agreement',
    '- Ask people by name; follow up 1:1',
    '',
    '# 検討します kentou shimasu',
    '“We will consider it” → often “no” or “not now”',
    'ちょっと難しい chotto muzukashii → often a soft no',
    '- Ask what is needed, and by when',
    '',
    '# Consensus takes time',
    '- Slower to decide, faster to execute',
    '- Share material early; ask who must agree',
    '',
    '# Quality and detail',
    '- Check names, numbers, dates and format',
    '',
    '# Punctuality',
    '- Ready 5–10 min early; end on time',
    '',
    '# 飲み会 nomikai · after-work drinks',
    '- Optional but valued; soft drinks are fine',
    '',
    '# Practical tips',
    '- Summarise decisions in writing',
    '- Clear, simple English; visuals help',
    '- Learn a few phrases; be patient'
  ];
  var wtAt = finder(wtCode);
  /* decision timelines (illustration, weeks): decide / execute / rework */
  var WT_TL = [
    { n: 'decide fast, fix later', p: [1, 4, 3] },
    { n: 'decide by consensus', p: [4, 3, 0] }
  ];
  var WT_TOT = WT_TL.map(function (r) { return r.p.reduce(function (s, v) { return s + v; }, 0); });
  if (WT_TOT[0] !== 8 || WT_TOT[1] !== 7) throw new Error('working-with-japanese-teams: timeline data');
  var WT_PW = 30;   /* px per week */
  /* arrival times for a 10:00 meeting, minutes relative to the start */
  var WT_ARR = [[-10, 'green', 'ready to start'], [0, 'amber', 'feels late'], [5, 'red', 'late — call ahead']];
  var wtTime = function (m) { var t = 600 + m; return Math.floor(t / 60) + ':' + ('0' + (t % 60)).slice(-2); };
  if (wtTime(WT_ARR[0][0]) !== '9:50' || wtTime(WT_ARR[2][0]) !== '10:05') throw new Error('working-with-japanese-teams: time data');
  var WT = [
    { k: 'silence', sit: 'Alex ends a meeting: “Any objections?”',
      said: jp('……', '(silence)', 'nobody speaks'),
      mean: 'Not “yes”. People may be unsure, or not comfortable disagreeing in front of the group.',
      tr: 'Ask people by name. Follow up 1:1 or in chat. Send a short written summary and ask for comments.', line: ['# Silence', '- Ask people by name'] },
    { k: 'kentou', sit: 'Alex proposes a new feature to the client.',
      said: jp('検討します', 'kentō shimasu', '“We will consider it.”'),
      mean: 'Often a polite “no” or “not now” — sometimes a real “we will think about it”.',
      tr: 'Ask: “What would you need to decide? When could we talk again?”', line: ['# 検討します', '“We will consider'] },
    { k: 'difficult', sit: 'Alex asks to move the deadline forward.',
      said: jp('ちょっと難しいですね', 'chotto muzukashii desu ne', '“That’s a little difficult.”'),
      mean: 'Usually a soft “no”. Pushing harder can make it awkward.',
      tr: 'Don’t press. Ask what would make it possible, or offer another option.', line: ['ちょっと難しい', '- Ask what is needed'] },
    { k: 'consensus', sit: 'Alex wants a decision this week.',
      said: jp('社内で相談します', 'shanai de sōdan shimasu', '“We’ll discuss it internally.”'),
      mean: 'Many people must agree (nemawashi). Deciding takes longer, but the plan then moves fast.',
      tr: 'Plan extra time. Send material early. Ask who else needs to agree.', line: ['# Consensus', '- Slower to decide', '- Share material'] },
    { k: 'quality', sit: 'The client returns Alex’s slides.',
      said: jp('誤字がありました', 'goji ga arimashita', '“There was a typo.”'),
      mean: 'Small errors can read as a lack of care. Detail builds trust.',
      tr: 'Double-check names, numbers and dates. Follow their format. Send a corrected version quickly.', line: ['# Quality', '- Check names'] },
    { k: 'time', sit: 'The team meeting is at 10:00.',
      said: jp('10時開始です', 'jū-ji kaishi desu', '“We start at 10:00.”'),
      mean: 'Be seated and ready before 10:00. Meetings often start and end exactly on time.',
      tr: 'Arrive 5–10 min early (online: join a minute early). If you will be late, tell them before.', line: ['# Punctuality', '- Ready 5–10'] },
    { k: 'nomikai', sit: 'After a long project week…',
      said: jp('今夜、飲み会どうですか?', 'kon’ya, nomikai dō desu ka?', '“Drinks tonight?”'),
      mean: 'Optional, but a valued chance to talk informally and build trust.',
      tr: 'Join sometimes. Soft drinks are fine. Wait for “kanpai!”. To decline: “Zannen desu ga, kyō wa…”', line: ['# 飲み会', '- Optional but valued'] }
  ];
  var WT_TIPS = [
    'Summarise decisions in writing after each meeting',
    'Use clear, simple English; add diagrams and examples',
    'Raise concerns 1:1 first, not in front of the group',
    'Ask open questions: “What worries you about this?”',
    'Learn a few key phrases — the effort is noticed',
    'Be patient: trust grows over months, not days'
  ];
  var WT_ALL = ['m4-sit', 'm4-ito', 'm4-said', 'm4-mean', 'm4-try', 'm4-tl', 'm4-clk', 'm4-tal', 'm4-tips', 'm4-moral'];
  var wtTally = function (a, k) {
    WT.forEach(function (w, j) { a.rm('m4-y' + j, 'jc4-on jc4-now'); if (j <= k) a.add('m4-y' + j, 'jc4-on'); if (j === k) a.add('m4-y' + j, 'jc4-now'); });
  };
  var wtShow = function (a, k) {
    var w = WT[k];
    a.text('m4-sit', '<b>Situation</b> · ' + w.sit);
    a.text('m4-said', w.said);
    a.text('m4-mn', w.mean);
    a.text('m4-tr', w.tr);
    mood(a, 'm4-ito', null);
    a.draw('m4-a1 m4-a2');
    wtTally(a, k);
    paint(a, WT_ALL, 'm4-sit m4-ito m4-said m4-mean m4-try m4-tal' + (w.k === 'consensus' ? ' m4-tl' : '') + (w.k === 'time' ? ' m4-clk' : ''));
  };
  var wtStep = function (k, say) {
    return { line: wtAt.apply(null, WT[k].line), say: say, run: function (a) { wtShow(a, k); }, wait: 4200 };
  };
  S.push({
    level: 'pro', id: 'working-with-japanese-teams', title: 'Working Well with a Japanese Team', pillar: 'Teamwork', file: 'team-tips.md',
    tag: 'Common <b>misunderstandings</b> — silence, “kentou shimasu”, slow consensus — and what to do instead.',
    code: wtCode.join('\n'),
    html: svg(
      wire('m4-a1', 'M 266 150 L 288 150', {}) +
      wire('m4-a2', 'M 516 150 L 538 150', {})) +
      I('m4-sit', 30, 14, '', { w: 650, cls: 'jc4-sit hidden' }) +
      I('m4-said', 30, 70, '', { w: 232, cls: 'jc4-bub jc4-bl purple hidden' }) +
      fig('m4-ito', 50, 192, 'Ito', 'colleague', 'purple') +
      I('m4-mean', 292, 70, '<div class="hd">It often means</div><div class="jc4-p" id="m4-mn"></div>', { w: 222, h: 150, cls: 'card amber hidden' }) +
      I('m4-try', 542, 70, '<div class="hd">Try this</div><div class="jc4-p" id="m4-tr"></div>', { w: 228, h: 150, cls: 'card green hidden' }) +
      I('m4-tl', 292, 236, '<div class="jc4-cap">illustration · weeks to finish</div>' + WT_TL.map(function (r, i) {
        return '<div class="jc4-bar"><span class="jc4-bn">' + r.n + '</span><span class="jc4-bs">' +
          r.p.map(function (v, j) { return v ? '<i class="' + ['amber', 'green', 'red'][j] + '" style="width:' + v * WT_PW + 'px">' + (v > 1 ? ['decide', 'execute', 'rework'][j] : '') + '</i>' : ''; }).join('') +
          '</span><b>' + WT_TOT[i] + ' wk</b></div>';
      }).join(''), { w: 478, cls: 'jc4-tlbox hidden' }) +
      I('m4-clk', 292, 240, WT_ARR.map(function (t) {
        return '<span class="chip ' + t[1] + '"><b>' + wtTime(t[0]) + '</b> ' + t[2] + '</span>';
      }).join(''), { w: 478, cls: 'jc4-row hidden' }) +
      I('m4-tal', 40, 350, WT.map(function (w, j) {
        return '<span id="m4-y' + j + '">' + ['silence', 'kentou', 'muzukashii', 'consensus', 'quality', 'time', 'nomikai'][j] + '</span>';
      }).join(''), { w: 720, cls: 'jc4-tally hidden' }) +
      I('m4-tips', 60, 64, '<div class="hd">Practical tips for foreign colleagues</div><div class="jc4-tips">' +
        WT_TIPS.map(function (t, k) { return '<div class="jc4-li"><b>' + (k + 1) + '</b> ' + t + '</div>'; }).join('') + '</div>', { w: 680, cls: 'card blue hidden' }) +
      moral('m4-moral', 'Don’t guess — ask gently, confirm in writing, and give consensus time'),
    steps: [
      wtStep(0, '<b>Silence is not agreement.</b> Ask people directly, and follow up in private or in writing.'),
      wtStep(1, '<b>Kentou shimasu</b> (“we will consider it”) is often a polite no — ask about next steps.'),
      wtStep(2, '<b>Chotto muzukashii</b> (“a bit difficult”) usually means no. Look for another option instead of pushing.'),
      wtStep(3, '<b>Consensus takes time</b>: slower to decide, but less rework afterwards.'),
      wtStep(4, '<b>Quality and detail</b> matter: a typo can cost more trust than you expect.'),
      wtStep(5, '<b>Punctuality</b>: “10:00” means ready at 10:00, so arrive a little early.'),
      wtStep(6, '<b>Nomikai</b> are optional but valued — join sometimes; soft drinks are fine.'),
      { line: wtAt('- Summarise', '- Clear, simple', '- Learn a few'), say: 'Practical habits that help any foreign colleague build trust.', run: function (a) {
        wtTally(a, WT.length - 1);
        a.rm('m4-a1 m4-a2', 'drawn');
        paint(a, WT_ALL, 'm4-tips m4-tal');
      }, wait: 4200 },
      { say: 'When in doubt, <b>ask gently and confirm in writing</b>.', run: function (a) {
        wtTally(a, WT.length - 1);
        a.rm('m4-a1 m4-a2', 'drawn');
        paint(a, WT_ALL, 'm4-tips m4-tal m4-moral');
      }, wait: 3600 }
    ]
  });
  if (WT.length !== 7) throw new Error('working-with-japanese-teams: situations');

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'meishi-meetings': {
      facts: [
        ['名刺交換 meishi koukan', 'the card exchange at a first meeting; many people exchange cards before saying much else'],
        ['Order', 'the visitor usually offers first; when groups meet, the most senior people exchange first'],
        ['名刺入れ meishi-ire', 'a card case; cards are given from it and received onto it'],
        ['上座 kamiza / 下座 shimoza', 'the seat of honour (far from the door) and the lower seat (near the door); the same idea applies in taxis, lifts and restaurants'],
        ['Own side, no -san', 'when you introduce your own colleague to a client, use the name alone: “部長のキムです”']
      ],
      pitfalls: [
        'Handing over a card with one hand, or with the text facing yourself.',
        'Writing the meeting date or notes on their card in front of them.',
        'Sitting down before the host shows you your seat.',
        'Running out of cards — bring more than you think you need.',
        'Calling your own boss “Kim-san” when talking to the client.'
      ],
      uses: [
        'A first sales visit to a client’s office.',
        'Meeting a partner company at a trade show or a joint kickoff.',
        'Online first meetings: many people still say “hajimemashite”, show their name clearly and send their details by email afterwards.'
      ],
      interview: [
        { q: 'Two people from each side meet. Who exchanges cards first?', a: 'The most senior people first, then the juniors. The visiting side usually offers first, and each person holds their card a little lower than the other’s.' },
        { q: 'Where should you put the cards during the meeting?', a: 'On the table in front of you, in the same order as people are sitting, with the most senior person’s card on top of your card case. Put them away at the end.' }
      ]
    },

    'horenso-nemawashi': {
      facts: [
        ['報連相 ho-ren-so', 'houkoku (report), renraku (inform), soudan (consult); the name sounds like the word for spinach'],
        ['Houkoku', 'progress and results, especially bad news, as early as possible'],
        ['根回し nemawashi', 'a gardening word: digging around a tree’s roots before moving it — informal, one-by-one agreement before a decision'],
        ['稟議 ringi', 'a written proposal (ringi-sho) that circulates for approval; each approver stamps it with a hanko or approves it online'],
        ['Meetings', 'in many companies the meeting confirms and shares a decision that was mostly made beforehand']
      ],
      pitfalls: [
        'Working silently for weeks and reporting only at the deadline.',
        'Bringing a brand-new proposal to a big meeting and expecting a decision on the spot.',
        'Skipping a stakeholder during nemawashi — they may block the ringi later.',
        'Seeing nemawashi as “politics”: it is mostly about respect and avoiding public disagreement.'
      ],
      uses: [
        'A daily or weekly short report to your manager, even when nothing is wrong.',
        'Before proposing a new tool, meet each affected team lead and adjust the plan to their concerns.',
        'Preparing a ringi-sho with cost, risks and alternatives, because approvers read it without you in the room.'
      ],
      interview: [
        { q: 'Your project will be a week late. When do you tell your manager?', a: 'Now — as soon as I know. A short houkoku with the cause, the new estimate and options, then soudan about which option to choose.' },
        { q: 'How would you get a proposal approved in a Japanese company?', a: 'Find out who must agree, meet each of them informally (nemawashi), adjust the plan to their concerns, then submit the ringi and use the meeting to confirm.' }
      ]
    },

    'email-phone': {
      facts: [
        ['様 sama', 'the standard honorific in business writing; 御中 onchū is used when writing to a company or department, not a person'],
        ['お世話になっております', 'set opening for people outside your company; inside the company many use お疲れ様です otsukaresama desu'],
        ['よろしくお願いいたします', 'the most common closing; いたします is the humbler form of します'],
        ['Phone greeting', 'answer with the company name: はい、〇〇でございます; もしもし is for private calls'],
        ['復唱 fukushou', 'repeating names, numbers, dates and times back to confirm them']
      ],
      pitfalls: [
        'Starting an email with “Hi Tanaka” to a new client — use the full frame until they relax it.',
        'Adding -san to your own colleague when speaking to a client (佐藤さんは… ✗ / 佐藤は… ✓).',
        'Writing a date without the weekday, or in a format that can be misread (01/02 = Jan 2 or Feb 1?).',
        'Long walls of text — many readers prefer short lines and clear headings.'
      ],
      uses: [
        'Sending meeting materials and confirming the next date.',
        'Taking a message when a colleague is away: name, company, number, reason — repeated back.',
        'Replying to a Japanese email in English: keep the polite frame (greeting, thanks, closing).'
      ],
      interview: [
        { q: 'A client calls and asks for your manager Sato, who is out. What do you say?', a: '“Mōshiwake gozaimasen, Satō wa tadaima seki o hazushite orimasu.” — no -san for Sato. Then offer to take a message and repeat it back.' },
        { q: 'What are the parts of a standard Japanese business email?', a: 'Recipient with 様, opening (いつもお世話になっております), your name, the body (purpose first), closing (よろしくお願いいたします), signature.' }
      ]
    },

    'working-with-japanese-teams': {
      facts: [
        ['High-context', 'much meaning is carried by context, tone and what is not said; reading the air (空気を読む) matters'],
        ['検討します', 'can be a real “we will think about it”, but is often a soft refusal'],
        ['Consensus', 'decisions usually need many people to agree; once agreed, execution is often fast and thorough'],
        ['飲み会 nomikai', 'after-work drinks; in many workplaces they are optional and alcohol is not required'],
        ['Variety', 'companies, generations and individuals differ a lot — treat these as patterns, not rules']
      ],
      pitfalls: [
        'Taking silence or a nod (“hai”) as full agreement — “hai” often just means “I am listening”.',
        'Pushing for a yes/no answer in front of the group.',
        'Assuming slow decisions mean low interest.',
        'Treating every Japanese colleague as the same — ask about their own preferences.'
      ],
      uses: [
        'After a meeting, send a written summary: decisions, owners, dates — and ask for corrections.',
        'Before a big meeting, share materials a few days early so people can prepare questions.',
        'In a 1:1, ask “What concerns do you have?” instead of “Do you agree?”.'
      ],
      interview: [
        { q: 'You proposed an idea and the client said “kentou shimasu”. What next?', a: 'Thank them, then ask what information would help them decide and when we could follow up — and watch for a soft no.' },
        { q: 'Your team stays silent when you ask for objections. What do you do?', a: 'Don’t take it as agreement. Ask specific people, follow up 1:1 or in chat, and send a written summary asking for comments by a date.' }
      ]
    }
  });
})();
