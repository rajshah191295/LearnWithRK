/* Japanese Job Hunting track: Foundations lessons (level 'core'): the job hunting map, reading a job
 * posting (求人票), the 履歴書 form, and writing 学歴・職歴.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; each step highlights note lines found by a
 * Japanese key (at(), which throws if a line is missing, so translations stay aligned).
 * Every step paints its full end state (paint() shows exactly the listed items), so jumping lands on the
 * same picture as playback. Every class and id starts with jjh- (CSS: core.css holds the shared styles).
 * This file also defines window.JJH, the small helper set the other three level files reuse.
 * All Japanese sentences are original. All people, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item;
  var J = window.JJH = window.JJH || {};
  J.I = I;
  J.TONES = 'gray blue green red amber purple';
  J.tone = function (a, ids, t) { a.rm(ids, J.TONES); if (t) a.add(ids, t); };
  J.check = function (ok, msg) { if (!ok) throw new Error('jp-job-hunting: ' + msg); };
  J.finder = function (lines, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error('jp-job-hunting ' + name + ': note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out;
    };
  };
  J.paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };
  J.jp = function (j, r, e) {
    return '<span class="jjh-jp">' + j + '</span>' + (r ? '<span class="jjh-ro">' + r + '</span>' : '') + (e ? '<span class="jjh-en">' + e + '</span>' : '');
  };
  J.moral = function (id, text) { return I(id, 0, 400, '<span>' + text + '</span>', { w: 800, cls: 'moral jjh-top hidden' }); };
  J.FIG = '<svg class="jjh-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="jjh-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<circle class="jjh-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="jjh-eye" cx="27" cy="18.5" r="1.8"/><circle class="jjh-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="jjh-mo jjh-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="jjh-mo jjh-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="jjh-mo jjh-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  J.fig = function (id, x, y, name, role, t) {
    return I(id, x, y, J.FIG + '<b>' + name + '</b><small>' + (role || '') + '</small>', { w: 120, cls: 'jjh-fig ' + (t || 'gray') + ' hidden' });
  };
  J.mood = function (a, id, m) { a.rm(id, 'jjh-hap jjh-sad'); if (m) a.add(id, 'jjh-' + m); };
  J.bow = function (a, id, b) { if (b) a.add(id, 'jjh-bow'); else a.rm(id, 'jjh-bow'); };
  J.bub = function (id, x, y, w, tail, t) { return I(id, x, y, '', { w: w, cls: 'jjh-bub jjh-' + tail + ' ' + (t || 'gray') + ' hidden' }); };
  /* highlight exactly the listed sub-elements (by index) of a group p0..pn */
  J.hl = function (a, prefix, n, on, cls) {
    cls = cls || 'jjh-on';
    for (var k = 0; k < n; k++) { if (on.indexOf(k) >= 0) a.add(prefix + k, cls); else a.rm(prefix + k, cls); }
  };
  J.f = function (s) { var args = arguments; return s.replace(/\{(\d)\}/g, function (m, i) { return args[+i + 1]; }); };
  J.yen = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };

  var jp = J.jp, paint = J.paint, check = J.check, hl = J.hl;
  var S = [];

  /* ======================= 1. The job hunting map ======================= */
  var maCode = [
    '# 就職・転職 · two roads into a job',
    '新卒 shinsotsu · new graduates, hired as one group',
    '日程 · 新卒: info from March, selection from June, offers from 1 October',
    '中途 chūto · mid-career, hired any month for one role',
    '',
    '# 選考 · the selection steps',
    '応募 → 書類選考 · apply, then document screening',
    '面接 · interviews, often 2–3 rounds',
    '内定 → 入社 · the offer, then your first day',
    '',
    '# 数字 · one role at fictional Harukaze Giken',
    '120 応募 → 30 書類通過 → 12 一次 → 5 最終 → 2 内定',
    '',
    '# まとめ · takeaway',
    '▸ 書類 opens the door, 面接 decides, 内定 comes in writing'
  ];
  var maAt = J.finder(maCode, 'jjh-map');
  /* [Japanese, reading, English, count] */
  var MA_F = [
    ['応募', 'ōbo', 'applied', 120],
    ['書類通過', 'shorui tsūka', 'passed documents', 30],
    ['一次面接', 'ichiji mensetsu', '1st interview', 12],
    ['最終面接', 'saishū mensetsu', 'final interview', 5],
    ['内定', 'naitei', 'offer', 2]
  ];
  check(MA_F.map(function (f) { return f[3]; }).join(',') === '120,30,12,5,2', 'map funnel data');
  var MA_RATE = MA_F.map(function (f, k) { return k ? Math.round(f[3] / MA_F[k - 1][3] * 100) : 100; });
  check(MA_RATE.join(',') === '100,25,40,42,40', 'map funnel rates');
  var MA_P = [
    ['応募', 'ōbo', 'apply'], ['書類選考', 'shorui senkō', 'documents'], ['面接', 'mensetsu', 'interviews'],
    ['内定', 'naitei', 'offer'], ['入社', 'nyūsha', 'join']
  ];
  var MA_ALL = ['jjh-ma-c0', 'jjh-ma-c1', 'jjh-ma-pp', 'jjh-ma-dt', 'jjh-ma-fn', 'jjh-ma-moral'];
  var maRoads = function (a, act) {
    a.rm('jjh-ma-c0 jjh-ma-c1', 'jjh-dim');
    if (act === 0) a.add('jjh-ma-c1', 'jjh-dim');
    if (act === 1) a.add('jjh-ma-c0', 'jjh-dim');
    a.text('jjh-ma-c0x', act === 0 ? '<div class="jjh-li">3月 · company info sessions open</div><div class="jjh-li">6月 · selection starts</div><div class="jjh-li">10月1日 · formal offers · start next April</div>' : '<div class="jjh-li">Final-year students and recent graduates</div>');
    a.text('jjh-ma-c1x', act === 1 ? '<div class="jjh-li">Open roles all year · one job, one team</div><div class="jjh-li">即戦力 sokusenryoku · can contribute soon</div><div class="jjh-li">Your 職務経歴書 (career record) is the key document</div>' : '<div class="jjh-li">People who already have work experience</div>');
  };
  var maBars = function (a, rates) {
    MA_F.forEach(function (f, k) {
      a.css('jjh-ma-b' + k, 'width', (f[3] / MA_F[0][3] * 100) + '%');
      a.text('jjh-ma-r' + k, rates && k ? '→ ' + MA_RATE[k] + '%' : '');
    });
    a.rm('jjh-ma-w1', 'jjh-on'); if (rates) a.add('jjh-ma-w1', 'jjh-on');
  };
  S.push({
    level: 'core', id: 'jjh-map', title: 'The Job Hunting Map', pillar: 'Basics', file: 'job-hunting-map.md',
    tag: 'Two roads (<b>新卒</b> and <b>中途</b>) and one set of steps: apply, documents, interviews, offer, first day.',
    code: maCode.join('\n'),
    html:
      I('jjh-ma-c0', 20, 16, '<div class="hd">新卒 · new graduates</div>' + jp('新卒採用', 'shinsotsu saiyō', 'hiring a whole year group at once') + '<div id="jjh-ma-c0x"></div>', { w: 370, cls: 'card blue hidden' }) +
      I('jjh-ma-c1', 410, 16, '<div class="hd">中途 · mid-career</div>' + jp('中途採用', 'chūto saiyō', 'hiring for one open role') + '<div id="jjh-ma-c1x"></div>', { w: 370, cls: 'card purple hidden' }) +
      I('jjh-ma-pp', 20, 196, '<div class="jjh-pipe">' + MA_P.map(function (p, k) {
        return (k ? '<span class="jjh-pa">→</span>' : '') + '<div class="jjh-pb" id="jjh-ma-p' + k + '">' + jp(p[0], p[1], p[2]) + '</div>';
      }).join('') + '</div>', { w: 760, cls: 'hidden' }) +
      I('jjh-ma-dt', 20, 290, '', { w: 760, cls: 'card amber hidden' }) +
      I('jjh-ma-fn', 20, 16, '<div class="hd">one role at Harukaze Giken (fictional) · 120 applicants</div>' + MA_F.map(function (f, k) {
        return '<div class="jjh-brow jjh-li" id="jjh-ma-w' + k + '"><b>' + f[0] + ' <span class="jjh-sm">' + f[2] + '</span></b>' +
          '<div class="jjh-bar blue"><i id="jjh-ma-b' + k + '"></i><span>' + f[3] + ' <em id="jjh-ma-r' + k + '"></em></span></div></div>';
      }).join(''), { w: 760, cls: 'card gray hidden' }) +
      J.moral('jjh-ma-moral', 'Documents open the door, interviews decide, and the offer comes in writing'),
    steps: [
      { line: maAt('# 就職・転職', '新卒 ', '中途'), say: 'Japan has <b>two roads</b> into a job: <b>新卒</b> (shinsotsu) for new graduates and <b>中途</b> (chūto) for people who already work.', run: function (a) {
        maRoads(a, -1); paint(a, MA_ALL, 'jjh-ma-c0 jjh-ma-c1');
      }, wait: 3600 },
      { line: maAt('新卒 ', '日程'), say: 'New graduates are hired <b>as one group</b> and start together in <b>April</b>. Official guidance: info from March, selection from June, offers from 1 October.', run: function (a) {
        maRoads(a, 0); paint(a, MA_ALL, 'jjh-ma-c0 jjh-ma-c1'); a.flash('jjh-ma-c0');
      }, wait: 4200 },
      { line: maAt('中途'), say: 'Mid-career hiring fills <b>one role</b> at any time of year. Companies look for <b>即戦力</b> (sokusenryoku): someone who can contribute soon.', run: function (a) {
        maRoads(a, 1); paint(a, MA_ALL, 'jjh-ma-c0 jjh-ma-c1'); a.flash('jjh-ma-c1');
      }, wait: 4000 },
      { line: maAt('# 選考', '応募 →'), say: 'Both roads pass the same <b>steps</b>. You apply, then your documents are screened: <b>書類選考</b> (shorui senkō).', run: function (a) {
        maRoads(a, -1); hl(a, 'jjh-ma-p', 5, [0, 1]);
        a.text('jjh-ma-dt', '<div class="hd">書類 · the two documents</div>' + jp('履歴書 ＋ 職務経歴書', 'rirekisho + shokumu keirekisho', 'the standard form + your career record'));
        paint(a, MA_ALL, 'jjh-ma-c0 jjh-ma-c1 jjh-ma-pp jjh-ma-dt');
      }, wait: 3800 },
      { line: maAt('面接 ·'), say: 'Pass the documents and you meet the company in <b>2–3 interview rounds</b>, often team first and executives last.', run: function (a) {
        maRoads(a, -1); hl(a, 'jjh-ma-p', 5, [2]);
        a.text('jjh-ma-dt', '<div class="hd">面接 · interview rounds</div><div class="row"><span class="chip">一次 · HR or team</span><span class="chip">二次 · manager</span><span class="chip">最終 · executive</span></div>');
        paint(a, MA_ALL, 'jjh-ma-c0 jjh-ma-c1 jjh-ma-pp jjh-ma-dt');
      }, wait: 3800 },
      { line: maAt('内定 →'), say: 'The offer is <b>内定</b> (naitei), with written terms. New graduates often hear an informal <b>内々定</b> (nainaitei) before 1 October.', run: function (a) {
        maRoads(a, -1); hl(a, 'jjh-ma-p', 5, [3, 4]);
        a.text('jjh-ma-dt', '<div class="hd">内定 → 入社 · offer to first day</div>' + jp('内定承諾書にサインして、入社日を決めます。', 'naitei shōdakusho ni sain shite, nyūsha-bi o kimemasu', '“You sign the acceptance form and set your start date.”'));
        paint(a, MA_ALL, 'jjh-ma-c0 jjh-ma-c1 jjh-ma-pp jjh-ma-dt');
      }, wait: 4000 },
      { line: maAt('# 数字', '120'), say: J.f('At fictional Harukaze Giken, <b>{0}</b> people applied for one role and <b>{1}</b> got an offer.', MA_F[0][3], MA_F[4][3]), run: function (a) {
        paint(a, MA_ALL, 'jjh-ma-fn'); maBars(a, false);
      }, wait: 4000 },
      { line: maAt('120'), say: J.f('The biggest drop is the <b>document</b> step: only {0} of {1} passed ({2}%). That is why most of this track is about documents.', MA_F[1][3], MA_F[0][3], MA_RATE[1]), run: function (a) {
        paint(a, MA_ALL, 'jjh-ma-fn'); maBars(a, true);
      }, wait: 4200 },
      { line: maAt('# まとめ', '▸'), say: 'So: <b>documents</b> open the door, <b>interviews</b> decide, and the offer always comes <b>in writing</b>.', run: function (a) {
        paint(a, MA_ALL, 'jjh-ma-fn jjh-ma-moral'); maBars(a, true);
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Reading a job posting ======================= */
  var poCode = [
    '# 求人票 kyūjinhyō · the job posting',
    '職種 · job title / 仕事内容 · what you will do',
    '応募資格 · requirements: 必須 must / 歓迎 nice to have',
    '雇用形態 · 正社員 regular / 契約社員 fixed-term / 派遣 agency',
    '給与 · 年収 450万〜650万円 · 万 = 10,000',
    '勤務地・勤務時間 · place and hours',
    '完全週休2日制 · 2 days off EVERY week',
    '週休2日制 · 2 days off in at least one week a month',
    '福利厚生 · benefits: 社会保険, 交通費',
    '',
    '# まとめ · takeaway',
    '▸ 必須 decides if you apply; 歓迎 is a bonus'
  ];
  var poAt = J.finder(poCode, 'jjh-posting');
  /* posting rows: [label, value] */
  var PO_R = [
    ['職種', 'バックエンドエンジニア'],
    ['仕事内容', '旅行予約システムの開発・運用'],
    ['応募資格', '【必須】Java 実務3年以上 ／ 日本語 N2 以上<br>【歓迎】AWS の経験'],
    ['雇用形態', '正社員（試用期間3か月）'],
    ['給与', '年収 450万〜650万円'],
    ['勤務地', '東京都港区（リモート週2日可）'],
    ['休日', '完全週休2日制（土日）・祝日'],
    ['福利厚生', '社会保険完備・交通費支給']
  ];
  var PO_LO = 450, PO_HI = 650;
  check(PO_R[4][1].indexOf(PO_LO + '万〜' + PO_HI + '万') >= 0, 'posting salary');
  /* calendar: 4 weeks x Mon..Sun, 1 = day off */
  var PO_CAL = [
    [[0, 0, 0, 0, 0, 1, 1], [0, 0, 0, 0, 0, 1, 1], [0, 0, 0, 0, 0, 1, 1], [0, 0, 0, 0, 0, 1, 1]],
    [[0, 0, 0, 0, 0, 1, 1], [0, 0, 0, 0, 0, 0, 1], [0, 0, 0, 0, 0, 0, 1], [0, 0, 0, 0, 0, 0, 1]]
  ];
  var poOff = PO_CAL.map(function (c) { return c.reduce(function (s, w) { return s + w.reduce(function (x, d) { return x + d; }, 0); }, 0); });
  check(poOff[0] === 8 && poOff[1] === 5, 'posting calendar');
  /* candidate check: [requirement, kind, met] */
  var PO_CK = [['Java 3+ years', '必須', 1], ['Japanese N2+', '必須', 1], ['AWS experience', '歓迎', 0]];
  var poMust = PO_CK.filter(function (c) { return c[1] === '必須'; });
  var poMet = poMust.filter(function (c) { return c[2]; }).length;
  check(poMust.length === 2 && poMet === 2, 'posting check');
  var PO_ALL = ['jjh-po-pa', 'jjh-po-ex', 'jjh-po-cl', 'jjh-po-moral'];
  var poCk = function (decide) {
    return '<div class="hd">Anna (fictional) · 7 years of Java, N2</div>' + PO_CK.map(function (c) {
      return '<div class="jjh-li ' + (c[2] ? 'jjh-yes' : 'jjh-no') + '">' + (c[2] ? '✓ ' : '✗ ') + c[0] + ' <span class="jjh-sm">' + c[1] + '</span></div>';
    }).join('') + (decide ? '<div class="jjh-li jjh-yes"><b>必須 ' + poMet + '/' + poMust.length + ' met → apply</b></div>' : '');
  };
  var calHtml = PO_CAL.map(function (c, ci) {
    return '<div class="jjh-cal-wrap"><div class="hd">' + (ci ? '週休2日制 · ' + poOff[1] + ' days off' : '完全週休2日制 · ' + poOff[0] + ' days off') + '</div><div class="jjh-cal"><i></i>' +
      ['月', '火', '水', '木', '金', '土', '日'].map(function (d) { return '<i>' + d + '</i>'; }).join('') +
      c.map(function (w, wi) {
        return '<i>W' + (wi + 1) + '</i>' + w.map(function (d) { return '<span class="jjh-d' + (d ? ' jjh-off' : '') + '"></span>'; }).join('');
      }).join('') + '</div></div>';
  }).join('');
  S.push({
    level: 'core', id: 'jjh-posting', title: 'Reading a Job Posting', pillar: 'Basics', file: 'kyujinhyo.md',
    tag: 'A <b>求人票</b> (kyūjinhyō) always has the same blocks: know which ones decide if you apply.',
    code: poCode.join('\n'),
    html:
      I('jjh-po-pa', 20, 14, '<div class="jjh-ttl">求人票</div>' + PO_R.map(function (r, k) {
        return '<div class="jjh-fr" id="jjh-po-r' + k + '"><i>' + r[0] + '</i><span>' + r[1] + '</span></div>';
      }).join('') + '<div class="jjh-sm" style="text-align:right;margin-top:4px">株式会社ハルカゼ技研 (fictional)</div>', { w: 420, cls: 'jjh-paper hidden' }) +
      I('jjh-po-ex', 460, 14, '', { w: 320, cls: 'card blue hidden' }) +
      I('jjh-po-cl', 460, 14, calHtml, { w: 320, cls: 'card green hidden' }) +
      J.moral('jjh-po-moral', 'Meet every 必須 item, then apply: 歓迎 items are a bonus'),
    steps: [
      { line: poAt('# 求人票'), say: 'A <b>求人票</b> (kyūjinhyō, job posting) lists the same blocks every time, so you can scan it in a minute.', run: function (a) {
        hl(a, 'jjh-po-r', 8, []);
        a.text('jjh-po-ex', '<div class="hd">how to read it</div><div class="jjh-li">1 · Can I do this job? → 職種, 仕事内容</div><div class="jjh-li">2 · Can I apply? → 応募資格</div><div class="jjh-li">3 · Do the terms fit? → 給与, 休日, 勤務地</div>');
        paint(a, PO_ALL, 'jjh-po-pa jjh-po-ex');
      }, wait: 3800 },
      { line: poAt('職種'), say: 'Start with <b>職種</b> (the job title) and <b>仕事内容</b> (the work itself). The title alone can hide very different jobs.', run: function (a) {
        hl(a, 'jjh-po-r', 8, [0, 1]);
        a.text('jjh-po-ex', '<div class="hd">職種 ・ 仕事内容</div>' + jp('旅行予約システムの開発・運用', 'ryokō yoyaku shisutemu no kaihatsu・un’yō', '“Building and running a travel booking system”') + '<div class="jjh-li">開発 = build · 運用 = run and maintain</div>');
        paint(a, PO_ALL, 'jjh-po-pa jjh-po-ex');
      }, wait: 3800 },
      { line: poAt('応募資格'), say: '<b>応募資格</b> splits into <b>必須</b> (hissu, must have) and <b>歓迎</b> (kangei, welcome). Check yourself against each line.', run: function (a) {
        hl(a, 'jjh-po-r', 8, [2]);
        a.text('jjh-po-ex', poCk(false));
        paint(a, PO_ALL, 'jjh-po-pa jjh-po-ex');
      }, wait: 4000 },
      { line: poAt('応募資格', '▸'), say: 'Anna meets <b>both 必須</b> items and misses one 歓迎 item. That is enough: <b>apply</b>.', run: function (a) {
        hl(a, 'jjh-po-r', 8, [2]);
        a.text('jjh-po-ex', poCk(true));
        paint(a, PO_ALL, 'jjh-po-pa jjh-po-ex');
      }, wait: 3800 },
      { line: poAt('雇用形態'), say: '<b>雇用形態</b> is the contract type: <b>正社員</b> (regular, no end date), <b>契約社員</b> (fixed term) or <b>派遣</b> (sent by an agency).', run: function (a) {
        hl(a, 'jjh-po-r', 8, [3]);
        a.text('jjh-po-ex', '<div class="hd">雇用形態 · contract type</div><div class="jjh-li jjh-yes">正社員 seishain · regular, no end date</div><div class="jjh-li">契約社員 keiyaku shain · fixed-term contract</div><div class="jjh-li">派遣 haken · employed by an agency, works at the client</div><div class="jjh-li">試用期間 · probation period</div>');
        paint(a, PO_ALL, 'jjh-po-pa jjh-po-ex');
      }, wait: 4000 },
      { line: poAt('給与'), say: J.f('Pay is often a yearly range in <b>万</b> (man = 10,000): 年収 {0}万〜{1}万円 means {2}–{3} yen a year.', PO_LO, PO_HI, J.yen(PO_LO * 10000), J.yen(PO_HI * 10000)), run: function (a) {
        hl(a, 'jjh-po-r', 8, [4]);
        a.text('jjh-po-ex', '<div class="hd">給与 · read 万 as × 10,000</div><div class="jjh-li"><b>' + PO_LO + '万円</b> = ' + PO_LO + ' × 10,000 = <b>' + J.yen(PO_LO * 10000) + ' yen</b></div><div class="jjh-li"><b>' + PO_HI + '万円</b> = ' + PO_HI + ' × 10,000 = <b>' + J.yen(PO_HI * 10000) + ' yen</b></div><div class="jjh-li">年収 = yearly pay before tax, bonus usually included</div>');
        paint(a, PO_ALL, 'jjh-po-pa jjh-po-ex');
      }, wait: 4200 },
      { line: poAt('完全週休2日制', '週休2日制 ·'), say: 'Watch one word: <b>完全</b>週休2日制 means two days off <b>every</b> week; 週休2日制 only promises it in some weeks.', run: function (a) {
        hl(a, 'jjh-po-r', 8, [6]);
        paint(a, PO_ALL, 'jjh-po-pa jjh-po-cl');
      }, wait: 4400 },
      { line: poAt('福利厚生'), say: '<b>福利厚生</b> lists benefits: 社会保険 (health insurance and pension) and 交通費 (commuting costs) are the usual basics.', run: function (a) {
        hl(a, 'jjh-po-r', 8, [7]);
        a.text('jjh-po-ex', '<div class="hd">福利厚生 · benefits</div><div class="jjh-li">社会保険完備 · health insurance and pension in place</div><div class="jjh-li">交通費支給 · commuting costs paid</div><div class="jjh-li">リモート可 · remote work allowed</div>');
        paint(a, PO_ALL, 'jjh-po-pa jjh-po-ex');
      }, wait: 3800 },
      { line: poAt('# まとめ', '▸'), say: 'So: check <b>必須</b> first and apply if you meet it. Then read pay, days off and place with care.', run: function (a) {
        hl(a, 'jjh-po-r', 8, [2]);
        a.text('jjh-po-ex', poCk(true));
        paint(a, PO_ALL, 'jjh-po-pa jjh-po-ex jjh-po-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. The 履歴書 form ======================= */
  var riCode = [
    '# 履歴書 rirekisho · the fixed-format résumé',
    '日付 · the day you send or bring it',
    '氏名・ふりがな · your name with its reading',
    '生年月日 · birth date and age (満 = full years)',
    '住所・連絡先 · address, phone, email',
    '写真 · 3 × 4 cm, recent, plain background',
    '学歴・職歴 · education and work history (next lesson)',
    '免許・資格 · official name + month you got it',
    '志望動機 · why this company, short',
    '本人希望記入欄 · 「貴社の規定に従います。」',
    '',
    '# まとめ · takeaway',
    '▸ Complete, neat, every date the same style'
  ];
  var riAt = J.finder(riCode, 'jjh-rirekisho');
  var RI_DOC = [2027, 1, 15], RI_BORN = [1996, 5, 8];
  var riAge = RI_DOC[0] - RI_BORN[0] - ((RI_DOC[1] < RI_BORN[1] || (RI_DOC[1] === RI_BORN[1] && RI_DOC[2] < RI_BORN[2])) ? 1 : 0);
  check(riAge === 30, 'rirekisho age');
  var RI_F = [
    ['日付', RI_DOC[0] + '年' + RI_DOC[1] + '月' + RI_DOC[2] + '日 現在'],
    ['ふりがな<br>氏名', 'りん　あんな<br><b>リン　アンナ</b>'],
    ['生年月日', RI_BORN[0] + '年' + RI_BORN[1] + '月' + RI_BORN[2] + '日生（満' + riAge + '歳）'],
    ['住所', '〒135-0000 東京都江東区○○1-2-3'],
    ['連絡先', '090-0000-0000 ／ anna.lin@example.com'],
    ['学歴・職歴', 'see the next lesson →'],
    ['免許・資格', '2024年2月 日本語能力試験 N2 合格'],
    ['本人希望', '貴社の規定に従います。']
  ];
  var RI_ALL = ['jjh-ri-pa', 'jjh-ri-ph', 'jjh-ri-ex', 'jjh-ri-moral'];
  var riFill = function (a, upto, on) {
    RI_F.forEach(function (f, k) { a.text('jjh-ri-v' + k, k < upto ? f[1] : ''); });
    hl(a, 'jjh-ri-r', RI_F.length, on);
  };
  var riEx = function (a, hd, body) { a.text('jjh-ri-ex', '<div class="hd">' + hd + '</div>' + body); };
  S.push({
    level: 'core', id: 'jjh-rirekisho', title: 'The 履歴書 Form', pillar: 'Documents', file: 'rirekisho.md',
    tag: 'The <b>履歴書</b> (rirekisho) is a fixed form: every applicant fills the same boxes, so it must be <b>complete and neat</b>.',
    code: riCode.join('\n'),
    html:
      I('jjh-ri-pa', 20, 14, '<div class="jjh-ttl">履 歴 書</div>' + RI_F.map(function (f, k) {
        return '<div class="jjh-fr" id="jjh-ri-r' + k + '"><i>' + f[0] + '</i><span id="jjh-ri-v' + k + '"></span></div>';
      }).join(''), { w: 410, cls: 'jjh-paper hidden' }) +
      I('jjh-ri-ph', 440, 14, '<div class="jjh-photo" id="jjh-ri-pp">写真<br>3 × 4 cm</div>', { w: 72, cls: 'hidden' }) +
      I('jjh-ri-ex', 528, 14, '', { w: 252, cls: 'card blue hidden' }) +
      J.moral('jjh-ri-moral', 'Fill every box, keep it neat, and write every date the same way'),
    steps: [
      { line: riAt('# 履歴書'), say: 'The <b>履歴書</b> is a fixed form. Because every applicant fills the <b>same boxes</b>, a reader compares people fast.', run: function (a) {
        riFill(a, 0, []); a.rm('jjh-ri-pp', 'jjh-on');
        riEx(a, 'a fixed form', '<div class="jjh-li">Same boxes for everyone</div><div class="jjh-li">Typed (PC) is widely accepted; send it as a PDF when applying online</div><div class="jjh-li">Paper forms are sold at convenience stores</div>');
        paint(a, RI_ALL, 'jjh-ri-pa jjh-ri-ph jjh-ri-ex');
      }, wait: 3800 },
      { line: riAt('日付', '氏名'), say: 'The <b>date</b> is the day you send or bring it, not the day you wrote it. Your name gets its <b>reading</b> above it.', run: function (a) {
        riFill(a, 2, [0, 1]); a.rm('jjh-ri-pp', 'jjh-on');
        riEx(a, '日付 ・ 氏名', '<div class="jjh-li">〇年〇月〇日 現在 · “as of” that date</div><div class="jjh-li">ふりがな → write the reading in hiragana; フリガナ → in katakana</div><div class="jjh-li">A foreign name is usually written in katakana</div>');
        paint(a, RI_ALL, 'jjh-ri-pa jjh-ri-ph jjh-ri-ex');
      }, wait: 4000 },
      { line: riAt('生年月日'), say: J.f('Write your birth date and your age in <b>満</b> (man, full years) on the form date: Anna is {0}.', riAge), run: function (a) {
        riFill(a, 3, [2]); a.rm('jjh-ri-pp', 'jjh-on');
        riEx(a, '生年月日 · age on the form date', '<div class="jjh-li">born ' + RI_BORN.join('-') + '</div><div class="jjh-li">form date ' + RI_DOC.join('-') + '</div><div class="jjh-li jjh-yes"><b>満' + riAge + '歳</b> · ' + riAge + ' full years</div>');
        paint(a, RI_ALL, 'jjh-ri-pa jjh-ri-ph jjh-ri-ex');
      }, wait: 3800 },
      { line: riAt('住所'), say: 'Give the full <b>address</b> with postcode, a phone you answer and an email you check every day.', run: function (a) {
        riFill(a, 5, [3, 4]); a.rm('jjh-ri-pp', 'jjh-on');
        riEx(a, '住所 ・ 連絡先', '<div class="jjh-li">〒 + postcode, then prefecture → city → street</div><div class="jjh-li">A plain email address, not a nickname</div><div class="jjh-li">Answer unknown numbers while you job hunt</div>');
        paint(a, RI_ALL, 'jjh-ri-pa jjh-ri-ph jjh-ri-ex');
      }, wait: 3800 },
      { line: riAt('写真'), say: 'The <b>photo</b> is 3 × 4 cm, recent, on a plain background, in neat business clothes.', run: function (a) {
        riFill(a, 5, []); a.add('jjh-ri-pp', 'jjh-on');
        riEx(a, '写真 · the photo', '<div class="jjh-li">30 × 40 mm, taken in the last few months</div><div class="jjh-li">Plain background, face forward, no selfie</div><div class="jjh-li">Paper form: write your name on the back</div>');
        paint(a, RI_ALL, 'jjh-ri-pa jjh-ri-ph jjh-ri-ex');
      }, wait: 3800 },
      { line: riAt('学歴・職歴'), say: 'The biggest box is <b>学歴・職歴</b>, your education and work history. It has its own rules, so it gets the next lesson.', run: function (a) {
        riFill(a, 6, [5]); a.rm('jjh-ri-pp', 'jjh-on');
        riEx(a, '学歴・職歴', '<div class="jjh-li">One line per event, oldest first</div><div class="jjh-li">→ lesson “Writing 学歴・職歴”</div>');
        paint(a, RI_ALL, 'jjh-ri-pa jjh-ri-ph jjh-ri-ex');
      }, wait: 3600 },
      { line: riAt('免許・資格'), say: 'For <b>licences and certificates</b>, use the official name and the month you got it: 日本語能力試験 N2 合格, not just “N2”.', run: function (a) {
        riFill(a, 7, [6]); a.rm('jjh-ri-pp', 'jjh-on');
        riEx(a, '免許・資格', '<div class="jjh-li jjh-no">✗ N2</div><div class="jjh-li jjh-yes">✓ 2024年2月 日本語能力試験 N2 合格</div><div class="jjh-li">Driving licence: 普通自動車第一種運転免許 取得</div>');
        paint(a, RI_ALL, 'jjh-ri-pa jjh-ri-ph jjh-ri-ex');
      }, wait: 4000 },
      { line: riAt('志望動機', '本人希望記入欄'), say: 'In <b>本人希望記入欄</b> (your requests) most people write 「貴社の規定に従います。」: “I follow your company’s rules.”', run: function (a) {
        riFill(a, 8, [7]); a.rm('jjh-ri-pp', 'jjh-on');
        riEx(a, '本人希望記入欄 · your requests', jp('貴社の規定に従います。', 'kisha no kitei ni shitagaimasu', '“I will follow your company’s rules.”') + '<div class="jjh-li">Only add a real condition, e.g. a fixed work place</div>');
        paint(a, RI_ALL, 'jjh-ri-pa jjh-ri-ph jjh-ri-ex');
      }, wait: 4000 },
      { line: riAt('# まとめ', '▸'), say: 'So: fill <b>every box</b>, keep it neat, and write every date in <b>the same style</b>. It is your first impression.', run: function (a) {
        riFill(a, 8, []); a.add('jjh-ri-pp', 'jjh-on');
        riEx(a, 'checklist', '<div class="jjh-li jjh-yes">✓ no empty box</div><div class="jjh-li jjh-yes">✓ dates in one style</div><div class="jjh-li jjh-yes">✓ photo and official names</div>');
        paint(a, RI_ALL, 'jjh-ri-pa jjh-ri-ph jjh-ri-ex jjh-ri-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. Writing 学歴・職歴 ======================= */
  var hiCode = [
    '# 学歴・職歴 · one table, two parts',
    '学歴 · centred heading, then university (or high school) onward',
    '入学・卒業 · one line each, with year and month',
    '職歴 · centred heading, every employer in order',
    '入社 · joining; add the team if it helps',
    '退社 · 「一身上の都合により退社」 = your own choice',
    '現在に至る · “up to the present”: you still work there',
    '以上 · right-aligned, closes the table',
    '和暦 or 西暦 · Japanese or Western years: pick one',
    '令和 = 西暦 − 2018 · 令和 began on 1 May 2019',
    '',
    '# まとめ · takeaway',
    '▸ One line per event, one calendar, end with 以上'
  ];
  var hiAt = J.finder(hiCode, 'jjh-history');
  /* [year, month, text, kind] kind: c centre, r right, '' normal */
  var HI_R = [
    [0, 0, '学　歴', 'c'],
    [2015, 4, '星見大学 理工学部 情報学科 入学', ''],
    [2019, 3, '星見大学 理工学部 情報学科 卒業', ''],
    [0, 0, '職　歴', 'c'],
    [2019, 4, '株式会社コハク情報 入社（Web開発部）', ''],
    [2022, 3, '一身上の都合により退社', ''],
    [2022, 4, '株式会社ナギサテック 入社', ''],
    [0, 0, '現在に至る', ''],
    [0, 0, '以上', 'r']
  ];
  /* 平成 runs to 30 April 2019, 令和 from 1 May 2019 */
  var wareki = function (y, m) { return (y < 2019 || (y === 2019 && m < 5)) ? '平成' + (y - 1988) : '令和' + (y - 2018); };
  check(wareki(2015, 4) === '平成27' && wareki(2019, 4) === '平成31' && wareki(2019, 5) === '令和1' && wareki(2022, 4) === '令和4', 'wareki');
  var HI_ALL = ['jjh-hi-pa', 'jjh-hi-ex', 'jjh-hi-moral'];
  var hiRows = function (a, upto, on, wa) {
    HI_R.forEach(function (r, k) {
      a.text('jjh-hi-y' + k, r[0] ? (wa ? wareki(r[0], r[1]) : String(r[0])) : '');
      if (k < upto) a.rm('jjh-hi-h' + k, 'jjh-off'); else a.add('jjh-hi-h' + k, 'jjh-off');
    });
    hl(a, 'jjh-hi-h', HI_R.length, on);
  };
  var hiEx = function (a, hd, body) { a.text('jjh-hi-ex', '<div class="hd">' + hd + '</div>' + body); };
  S.push({
    level: 'core', id: 'jjh-history', title: 'Writing 学歴・職歴', pillar: 'Documents', file: 'gakureki-shokureki.md',
    tag: 'The history table has <b>fixed phrases</b>: 入学, 卒業, 入社, 退社, 現在に至る and a closing <b>以上</b>.',
    code: hiCode.join('\n'),
    html:
      I('jjh-hi-pa', 20, 14, '<div class="jjh-hist"><i>年</i><i>月</i><i>学歴・職歴</i></div>' + HI_R.map(function (r, k) {
        return '<div class="jjh-hist' + (r[3] ? ' jjh-' + r[3] : '') + '" id="jjh-hi-h' + k + '">' +
          (r[3] ? '' : '<span id="jjh-hi-y' + k + '"></span><span>' + (r[1] || '') + '</span>') + '<span>' + r[2] + '</span>' +
          (r[3] ? '<span id="jjh-hi-y' + k + '" hidden></span>' : '') + '</div>';
      }).join(''), { w: 470, cls: 'jjh-paper hidden' }) +
      I('jjh-hi-ex', 510, 14, '', { w: 270, cls: 'card blue hidden' }) +
      J.moral('jjh-hi-moral', 'One line per event, one calendar style, and close with 以上'),
    steps: [
      { line: hiAt('# 学歴・職歴'), say: 'One table holds both your <b>education</b> (学歴) and your <b>work history</b> (職歴), oldest first.', run: function (a) {
        hiRows(a, 0, [], false);
        hiEx(a, 'three columns', '<div class="jjh-li">年 · year</div><div class="jjh-li">月 · month</div><div class="jjh-li">学歴・職歴 · what happened</div>');
        paint(a, HI_ALL, 'jjh-hi-pa jjh-hi-ex');
      }, wait: 3400 },
      { line: hiAt('学歴 ·'), say: 'Write <b>学歴</b> in the centre of the first line. Most mid-career applicants start from university.', run: function (a) {
        hiRows(a, 1, [0], false);
        hiEx(a, '学歴 · heading', '<div class="jjh-li">Centred, on its own line</div><div class="jjh-li">Start: high school graduation or university</div>');
        paint(a, HI_ALL, 'jjh-hi-pa jjh-hi-ex');
      }, wait: 3400 },
      { line: hiAt('入学・卒業'), say: 'Each school gets two lines: <b>入学</b> (nyūgaku, entered) and <b>卒業</b> (sotsugyō, graduated), with the full faculty name.', run: function (a) {
        hiRows(a, 3, [1, 2], false);
        hiEx(a, '入学 ・ 卒業', '<div class="jjh-li">入学 nyūgaku · entered</div><div class="jjh-li">卒業 sotsugyō · graduated</div><div class="jjh-li">Full name: university, faculty, department</div>');
        paint(a, HI_ALL, 'jjh-hi-pa jjh-hi-ex');
      }, wait: 3800 },
      { line: hiAt('職歴 ·', '入社'), say: 'Then a centred <b>職歴</b>, and one line for each employer you <b>joined</b>: 入社 (nyūsha), with the full company name.', run: function (a) {
        hiRows(a, 5, [3, 4], false);
        hiEx(a, '職歴 ・ 入社', '<div class="jjh-li">株式会社 written out in full</div><div class="jjh-li">Add the team in brackets if it helps</div>');
        paint(a, HI_ALL, 'jjh-hi-pa jjh-hi-ex');
      }, wait: 3800 },
      { line: hiAt('退社'), say: 'When you left by your own choice, write <b>一身上の都合により退社</b>: “left for personal reasons”. No more detail is needed.', run: function (a) {
        hiRows(a, 6, [5], false);
        hiEx(a, '退社 · leaving', jp('一身上の都合により退社', 'isshinjō no tsugō ni yori taisha', '“left for personal reasons”') + '<div class="jjh-li">Company-side reasons: 会社都合により退職</div>');
        paint(a, HI_ALL, 'jjh-hi-pa jjh-hi-ex');
      }, wait: 4000 },
      { line: hiAt('入社', '現在に至る'), say: 'For the job you have now, write 入社 and then <b>現在に至る</b> (genzai ni itaru): “up to the present”.', run: function (a) {
        hiRows(a, 8, [6, 7], false);
        hiEx(a, '現在に至る', jp('現在に至る', 'genzai ni itaru', '“up to the present”') + '<div class="jjh-li">You still work there</div>');
        paint(a, HI_ALL, 'jjh-hi-pa jjh-hi-ex');
      }, wait: 3600 },
      { line: hiAt('以上'), say: 'Close the table with <b>以上</b> (ijō, “end”) on the right of the next line.', run: function (a) {
        hiRows(a, 9, [8], false);
        hiEx(a, '以上 · the end mark', '<div class="jjh-li">Right-aligned, last line</div><div class="jjh-li">It tells the reader nothing is missing</div>');
        paint(a, HI_ALL, 'jjh-hi-pa jjh-hi-ex');
      }, wait: 3400 },
      { line: hiAt('和暦', '令和 ='), say: 'Years can be <b>西暦</b> (2019) or <b>和暦</b> (Japanese eras). April 2019 is still <b>平成31</b>: 令和 began on 1 May 2019.', run: function (a) {
        hiRows(a, 9, [1, 2, 4, 5, 6], true);
        hiEx(a, '西暦 → 和暦', [[2015, 4], [2019, 3], [2019, 4], [2022, 3]].map(function (d) {
          return '<div class="jjh-li">' + d[0] + '年' + d[1] + '月 → <b>' + wareki(d[0], d[1]) + '年' + d[1] + '月</b></div>';
        }).join('') + '<div class="jjh-li">平成 = 西暦 − 1988 · 令和 = 西暦 − 2018</div>');
        paint(a, HI_ALL, 'jjh-hi-pa jjh-hi-ex');
      }, wait: 4600 },
      { line: hiAt('# まとめ', '▸'), say: 'So: <b>one line per event</b>, one calendar style everywhere (also the date and birth date), and close with 以上.', run: function (a) {
        hiRows(a, 9, [], true);
        hiEx(a, 'checklist', '<div class="jjh-li jjh-yes">✓ headings centred</div><div class="jjh-li jjh-yes">✓ one calendar style</div><div class="jjh-li jjh-yes">✓ 現在に至る ・ 以上</div>');
        paint(a, HI_ALL, 'jjh-hi-pa jjh-hi-ex jjh-hi-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'jjh-map': {
      facts: [['新卒採用 shinsotsu saiyō', 'Hiring a year group of graduates at once; they usually join together in April'],
        ['中途採用 chūto saiyō', 'Mid-career hiring for one open role, any time of year'],
        ['書類選考 shorui senkō', 'Document screening: the 履歴書 and 職務経歴書 are read before any interview'],
        ['内定 / 内々定', 'Job offer / an informal offer given to new graduates before the formal date'],
        ['即戦力 sokusenryoku', 'Someone who can contribute soon: what mid-career hiring looks for']],
      pitfalls: ['Sending one generic set of documents to every company: the document step is where most people drop.',
        'Thinking the new-graduate schedule applies to mid-career roles: mid-career openings appear and close all year.',
        'Treating a spoken offer as final: wait for the written terms.'],
      uses: ['Planning a job change: list the steps and how long each takes, from application to first day.',
        'Talking to a recruiter: they will ask if you are looking as 新卒 or 中途.'],
      interview: [{ q: 'What is the difference between 新卒 and 中途 hiring?', a: '新卒 hires graduates as a group, mostly on potential, and they start together in April. 中途 hires experienced people for one role at any time and looks for skills they can use at once.' }]
    },
    'jjh-posting': {
      facts: [['求人票 kyūjinhyō', 'Job posting'], ['必須 / 歓迎', 'Must have / nice to have'],
        ['正社員 / 契約社員 / 派遣', 'Regular employee / fixed-term contract / agency worker'],
        ['完全週休2日制', 'Two days off every week'], ['週休2日制', 'Two days off in at least one week a month, not every week'],
        ['万 man', '10,000: 450万円 = 4,500,000 yen']],
      pitfalls: ['Reading 週休2日制 as “weekends off”: only 完全週休2日制 promises two days off every week.',
        'Not applying because you miss a 歓迎 item: those are a bonus, not a rule.',
        'Comparing 年収 ranges without asking if the bonus and overtime are inside them.'],
      uses: ['Filtering job sites quickly by 必須 items you meet.', 'Preparing questions for the interview from the unclear lines of the posting.'],
      interview: [{ q: 'Why did you apply even though you have no AWS experience?', a: 'I meet both required points, Java and Japanese, and I am studying AWS now. I expect to use it on real work within my first months.' }]
    },
    'jjh-rirekisho': {
      facts: [['履歴書 rirekisho', 'The fixed-format résumé form'], ['〇年〇月〇日 現在', '“As of” the date you send or bring it'],
        ['満〇歳', 'Age in full years'], ['写真', 'Usually 3 × 4 cm, recent, plain background'],
        ['本人希望記入欄', 'Box for your requests; 「貴社の規定に従います。」 if you have none'],
        ['性別 (gender)', 'The government’s sample form since 2021 leaves this box optional']],
      pitfalls: ['Leaving boxes empty: write なし (none) or a short line instead.', 'Writing “N2” instead of the official name 日本語能力試験 N2 合格.',
        'Mixing 2019 and 令和元年 styles on one form.', 'Using a casual photo or a selfie.'],
      uses: ['Any application in Japan, part-time to full-time.', 'Agencies often ask for it as a PDF before they introduce you.'],
      interview: [{ q: 'Why does the 履歴書 have such a fixed format?', a: 'So readers can compare many applicants quickly. The free-format 職務経歴書 is where you show what you can do.' }]
    },
    'jjh-history': {
      facts: [['入学 / 卒業', 'Entered / graduated'], ['入社 / 退社', 'Joined / left a company'],
        ['一身上の都合により退社', 'Left for personal reasons (your own choice)'], ['現在に至る', 'Up to the present'],
        ['以上', 'End mark, right-aligned'], ['和暦', 'Japanese era years: 平成 to 30 April 2019, 令和 from 1 May 2019']],
      pitfalls: ['Forgetting 現在に至る and 以上.', 'Writing reasons in detail: 一身上の都合 is enough.',
        'Converting April 2019 to 令和元年: it is still 平成31年.', 'Using different calendars for the history and the date box.'],
      uses: ['The same history goes into online application forms.', 'Agencies check it against your 職務経歴書, so the dates must match.'],
      interview: [{ q: 'There is a gap between 2022 and 2023 in your history. What did you do?', a: 'Answer briefly and positively: what you did (study, family, a course) and what you are ready to do now.' }]
    }
  });
})();
