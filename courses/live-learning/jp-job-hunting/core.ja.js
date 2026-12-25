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
    '# 就職・転職 · 仕事に就く2つの道',
    '新卒 shinsotsu · 新卒者、まとめて採用',
    '日程 · 新卒：3月に広報、6月に選考、10月1日に内定',
    '中途 chūto · 経験者、1つの役割に通年で採用',
    '',
    '# 選考 · 選考の流れ',
    '応募 → 書類選考 · 応募し、書類で選考',
    '面接 · 面接、多くは2〜3回',
    '内定 → 入社 · 内定、そして入社日',
    '',
    '# 数字 · 架空のハルカゼ技研の1ポジション',
    '120 応募 → 30 書類通過 → 12 一次 → 5 最終 → 2 内定',
    '',
    '# まとめ · ポイント',
    '▸ 書類で扉が開き、面接で決まり、内定は書面で届く'
  ];
  var maAt = J.finder(maCode, 'jjh-map');
  /* [Japanese, reading, English, count] */
  var MA_F = [
    ['応募', 'ōbo', '応募', 120],
    ['書類通過', 'shorui tsūka', '書類通過', 30],
    ['一次面接', 'ichiji mensetsu', '一次面接', 12],
    ['最終面接', 'saishū mensetsu', '最終面接', 5],
    ['内定', 'naitei', '内定', 2]
  ];
  check(MA_F.map(function (f) { return f[3]; }).join(',') === '120,30,12,5,2', 'map funnel data');
  var MA_RATE = MA_F.map(function (f, k) { return k ? Math.round(f[3] / MA_F[k - 1][3] * 100) : 100; });
  check(MA_RATE.join(',') === '100,25,40,42,40', 'map funnel rates');
  var MA_P = [
    ['応募', 'ōbo', '応募'], ['書類選考', 'shorui senkō', '書類'], ['面接', 'mensetsu', '面接'],
    ['内定', 'naitei', '内定'], ['入社', 'nyūsha', '入社']
  ];
  var MA_ALL = ['jjh-ma-c0', 'jjh-ma-c1', 'jjh-ma-pp', 'jjh-ma-dt', 'jjh-ma-fn', 'jjh-ma-moral'];
  var maRoads = function (a, act) {
    a.rm('jjh-ma-c0 jjh-ma-c1', 'jjh-dim');
    if (act === 0) a.add('jjh-ma-c1', 'jjh-dim');
    if (act === 1) a.add('jjh-ma-c0', 'jjh-dim');
    a.text('jjh-ma-c0x', act === 0 ? '<div class="jjh-li">3月 · 会社説明会が始まる</div><div class="jjh-li">6月 · 選考が始まる</div><div class="jjh-li">10月1日 · 正式な内定 · 翌年4月入社</div>' : '<div class="jjh-li">最終学年の学生と既卒者</div>');
    a.text('jjh-ma-c1x', act === 1 ? '<div class="jjh-li">通年で募集 · 1つの仕事、1つのチーム</div><div class="jjh-li">即戦力 sokusenryoku · すぐに活躍できる人</div><div class="jjh-li">カギとなる書類は職務経歴書</div>' : '<div class="jjh-li">すでに職務経験がある人</div>');
  };
  var maBars = function (a, rates) {
    MA_F.forEach(function (f, k) {
      a.css('jjh-ma-b' + k, 'width', (f[3] / MA_F[0][3] * 100) + '%');
      a.text('jjh-ma-r' + k, rates && k ? '→ ' + MA_RATE[k] + '%' : '');
    });
    a.rm('jjh-ma-w1', 'jjh-on'); if (rates) a.add('jjh-ma-w1', 'jjh-on');
  };
  S.push({
    level: 'core', id: 'jjh-map', title: '就職・転職活動の全体図', pillar: '基本', file: 'job-hunting-map.md',
    tag: '2つの道（<b>新卒</b>と<b>中途</b>）と1つの流れ：応募、書類、面接、内定、入社。',
    code: maCode.join('\n'),
    html:
      I('jjh-ma-c0', 20, 16, '<div class="hd">新卒 · 新卒者</div>' + jp('新卒採用', 'shinsotsu saiyō', '同じ学年をまとめて採用') + '<div id="jjh-ma-c0x"></div>', { w: 370, cls: 'card blue hidden' }) +
      I('jjh-ma-c1', 410, 16, '<div class="hd">中途 · 経験者</div>' + jp('中途採用', 'chūto saiyō', '空いた1つのポジションに採用') + '<div id="jjh-ma-c1x"></div>', { w: 370, cls: 'card purple hidden' }) +
      I('jjh-ma-pp', 20, 196, '<div class="jjh-pipe">' + MA_P.map(function (p, k) {
        return (k ? '<span class="jjh-pa">→</span>' : '') + '<div class="jjh-pb" id="jjh-ma-p' + k + '">' + jp(p[0], p[1], p[2]) + '</div>';
      }).join('') + '</div>', { w: 760, cls: 'hidden' }) +
      I('jjh-ma-dt', 20, 290, '', { w: 760, cls: 'card amber hidden' }) +
      I('jjh-ma-fn', 20, 16, '<div class="hd">ハルカゼ技研（架空）の1ポジション · 応募120人</div>' + MA_F.map(function (f, k) {
        return '<div class="jjh-brow jjh-li" id="jjh-ma-w' + k + '"><b>' + f[0] + ' <span class="jjh-sm">' + f[2] + '</span></b>' +
          '<div class="jjh-bar blue"><i id="jjh-ma-b' + k + '"></i><span>' + f[3] + ' <em id="jjh-ma-r' + k + '"></em></span></div></div>';
      }).join(''), { w: 760, cls: 'card gray hidden' }) +
      J.moral('jjh-ma-moral', '書類で扉が開き、面接で決まり、内定は書面で届く'),
    steps: [
      { line: maAt('# 就職・転職', '新卒 ', '中途'), say: '日本で仕事に就く道は<b>2つ</b>：新卒者向けの<b>新卒</b>（shinsotsu）と、すでに働いている人向けの<b>中途</b>（chūto）です。', run: function (a) {
        maRoads(a, -1); paint(a, MA_ALL, 'jjh-ma-c0 jjh-ma-c1');
      }, wait: 3600 },
      { line: maAt('新卒 ', '日程'), say: '新卒者は<b>まとめて</b>採用され、<b>4月</b>に一緒に入社します。政府の要請では、3月に広報、6月に選考、10月1日に内定です。', run: function (a) {
        maRoads(a, 0); paint(a, MA_ALL, 'jjh-ma-c0 jjh-ma-c1'); a.flash('jjh-ma-c0');
      }, wait: 4200 },
      { line: maAt('中途'), say: '中途採用は<b>1つのポジション</b>を一年中いつでも募集します。企業が求めるのは<b>即戦力</b>（sokusenryoku）、すぐに活躍できる人です。', run: function (a) {
        maRoads(a, 1); paint(a, MA_ALL, 'jjh-ma-c0 jjh-ma-c1'); a.flash('jjh-ma-c1');
      }, wait: 4000 },
      { line: maAt('# 選考', '応募 →'), say: 'どちらの道も同じ<b>流れ</b>を通ります。応募すると、まず書類で選考されます：<b>書類選考</b>（shorui senkō）。', run: function (a) {
        maRoads(a, -1); hl(a, 'jjh-ma-p', 5, [0, 1]);
        a.text('jjh-ma-dt', '<div class="hd">書類 · 2つの書類</div>' + jp('履歴書 ＋ 職務経歴書', 'rirekisho + shokumu keirekisho', '決まった様式の書類 + あなたの職務経歴'));
        paint(a, MA_ALL, 'jjh-ma-c0 jjh-ma-c1 jjh-ma-pp jjh-ma-dt');
      }, wait: 3800 },
      { line: maAt('面接 ·'), say: '書類に通ると、<b>2〜3回の面接</b>で会社と会います。多くはチームが先、役員が最後です。', run: function (a) {
        maRoads(a, -1); hl(a, 'jjh-ma-p', 5, [2]);
        a.text('jjh-ma-dt', '<div class="hd">面接 · 面接の回数</div><div class="row"><span class="chip">一次 · 人事かチーム</span><span class="chip">二次 · マネージャー</span><span class="chip">最終 · 役員</span></div>');
        paint(a, MA_ALL, 'jjh-ma-c0 jjh-ma-c1 jjh-ma-pp jjh-ma-dt');
      }, wait: 3800 },
      { line: maAt('内定 →'), say: '採用の決定は<b>内定</b>（naitei）で、条件は書面で示されます。新卒者は10月1日より前に、非公式の<b>内々定</b>（nainaitei）を受けることがよくあります。', run: function (a) {
        maRoads(a, -1); hl(a, 'jjh-ma-p', 5, [3, 4]);
        a.text('jjh-ma-dt', '<div class="hd">内定 → 入社 · 内定から入社日まで</div>' + jp('内定承諾書にサインして、入社日を決めます。', 'naitei shōdakusho ni sain shite, nyūsha-bi o kimemasu', '“You sign the acceptance form and set your start date.”'));
        paint(a, MA_ALL, 'jjh-ma-c0 jjh-ma-c1 jjh-ma-pp jjh-ma-dt');
      }, wait: 4000 },
      { line: maAt('# 数字', '120'), say: J.f('架空のハルカゼ技研では、1つのポジションに<b>{0}</b>人が応募し、内定は<b>{1}</b>人でした。', MA_F[0][3], MA_F[4][3]), run: function (a) {
        paint(a, MA_ALL, 'jjh-ma-fn'); maBars(a, false);
      }, wait: 4000 },
      { line: maAt('120'), say: J.f('いちばん大きく減るのは<b>書類</b>の段階：{1}人中{0}人しか通っていません（{2}%）。だからこのトラックの多くは書類の話です。', MA_F[1][3], MA_F[0][3], MA_RATE[1]), run: function (a) {
        paint(a, MA_ALL, 'jjh-ma-fn'); maBars(a, true);
      }, wait: 4200 },
      { line: maAt('# まとめ', '▸'), say: 'まとめ：<b>書類</b>で扉が開き、<b>面接</b>で決まり、内定は必ず<b>書面</b>で届きます。', run: function (a) {
        paint(a, MA_ALL, 'jjh-ma-fn jjh-ma-moral'); maBars(a, true);
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Reading a job posting ======================= */
  var poCode = [
    '# 求人票 kyūjinhyō · 求人の情報',
    '職種 · 仕事の名前 / 仕事内容 · 実際にする仕事',
    '応募資格 · 条件：必須 必要 / 歓迎 あれば尚可',
    '雇用形態 · 正社員 期間の定めなし / 契約社員 期間あり / 派遣 派遣会社',
    '給与 · 年収 450万〜650万円 · 万 = 10,000',
    '勤務地・勤務時間 · 場所と時間',
    '完全週休2日制 · 毎週2日休み',
    '週休2日制 · 月に1回以上、2日休みの週がある',
    '福利厚生 · 手当や制度：社会保険, 交通費',
    '',
    '# まとめ · ポイント',
    '▸ 必須 で応募できるかが決まる。歓迎 はプラス'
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
  var PO_CK = [['Java 3年以上', '必須', 1], ['日本語 N2 以上', '必須', 1], ['AWS の経験', '歓迎', 0]];
  var poMust = PO_CK.filter(function (c) { return c[1] === '必須'; });
  var poMet = poMust.filter(function (c) { return c[2]; }).length;
  check(poMust.length === 2 && poMet === 2, 'posting check');
  var PO_ALL = ['jjh-po-pa', 'jjh-po-ex', 'jjh-po-cl', 'jjh-po-moral'];
  var poCk = function (decide) {
    return '<div class="hd">アンナ（架空）· Java 7年、N2</div>' + PO_CK.map(function (c) {
      return '<div class="jjh-li ' + (c[2] ? 'jjh-yes' : 'jjh-no') + '">' + (c[2] ? '✓ ' : '✗ ') + c[0] + ' <span class="jjh-sm">' + c[1] + '</span></div>';
    }).join('') + (decide ? '<div class="jjh-li jjh-yes"><b>必須 ' + poMet + '/' + poMust.length + ' を満たす → 応募</b></div>' : '');
  };
  var calHtml = PO_CAL.map(function (c, ci) {
    return '<div class="jjh-cal-wrap"><div class="hd">' + (ci ? '週休2日制 · ' + poOff[1] + '日休み' : '完全週休2日制 · ' + poOff[0] + '日休み') + '</div><div class="jjh-cal"><i></i>' +
      ['月', '火', '水', '木', '金', '土', '日'].map(function (d) { return '<i>' + d + '</i>'; }).join('') +
      c.map(function (w, wi) {
        return '<i>W' + (wi + 1) + '</i>' + w.map(function (d) { return '<span class="jjh-d' + (d ? ' jjh-off' : '') + '"></span>'; }).join('');
      }).join('') + '</div></div>';
  }).join('');
  S.push({
    level: 'core', id: 'jjh-posting', title: '求人票の読み方', pillar: '基本', file: 'kyujinhyo.md',
    tag: '<b>求人票</b>（kyūjinhyō）はいつも同じ項目でできています。応募するかを決める項目を知りましょう。',
    code: poCode.join('\n'),
    html:
      I('jjh-po-pa', 20, 14, '<div class="jjh-ttl">求人票</div>' + PO_R.map(function (r, k) {
        return '<div class="jjh-fr" id="jjh-po-r' + k + '"><i>' + r[0] + '</i><span>' + r[1] + '</span></div>';
      }).join('') + '<div class="jjh-sm" style="text-align:right;margin-top:4px">株式会社ハルカゼ技研（架空）</div>', { w: 420, cls: 'jjh-paper hidden' }) +
      I('jjh-po-ex', 460, 14, '', { w: 320, cls: 'card blue hidden' }) +
      I('jjh-po-cl', 460, 14, calHtml, { w: 320, cls: 'card green hidden' }) +
      J.moral('jjh-po-moral', '必須 をすべて満たしたら応募：歓迎 はプラス'),
    steps: [
      { line: poAt('# 求人票'), say: '<b>求人票</b>は毎回同じ項目が並ぶので、1分で目を通せます。', run: function (a) {
        hl(a, 'jjh-po-r', 8, []);
        a.text('jjh-po-ex', '<div class="hd">読む順番</div><div class="jjh-li">1 · この仕事ができる？ → 職種, 仕事内容</div><div class="jjh-li">2 · 応募できる？ → 応募資格</div><div class="jjh-li">3 · 条件は合う？ → 給与, 休日, 勤務地</div>');
        paint(a, PO_ALL, 'jjh-po-pa jjh-po-ex');
      }, wait: 3800 },
      { line: poAt('職種'), say: 'まず<b>職種</b>（仕事の名前）と<b>仕事内容</b>（実際の仕事）を見ます。名前だけでは、まったく違う仕事が隠れていることがあります。', run: function (a) {
        hl(a, 'jjh-po-r', 8, [0, 1]);
        a.text('jjh-po-ex', '<div class="hd">職種 ・ 仕事内容</div>' + jp('旅行予約システムの開発・運用', 'ryokō yoyaku shisutemu no kaihatsu・un’yō', '“Building and running a travel booking system”') + '<div class="jjh-li">開発 = 作る · 運用 = 動かし続け、保守する</div>');
        paint(a, PO_ALL, 'jjh-po-pa jjh-po-ex');
      }, wait: 3800 },
      { line: poAt('応募資格'), say: '<b>応募資格</b>は<b>必須</b>（hissu、必要）と<b>歓迎</b>（kangei、あれば尚可）に分かれます。1行ずつ自分と照らし合わせます。', run: function (a) {
        hl(a, 'jjh-po-r', 8, [2]);
        a.text('jjh-po-ex', poCk(false));
        paint(a, PO_ALL, 'jjh-po-pa jjh-po-ex');
      }, wait: 4000 },
      { line: poAt('応募資格', '▸'), say: 'アンナは<b>必須を2つとも</b>満たし、歓迎は1つ足りません。それで十分：<b>応募</b>しましょう。', run: function (a) {
        hl(a, 'jjh-po-r', 8, [2]);
        a.text('jjh-po-ex', poCk(true));
        paint(a, PO_ALL, 'jjh-po-pa jjh-po-ex');
      }, wait: 3800 },
      { line: poAt('雇用形態'), say: '<b>雇用形態</b>は契約の種類です：<b>正社員</b>（期間の定めなし）、<b>契約社員</b>（期間あり）、<b>派遣</b>（派遣会社から派遣）。', run: function (a) {
        hl(a, 'jjh-po-r', 8, [3]);
        a.text('jjh-po-ex', '<div class="hd">雇用形態 · 契約の種類</div><div class="jjh-li jjh-yes">正社員 seishain · 期間の定めなし</div><div class="jjh-li">契約社員 keiyaku shain · 期間のある契約</div><div class="jjh-li">派遣 haken · 派遣会社に雇われ、派遣先で働く</div><div class="jjh-li">試用期間 · お試しの期間</div>');
        paint(a, PO_ALL, 'jjh-po-pa jjh-po-ex');
      }, wait: 4000 },
      { line: poAt('給与'), say: J.f('給与は<b>万</b>（man = 10,000）単位の年収の幅で書かれることが多いです：年収 {0}万〜{1}万円は年 {2}〜{3}円です。', PO_LO, PO_HI, J.yen(PO_LO * 10000), J.yen(PO_HI * 10000)), run: function (a) {
        hl(a, 'jjh-po-r', 8, [4]);
        a.text('jjh-po-ex', '<div class="hd">給与 · 万は × 10,000</div><div class="jjh-li"><b>' + PO_LO + '万円</b> = ' + PO_LO + ' × 10,000 = <b>' + J.yen(PO_LO * 10000) + '円</b></div><div class="jjh-li"><b>' + PO_HI + '万円</b> = ' + PO_HI + ' × 10,000 = <b>' + J.yen(PO_HI * 10000) + ' 円</b></div><div class="jjh-li">年収 = 税引き前の1年の給与、通常は賞与を含む</div>');
        paint(a, PO_ALL, 'jjh-po-pa jjh-po-ex');
      }, wait: 4200 },
      { line: poAt('完全週休2日制', '週休2日制 ·'), say: '1語に注意：<b>完全</b>週休2日制は<b>毎週</b>2日休み。週休2日制は一部の週だけです。', run: function (a) {
        hl(a, 'jjh-po-r', 8, [6]);
        paint(a, PO_ALL, 'jjh-po-pa jjh-po-cl');
      }, wait: 4400 },
      { line: poAt('福利厚生'), say: '<b>福利厚生</b>には手当や制度が並びます：社会保険（健康保険と年金）と交通費が基本です。', run: function (a) {
        hl(a, 'jjh-po-r', 8, [7]);
        a.text('jjh-po-ex', '<div class="hd">福利厚生 · 手当と制度</div><div class="jjh-li">社会保険完備 · 健康保険と年金あり</div><div class="jjh-li">交通費支給 · 通勤の費用を支給</div><div class="jjh-li">リモート可 · 在宅勤務ができる</div>');
        paint(a, PO_ALL, 'jjh-po-pa jjh-po-ex');
      }, wait: 3800 },
      { line: poAt('# まとめ', '▸'), say: 'まとめ：まず<b>必須</b>を確認し、満たしていれば応募。そのあと給与、休日、勤務地をよく読みます。', run: function (a) {
        hl(a, 'jjh-po-r', 8, [2]);
        a.text('jjh-po-ex', poCk(true));
        paint(a, PO_ALL, 'jjh-po-pa jjh-po-ex jjh-po-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. The 履歴書 form ======================= */
  var riCode = [
    '# 履歴書 rirekisho · 決まった様式の書類',
    '日付 · 送る日、または持参する日',
    '氏名・ふりがな · 名前とその読み方',
    '生年月日 · 生年月日と年齢（満 = 満年齢）',
    '住所・連絡先 · 住所、電話、メール',
    '写真 · 3 × 4 cm、最近のもの、無地の背景',
    '学歴・職歴 · 学校と仕事の経歴（次のレッスン）',
    '免許・資格 · 正式名称 + 取得した年月',
    '志望動機 · この会社を選んだ理由、短く',
    '本人希望記入欄 · 「貴社の規定に従います。」',
    '',
    '# まとめ · ポイント',
    '▸ もれなく、きれいに、日付の書き方をそろえる'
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
    ['学歴・職歴', '次のレッスンへ →'],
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
    level: 'core', id: 'jjh-rirekisho', title: '履歴書の書き方', pillar: '書類', file: 'rirekisho.md',
    tag: '<b>履歴書</b>（rirekisho）は決まった様式です：全員が同じ欄を埋めるので、<b>もれなく、きれいに</b>書くことが大切です。',
    code: riCode.join('\n'),
    html:
      I('jjh-ri-pa', 20, 14, '<div class="jjh-ttl">履 歴 書</div>' + RI_F.map(function (f, k) {
        return '<div class="jjh-fr" id="jjh-ri-r' + k + '"><i>' + f[0] + '</i><span id="jjh-ri-v' + k + '"></span></div>';
      }).join(''), { w: 410, cls: 'jjh-paper hidden' }) +
      I('jjh-ri-ph', 440, 14, '<div class="jjh-photo" id="jjh-ri-pp">写真<br>3 × 4 cm</div>', { w: 72, cls: 'hidden' }) +
      I('jjh-ri-ex', 528, 14, '', { w: 252, cls: 'card blue hidden' }) +
      J.moral('jjh-ri-moral', 'すべての欄を埋め、きれいに、日付の書き方をそろえる'),
    steps: [
      { line: riAt('# 履歴書'), say: '<b>履歴書</b>は決まった様式です。全員が<b>同じ欄</b>を埋めるので、読む人はすばやく比べられます。', run: function (a) {
        riFill(a, 0, []); a.rm('jjh-ri-pp', 'jjh-on');
        riEx(a, '決まった様式', '<div class="jjh-li">全員が同じ欄</div><div class="jjh-li">パソコン作成も広く受け入れられている。オンライン応募ではPDFで送る</div><div class="jjh-li">紙の用紙はコンビニでも買える</div>');
        paint(a, RI_ALL, 'jjh-ri-pa jjh-ri-ph jjh-ri-ex');
      }, wait: 3800 },
      { line: riAt('日付', '氏名'), say: '<b>日付</b>は書いた日ではなく、送る日か持参する日です。名前の上には<b>読み方</b>を書きます。', run: function (a) {
        riFill(a, 2, [0, 1]); a.rm('jjh-ri-pp', 'jjh-on');
        riEx(a, '日付 ・ 氏名', '<div class="jjh-li">〇年〇月〇日 現在 · その日時点という意味</div><div class="jjh-li">ふりがな → ひらがなで書く。フリガナ → カタカナで書く</div><div class="jjh-li">外国人の名前はふつうカタカナで書く</div>');
        paint(a, RI_ALL, 'jjh-ri-pa jjh-ri-ph jjh-ri-ex');
      }, wait: 4000 },
      { line: riAt('生年月日'), say: J.f('生年月日と、書類の日付時点の<b>満</b>年齢（man、満年齢）を書きます：アンナは{0}歳です。', riAge), run: function (a) {
        riFill(a, 3, [2]); a.rm('jjh-ri-pp', 'jjh-on');
        riEx(a, '生年月日 · 書類の日付時点の年齢', '<div class="jjh-li">生年月日 ' + RI_BORN.join('-') + '</div><div class="jjh-li">書類の日付 ' + RI_DOC.join('-') + '</div><div class="jjh-li jjh-yes"><b>満' + riAge + '歳</b> · ' + riAge + ' 満年齢</div>');
        paint(a, RI_ALL, 'jjh-ri-pa jjh-ri-ph jjh-ri-ex');
      }, wait: 3800 },
      { line: riAt('住所'), say: '郵便番号から<b>住所</b>を省略せずに書き、出られる電話番号と毎日確認するメールアドレスを書きます。', run: function (a) {
        riFill(a, 5, [3, 4]); a.rm('jjh-ri-pp', 'jjh-on');
        riEx(a, '住所 ・ 連絡先', '<div class="jjh-li">〒 + 郵便番号、都道府県 → 市区町村 → 番地</div><div class="jjh-li">ニックネームではない、シンプルなメールアドレス</div><div class="jjh-li">転職活動中は知らない番号にも出る</div>');
        paint(a, RI_ALL, 'jjh-ri-pa jjh-ri-ph jjh-ri-ex');
      }, wait: 3800 },
      { line: riAt('写真'), say: '<b>写真</b>は 3 × 4 cm、最近のもので、無地の背景、きちんとしたビジネスの服装で撮ります。', run: function (a) {
        riFill(a, 5, []); a.add('jjh-ri-pp', 'jjh-on');
        riEx(a, '写真 · 証明写真', '<div class="jjh-li">30 × 40 mm、ここ数か月以内に撮影</div><div class="jjh-li">無地の背景、正面向き、自撮りは不可</div><div class="jjh-li">紙の場合：裏に名前を書く</div>');
        paint(a, RI_ALL, 'jjh-ri-pa jjh-ri-ph jjh-ri-ex');
      }, wait: 3800 },
      { line: riAt('学歴・職歴'), say: 'いちばん大きい欄は<b>学歴・職歴</b>、学校と仕事の経歴です。独自のルールがあるので、次のレッスンで扱います。', run: function (a) {
        riFill(a, 6, [5]); a.rm('jjh-ri-pp', 'jjh-on');
        riEx(a, '学歴・職歴', '<div class="jjh-li">1つの出来事に1行、古い順</div><div class="jjh-li">→ レッスン「学歴・職歴の書き方」</div>');
        paint(a, RI_ALL, 'jjh-ri-pa jjh-ri-ph jjh-ri-ex');
      }, wait: 3600 },
      { line: riAt('免許・資格'), say: '<b>免許・資格</b>は正式名称と取得年月で書きます：「N2」だけでなく、日本語能力試験 N2 合格。', run: function (a) {
        riFill(a, 7, [6]); a.rm('jjh-ri-pp', 'jjh-on');
        riEx(a, '免許・資格', '<div class="jjh-li jjh-no">✗ N2</div><div class="jjh-li jjh-yes">✓ 2024年2月 日本語能力試験 N2 合格</div><div class="jjh-li">運転免許：普通自動車第一種運転免許 取得</div>');
        paint(a, RI_ALL, 'jjh-ri-pa jjh-ri-ph jjh-ri-ex');
      }, wait: 4000 },
      { line: riAt('志望動機', '本人希望記入欄'), say: '<b>本人希望記入欄</b>には、多くの人が「貴社の規定に従います。」と書きます：会社のルールに従います、という意味です。', run: function (a) {
        riFill(a, 8, [7]); a.rm('jjh-ri-pp', 'jjh-on');
        riEx(a, '本人希望記入欄 · 自分の希望', jp('貴社の規定に従います。', 'kisha no kitei ni shitagaimasu', '“I will follow your company’s rules.”') + '<div class="jjh-li">勤務地など、本当に必要な条件だけを書く</div>');
        paint(a, RI_ALL, 'jjh-ri-pa jjh-ri-ph jjh-ri-ex');
      }, wait: 4000 },
      { line: riAt('# まとめ', '▸'), say: 'まとめ：<b>すべての欄</b>を埋め、きれいに、日付は<b>同じ書き方</b>で。履歴書は第一印象です。', run: function (a) {
        riFill(a, 8, []); a.add('jjh-ri-pp', 'jjh-on');
        riEx(a, 'チェックリスト', '<div class="jjh-li jjh-yes">✓ 空欄なし</div><div class="jjh-li jjh-yes">✓ 日付の書き方が統一</div><div class="jjh-li jjh-yes">✓ 写真と正式名称</div>');
        paint(a, RI_ALL, 'jjh-ri-pa jjh-ri-ph jjh-ri-ex jjh-ri-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. Writing 学歴・職歴 ======================= */
  var hiCode = [
    '# 学歴・職歴 · 1つの表、2つの部分',
    '学歴 · 中央に見出し、大学（または高校）から',
    '入学・卒業 · それぞれ1行、年と月つき',
    '職歴 · 中央に見出し、勤めた会社を順に',
    '入社 · 入社。役立つなら部署も書く',
    '退社 · 「一身上の都合により退社」 = 自己都合',
    '現在に至る · 今も勤めている',
    '以上 · 右寄せで表を締める',
    '和暦 or 西暦 · 元号か西暦、どちらか1つ',
    '令和 = 西暦 − 2018 · 令和は2019年5月1日から',
    '',
    '# まとめ · ポイント',
    '▸ 1つの出来事に1行、暦は1つ、最後は 以上'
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
    level: 'core', id: 'jjh-history', title: '学歴・職歴の書き方', pillar: '書類', file: 'gakureki-shokureki.md',
    tag: '経歴の表には<b>決まった言い方</b>があります：入学、卒業、入社、退社、現在に至る、そして最後の<b>以上</b>。',
    code: hiCode.join('\n'),
    html:
      I('jjh-hi-pa', 20, 14, '<div class="jjh-hist"><i>年</i><i>月</i><i>学歴・職歴</i></div>' + HI_R.map(function (r, k) {
        return '<div class="jjh-hist' + (r[3] ? ' jjh-' + r[3] : '') + '" id="jjh-hi-h' + k + '">' +
          (r[3] ? '' : '<span id="jjh-hi-y' + k + '"></span><span>' + (r[1] || '') + '</span>') + '<span>' + r[2] + '</span>' +
          (r[3] ? '<span id="jjh-hi-y' + k + '" hidden></span>' : '') + '</div>';
      }).join(''), { w: 470, cls: 'jjh-paper hidden' }) +
      I('jjh-hi-ex', 510, 14, '', { w: 270, cls: 'card blue hidden' }) +
      J.moral('jjh-hi-moral', '1つの出来事に1行、暦の書き方は1つ、最後は 以上'),
    steps: [
      { line: hiAt('# 学歴・職歴'), say: '1つの表に<b>学歴</b>と<b>職歴</b>の両方を、古い順に書きます。', run: function (a) {
        hiRows(a, 0, [], false);
        hiEx(a, '3つの列', '<div class="jjh-li">年 · 年</div><div class="jjh-li">月 · 月</div><div class="jjh-li">学歴・職歴 · 出来事</div>');
        paint(a, HI_ALL, 'jjh-hi-pa jjh-hi-ex');
      }, wait: 3400 },
      { line: hiAt('学歴 ·'), say: '1行目の中央に<b>学歴</b>と書きます。中途採用の応募者は大学から書くことが多いです。', run: function (a) {
        hiRows(a, 1, [0], false);
        hiEx(a, '学歴 · 見出し', '<div class="jjh-li">中央に、1行使って</div><div class="jjh-li">書き始め：高校卒業か大学から</div>');
        paint(a, HI_ALL, 'jjh-hi-pa jjh-hi-ex');
      }, wait: 3400 },
      { line: hiAt('入学・卒業'), say: '学校ごとに2行：<b>入学</b>（nyūgaku）と<b>卒業</b>（sotsugyō）。学部・学科まで正式に書きます。', run: function (a) {
        hiRows(a, 3, [1, 2], false);
        hiEx(a, '入学 ・ 卒業', '<div class="jjh-li">入学 nyūgaku · 入った</div><div class="jjh-li">卒業 sotsugyō · 卒業した</div><div class="jjh-li">正式名称：大学、学部、学科</div>');
        paint(a, HI_ALL, 'jjh-hi-pa jjh-hi-ex');
      }, wait: 3800 },
      { line: hiAt('職歴 ·', '入社'), say: '次に中央に<b>職歴</b>と書き、<b>入社</b>した会社ごとに1行：入社（nyūsha）、会社名は正式に。', run: function (a) {
        hiRows(a, 5, [3, 4], false);
        hiEx(a, '職歴 ・ 入社', '<div class="jjh-li">株式会社は省略しない</div><div class="jjh-li">役立つならかっこで部署を書く</div>');
        paint(a, HI_ALL, 'jjh-hi-pa jjh-hi-ex');
      }, wait: 3800 },
      { line: hiAt('退社'), say: '自分の意思で辞めたときは<b>一身上の都合により退社</b>と書きます：個人的な理由で、という意味。詳しい説明はいりません。', run: function (a) {
        hiRows(a, 6, [5], false);
        hiEx(a, '退社 · 辞めるとき', jp('一身上の都合により退社', 'isshinjō no tsugō ni yori taisha', '“left for personal reasons”') + '<div class="jjh-li">会社側の理由：会社都合により退職</div>');
        paint(a, HI_ALL, 'jjh-hi-pa jjh-hi-ex');
      }, wait: 4000 },
      { line: hiAt('入社', '現在に至る'), say: '今の仕事は、入社のあとに<b>現在に至る</b>（genzai ni itaru）と書きます：今も勤めている、という意味です。', run: function (a) {
        hiRows(a, 8, [6, 7], false);
        hiEx(a, '現在に至る', jp('現在に至る', 'genzai ni itaru', '“up to the present”') + '<div class="jjh-li">今も勤めている</div>');
        paint(a, HI_ALL, 'jjh-hi-pa jjh-hi-ex');
      }, wait: 3600 },
      { line: hiAt('以上'), say: '表の最後は、次の行の右側に<b>以上</b>（ijō、終わり）と書いて締めます。', run: function (a) {
        hiRows(a, 9, [8], false);
        hiEx(a, '以上 · 終わりの印', '<div class="jjh-li">右寄せ、最後の行</div><div class="jjh-li">抜けがないことを示す</div>');
        paint(a, HI_ALL, 'jjh-hi-pa jjh-hi-ex');
      }, wait: 3400 },
      { line: hiAt('和暦', '令和 ='), say: '年は<b>西暦</b>（2019）でも<b>和暦</b>（元号）でも構いません。2019年4月はまだ<b>平成31</b>年：令和は2019年5月1日からです。', run: function (a) {
        hiRows(a, 9, [1, 2, 4, 5, 6], true);
        hiEx(a, '西暦 → 和暦', [[2015, 4], [2019, 3], [2019, 4], [2022, 3]].map(function (d) {
          return '<div class="jjh-li">' + d[0] + '年' + d[1] + '月 → <b>' + wareki(d[0], d[1]) + '年' + d[1] + '月</b></div>';
        }).join('') + '<div class="jjh-li">平成 = 西暦 − 1988 · 令和 = 西暦 − 2018</div>');
        paint(a, HI_ALL, 'jjh-hi-pa jjh-hi-ex');
      }, wait: 4600 },
      { line: hiAt('# まとめ', '▸'), say: 'まとめ：<b>1つの出来事に1行</b>、暦の書き方はどこでも1つ（日付や生年月日も）、最後は 以上 で締めます。', run: function (a) {
        hiRows(a, 9, [], true);
        hiEx(a, 'チェックリスト', '<div class="jjh-li jjh-yes">✓ 見出しは中央</div><div class="jjh-li jjh-yes">✓ 暦の書き方を統一</div><div class="jjh-li jjh-yes">✓ 現在に至る ・ 以上</div>');
        paint(a, HI_ALL, 'jjh-hi-pa jjh-hi-ex jjh-hi-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'jjh-map': {
      facts: [['新卒採用 shinsotsu saiyō', '卒業予定の学生をまとめて採用。ふつう4月に一緒に入社'],
        ['中途採用 chūto saiyō', '空いた1つのポジションに、通年で採用する中途採用'],
        ['書類選考 shorui senkō', '書類による選考：面接の前に履歴書と職務経歴書が読まれる'],
        ['内定 / 内々定', '内定 / 正式な日より前に新卒者へ出される非公式の内定'],
        ['即戦力 sokusenryoku', 'すぐに活躍できる人：中途採用が求めるもの']],
      pitfalls: ['どの会社にも同じ書類を送る：多くの人が落ちるのは書類の段階です。',
        '新卒の日程が中途にも当てはまると思う：中途の募集は一年中、出ては締め切られます。',
        '口頭の内定を最終だと思う：書面の条件を待ちましょう。'],
      uses: ['転職の計画：応募から入社までの手順と、それぞれにかかる時間を書き出す。',
        'エージェントとの面談：新卒か中途かを聞かれます。'],
      interview: [{ q: '新卒採用と中途採用の違いは何ですか。', a: '新卒は卒業する学生をまとめて、主にポテンシャルで採用し、4月に一緒に入社します。中途は経験者を1つの役割にいつでも採用し、すぐに使えるスキルを求めます。' }]
    },
    'jjh-posting': {
      facts: [['求人票 kyūjinhyō', '求人の情報'], ['必須 / 歓迎', '必要 / あれば尚可'],
        ['正社員 / 契約社員 / 派遣', '正社員 / 期間のある契約社員 / 派遣社員'],
        ['完全週休2日制', '毎週2日休み'], ['週休2日制', '月に1回以上、2日休みの週がある。毎週ではない'],
        ['万 man', '10,000：450万円 = 4,500,000円']],
      pitfalls: ['週休2日制を「土日休み」と読む：毎週2日休みを約束するのは完全週休2日制だけです。',
        '歓迎 が1つ足りないので応募しない：歓迎 はプラスであって条件ではありません。',
        '賞与や残業代が含まれているか確かめずに年収の幅を比べる。'],
      uses: ['満たしている 必須 で求人サイトをすばやく絞り込む。', '求人票のあいまいな行から面接での質問を準備する。'],
      interview: [{ q: 'AWS の経験がないのに、なぜ応募したのですか。', a: '必須の2点、Java と日本語は満たしており、AWS は今勉強しています。入社後の数か月で実際の業務に使えると考えています。' }]
    },
    'jjh-rirekisho': {
      facts: [['履歴書 rirekisho', '決まった様式の履歴書'], ['〇年〇月〇日 現在', '“As of” the date you send or bring it'],
        ['満〇歳', '満年齢'], ['写真', 'ふつう 3 × 4 cm、最近のもの、無地の背景'],
        ['本人希望記入欄', '希望を書く欄。特になければ「貴社の規定に従います。」'],
        ['性別', '2021年以降の国の様式例では任意記入']],
      pitfalls: ['空欄のままにする：「なし」や短い一文を書きます。', '正式名称の 日本語能力試験 N2 合格 ではなく「N2」と書く。',
        '1枚の中で2019と令和元年の書き方を混ぜる。', 'カジュアルな写真や自撮りを使う。'],
      uses: ['日本でのあらゆる応募：アルバイトから正社員まで。', 'エージェントは紹介の前にPDFで提出を求めることが多いです。'],
      interview: [{ q: 'なぜ履歴書はこれほど決まった様式なのですか。', a: '多くの応募者をすばやく比べられるようにするためです。自分に何ができるかは、自由形式の職務経歴書で示します。' }]
    },
    'jjh-history': {
      facts: [['入学 / 卒業', '入った / 卒業した'], ['入社 / 退社', '会社に入った / 辞めた'],
        ['一身上の都合により退社', '個人的な理由で退社（自己都合）'], ['現在に至る', '今も続いている'],
        ['以上', '終わりの印、右寄せ'], ['和暦', '元号：平成は2019年4月30日まで、令和は2019年5月1日から']],
      pitfalls: ['現在に至る と 以上 を忘れる。', '理由を詳しく書く：一身上の都合 で十分です。',
        '2019年4月を令和元年にする：まだ平成31年です。', '経歴と日付の欄で違う暦を使う。'],
      uses: ['同じ経歴はオンラインの応募フォームにも入力します。', 'エージェントは職務経歴書と照らし合わせるので、日付は一致させます。'],
      interview: [{ q: '経歴の2022年から2023年に空白があります。何をしていましたか。', a: '短く前向きに答えます：何をしていたか（勉強、家族、講座）と、今は何に取り組む準備ができているか。' }]
    }
  });
})();
