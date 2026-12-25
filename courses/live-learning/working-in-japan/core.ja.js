/* Working in Japan as an Engineer track: Foundations lessons (level 'core'):
 * work visas and the status of residence, reading a job offer, reading a payslip.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); every note line has a
 * fixed key and steps find their lines by key with `at`, so translations never drift out of line.
 * Every step paints its full end state (paint() shows exactly the listed items), so a deep link or a jump
 * lands on the same picture as playback. All numbers on stage come from the fixed data below, with checks
 * that throw if they drift. Rates and amounts are example values: rules change, check the official source.
 * People, companies and figures are fictional examples. General education, not legal or tax advice.
 * CSS: core.css (shared wj- classes, level classes wj1-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var f = function (s) { var v = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return v[+k + 1]; }); };
  var yen = function (n) { return '¥' + Math.round(n).toLocaleString('en-US'); };
  var sum = function (r) { return r.reduce(function (s, v) { return s + v; }, 0); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h, c) { return '<div class="wj-li' + (c ? ' ' + c : '') + '">' + h + '</div>'; };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral wj-moral hidden' }); };
  /* notes rows are [key, text]; at('key', ...) returns their line indexes */
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0) throw new Error(name + ': missing note key ' + arguments[k]);
          out.push(i);
        }
        return out;
      }
    };
  };
  /* show exactly the ids in `on` among `all` */
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };
  /* add class c to exactly the ids in `on` among `all` */
  var mark = function (a, all, on, c) { all.forEach(function (k) { if (on.indexOf(k) >= 0) a.add(k, c); else a.rm(k, c); }); };
  /* grow a bar segment to w px (from 0 during playback) */
  var grow = function (a, id, w) { a.css(id, 'width', '0px'); a.later(80, function () { a.css(id, 'width', w + 'px'); }); };

  var S = [];

  /* ======================= 1. Work visas and the status of residence ======================= */
  var vN = notes('wij-visas', [
    ['h1', '# 在留資格'],
    ['v1', '- ビザは入国のため。在留資格で滞在して働ける'],
    ['v2', '- 在留資格ごとに認められる活動が決まっている'],
    ['', ''],
    ['h2', '# エンジニアによくある在留資格'],
    ['s1', '- 技術・人文知識・国際業務(技人国)'],
    ['s2', '- 高度専門職: ポイント制'],
    ['s3', '- 企業内転勤'],
    ['', ''],
    ['h3', '# よくある入国までの流れ'],
    ['r1', '- 1. 日本の会社から内定'],
    ['r2', '- 2. 会社が在留資格認定証明書(COE)を申請'],
    ['r3', '- 3. 日本大使館・領事館でビザ'],
    ['r4', '- 4. 主要空港で在留カード'],
    ['r5', '- 5. 14日以内に市区町村役場で住所を届出'],
    ['', ''],
    ['h4', '# 在留期間'],
    ['p1', '- 例: 1年・3年・5年。終わる前に更新を申請'],
    ['', ''],
    ['h5', '# ポイント'],
    ['t1', '- 在留資格は実際の仕事と合っていること'],
    ['t2', '- ルールは変わる: 出入国在留管理庁で確認']
  ]);
  var V_ROUTE = [
    ['内定', 'Kumo Labs、東京'],
    ['COE', '在留資格認定証明書'],
    ['ビザ', '海外の大使館'],
    ['在留カード', '在留カード'],
    ['市区町村役場', '住所の届出']
  ];
  var V_REG_LIMIT = 14, V_REG_DAY = 6, V_COE_MONTHS = 3, V_STAY_YEARS = 3, V_RENEW_MONTHS = 3;
  var V_NX = V_ROUTE.map(function (r, k) { return 16 + k * 156; });
  var V_NW = 140;
  var V_BAR = 480, V_MONTHS = V_STAY_YEARS * 12, V_WIN = Math.round(V_BAR * V_RENEW_MONTHS / V_MONTHS);
  if (V_ROUTE.length !== 5 || V_NX[4] + V_NW > 790 || V_REG_DAY > V_REG_LIMIT || V_MONTHS !== 36 || V_WIN !== 40) throw new Error('wij-visas: data');
  var V_NODES = ids('wj1-vn', 5), V_WIRES = ids('wj1-vw', 4);
  var V_ALL = V_NODES.concat(['wj1-vme', 'wj1-vvisa', 'wj1-vstat', 'wj1-vact', 'wj1-vs0', 'wj1-vs1', 'wj1-vs2', 'wj1-vtok',
    'wj1-vcoe', 'wj1-vemb', 'wj1-vcard', 'wj1-vreg', 'wj1-vper', 'wj1-vmoral']);
  var V_DAYS = range(V_REG_LIMIT).map(function (d) {
    return '<i class="wj-day' + (d + 1 === V_REG_DAY ? ' wj-hit' : d + 1 < V_REG_DAY ? ' wj-past' : '') + '">' + (d + 1) + '</i>';
  }).join('');
  /* route: nodes up to k are done, k is current */
  var vRoute = function (a, k) {
    V_NODES.forEach(function (id, j) { a.rm(id, 'wj-on wj-done'); if (j < k) a.add(id, 'wj-done'); if (j === k) a.add(id, 'wj-on'); });
    V_WIRES.forEach(function (id, j) { if (j < k) a.draw(id); else a.rm(id, 'drawn'); });
    a.move('wj1-vtok', V_NX[Math.max(0, k)] + V_NW / 2 - 40, 78);
  };
  var V_TOP = 'wj1-vme ' + V_NODES.join(' ') + ' wj1-vtok';
  S.push({
    level: 'core', id: 'wij-visas', title: '就労ビザと在留資格', pillar: 'ビザ', file: 'visas.md',
    tag: 'ビザで入国し、<b>在留資格</b>が日本でできる仕事を決めます。',
    code: vN.code,
    html:
      svg(V_WIRES.map(function (id, k) { return wire(id, 'M ' + (V_NX[k] + V_NW) + ' 152 L ' + V_NX[k + 1] + ' 152', {}); }).join('')) +
      I('wj1-vme', 20, 16, '<b>アルン、29歳</b> · インド出身のバックエンドエンジニア · 東京の <b>Kumo Labs</b> から内定', { w: 760, cls: 'wj-tag blue hidden' }) +
      I('wj1-vvisa', 20, 80, hd('ビザ · 査証') + li('日本大使館で受けるスタンプ') + li('日本に<b>入国</b>するためのもの'), { w: 240, cls: 'card gray hidden' }) +
      I('wj1-vstat', 280, 80, hd('在留資格') + li('日本の入管が与える') + li('何を<b>してよいか</b>、どれだけの期間かを決める'), { w: 240, cls: 'card blue hidden' }) +
      I('wj1-vact', 540, 80, hd('彼の在留資格で許される?') +
        li('✓ Web サービスを作る', 'wj-yes') + li('✓ お客様のシステムを設計する', 'wj-yes') +
        li('✗ カフェでアルバイト', 'wj-no') + li('✗ 工場のライン作業', 'wj-no'), { w: 240, cls: 'card purple hidden' }) +
      I('wj1-vs0', 20, 80, hd('技術・人文知識・国際業務') + li('<b>技術・人文知識・国際業務</b>') + li('エンジニアの代表的な在留資格。関連する学位か十分な実務経験が必要'), { w: 240, cls: 'card green hidden' }) +
      I('wj1-vs1', 280, 80, hd('高度専門職') + li('<b>高度専門職</b>') + li('学歴・職歴・年収・年齢・日本語などのポイントで70点以上'), { w: 240, cls: 'card amber hidden' }) +
      I('wj1-vs2', 540, 80, hd('企業内転勤') + li('<b>企業内転勤</b>') + li('海外の事業所から日本の事業所へ会社が異動させる'), { w: 240, cls: 'card gray hidden' }) +
      V_ROUTE.map(function (r, k) {
        return I('wj1-vn' + k, V_NX[k], 120, '<b>' + (k + 1) + ' · ' + r[0] + '</b><small>' + r[1] + '</small>', { w: V_NW, h: 64, cls: 'wj-node hidden' });
      }).join('') +
      I('wj1-vtok', V_NX[0] + V_NW / 2 - 40, 78, '✈ アルン', { w: 80, cls: 'wj-tok hidden' }) +
      I('wj1-vcoe', 150, 214, hd('在留資格認定証明書(COE)') +
        li('Kumo Labs がアルンさんのために<b>日本で</b>入管に申請') +
        li('入管は仕事内容・給与・学位を審査') +
        li(f('交付から<b>{0}か月</b>以内に入国する必要がある', V_COE_MONTHS)), { w: 500, cls: 'card blue hidden' }) +
      I('wj1-vemb', 150, 214, hd('大使館でビザ') +
        li('アルンさんは COE とパスポートを日本大使館へ') +
        li('COE があればビザは通常すぐ出る') +
        li('ビザの入ったパスポートで東京へ'), { w: 500, cls: 'card blue hidden' }) +
      I('wj1-vcard', 150, 214, hd('在留カード') +
        '<div class="field"><i>在留資格</i><b>技術・人文知識・国際業務</b></div>' +
        '<div class="field"><i>在留期間</i><b>' + f('{0}年', V_STAY_YEARS) + '</b></div>' +
        '<div class="field"><i>就労制限</i><b>在留資格に基づく就労活動のみ可</b></div>', { w: 500, cls: 'card green hidden' }) +
      I('wj1-vreg', 150, 214, hd(f('市区町村役場 · {0}日以内', V_REG_LIMIT)) +
        '<div class="wj-days">' + V_DAYS + '</div>' +
        li(f('アルンさんは<b>{0}日目</b>に住所を届出。マイナンバーの通知は後日郵送', V_REG_DAY)), { w: 500, cls: 'card amber hidden' }) +
      I('wj1-vper', 150, 214, hd(f('在留期間 · {0}年', V_STAY_YEARS)) +
        '<div class="wj-track" style="width:' + V_BAR + 'px"><i class="wj-fill blue" style="width:' + (V_BAR - V_WIN) + 'px"></i><i class="wj-fill amber" style="width:' + V_WIN + 'px"></i></div>' +
        '<div class="wj-axis" style="width:' + V_BAR + 'px"><span>入国</span><span>' + f('最後の{0}か月: 更新を申請', V_RENEW_MONTHS) + '</span></div>' +
        li('期限の<b>前に</b>更新。過ぎて滞在するとオーバーステイ'), { w: 500, cls: 'card gray hidden' }) +
      moral('wj1-vmoral', '在留資格は実際の仕事と合っていること'),
    steps: [
      { line: vN.at('h1', 'v1'), say: 'アルンさんは東京の会社から内定をもらいました。大事なのは別々の2つ: 日本に入国するための<b>ビザ</b>と、そこで何をしてよいかを決める<b>在留資格</b>です。', run: function (a) {
        paint(a, V_ALL, 'wj1-vme wj1-vvisa wj1-vstat'); a.flash('wj1-vstat');
      }, wait: 3800 },
      { line: vN.at('v2'), say: '在留資格ごとに<b>認められる活動</b>は決まっています。エンジニアの資格ならソフトウェアの開発や設計はよく、カフェのアルバイトはできません。', run: function (a) {
        paint(a, V_ALL, 'wj1-vme wj1-vvisa wj1-vstat wj1-vact'); a.flash('wj1-vact');
      }, wait: 3800 },
      { line: vN.at('h2', 's1', 's2', 's3'), say: '多くのエンジニアは<b>技術・人文知識・国際業務</b>です。ほかにポイント制の<b>高度専門職</b>や、会社の<b>転勤</b>によるものがあります。', run: function (a) {
        paint(a, V_ALL, 'wj1-vme wj1-vs0 wj1-vs1 wj1-vs2'); a.add('wj1-vs0', 'glow');
      }, wait: 4200 },
      { line: vN.at('h3', 'r1', 'r2'), say: '流れは会社から始まります。内定のあと、Kumo Labs がアルンさんのために日本で<b>在留資格認定証明書</b>(COE)を申請します。', run: function (a) {
        a.rm('wj1-vs0', 'glow');
        paint(a, V_ALL, V_TOP + ' wj1-vcoe'); vRoute(a, 1);
      }, wait: 4000 },
      { line: vN.at('r3'), say: 'COE を持って、アルンさんはインドの日本大使館で<b>ビザ</b>を受け、COE の有効期間内に東京へ飛びます。', run: function (a) {
        paint(a, V_ALL, V_TOP + ' wj1-vemb'); vRoute(a, 2);
      }, wait: 3600 },
      { line: vN.at('r4'), say: '主要空港で<b>在留カード</b>を受け取ります。在留資格、在留期間、そして在留資格に基づく仕事しかできないことが書かれています。', run: function (a) {
        paint(a, V_ALL, V_TOP + ' wj1-vcard'); vRoute(a, 3);
      }, wait: 4000 },
      { line: vN.at('r5'), say: f('住み始めてから<b>{0}日</b>以内に、市区町村役場で住所を届け出る必要があります。アルンさんは{1}日目に済ませます。', V_REG_LIMIT, V_REG_DAY), run: function (a) {
        paint(a, V_ALL, V_TOP + ' wj1-vreg'); vRoute(a, 4);
      }, wait: 3800 },
      { line: vN.at('h4', 'p1'), say: f('在留期間は<b>{0}年</b>です。最後の{1}か月で更新を申請でき、期限を切らしてはいけません。', V_STAY_YEARS, V_RENEW_MONTHS), run: function (a) {
        paint(a, V_ALL, V_TOP + ' wj1-vper'); vRoute(a, 5);
      }, wait: 3800 },
      { line: vN.at('h5', 't1', 't2'), say: '大切なルール: する仕事が在留資格に合っていること。ルールは変わるので、行動する前に必ず<b>出入国在留管理庁</b>で確認しましょう。', run: function (a) {
        paint(a, V_ALL, V_TOP + ' wj1-vper wj1-vmoral'); vRoute(a, 5);
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Reading a job offer ======================= */
  var oN = notes('wij-offer', [
    ['h1', '# 労働条件通知書'],
    ['o1', '- 会社は主な条件を書面で示す必要がある'],
    ['o2', '- 契約期間、勤務地、業務、時間、賃金、休暇'],
    ['', ''],
    ['h2', '# 雇用形態'],
    ['e1', '- 正社員: 期間の定めなし'],
    ['e2', '- 契約社員: 期間あり(例: 1年)'],
    ['e3', '- 派遣: 派遣会社に雇われ、派遣先で働く'],
    ['', ''],
    ['h3', '# 月給'],
    ['m1', '- 基本給 + 手当(通勤、住宅…)'],
    ['m2', '- 固定残業代は決まった時間分'],
    ['m3', '- それを超えた時間は別途支払い'],
    ['', ''],
    ['h4', '# 年収'],
    ['y1', '- 年収 = 月給 × 12 + 賞与'],
    ['y2', '- 賞与: 年2回が多いが、保証はまれ'],
    ['', ''],
    ['h5', '# 試用期間'],
    ['b1', '- 入社後3〜6か月が多い'],
    ['', ''],
    ['h6', '# ポイント'],
    ['t1', '- 月給に何が含まれるか確認する']
  ]);
  var O_BASE = 380000, O_FOT = 70000, O_FOT_H = 20, O_MONTHLY = O_BASE + O_FOT;
  var O_BONUS_MONTHS = [1.5, 1.5]; /* summer, winter: months of base pay */
  var O_BONUS = O_BONUS_MONTHS.map(function (m) { return m * O_BASE; });
  var O_YEAR = O_MONTHLY * 12 + sum(O_BONUS);
  var O_ACTUAL_H = 26, O_EXTRA_H = O_ACTUAL_H - O_FOT_H, O_PROB = 3;
  if (O_MONTHLY !== 450000 || sum(O_BONUS) !== 1140000 || O_YEAR !== 6540000 || O_EXTRA_H !== 6) throw new Error('wij-offer: data');
  var O_FIELDS = [['契約期間', '期間の定めなし(正社員)'], ['勤務地', '東京オフィス'], ['業務', 'バックエンド開発'],
    ['労働時間', '9:30–18:30、休憩1時間'], ['賃金', f('月給 {0}', yen(O_MONTHLY))], ['休暇', '法定 + 会社の休日']];
  var O_F = ids('wj1-of', 6);
  var O_SCALE = 400 / O_MONTHLY;                     /* monthly bar: px per yen */
  var O_YS = 380 / O_YEAR;                           /* annual bar: px per yen */
  var O_HP = 13;                                     /* overtime meter: px per hour */
  var O_ALL = ['wj1-odoc', 'wj1-ot0', 'wj1-ot1', 'wj1-ot2', 'wj1-omon', 'wj1-oot', 'wj1-oyr', 'wj1-oprob', 'wj1-osum', 'wj1-omoral'];
  S.push({
    level: 'core', id: 'wij-offer', title: '内定の読み方', pillar: '契約', file: 'offer.md',
    tag: '<b>労働条件通知書</b>を読む: 月給に何が含まれ、年収がどう決まるか。',
    code: oN.code,
    html:
      I('wj1-odoc', 20, 20, hd('労働条件通知書 · Hoshi Cloud') +
        O_FIELDS.map(function (r, k) { return '<div class="field" id="wj1-of' + k + '"><i>' + r[0] + '</i><b>' + r[1] + '</b></div>'; }).join(''),
        { w: 300, cls: 'card gray hidden' }) +
      I('wj1-ot0', 340, 20, hd('正社員') + li('期間の定めなし。一般に最も安定'), { w: 440, cls: 'card green hidden' }) +
      I('wj1-ot1', 340, 124, hd('契約社員') + li('期間あり(例: 1年)、更新されることが多い'), { w: 440, cls: 'card amber hidden' }) +
      I('wj1-ot2', 340, 228, hd('派遣社員') + li('派遣会社に雇われ、派遣先のオフィスで働く'), { w: 440, cls: 'card gray hidden' }) +
      I('wj1-omon', 340, 20, hd('月給') +
        '<div class="wj-stack"><i class="wj-seg blue" id="wj1-omb"><span>基本給</span></i><i class="wj-seg amber" id="wj1-omf"><span>固定残業</span></i></div>' +
        '<div class="field"><i>基本給</i><b>' + yen(O_BASE) + '</b></div>' +
        '<div class="field"><i>' + f('固定残業代 · {0} 時間分', O_FOT_H) + '</i><b>' + yen(O_FOT) + '</b></div>' +
        '<div class="field"><i>月の合計</i><b>' + yen(O_MONTHLY) + '</b></div>', { w: 440, cls: 'card blue hidden' }) +
      I('wj1-oot', 340, 220, hd(f('5月の残業 · {0} 時間', O_ACTUAL_H)) +
        '<div class="wj-stack"><i class="wj-seg amber" id="wj1-oo1"><span>' + f('{0} 時間分は込み', O_FOT_H) + '</span></i><i class="wj-seg red" id="wj1-oo2"><span>' + f('+{0} h', O_EXTRA_H) + '</span></i></div>' +
        li(f('超えた {0} 時間分は {1} とは別に支払われる', O_EXTRA_H, yen(O_MONTHLY))), { w: 440, cls: 'card amber hidden' }) +
      I('wj1-oyr', 340, 20, hd('年収') +
        '<div class="wj-stack wj-thin">' + range(12).map(function (k) { return '<i class="wj-seg blue" id="wj1-oym' + k + '"></i>'; }).join('') +
        O_BONUS.map(function (b, k) { return '<i class="wj-seg green" id="wj1-oyb' + k + '"></i>'; }).join('') + '</div>' +
        '<div class="field"><i>' + f('{0} × 12か月', yen(O_MONTHLY)) + '</i><b>' + yen(O_MONTHLY * 12) + '</b></div>' +
        '<div class="field" id="wj1-oyf"><i>' + f('賞与: 基本給の {0} + {1} か月分', O_BONUS_MONTHS[0], O_BONUS_MONTHS[1]) + '</i><b>' + yen(sum(O_BONUS)) + '</b></div>' +
        '<div class="field" id="wj1-oyt"><i>年収</i><b>' + yen(O_YEAR) + '</b></div>', { w: 440, cls: 'card green hidden' }) +
      I('wj1-oprob', 340, 250, hd(f('試用期間 · 最初の {0} か月', O_PROB)) +
        '<div class="wj-months">' + range(12).map(function (k) { return '<i class="' + (k < O_PROB ? 'wj-hit' : '') + '">' + (k + 1) + '</i>'; }).join('') + '</div>' +
        li('仕事は同じで、双方の見極め期間。給与条件は通知書に'), { w: 440, cls: 'card purple hidden' }) +
      I('wj1-osum', 20, 300, '', { w: 300, cls: 'wj-tag amber hidden' }) +
      moral('wj1-omoral', '月給に何が含まれるか確認する'),
    steps: [
      { line: oN.at('h1', 'o1'), say: 'Hoshi Cloud がメイさんに内定を出しました。一緒に届くのが<b>労働条件通知書</b>です。会社は主な条件を書面で示す必要があります。', run: function (a) {
        paint(a, O_ALL, 'wj1-odoc'); mark(a, O_F, [], 'wj-hot');
      }, wait: 3800 },
      { line: oN.at('o2'), say: 'すべての行を読みます: <b>契約期間</b>、勤務地、業務、時間、賃金、休暇。抜けている条件があれば、署名の前に聞きましょう。', run: function (a) {
        paint(a, O_ALL, 'wj1-odoc'); mark(a, O_F, O_F, 'wj-hot');
      }, wait: 3600 },
      { line: oN.at('h2', 'e1', 'e2', 'e3'), say: '契約期間から<b>雇用形態</b>が分かります。メイさんは正社員で期間の定めなし。契約社員や派遣は仕組みが違います。', run: function (a) {
        paint(a, O_ALL, 'wj1-odoc wj1-ot0 wj1-ot1 wj1-ot2'); mark(a, O_F, ['wj1-of0'], 'wj-hot'); a.add('wj1-ot0', 'glow');
      }, wait: 4000 },
      { line: oN.at('h3', 'm1', 'm2'), say: f('賃金欄は月給 {0}。ただし {2} 時間分の<b>固定残業代</b> {1} を含みます。基本給は {3} です。', yen(O_MONTHLY), yen(O_FOT), O_FOT_H, yen(O_BASE)), run: function (a) {
        a.rm('wj1-ot0', 'glow');
        paint(a, O_ALL, 'wj1-odoc wj1-omon'); mark(a, O_F, ['wj1-of4'], 'wj-hot');
        grow(a, 'wj1-omb', Math.round(O_BASE * O_SCALE)); grow(a, 'wj1-omf', Math.round(O_FOT * O_SCALE));
      }, wait: 4400 },
      { line: oN.at('m3'), say: f('固定残業代が対象とするのは決まった時間だけです。残業が {0} 時間の月は、<b>超えた {1} 時間分</b>を別に支払う必要があります。', O_ACTUAL_H, O_EXTRA_H), run: function (a) {
        paint(a, O_ALL, 'wj1-odoc wj1-omon wj1-oot'); mark(a, O_F, ['wj1-of4'], 'wj-hot');
        a.css('wj1-omb', 'width', Math.round(O_BASE * O_SCALE) + 'px'); a.css('wj1-omf', 'width', Math.round(O_FOT * O_SCALE) + 'px');
        grow(a, 'wj1-oo1', O_FOT_H * O_HP); grow(a, 'wj1-oo2', O_EXTRA_H * O_HP);
      }, wait: 4000 },
      { line: oN.at('h4', 'y1'), say: f('<b>年収</b>は人がよく比べる数字です。まず {0} の12か月分。', yen(O_MONTHLY)), run: function (a) {
        paint(a, O_ALL, 'wj1-odoc wj1-oyr'); a.hide('wj1-oyf wj1-oyt'); mark(a, O_F, ['wj1-of4'], 'wj-hot');
        range(12).forEach(function (k) { a.css('wj1-oym' + k, 'width', '0px'); a.later(60 + 70 * k, function () { a.css('wj1-oym' + k, 'width', (O_MONTHLY * O_YS).toFixed(1) + 'px'); }); });
        O_BONUS.forEach(function (b, k) { a.css('wj1-oyb' + k, 'width', '0px'); });
      }, wait: 3600 },
      { line: oN.at('y1', 'y2'), say: f('次に<b>賞与</b>: 夏と冬に基本給の {0} か月分ずつ。合わせて年収 <b>{1}</b> ですが、賞与が保証されることはまれです。', O_BONUS_MONTHS[0], yen(O_YEAR)), run: function (a) {
        paint(a, O_ALL, 'wj1-odoc wj1-oyr wj1-osum'); a.show('wj1-oyf wj1-oyt'); mark(a, O_F, [], 'wj-hot');
        range(12).forEach(function (k) { a.css('wj1-oym' + k, 'width', (O_MONTHLY * O_YS).toFixed(1) + 'px'); });
        O_BONUS.forEach(function (b, k) { grow(a, 'wj1-oyb' + k, +(b * O_YS).toFixed(1)); });
        a.text('wj1-osum', f('求人票の「年収 {0}万円」は賞与込みの数字', O_YEAR / 10000));
      }, wait: 4400 },
      { line: oN.at('h5', 'b1'), say: f('多くの内定は<b>試用期間</b>から始まります。メイさんは最初の {0} か月です。', O_PROB), run: function (a) {
        paint(a, O_ALL, 'wj1-odoc wj1-oyr wj1-oprob'); a.show('wj1-oyf wj1-oyt'); mark(a, O_F, ['wj1-of0'], 'wj-hot');
        range(12).forEach(function (k) { a.css('wj1-oym' + k, 'width', (O_MONTHLY * O_YS).toFixed(1) + 'px'); });
        O_BONUS.forEach(function (b, k) { a.css('wj1-oyb' + k, 'width', (b * O_YS).toFixed(1) + 'px'); });
      }, wait: 3400 },
      { line: oN.at('h6', 't1'), say: '受ける前に3つ確認しましょう: 月給に<b>何が含まれるか</b>、賞与の決まり方、そして契約期間です。', run: function (a) {
        paint(a, O_ALL, 'wj1-odoc wj1-omon wj1-oot wj1-omoral'); mark(a, O_F, ['wj1-of0', 'wj1-of4'], 'wj-hot');
        a.css('wj1-omb', 'width', Math.round(O_BASE * O_SCALE) + 'px'); a.css('wj1-omf', 'width', Math.round(O_FOT * O_SCALE) + 'px');
        a.css('wj1-oo1', 'width', (O_FOT_H * O_HP) + 'px'); a.css('wj1-oo2', 'width', (O_EXTRA_H * O_HP) + 'px');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Reading a payslip ======================= */
  var pN = notes('wij-payslip', [
    ['h1', '# 給与明細'],
    ['p1', '- 支給: 受け取る額'],
    ['p2', '- 控除: 差し引かれる額'],
    ['', ''],
    ['h2', '# 社会保険(会社と折半)'],
    ['s1', '- 健康保険'],
    ['s2', '- 厚生年金'],
    ['s3', '- 雇用保険'],
    ['s4', '- 介護保険(40歳から)'],
    ['', ''],
    ['h3', '# 税金'],
    ['x1', '- 所得税: 毎月源泉徴収'],
    ['x2', '- 住民税: 前年の所得に基づく'],
    ['x3', '- 6月から翌年5月まで12回で納付'],
    ['', ''],
    ['h4', '# 年末調整'],
    ['y1', '- 12月に会社がその年の所得税を精算'],
    ['', ''],
    ['h5', '# ポイント'],
    ['t1', '- 料率は毎年変わる: 自分の明細を読む']
  ]);
  var P_BASE = 380000, P_COMMUTE = 12000, P_GROSS = P_BASE + P_COMMUTE;
  /* example employee rates in hundredths of a percent (rates change; check the official source) */
  var P_RATES = [['健康保険', '', 500, 'red'], ['厚生年金', '', 915, 'purple'], ['雇用保険', '', 55, 'amber']];
  var P_SI = P_RATES.map(function (r) { return P_GROSS * r[2] / 10000; });
  var P_SI_SUM = sum(P_SI);
  var P_ITAX = 9350, P_RTAX2 = 17500, P_YEA = 6200;   /* example amounts */
  var P_NET1 = P_GROSS - P_SI_SUM - P_ITAX, P_NET2 = P_NET1 - P_RTAX2;
  var P_KEEP = Math.round(100 * P_NET1 / P_GROSS);
  if (P_GROSS !== 392000 || P_SI.join() !== '19600,35868,2156' || P_SI_SUM !== 57624 || P_NET1 !== 325026 || P_NET2 !== 307526 || P_KEEP !== 83) throw new Error('wij-payslip: data');
  var P_PX = 720 / P_GROSS;
  var P_DED = P_SI.concat([P_ITAX, P_RTAX2]);       /* deduction segments 0..4 */
  var P_ROWS = ids('wj1-pr', 5);
  var P_ALL = ['wj1-phead', 'wj1-pgross', 'wj1-pnetbar', 'wj1-plist', 'wj1-pnet', 'wj1-prt', 'wj1-pyea', 'wj1-pmoral'];
  /* deduction bar: segments 0..k-1 shown (resident tax only when rt) */
  var pBar = function (a, k, rt, animate) {
    var shown = 0;
    P_DED.forEach(function (v, j) {
      var on = j < k && (j < 4 || rt);
      var w = on ? +(v * P_PX).toFixed(1) : 0;
      if (on) shown += v;
      if (animate && on && j === k - 1) grow(a, 'wj1-pd' + j, w); else a.css('wj1-pd' + j, 'width', w + 'px');
    });
    a.css('wj1-pdn', 'width', ((P_GROSS - shown) * P_PX).toFixed(1) + 'px');
    P_ROWS.forEach(function (id, j) { if (j < k && (j < 4 || rt)) a.show(id); else a.hide(id); });
    return P_GROSS - shown;
  };
  var pNet = function (a, html) { a.text('wj1-pnet', html); };
  S.push({
    level: 'core', id: 'wij-payslip', title: '給与明細: 総支給から手取りまで', pillar: 'お金', file: 'payslip.md',
    tag: '社会保険と税金は給料日前に引かれます。<b>控除</b>欄を1行ずつ読みましょう。',
    code: pN.code,
    html:
      I('wj1-phead', 20, 14, hd('給与明細 · アルン · 4月') +
        '<div class="row"><span class="chip blue">支給</span><span class="chip red">控除</span><span class="chip green">差引支給額</span></div>', { w: 760, cls: 'card gray hidden' }) +
      I('wj1-pgross', 40, 92, '<div class="wj-stack wj-tall"><i class="wj-seg blue" id="wj1-pgb" style="width:' + (P_BASE * P_PX).toFixed(1) + 'px"><span>' + f('基本給 {0}', yen(P_BASE)) + '</span></i>' +
        '<i class="wj-seg gray" id="wj1-pgc" style="width:' + (P_COMMUTE * P_PX).toFixed(1) + 'px"></i></div>' +
        '<div class="wj-cap">' + f('支給 総額 {0} = 基本給 + 通勤手当 {1}', yen(P_GROSS), yen(P_COMMUTE)) + '</div>', { w: 720, cls: 'hidden' }) +
      I('wj1-pnetbar', 40, 166, '<div class="wj-stack wj-tall"><i class="wj-seg green" id="wj1-pdn"><span>手取り</span></i>' +
        P_DED.map(function (v, j) { return '<i class="wj-seg ' + (j < 3 ? P_RATES[j][3] : j === 3 ? 'blue' : 'gray') + '" id="wj1-pd' + j + '"></i>'; }).join('') + '</div>', { w: 720, cls: 'hidden' }) +
      I('wj1-plist', 20, 216, hd('控除(例の料率)') +
        P_RATES.map(function (r, j) { return '<div class="field" id="wj1-pr' + j + '"><i>' + r[0] + ' · ' + (r[2] / 100).toFixed(2) + '%</i><b>' + yen(P_SI[j]) + '</b></div>'; }).join('') +
        '<div class="field" id="wj1-pr3"><i>所得税(税額表)</i><b>' + yen(P_ITAX) + '</b></div>' +
        '<div class="field" id="wj1-pr4"><i>住民税</i><b>' + yen(P_RTAX2) + '</b></div>', { w: 420, cls: 'card red wj-compact hidden' }) +
      I('wj1-pnet', 460, 216, '', { w: 320, cls: 'card green wj-big hidden' }) +
      I('wj1-prt', 460, 216, hd('住民税') +
        '<div class="wj-months">' + ['6月', '7月', '8月', '9月', '10月', '11月', 'Dec', '1月', 'Feb', '3月', '4月', '5月'].map(function (m) { return '<i class="wj-hit">' + m + '</i>'; }).join('') + '</div>' +
        li('1年目: <b>¥0</b>、前年に日本での所得なし') + li(f('2年目の6月から: 月 {0}(例)', yen(P_RTAX2))), { w: 320, cls: 'card amber hidden' }) +
      I('wj1-pyea', 460, 216, hd('年末調整 · 12月') +
        li('会社がその年の所得税を計算し直す') + li(f('アルンさんは12月の給与で <b>{0}</b>(例)戻る', yen(P_YEA))), { w: 320, cls: 'card blue hidden' }) +
      moral('wj1-pmoral', '控除を1行ずつ読む。手取りは総支給よりかなり少ない'),
    steps: [
      { line: pN.at('h1', 'p1', 'p2'), say: 'アルンさんの最初の<b>給与明細</b>は3つの部分です: 支給(受け取る額)、控除(引かれる額)、そして口座に入る手取り。', run: function (a) {
        paint(a, P_ALL, 'wj1-phead');
      }, wait: 3600 },
      { line: pN.at('p1'), say: f('支給: 基本給 {0} に通勤手当 {1}。総支給は <b>{2}</b> です。', yen(P_BASE), yen(P_COMMUTE), yen(P_GROSS)), run: function (a) {
        paint(a, P_ALL, 'wj1-phead wj1-pgross wj1-pnetbar wj1-pnet'); pBar(a, 0, false);
        pNet(a, hd('差引支給額') + '<b class="wj-num">' + yen(P_GROSS) + '</b><small>まだ何も引かれていない</small>');
      }, wait: 3600 },
      { line: pN.at('h2', 's1'), say: f('まず社会保険。会社も同じくらい負担します。<b>健康保険</b>は例として {0}%: {1}。', (P_RATES[0][2] / 100).toFixed(2), yen(P_SI[0])), run: function (a) {
        paint(a, P_ALL, 'wj1-phead wj1-pgross wj1-pnetbar wj1-plist wj1-pnet'); var n = pBar(a, 1, false, true);
        pNet(a, hd('差引支給額') + '<b class="wj-num">' + yen(n) + '</b><small>健康保険のあと</small>');
      }, wait: 4000 },
      { line: pN.at('s2'), say: f('<b>厚生年金</b>が一番大きい控除です: 合計 {0}% の半分で {1}%、つまり {2}。', '18.30', (P_RATES[1][2] / 100).toFixed(2), yen(P_SI[1])), run: function (a) {
        paint(a, P_ALL, 'wj1-phead wj1-pgross wj1-pnetbar wj1-plist wj1-pnet'); var n = pBar(a, 2, false, true);
        pNet(a, hd('差引支給額') + '<b class="wj-num">' + yen(n) + '</b><small>厚生年金のあと</small>');
      }, wait: 4000 },
      { line: pN.at('s3', 's4'), say: f('<b>雇用保険</b>は少額です: {0}。介護保険は40歳からなので、29歳のアルンさんはなし。', yen(P_SI[2])), run: function (a) {
        paint(a, P_ALL, 'wj1-phead wj1-pgross wj1-pnetbar wj1-plist wj1-pnet'); var n = pBar(a, 3, false, true);
        pNet(a, hd('差引支給額') + '<b class="wj-num">' + yen(n) + '</b><small>' + f('社会保険 {0}', yen(P_SI_SUM)) + '</small>');
      }, wait: 4000 },
      { line: pN.at('h3', 'x1'), say: f('<b>所得税</b>は税額表に基づき毎月引かれます: ここでは {0}。アルンさんの手取りは総支給の約 <b>{1}%</b> です。', yen(P_ITAX), P_KEEP), run: function (a) {
        paint(a, P_ALL, 'wj1-phead wj1-pgross wj1-pnetbar wj1-plist wj1-pnet'); var n = pBar(a, 4, false, true);
        pNet(a, hd('差引支給額') + '<b class="wj-num">' + yen(n) + '</b><small>' + f('総支給の約 {0}%', P_KEEP) + '</small>');
      }, wait: 4000 },
      { line: pN.at('x2', 'x3'), say: '<b>住民税</b>は前年の所得に基づき、6月から翌年5月まで引かれます。1年目のアルンさんは前年に日本での所得がないのでゼロです。', run: function (a) {
        paint(a, P_ALL, 'wj1-phead wj1-pgross wj1-pnetbar wj1-plist wj1-prt'); pBar(a, 4, false);
      }, wait: 4200 },
      { line: pN.at('x2'), say: f('2年目の6月から現れます: この例では月 {0}。給与は同じなのに、手取りは {1} から <b>{2}</b> に下がります。', yen(P_RTAX2), yen(P_NET1), yen(P_NET2)), run: function (a) {
        paint(a, P_ALL, 'wj1-phead wj1-pgross wj1-pnetbar wj1-plist wj1-pnet'); pBar(a, 5, true, true);
        pNet(a, hd('差引支給額 · 2年目') + '<b class="wj-num">' + yen(P_NET2) + '</b><small>' + f('1年目は {0}', yen(P_NET1)) + '</small>');
      }, wait: 4400 },
      { line: pN.at('h4', 'y1'), say: '12月の<b>年末調整</b>でその年の所得税を精算します。多くの人は少し戻り、少し追加で払う人もいます。', run: function (a) {
        paint(a, P_ALL, 'wj1-phead wj1-pgross wj1-pnetbar wj1-plist wj1-pyea'); pBar(a, 5, true);
      }, wait: 3800 },
      { line: pN.at('h5', 't1'), say: 'ここの料率は例です。料率は変わり、保険者や市区町村でも違います。自分の明細を読み、<b>公式情報で確認</b>しましょう。', run: function (a) {
        paint(a, P_ALL, 'wj1-phead wj1-pgross wj1-pnetbar wj1-plist wj1-pnet wj1-pmoral'); pBar(a, 5, true);
        pNet(a, hd('差引支給額 · 2年目') + '<b class="wj-num">' + yen(P_NET2) + '</b><small>' + f('1年目は {0}', yen(P_NET1)) + '</small>');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'wij-visas': {
      facts: [
        ['在留資格', '在留資格: 日本でしてよい活動と期間'],
        ['COE', '在留資格認定証明書: 海外でビザを申請する前に日本で交付される'],
        ['在留カード', '中長期在留者の在留カード。常に携帯する'],
        ['住民登録', '住み始めてから14日以内に市区町村役場で住所を届出'],
        ['在留期間', '決まった期間(例: 1年・3年・5年)で許可され、申請で更新']
      ],
      pitfalls: [
        '入管の許可なく在留資格外の副業をする。',
        '更新を最後の週まで放置して在留期間を切らす。',
        'ビザのスタンプで働けると思う。働けるかを決めるのは在留資格。'
      ],
      uses: [
        '新しい仕事を受ける前に、在留資格に合うか確かめる。',
        '更新日の3か月前をカレンダーに入れる。'
      ],
      interview: [
        { q: 'ビザと在留資格の違いは?', a: 'ビザは海外で発給され、入国のためのものです。在留資格は日本の入管が許可し、できる活動と期間を決めます。' },
        { q: '到着後の最初の2週間に何をする?', a: '空港で在留カードを受け取り、14日以内に市区町村役場で住所を届け出ます。マイナンバーの通知は後日郵送されます。' }
      ]
    },
    'wij-offer': {
      facts: [
        ['労働条件通知書', '労働条件の書面: 期間、場所、業務、時間、賃金、休暇'],
        ['正社員', '期間の定めのない正規の従業員'],
        ['固定残業代', '決まった残業時間分の固定の残業代。それを超えた時間は別途支払い'],
        ['年収', '年収: 通常は月給 × 12 + 賞与。税・保険の前の額'],
        ['賞与', '賞与。夏と冬が多く、通常は会社の業績しだい']
      ],
      pitfalls: [
        '一方に固定残業代が含まれ、他方に含まれないのに月給で比べる。',
        '見込みの賞与を保証されたものとして数える。',
        '労働条件通知書を受け取る前に署名する。'
      ],
      uses: [
        '2つの内定を同じ形にする: 基本給、固定残業代、賞与、年収。',
        '過去2年の賞与の支給実績をリクルーターに聞く。'
      ],
      interview: [
        { q: '内定に「月給 450,000円(固定残業代を含む)」とある。何を聞く?', a: 'そのうち固定残業代はいくらで何時間分か、基本給はいくらか、超えた時間がどう支払われるか。' }
      ]
    },
    'wij-payslip': {
      facts: [
        ['健康保険', '健康保険。保険料は会社と本人で折半'],
        ['厚生年金', '厚生年金。合計 18.3% を半分ずつ負担'],
        ['雇用保険', '雇用保険。本人負担は少額'],
        ['住民税', '住民税。前年の所得に基づき、6月〜5月に徴収'],
        ['年末調整', '12月に会社が行う所得税の年末調整']
      ],
      pitfalls: [
        '総支給で家計を計画する。',
        '住民税が2年目から始まり、手取りが下がることを忘れる。',
        '例の料率を自分の保険者や市区町村の料率だと思い込む。'
      ],
      uses: [
        '内定を受ける前に手取りを見積もる。',
        '控除を1行ずつ確認し、おかしければ人事に聞く。'
      ],
      interview: [
        { q: '2年目の6月に手取りが下がることが多いのはなぜ?', a: '住民税は前年の所得にかかり、6月から徴収されます。そのため日本で1年分の所得ができた後に始まります。' }
      ]
    }
  });
})();
