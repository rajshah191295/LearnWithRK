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
    '# 名刺交換 meishi koukan · 名刺の受け渡し',
    'Visitor offers first; seniors go first',
    'Introduce your own boss first (no -san)',
    '',
    '# 名刺の渡し方',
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
    ['K', 'Kim', '来客 · buchō', 150, 74, 'blue'],
    ['A', 'Alex', 'guest', 280, 74, 'blue'],
    ['T', 'Tanaka', '受け入れ側 · kachō', 150, 272, 'purple'],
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
    level: 'pro', id: 'meishi-meetings', title: '名刺交換と商談', pillar: 'ビジネス', file: 'first-meeting.md',
    tag: '<b>名刺</b>は両手で交換し、案内された席に座り、順番は役職に従います。',
    code: mmCode.join('\n'),
    html: strip('m1-rule', 110, 16, 580) +
      I('m1-chips', 40, 96, '<span class="chip blue">① 訪問側から先に差し出す</span><span class="chip purple">② 目上の人から先に</span><span class="chip amber">③ 自分の側を先に紹介</span>', { w: 720, cls: 'jc4-row hidden' }) +
      I('m1-g1', 30, 244, 'Bluebridge · 訪問側', { w: 220, cls: 'jc4-lab blue jc4-c hidden' }) +
      I('m1-g2', 566, 244, 'Sakura Systems · 受け入れ側', { w: 220, cls: 'jc4-lab purple jc4-c hidden' }) +
      fig('m1-kim', 50, 268, 'Kim', 'buchō · 部長', 'blue jc4-mgr') +
      fig('m1-alex', 166, 268, 'Alex', 'sales', 'blue') +
      fig('m1-tan', 604, 268, 'Tanaka', 'kachō · 課長', 'purple jc4-mgr') +
      fig('m1-yam', 712, 268, 'Yamada', 'staff', 'purple') +
      bub('m1-ba', 130, 160, 330, 'bl', 'blue') +
      bub('m1-bt', 330, 160, 330, 'br', 'purple') +
      I('m1-ca', MM_CA.x, MM_CA.y, '<i class="jc4-hand jc4-hl"></i><i class="jc4-hand jc4-hr"></i><small>Bluebridge Ltd.</small><b>Alex Morgan</b><em>営業</em>', { w: 134, h: 62, cls: 'jc4-meishi blue hidden' }) +
      I('m1-ct', MM_CT.x, MM_CT.y, '<i class="jc4-hand jc4-hl"></i><i class="jc4-hand jc4-hr"></i><small>サクラシステムズ</small><b>田中 健</b><em>課長</em>', { w: 134, h: 62, cls: 'jc4-meishi purple hidden' }) +
      I('m1-tg1', 220, 384, '両手 ryōte · 両手で、文字を相手に向けて', { w: 360, cls: 'jc4-tag blue hidden' }) +
      I('m1-tg2', 220, 384, '↓ 自分の名刺は相手より少し低く', { w: 360, cls: 'jc4-tag amber hidden' }) +
      /* room view */
      I('m1-room', 30, 16, '<span class="region-l">会議室 · 上から見た図</span>', { w: 440, h: 362, cls: 'region hidden' }) +
      I('m1-tbl', 110, 140, '<span>table</span>', { w: 280, h: 116, cls: 'jc4-table hidden' }) +
      MM_SEATS.map(function (s, k) {
        return I('m1-s' + k, s[3], s[4], '<b>' + s[0] + '</b><small>' + s[1] + ' · ' + s[2] + '</small>', { w: 46, h: 46, cls: 'jc4-seat ' + s[5] + ' hidden' });
      }).join('') +
      I('m1-door', MM_DOOR.x - 10, MM_DOOR.y, 'door', { w: 62, cls: 'jc4-door hidden' }) +
      I('m1-kz', 46, 46, '上座 kamiza · ドアから遠い → お客様', { cls: 'jc4-lab blue hidden' }) +
      I('m1-sz', 46, 342, '下座 shimoza · ドアに近い → 受け入れ側', { cls: 'jc4-lab purple hidden' }) +
      I('m1-case', 254, 144, '', { w: 62, h: 42, cls: 'jc4-case hidden' }) +
      I('m1-mc0', 258, 148, '田中', { w: 54, h: 30, cls: 'jc4-mini purple hidden' }) +
      I('m1-mc1', 322, 148, '山田', { w: 54, h: 30, cls: 'jc4-mini purple hidden' }) +
      I('m1-side', 492, 40, '', { w: 288, cls: 'card gray jc4-side hidden' }) +
      moral('m1-moral', '名刺・席・順番を大切にすることが、相手への敬意を示します'),
    steps: [
      { line: mmAt('Visitor offers', 'Introduce your own'), say: '名刺を出す前に<b>順番</b>を考えます。訪問側が先に差し出し、目上の人から先に交換し、自分の側を先に紹介します。', run: function (a) {
        mmRule(a, jp('こちらは部長のキムです', 'kochira wa buchō no Kimu desu', '「こちらは部長のキムです。」'));
        a.text('m1-ba', '取引先と話すときは、自社の上司でも「さん」を付けずに<b>キム</b>と呼びます。');
        paint(a, MM_ALL, MM_GREET + ' m1-chips m1-ba');
        mmPeople(a, false); mood(a, 'm1-alex m1-tan', null);
      }, wait: 3600 },
      { line: mmAt('はじめまして', '- Say company'), say: '最初のひと言は<b>はじめまして</b>。続けて会社名と名前を述べ、お辞儀をします。', run: function (a) {
        mmRule(a, jp('はじめまして', 'hajimemashite', '初対面のあいさつ（初めて会うときだけ）'));
        a.text('m1-ba', jp('ブルーブリッジのアレックスと申します。', 'Burūburijji no Arekkusu to mōshimasu', '「ブルーブリッジのアレックスと申します。」'));
        paint(a, MM_ALL, MM_GREET + ' m1-ba');
        mmPeople(a, true);
      }, wait: 3400 },
      { line: mmAt('- Two hands'), say: '名刺は<b>両手</b>で持ち、文字が<b>相手</b>から読める向きにします。', run: function (a) {
        mmRule(a, jp('名刺 meishi', 'meishi', 'ビジネス用の名刺。その人自身の一部として扱われます'));
        mmCards(a, MM_CA, MM_CT, true);
        paint(a, MM_ALL, MM_GREET + ' m1-ca m1-tg1');
        mmPeople(a, false);
      }, wait: 3200 },
      { line: mmAt('- Hold yours', 'よろしくお願いします'), say: '同時に差し出すときは、自分の名刺を相手より少し<b>低く</b>します。さりげない謙虚さの表れです。', run: function (a) {
        mmRule(a, jp('よろしくお願いします', 'yoroshiku onegai shimasu', '「今後ともよろしくお願いします。」'));
        mmCards(a, { x: MM_CA.x, y: MM_CA.y + MM_LOW }, { x: MM_CT.x, y: MM_CT.y - MM_LOW }, true);
        a.text('m1-ba', 'よろしくお願いします。');
        paint(a, MM_ALL, MM_GREET + ' m1-ca m1-ct m1-tg2 m1-ba');
        mmPeople(a, true);
      }, wait: 3400 },
      { line: mmAt('頂戴いたします', '- Read the name'), say: '相手の名刺は両手で受け取り、「<b>頂戴いたします</b>」と言って、きちんと<b>目を通します</b>。', run: function (a) {
        mmRule(a, jp('頂戴いたします', 'choudai itashimasu', '「ありがたく受け取ります。」'));
        mmCards(a, MM_CT, MM_CA, true);
        a.text('m1-ba', '田中様… 課長でいらっしゃいますね。<small>名前の読み方がわからなければ、丁寧に尋ねましょう。</small>');
        paint(a, MM_ALL, MM_GREET + ' m1-ca m1-ct m1-ba');
        mmPeople(a, false);
      }, wait: 3600 },
      { line: mmAt('Kamiza:', 'Shimoza:', '- Wait to be'), say: '部屋では、<b>上座</b>（ドアから遠い席）がお客様や目上の人の席です。受け入れ側はドアの近くに座ります。', run: function (a) {
        a.text('m1-side', '<div class="hd">席次</div>' +
          '<div class="jc4-li">' + jp('上座 kamiza', '', '最も格の高い席。ドアから遠い') + '</div>' +
          '<div class="jc4-li">' + jp('下座 shimoza', '', 'ドアの近く：受け入れ側、目下の人') + '</div>' +
          '<div class="jc4-li">受け入れ側に席を案内されるまで待ちます。</div>');
        paint(a, MM_ALL, MM_ROOM);
      }, wait: 3600 },
      { line: mmAt('- Cards on the table', '- The top card'), say: '名刺は<b>座席の順に</b>机の上に並べます。最も役職の高い人の名刺は名刺入れの上に置きます。', run: function (a) {
        a.text('m1-side', '<div class="hd">打ち合わせ中</div>' +
          '<div class="jc4-li">名刺の並びは座席と同じ：左が田中、右が山田。</div>' +
          '<div class="jc4-li">' + jp('名刺入れ meishi-ire', '', '名刺入れ。役職の高い人の名刺をこの上に置きます') + '</div>' +
          '<div class="jc4-li">これで名前を正しく呼べます。</div>');
        paint(a, MM_ALL, MM_ROOM + ' m1-case m1-mc0 m1-mc1');
      }, wait: 3600 },
      { line: mmAt('✗ Never write', '✗ Don’t pocket'), say: '名刺はその人自身のように扱います。<b>メモを書かない</b>、いじらない、すぐにポケットへしまわない。', run: function (a) {
        a.text('m1-side', '<div class="hd">避けること</div>' +
          '<div class="jc4-li jc4-no">✗ 名刺にメモを書く</div>' +
          '<div class="jc4-li jc4-no">✗ 折ったり、いじったりする</div>' +
          '<div class="jc4-li jc4-no">✗ すぐにポケットへしまう</div>' +
          '<div class="jc4-li jc4-no">✗ ズボンの後ろポケット（絶対に不可）</div>');
        paint(a, MM_ALL, MM_ROOM + ' m1-case m1-mc0 m1-mc1');
      }, wait: 3600 },
      { line: mmAt('- At the end'), say: '最後に名刺を名刺入れにしまい、立ち上がってお辞儀をし、お礼を述べます。', run: function (a) {
        a.text('m1-side', '<div class="hd">締めくくり</div>' +
          '<div class="jc4-li">名刺は名刺入れにしまいます。</div>' +
          '<div class="jc4-li">' + jp('本日はありがとうございました', 'honjitsu wa arigatō gozaimashita', '「本日はありがとうございました。」') + '</div>');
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
    ['報告', 'houkoku', 'report', '進捗と結果を上司へ', 'blue'],
    ['連絡', 'renraku', 'inform', '事実と変更を関係者全員へ', 'green'],
    ['相談', 'soudan', 'consult', 'ask advice before deciding', 'amber']
  ];
  /* weekly updates: 0 none, 1 update, 2 problem raised early, 3 surprise at the end */
  var HN_TL = [
    { n: '締め切りまで報告なし', w: [0, 0, 0, 0, 3] },
    { n: 'ho-ren-so', w: [1, 2, 1, 1, 1] }
  ];
  var hnUpdates = HN_TL.map(function (r) { return r.w.filter(function (v) { return v === 1 || v === 2; }).length; });
  if (hnUpdates[0] !== 0 || hnUpdates[1] !== 5) throw new Error('horenso-nemawashi: timeline data');
  var HN_DOT = { 0: ['gray', '—'], 1: ['green', 'update'], 2: ['amber', '問題 → 相談'], 3: ['red', '突然の遅延！'] };
  var HN_K = [
    ['Mori', '営業', 80, 140, 'コストは？'],
    ['Ota', '経理', 252, 92, '予算は？'],
    ['Ishii', 'IT', 484, 92, 'セキュリティは？'],
    ['Abe', '支援', 656, 140, '研修は？']
  ];
  var HN_STAMPS = [['担当', 'tantō', 'staff'], ['課長', 'kachō', 'section mgr'], ['部長', 'buchō', 'dept head'], ['役員', 'yakuin', 'executive']];
  var hnTl = function () {
    return '<div class="hd">同じプロジェクト、2 つの習慣 · 5 週間</div>' + HN_TL.map(function (r, i) {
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
      a.text('m2-q' + k, k < n ? '✓ 合意済み' : s[4]);
      tone(a, 'm2-q' + k, k < n ? 'green' : 'amber');
      mood(a, 'm2-k' + k, k < n ? 'hap' : null);
    });
    a.text('m2-cnt', n + ' / ' + HN_K.length + ' 人が会議前に合意');
    tone(a, 'm2-cnt', n === HN_K.length ? 'green' : 'amber');
  };
  var hnStamps = function (a, n) { range(HN_STAMPS.length).forEach(function (k) { if (k < n) a.add('m2-p' + k, 'jc4-on'); else a.rm('m2-p' + k, 'jc4-on'); }); };
  S.push({
    level: 'pro', id: 'horenso-nemawashi', title: '報連相と根回し', pillar: 'ビジネス', file: 'decisions.md',
    tag: '報連相で上司に<b>こまめに情報を共有</b>し、根回しで会議の<b>前に</b>合意を得ます。',
    code: hnCode.join('\n'),
    html: svg(HN_K.map(function (s, k) {
      return wire('m2-w' + k, 'M 400 252 L ' + (s[2] + 32) + ' ' + (s[3] + 130), { cls: 'dashed', marker: 'none' });
    }).join('')) +
      HN_TILES.map(function (t, k) {
        return I('m2-t' + k, 30 + k * 222, 16, '<b>' + t[0] + '</b><span>' + t[1] + ' · ' + t[2] + '</span><small>' + t[3] + '</small>', { w: 204, h: 84, cls: 'jc4-tile ' + t[4] + ' hidden' });
      }).join('') +
      fig('m2-alex', 90, 276, 'Alex', 'you', 'blue') +
      fig('m2-sato', 380, 276, 'Sato', '上司 · kachō', 'amber jc4-mgr') +
      fig('m2-mia', 600, 276, 'Mia', 'team', 'green') +
      fig('m2-ken', 700, 276, 'Ken', 'team', 'green') +
      bub('m2-ba', 40, 128, 330, 'bl', 'blue') +
      bub('m2-bs', 400, 128, 300, 'bl', 'amber') +
      I('m2-tl', 40, 124, '', { w: 720, cls: 'card gray hidden' }) +
      /* nemawashi view */
      I('m2-hd', 150, 6, jp('根回し', 'nemawashi', '「根を回す」— 会議の前に、一人ずつ合意を得る'), { w: 500, cls: 'jc4-strip green hidden' }) +
      HN_K.map(function (s, k) {
        return fig('m2-k' + k, s[2], s[3], s[0], s[1], 'purple') +
          I('m2-q' + k, s[2] - 18, s[3] + 104, s[4], { w: 100, cls: 'jc4-tag amber hidden' });
      }).join('') +
      fig('m2-me', 368, 250, 'Alex', '提案：新しい CRM ツール', 'blue') +
      I('m2-cnt', 250, 362, '', { w: 300, cls: 'jc4-tag amber hidden' }) +
      I('m2-doc', 150, 40, '<div class="jc4-doch">' + jp('稟議書', 'ringi-sho', 'approval request') + '</div>' +
        '<div class="jc4-docl">件名：新しい CRM ツールの導入 · 費用と計画を添付</div>' +
        '<div class="jc4-stamps">' + HN_STAMPS.map(function (p, k) {
          return '<span id="m2-p' + k + '" class="jc4-stamp"><b>' + p[0] + '</b><small>' + p[1] + ' · ' + p[2] + '</small><i>印</i></span>';
        }).join('') + '</div>', { w: 500, cls: 'jc4-doc hidden' }) +
      I('m2-note', 110, 306, '現在は多くの企業が、これを電子承認システム（電子稟議 denshi ringi）で行っています。', { w: 580, cls: 'jc4-tag gray hidden' }) +
      I('m2-mt', 150, 40, '<div class="hd">会議 kaigi · 会議当日</div>' + HN_K.map(function (s) {
        return '<div class="jc4-li"><b>' + s[0] + '</b> (' + s[1] + ') ✓ 合意済み</div>';
      }).join('') + '<div class="jc4-li jc4-yes">10 分で決定を確認。想定外のことはなし</div>', { w: 500, cls: 'card green hidden' }) +
      I('m2-vs', 150, 306, '根回しなし：沈黙、「検討します」、決定の先送り', { w: 500, cls: 'jc4-tag red hidden' }) +
      moral('m2-moral', 'こまめに共有し、早めに合意する。会議はそれを正式にするだけ'),
    steps: [
      { line: hnAt('# 報連相'), say: '<b>報連相</b>（ほうれんそう）は日本のチームワークの基本となる習慣です。報告・連絡・相談を指します。', run: function (a) {
        hnTile(a, -1); hnWires(a, 0);
        paint(a, HN_ALL, HN_HRS);
      }, wait: 3200 },
      { line: hnAt('報告 houkoku'), say: '<b>報告</b>：進捗と結果を上司に伝えます。聞かれるのを待たずに行います。', run: function (a) {
        hnTile(a, 0); hnWires(a, 0);
        a.text('m2-ba', jp('ご報告です。進捗は' + HN_PCT + '%です。', 'go-hōkoku desu. shinchoku wa ' + HN_PCT + ' pāsento desu', '「ご報告です。進捗は ' + HN_PCT + '% です。」'));
        paint(a, HN_ALL, HN_HRS + ' m2-ba');
        a.send('m2-alex', 'm2-sato', HN_PCT + '% 完了');
      }, wait: 3400 },
      { line: hnAt('連絡 renraku'), say: '<b>連絡</b>：事実や変更を、関係する全員にすばやく伝えます。', run: function (a) {
        hnTile(a, 1);
        a.text('m2-ba', jp('ご連絡です。打ち合わせは木曜日に変更になりました。', 'go-renraku desu…', '「ご連絡です。お客様との打ち合わせは木曜日に変更になりました。」'));
        paint(a, HN_ALL, HN_HRS + ' m2-ba');
        a.send('m2-alex', 'm2-mia', '木曜に変更');
        a.later(250, function () { a.send('m2-alex', 'm2-ken', '木曜に変更'); });
        a.later(250, function () { a.send('m2-alex', 'm2-sato', '木曜に変更'); });
      }, wait: 3400 },
      { line: hnAt('相談 soudan'), say: '<b>相談</b>：決める<b>前に</b>相談します。上司は判断に加わることを期待しています。', run: function (a) {
        hnTile(a, 2);
        a.text('m2-ba', jp('ご相談があります。A案とB案、どちらがよいでしょうか。', 'go-sōdan ga arimasu…', '「ご相談があります。A 案と B 案、どちらがよいでしょうか。」'));
        a.text('m2-bs', '「一緒に見てみよう。A 案かな。ただ、まず予算を確認して。」');
        paint(a, HN_ALL, HN_HRS + ' m2-ba');
        a.send('m2-alex', 'm2-sato', 'A か B か？');
        a.later(700, function () { a.show('m2-bs'); a.flash('m2-bs'); });
      }, wait: 3800 },
      { line: hnAt('- No surprises', '- Small updates', '- The team shares'), say: 'なぜこれほど頻繁に共有するのでしょうか。終盤の想定外はチーム全体に響きますが、2 週目に挙がった問題ならまだ修正できます。', run: function (a) {
        hnTile(a, -1);
        a.text('m2-tl', hnTl());
        paint(a, HN_ALL, 'm2-t0 m2-t1 m2-t2 m2-tl');
      }, wait: 4200 },
      { line: hnAt('# 根回し', '- Talk to each'), say: '<b>根回し</b>：会議の前に、Alex は関係者を<b>一人ずつ</b>訪ねます。', run: function (a) {
        hnWires(a, 2); hnNem(a, 0);
        paint(a, HN_ALL, HN_NEM);
        a.send('m2-me', 'm2-k0', 'proposal');
        a.later(400, function () { a.send('m2-me', 'm2-k1', 'proposal'); });
        a.later(900, function () { hnNem(a, 2); });
      }, wait: 3800 },
      { line: hnAt('- Hear concerns'), say: 'それぞれの懸念を個別に聞き、計画を調整します。そのため、後で誰も驚くことがありません。', run: function (a) {
        hnWires(a, 4); hnNem(a, 2);
        paint(a, HN_ALL, HN_NEM);
        a.send('m2-me', 'm2-k2', 'plan v2');
        a.later(400, function () { a.send('m2-me', 'm2-k3', 'plan v2'); });
        a.later(900, function () { hnNem(a, HN_K.length); });
      }, wait: 3800 },
      { line: hnAt('# 稟議', '- A ringi-sho', '- Each approver'), say: '正式な承認：<b>稟議書</b>が上位者へ順に回り、各承認者が<b>はんこ</b>を押します。', run: function (a) {
        hnWires(a, 0); hnStamps(a, 0);
        paint(a, HN_ALL, 'm2-doc m2-note');
        range(HN_STAMPS.length).forEach(function (k) { a.later(300 + k * 450, function () { hnStamps(a, k + 1); a.flash('m2-p' + k); }); });
      }, wait: 3800 },
      { line: hnAt('- Often confirms', '- Surprises in'), say: 'そのため会議自体は短く済むことが多く、すでに合意した内容を<b>確認</b>する場になります。', run: function (a) {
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
  var EP_WD = ['日', '月', '火', '水', '木', '金', '土'], EP_WDE = ['日', '月', '火', '水', '木', '金', '土'];
  if (EP_DATE.getDay() !== 4) throw new Error('email-phone: date data');
  var EP_JD = (EP_DATE.getMonth() + 1) + '月' + EP_DATE.getDate() + '日(' + EP_WD[EP_DATE.getDay()] + ')';
  var EP_ED = EP_WDE[EP_DATE.getDay()] + ', Jan ' + EP_DATE.getDate();
  var EP_ROWS = [
    ['株式会社サクラシステムズ<br>営業部 田中様', '宛先：サクラシステムズ 営業部 田中様'],
    ['いつもお世話になっております。', '日ごろの感謝を伝える定番のあいさつ'],
    ['ブルーブリッジのアレックスです。', '「ブルーブリッジのアレックスです。」'],
    ['打ち合わせ資料をお送りします。<br>' + EP_JD + 'までにご確認いただけますと幸いです。', '“会議資料をお送りします。次の日までにご確認いただけますか: ' + EP_ED + '?”'],
    ['よろしくお願いいたします。', '「よろしくお願いいたします。」（結び）'],
    ['――――――――<br>Alex Morgan(アレックス・モーガン)<br>Bluebridge Ltd. 営業部 · Tel 03-0000-0000', 'signature block']
  ];
  var EP_NOTES = [
    ['① 宛先', '会社名、部署名、そして名前＋<b>様</b>。書き言葉では、様はさんよりも改まった敬称です。'],
    ['② 書き出し', '<b>いつもお世話になっております</b> — 社外の人に送るときの定番の 1 行目です。'],
    ['③ 名乗り', '何よりも先に、会社名と自分の名前を書きます。'],
    ['④ 本文', '用件を先に。1 行は短く。日付には曜日を添えて、読み違いを防ぎます。'],
    ['⑤ 結び', '<b>よろしくお願いいたします</b> — ほぼすべてのメールを締めくくる、丁寧な「あらかじめのお礼」です。'],
    ['⑥ 署名', '名前、会社名、部署、電話番号。名前をカタカナで添える人もいます。']
  ];
  var EP_ALL = ['m3-mail', 'm3-ann', 'm3-alex', 'm3-tan', 'm3-ba', 'm3-bt', 'm3-rule', 'm3-no', 'm3-memo', 'm3-moral'];
  var epRow = function (a, k) { range(EP_ROWS.length).forEach(function (j) { a.rm('m3-e' + j, 'jc4-on'); if (j <= k) a.rm('m3-e' + j, 'jc4-off'); else a.add('m3-e' + j, 'jc4-off'); }); if (k >= 0) a.add('m3-e' + k, 'jc4-on'); };
  var epAnn = function (a, k) { a.text('m3-ann', '<div class="hd">' + EP_NOTES[k][0] + '</div><div class="jc4-p">' + EP_NOTES[k][1] + '</div>'); };
  var EP_MEMO = [['from', '田中様（サクラ）'], ['when', EP_JD + ' ' + EP_HOUR + ':00'], ['note', '折り返し：佐藤']];
  var epMemo = function (a, n) { range(EP_MEMO.length).forEach(function (k) { a.text('m3-m' + k, k < n ? EP_MEMO[k][1] : '…'); }); };
  var epStep = function (k, say) {
    return { line: epAt(['To:', 'Opening:', 'Name:', 'Body:', 'Closing:', 'Signature:'][k]), say: say, run: function (a) {
      epRow(a, k); epAnn(a, k);
      paint(a, EP_ALL, 'm3-mail m3-ann');
    }, wait: 3200 };
  };
  var EP_PHONE = 'm3-alex m3-tan m3-rule m3-memo';
  S.push({
    level: 'pro', id: 'email-phone', title: 'メールと電話のマナー', pillar: 'ビジネス', file: 'email-phone.md',
    tag: '日本のビジネスメールには<b>決まった型</b>があります。電話では会社名を名乗り、<b>内容を復唱</b>します。',
    code: epCode.join('\n'),
    html: I('m3-mail', 24, 14, '<div class="jc4-mailh"><span>宛先: tanaka@sakura-systems.example</span><span>件名: 打ち合わせ資料の送付</span></div>' +
        EP_ROWS.map(function (r, k) { return '<div id="m3-e' + k + '" class="jc4-mrow jc4-off"><span class="jc4-mj">' + r[0] + '</span><span class="jc4-me">' + r[1] + '</span></div>'; }).join(''),
        { w: 470, cls: 'jc4-mail hidden' }) +
      I('m3-ann', 516, 60, '', { w: 262, cls: 'card purple hidden' }) +
      /* phone view */
      strip('m3-rule', 110, 14, 580) +
      I('m3-no', 430, 120, '✗ もしもし moshi moshi — 私用の電話で使う', { w: 330, cls: 'jc4-tag red hidden' }) +
      fig('m3-alex', 80, 266, 'Alex', 'Bluebridge', 'blue') +
      fig('m3-tan', 680, 266, 'Tanaka', 'Sakura Systems', 'purple jc4-mgr') +
      bub('m3-ba', 36, 104, 340, 'bl', 'blue') +
      bub('m3-bt', 424, 104, 340, 'br', 'purple') +
      I('m3-memo', 266, 206, '<div class="hd">memo</div>' + EP_MEMO.map(function (m, k) {
        return '<div class="field"><i>' + m[0] + '</i><b id="m3-m' + k + '">…</b></div>';
      }).join(''), { w: 268, cls: 'card amber hidden' }) +
      moral('m3-moral', '決まり文句で丁寧な印象に。復唱で正確さを保てます'),
    steps: [
      epStep(0, 'まず宛先から。会社名、部署名、そして<b>様</b>を付けた名前を書きます。'),
      epStep(1, '1 行目はほぼ必ず<b>いつもお世話になっております</b>です。文字どおりのお礼ではなく、決まり文句です。'),
      epStep(2, '次に名乗ります。会社名と名前です。'),
      epStep(3, '本文は<b>用件を先に</b>。1 行は短く、日付には曜日を添えます。'),
      epStep(4, '<b>よろしくお願いいたします</b>で締めます。丁寧な「あらかじめのお礼」です。'),
      epStep(5, '相手が折り返し連絡できるよう、最後に署名をきちんと入れます。'),
      { line: epAt('✗ もしもし', '✓ はい'), say: '仕事の電話では<b>もしもし</b>ではなく、<b>会社名</b>を名乗って出ます。', run: function (a) {
        epMemo(a, 0);
        a.text('m3-rule', jp('はい、ブルーブリッジでございます', 'hai, Burūburijji de gozaimasu', '「はい、ブルーブリッジでございます。」'));
        a.text('m3-ba', 'はい、ブルーブリッジでございます。');
        paint(a, EP_ALL, EP_PHONE + ' m3-ba m3-no');
      }, wait: 3400 },
      { line: epAt('- Then: お世話'), say: '双方がここでも<b>お世話になっております</b>と言います。メールと同じ決まり文句です。', run: function (a) {
        epMemo(a, 1);
        a.text('m3-rule', jp('こちらこそお世話になっております', 'kochira koso osewa ni natte orimasu', '「こちらこそ、いつもお世話になっております。」'));
        a.text('m3-bt', 'サクラシステムズの田中です。いつもお世話になっております。');
        a.text('m3-ba', 'こちらこそお世話になっております。');
        paint(a, EP_ALL, EP_PHONE + ' m3-bt m3-ba');
      }, wait: 3600 },
      { line: epAt('- Repeat details'), say: '日付や時刻は繰り返して確認します（<b>復唱</b>）。間違いを防ぎ、丁寧さも伝わります。', run: function (a) {
        epMemo(a, 2);
        a.text('m3-rule', jp('復唱いたします', 'fukushō itashimasu', '「確認のため、繰り返します。」'));
        a.text('m3-bt', EP_JD.replace(/^\d+月/, '') + 'の' + EP_HOUR + '時はいかがでしょうか。');
        a.text('m3-ba', '復唱いたします。' + EP_JD + ' ' + EP_HOUR + '時ですね。');
        paint(a, EP_ALL, EP_PHONE + ' m3-bt m3-ba');
      }, wait: 3800 },
      { line: epAt('- Your own colleague', '佐藤は席', 'Satō wa'), say: '取引先に対しては、自社の同僚に<b>「さん」を付けません</b>。「佐藤は席を外しております」。', run: function (a) {
        epMemo(a, 3);
        a.text('m3-rule', jp('佐藤は席を外しております', 'Satō wa seki o hazushite orimasu', '「佐藤はただいま席を外しております。」'));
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
    { n: '早く決めて後で直す', p: [1, 4, 3] },
    { n: '合意形成で決める', p: [4, 3, 0] }
  ];
  var WT_TOT = WT_TL.map(function (r) { return r.p.reduce(function (s, v) { return s + v; }, 0); });
  if (WT_TOT[0] !== 8 || WT_TOT[1] !== 7) throw new Error('working-with-japanese-teams: timeline data');
  var WT_PW = 30;   /* px per week */
  /* arrival times for a 10:00 meeting, minutes relative to the start */
  var WT_ARR = [[-10, 'green', '開始準備完了'], [0, 'amber', 'feels late'], [5, 'red', '遅刻 — 事前に連絡']];
  var wtTime = function (m) { var t = 600 + m; return Math.floor(t / 60) + ':' + ('0' + (t % 60)).slice(-2); };
  if (wtTime(WT_ARR[0][0]) !== '9:50' || wtTime(WT_ARR[2][0]) !== '10:05') throw new Error('working-with-japanese-teams: time data');
  var WT = [
    { k: 'silence', sit: 'Alex が会議の最後に「反対意見はありますか？」と聞く。',
      said: jp('……', '（沈黙）', 'nobody speaks'),
      mean: '「はい」という意味ではありません。迷っているか、皆の前で反対しにくいのかもしれません。',
      tr: '名前を挙げて尋ねます。1 対 1 やチャットでフォローし、短い議事メモを送ってコメントを求めます。', line: ['# Silence', '- Ask people by name'] },
    { k: 'kentou', sit: 'Alex がお客様に新機能を提案する。',
      said: jp('検討します', 'kentō shimasu', '「検討します。」'),
      mean: '丁寧な「いいえ」や「今ではない」であることが多いです。本当に「考えてみます」の場合もあります。',
      tr: '「ご判断に必要なものは何でしょうか。次はいつお話しできますか？」と尋ねます。', line: ['# 検討します', '“We will consider'] },
    { k: 'difficult', sit: 'Alex が締め切りの前倒しを頼む。',
      said: jp('ちょっと難しいですね', 'chotto muzukashii desu ne', '「ちょっと難しいですね。」'),
      mean: 'たいていは柔らかな「いいえ」です。さらに押すと気まずくなることがあります。',
      tr: '無理に押さず、どうすれば可能になるかを尋ねるか、別の案を出します。', line: ['ちょっと難しい', '- Ask what is needed'] },
    { k: 'consensus', sit: 'Alex は今週中に決定がほしい。',
      said: jp('社内で相談します', 'shanai de sōdan shimasu', '「社内で相談します。」'),
      mean: '多くの人の合意が必要です（根回し）。決めるまでに時間はかかりますが、決まった後は計画が速く進みます。',
      tr: '時間に余裕を持たせ、資料は早めに送り、ほかに誰の合意が必要かを尋ねます。', line: ['# Consensus', '- Slower to decide', '- Share material'] },
    { k: 'quality', sit: 'お客様が Alex のスライドを戻してくる。',
      said: jp('誤字がありました', 'goji ga arimashita', '「誤字がありました。」'),
      mean: '小さなミスが注意不足と受け取られることがあります。細部へのこだわりが信頼を生みます。',
      tr: '名前・数字・日付を再確認し、相手の形式に合わせ、修正版をすぐに送ります。', line: ['# Quality', '- Check names'] },
    { k: 'time', sit: 'チームの会議は 10:00 から。',
      said: jp('10時開始です', 'jū-ji kaishi desu', '「10 時開始です。」'),
      mean: '10:00 前に着席して準備を済ませます。会議は時間どおりに始まり、時間どおりに終わることが多いです。',
      tr: '5〜10 分前に到着します（オンラインなら 1 分前に参加）。遅れそうなときは事前に連絡します。', line: ['# Punctuality', '- Ready 5–10'] },
    { k: 'nomikai', sit: 'プロジェクトの長い 1 週間が終わって…',
      said: jp('今夜、飲み会どうですか?', 'kon’ya, nomikai dō desu ka?', '「今夜、飲み会どうですか？」'),
      mean: '参加は任意ですが、気軽に話して信頼を築く大切な機会です。',
      tr: 'ときどき参加しましょう。ソフトドリンクでも大丈夫です。「乾杯！」まで待ちます。断るときは「残念ですが、今日は…」。', line: ['# 飲み会', '- Optional but valued'] }
  ];
  var WT_TIPS = [
    '会議のたびに、決定事項を文書でまとめる',
    '明確でシンプルな英語を使い、図や例を添える',
    '懸念はまず 1 対 1 で伝え、皆の前では言わない',
    'オープンな質問をする：「この件で気になる点は何ですか？」',
    '大事なフレーズをいくつか覚える。その努力は相手に伝わる',
    '焦らない：信頼は数日ではなく数か月かけて育つ'
  ];
  var WT_ALL = ['m4-sit', 'm4-ito', 'm4-said', 'm4-mean', 'm4-try', 'm4-tl', 'm4-clk', 'm4-tal', 'm4-tips', 'm4-moral'];
  var wtTally = function (a, k) {
    WT.forEach(function (w, j) { a.rm('m4-y' + j, 'jc4-on jc4-now'); if (j <= k) a.add('m4-y' + j, 'jc4-on'); if (j === k) a.add('m4-y' + j, 'jc4-now'); });
  };
  var wtShow = function (a, k) {
    var w = WT[k];
    a.text('m4-sit', '<b>状況</b> · ' + w.sit);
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
    level: 'pro', id: 'working-with-japanese-teams', title: '日本のチームとうまく働く', pillar: 'チームワーク', file: 'team-tips.md',
    tag: '沈黙、「検討します」、時間のかかる合意形成など、よくある<b>誤解</b>と、その代わりにすべきこと。',
    code: wtCode.join('\n'),
    html: svg(
      wire('m4-a1', 'M 266 150 L 288 150', {}) +
      wire('m4-a2', 'M 516 150 L 538 150', {})) +
      I('m4-sit', 30, 14, '', { w: 650, cls: 'jc4-sit hidden' }) +
      I('m4-said', 30, 70, '', { w: 232, cls: 'jc4-bub jc4-bl purple hidden' }) +
      fig('m4-ito', 50, 192, 'Ito', 'colleague', 'purple') +
      I('m4-mean', 292, 70, '<div class="hd">よくある意味</div><div class="jc4-p" id="m4-mn"></div>', { w: 222, h: 150, cls: 'card amber hidden' }) +
      I('m4-try', 542, 70, '<div class="hd">こうしてみよう</div><div class="jc4-p" id="m4-tr"></div>', { w: 228, h: 150, cls: 'card green hidden' }) +
      I('m4-tl', 292, 236, '<div class="jc4-cap">イメージ · 完了までの週数</div>' + WT_TL.map(function (r, i) {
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
      I('m4-tips', 60, 64, '<div class="hd">外国籍の同僚のための実践的なヒント</div><div class="jc4-tips">' +
        WT_TIPS.map(function (t, k) { return '<div class="jc4-li"><b>' + (k + 1) + '</b> ' + t + '</div>'; }).join('') + '</div>', { w: 680, cls: 'card blue hidden' }) +
      moral('m4-moral', '推測しない。やんわり尋ね、文書で確認し、合意形成に時間をかける'),
    steps: [
      wtStep(0, '<b>沈黙は同意ではありません。</b>直接尋ね、個別に、または文書でフォローします。'),
      wtStep(1, '<b>検討します</b>は丁寧な「いいえ」であることが多いです。次のステップについて尋ねましょう。'),
      wtStep(2, '<b>ちょっと難しい</b>は、たいてい「いいえ」の意味です。押すのではなく、別の案を探しましょう。'),
      wtStep(3, '<b>合意形成には時間がかかります</b>。決めるのは遅くても、後の手戻りは少なくなります。'),
      wtStep(4, '<b>品質と細部</b>が大切です。誤字ひとつで、思った以上に信頼を損なうことがあります。'),
      wtStep(5, '<b>時間厳守</b>：「10:00」は 10:00 に準備が整っているという意味なので、少し早めに到着します。'),
      wtStep(6, '<b>飲み会</b>は任意ですが大切にされています。ときどき参加しましょう。ソフトドリンクでも大丈夫です。'),
      { line: wtAt('- Summarise', '- Clear, simple', '- Learn a few'), say: '外国籍の同僚が信頼を築くのに役立つ、実践的な習慣です。', run: function (a) {
        wtTally(a, WT.length - 1);
        a.rm('m4-a1 m4-a2', 'drawn');
        paint(a, WT_ALL, 'm4-tips m4-tal');
      }, wait: 4200 },
      { say: '迷ったら、<b>やんわり尋ねて、文書で確認</b>しましょう。', run: function (a) {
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
        ['名刺交換 meishi koukan', '初対面での名刺のやり取り。多くの人は、ほかの話をする前にまず名刺を交換します'],
        ['順序', '通常は訪問側が先に差し出します。複数人で会う場合は、最も役職の高い人同士から交換します'],
        ['名刺入れ meishi-ire', '名刺入れ。名刺はここから差し出し、受け取った名刺はこの上に載せます'],
        ['上座 kamiza / 下座 shimoza', '上座（ドアから遠い席）と下座（ドアに近い席）。タクシー、エレベーター、レストランでも同じ考え方です'],
        ['自分の側には「さん」なし', '取引先に自社の同僚を紹介するときは、名前だけを使います：「部長のキムです」']
      ],
      pitfalls: [
        '名刺を片手で渡す、または文字を自分に向けたまま渡す。',
        '相手の目の前で、その人の名刺に日付やメモを書き込む。',
        '受け入れ側に席を案内される前に座ってしまう。',
        '名刺を切らす。必要だと思う以上の枚数を持参しましょう。',
        '取引先と話すときに、自社の上司を「キムさん」と呼ぶ。'
      ],
      uses: [
        'お客様のオフィスへの初めての営業訪問。',
        '展示会や合同キックオフでパートナー企業と会う場面。',
        'オンラインでの初対面：多くの人はやはり「はじめまして」と言い、名前をはっきり表示し、後から連絡先をメールで送ります。'
      ],
      interview: [
        { q: '双方から 2 人ずつが会います。最初に名刺を交換するのは誰ですか？', a: '最も役職の高い人同士が先で、次に若手です。通常は訪問側が先に差し出し、各自が相手の名刺より少し低く自分の名刺を持ちます。' },
        { q: '打ち合わせ中、受け取った名刺はどこに置くべきですか？', a: '自分の前の机の上に、相手の座席と同じ順に並べ、最も役職の高い人の名刺は名刺入れの上に置きます。最後にしまいます。' }
      ]
    },

    'horenso-nemawashi': {
      facts: [
        ['報連相 ho-ren-so', '報告・連絡・相談の頭文字。野菜の「ほうれん草」と同じ響きです'],
        ['報告', '進捗と結果、特に悪い知らせを、できるだけ早く伝えること'],
        ['根回し nemawashi', 'もとは園芸の言葉で、木を移す前に根の周りを掘ること。決定の前に、非公式に一人ずつ合意を得ることを指します'],
        ['稟議 ringi', '承認のために回覧される書面の提案（稟議書）。各承認者がはんこを押すか、オンラインで承認します'],
        ['会議', '多くの企業では、会議は事前にほぼ決まった内容を確認・共有する場です']
      ],
      pitfalls: [
        '何週間も黙って作業し、締め切りになって初めて報告する。',
        'まったく新しい提案を大きな会議に持ち込み、その場での決定を期待する。',
        '根回しで関係者を飛ばす。後で稟議を止められるおそれがあります。',
        '根回しを「政治」と見なす。実際は主に敬意を示し、人前での対立を避けるためのものです。'
      ],
      uses: [
        '問題がなくても、毎日または毎週、上司に短く報告する。',
        '新しいツールを提案する前に、影響を受ける各チームのリーダーと会い、その懸念に合わせて計画を調整する。',
        '承認者はあなたのいない場で読むため、費用・リスク・代替案を盛り込んだ稟議書を準備する。'
      ],
      interview: [
        { q: 'プロジェクトが 1 週間遅れそうです。上司にはいつ伝えますか？', a: '今すぐ、わかった時点で伝えます。原因・新しい見通し・選択肢を簡潔に報告し、どの選択肢にするかを相談します。' },
        { q: '日本の企業で提案を承認してもらうには、どうしますか？', a: '誰の合意が必要かを把握し、一人ずつ非公式に会って（根回し）、懸念に合わせて計画を調整します。そのうえで稟議を提出し、会議で確認します。' }
      ]
    },

    'email-phone': {
      facts: [
        ['様 sama', 'ビジネス文書の標準的な敬称。個人ではなく会社や部署宛てには 御中 onchū を使います'],
        ['お世話になっております', '社外の人向けの決まった書き出し。社内では お疲れ様です otsukaresama desu を使う人が多いです'],
        ['よろしくお願いいたします', '最も一般的な結び。いたします は します の謙譲表現です'],
        ['電話の第一声', '会社名で応答します：はい、〇〇でございます。もしもし は私用の電話で使います'],
        ['復唱 fukushou', '名前・数字・日付・時刻を繰り返して確認すること']
      ],
      pitfalls: [
        '新しいお客様へのメールを「Hi Tanaka」で始める。相手が崩すまでは、型どおりの形式を使いましょう。',
        '取引先と話すときに、自社の同僚に「さん」を付ける（佐藤さんは… ✗ / 佐藤は… ✓）。',
        '日付を曜日なしで書く、または読み違えやすい形式で書く（01/02 は 1 月 2 日？ 2 月 1 日？）。',
        '長々と続く文章。多くの読み手は、短い行とわかりやすい見出しを好みます。'
      ],
      uses: [
        '会議資料を送り、次回の日程を確認する。',
        '同僚の不在時に伝言を受ける：名前、会社名、電話番号、用件を復唱する。',
        '日本語のメールに英語で返信する：丁寧な型（あいさつ、お礼、結び）は保つ。'
      ],
      interview: [
        { q: 'お客様から電話があり、外出中の上司の佐藤を呼んでほしいと言われました。何と言いますか？', a: '「申し訳ございません、佐藤はただいま席を外しております。」— 佐藤に「さん」は付けません。そのうえで伝言を預かると申し出て、内容を復唱します。' },
        { q: '標準的な日本のビジネスメールは、どのような要素で構成されますか？', a: '様を付けた宛名、書き出し（いつもお世話になっております）、名乗り、本文（用件を先に）、結び（よろしくお願いいたします）、署名です。' }
      ]
    },

    'working-with-japanese-teams': {
      facts: [
        ['ハイコンテクスト', '多くの意味が文脈や口調、言葉にされない部分で伝わります。空気を読むことが大切です'],
        ['検討します', '本当に「考えてみます」の場合もありますが、柔らかな断りであることが多いです'],
        ['合意型', '決定には通常、多くの人の合意が必要です。いったん合意すると、実行は速く徹底していることが多いです'],
        ['飲み会 nomikai', '仕事後の飲み会。多くの職場では参加は任意で、お酒を飲む必要もありません'],
        ['多様性', '会社・世代・個人によって大きく異なります。ルールではなく傾向として捉えましょう']
      ],
      pitfalls: [
        '沈黙やうなずき（「はい」）を完全な同意と受け取る。「はい」は多くの場合「聞いています」という意味にすぎません。',
        '皆の前で、はい・いいえの答えを迫る。',
        '決定が遅いのは関心が低いからだと思い込む。',
        '日本人の同僚を皆同じように扱う。一人ひとりの好みを尋ねましょう。'
      ],
      uses: [
        '会議の後、決定事項・担当者・期日をまとめた文書を送り、訂正があれば知らせてもらう。',
        '大きな会議の前に、質問を準備できるよう資料を数日前に共有する。',
        '1 対 1 では「賛成ですか？」ではなく「どんな懸念がありますか？」と尋ねる。'
      ],
      interview: [
        { q: 'アイデアを提案したところ、お客様に「検討します」と言われました。次はどうしますか？', a: 'お礼を述べたうえで、判断に役立つ情報は何か、いつフォローできるかを尋ねます。柔らかな断りのサインにも注意します。' },
        { q: '反対意見を求めても、チームが黙ったままです。どうしますか？', a: '同意とは受け取りません。特定の人に尋ね、1 対 1 やチャットでフォローし、期日を決めてコメントを求める文書のまとめを送ります。' }
      ]
    }
  });
})();
