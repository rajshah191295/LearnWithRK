/* Government & Public Services track: Foundations lessons (level 'core'):
 * how the public sector is funded, national vs local services, and how public IT gets bought.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); notes are written as
 * [key, text] pairs and steps find their lines by key (N.at('key')), so translations stay aligned.
 * Every step paints its full end state (paint() shows exactly the listed items, wires() draws exactly the
 * listed wires), so a deep link or a jump lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, places, companies and figures are fictional examples (Hoshizora City, Aozora Prefecture,
 * Kawasemi Systems). Facts about Japan are stated as of 2026. CSS: core.css (every class and id starts with tgov-).
 *
 * This file also defines window.TGOV, the small toolkit the other level files of this track reuse
 * (core.js is always loaded first). */
(function () {
  'use strict';
  var TONES = 'gray blue green red amber purple';
  var K = window.TGOV = {
    I: LL.item, svg: LL.svg, wire: LL.wire, TONES: TONES,
    /* set exactly one tone on ids */
    tone: function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); },
    range: function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; },
    ids: function (p, n) { return K.range(n).map(function (k) { return p + k; }); },
    sum: function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); },
    /* fill {0} {1} … in a sentence; the whole template is one string for translation */
    fm: function (s) { var args = arguments; return String(s).replace(/\{(\d)\}/g, function (m, k) { return args[+k + 1]; }); },
    num: function (n) { return Math.round(n).toLocaleString('en-US'); },
    check: function (ok, msg) { if (!ok) throw new Error('government: data drifted: ' + msg); },
    /* notes panel from [key, text] pairs: { code, at(key, ...) -> line index or array } */
    notes: function (name, pairs) {
      var keys = pairs.map(function (p) { return p[0]; });
      return {
        code: pairs.map(function (p) { return p[1]; }).join('\n'),
        at: function () {
          var out = [];
          for (var k = 0; k < arguments.length; k++) {
            var i = keys.indexOf(arguments[k]);
            if (i < 0) throw new Error('government ' + name + ': no note line ' + arguments[k]);
            out.push(i);
          }
          return out.length === 1 ? out[0] : out;
        }
      };
    },
    list: function (on) { return Array.isArray(on) ? on.slice() : String(on || '').split(/\s+/).filter(Boolean); },
    /* show exactly the ids in `on` among `all` */
    paint: function (a, all, on) {
      var list = K.list(on), keep = {};
      list.forEach(function (k) { keep[k] = 1; });
      var off = all.filter(function (k) { return !keep[k]; });
      if (off.length) a.hide(off);
      if (list.length) a.show(list);
    },
    /* draw exactly the wires in `on` among `all` */
    wires: function (a, all, on) {
      var keep = {};
      K.list(on).forEach(function (k) { keep[k] = 1; });
      all.forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
    },
    /* class c on exactly the ids in `on` among `all` */
    mark: function (a, all, on, c) {
      var keep = {};
      K.list(on).forEach(function (k) { keep[k] = 1; });
      all.forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
    },
    width: function (a, id, px) { a.css(id, 'width', Math.max(0, Math.round(px)) + 'px'); },
    hd: function (t) { return '<div class="hd">' + t + '</div>'; },
    li: function (html, cls) { return '<div class="tgov-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; },
    /* a box in a diagram */
    node: function (id, x, y, w, h, html, tone, extra) {
      return LL.item(id, x, y, html, { w: w, h: h, cls: 'tgov-node ' + (tone || 'gray') + (extra ? ' ' + extra : '') + ' hidden' });
    },
    tag: function (id, x, y, w, html, tone) { return LL.item(id, x, y, html, { w: w, cls: 'tgov-tag ' + (tone || 'gray') + ' hidden' }); },
    cap: function (id, x, y, w, html) { return LL.item(id, x, y, html, { w: w, cls: 'tgov-cap hidden' }); },
    side: function (id, x, y, w) { return LL.item(id, x, y, '', { w: w, cls: 'card gray tgov-side hidden' }); },
    moral: function (id, x, y, w, text) { return LL.item(id, x, y, '<span>' + text + '</span>', { w: w, cls: 'moral tgov-moral hidden' }); },
    /* a step maker for one lesson: cfg { all, wires, side } -> step({ line, say, on, w, side: [title, row…], run, wait }) */
    stepper: function (cfg) {
      return function (o) {
        return { line: o.line, say: o.say, wait: o.wait || 3800, run: function (a) {
          var on = K.list(o.on);
          if (cfg.side && o.side) {
            a.text(cfg.side, K.hd(o.side[0]) + o.side.slice(1).map(function (r) { return K.li(r); }).join(''));
            on.push(cfg.side);
          }
          K.paint(a, cfg.all, on);
          K.wires(a, cfg.wires || [], o.w || []);
          if (o.run) o.run(a);
        } };
      };
    }
  };

  var I = K.I, svg = K.svg, wire = K.wire, fm = K.fm, hd = K.hd, li = K.li, node = K.node, tag = K.tag, cap = K.cap;
  var S = [];

  /* ======================= 1. How the public sector is funded ======================= */
  var N1 = K.notes('gov-funding', [
    ['h', '# 公共部門の財源'],
    ['no', '売上も利益もない：税と移転財源でまかなう'],
    ['', ''],
    ['h2', '# 入るお金'],
    ['tax', '1. 地方税：住民税、固定資産税'],
    ['tr', '2. 国と都道府県からの移転財源'],
    ['bond', '3. 地方債：長く使う資産のための借入れ'],
    ['', ''],
    ['h3', '# 出るお金'],
    ['out', '最大の項目は福祉'],
    ['it', 'IT は各部署に分散した小さな割合'],
    ['', ''],
    ['h4', '# ゲームのルール'],
    ['fy', '会計年度：4 月 1 日から 3 月 31 日'],
    ['vote', '議会が年度の前に予算を承認'],
    ['roll', '使い残したお金は繰り越せない'],
    ['', ''],
    ['h5', '# 日本語の用語'],
    ['j1', '予算 yosan · 予算'],
    ['j2', '一般会計 ippan kaikei · 一般会計'],
    ['j3', '地方交付税 chihou koufuzei · 地方交付税']
  ]);
  /* Hoshizora City (fictional, 82,000 residents), general account FY2026, in ¥100M units (億円): [label, amount, tone] */
  var R1 = [
    ['地方税', 120, 'blue'],
    ['地方交付税', 60, 'purple'],
    ['国庫支出金', 70, 'purple'],
    ['都道府県支出金', 20, 'purple'],
    ['地方債（借入れ）', 25, 'amber'],
    ['使用料・その他', 25, 'gray']
  ];
  var E1 = [
    ['福祉', 130, 'green'],
    ['土木', 45, 'amber'],
    ['教育', 40, 'blue'],
    ['総務', 40, 'gray'],
    ['衛生・ごみ', 35, 'green'],
    ['公債費', 30, 'red']
  ];
  var R1_T = K.sum(R1.map(function (r) { return r[1]; }));
  var E1_T = K.sum(E1.map(function (r) { return r[1]; }));
  var R1_TR = R1[1][1] + R1[2][1] + R1[3][1];
  var IT1 = 6.4;                                     /* IT spending, all departments (¥100M) */
  var IT1_P = Math.round(1000 * IT1 / E1_T) / 10;
  var TAX1_P = Math.round(1000 * R1[0][1] / R1_T) / 10;
  var TR1_P = Math.round(1000 * R1_TR / R1_T) / 10;
  var WEL1_P = Math.round(1000 * E1[0][1] / E1_T) / 10;
  K.check(R1_T === 320 && E1_T === 320 && R1_TR === 150 && IT1_P === 2 && TAX1_P === 37.5 && TR1_P === 46.9 && WEL1_P === 40.6, 'gov-funding');
  var bn = function (v) { return (v / 10).toFixed(1); };       /* ¥100M -> ¥ billion */
  var PX1 = 1.5;
  var Y1 = function (k) { return 84 + k * 40; };
  var RL1 = K.ids('tgov-c1-rl', 6), RB1 = K.ids('tgov-c1-rb', 6), EL1 = K.ids('tgov-c1-el', 6), EB1 = K.ids('tgov-c1-eb', 6);
  var MO1 = K.ids('tgov-c1-m', 12);
  var MONTHS = ['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'];
  var ALL1 = RL1.concat(RB1, EL1, EB1, MO1, ['tgov-c1-res', 'tgov-c1-city', 'tgov-c1-rc', 'tgov-c1-ec', 'tgov-c1-rt', 'tgov-c1-et',
    'tgov-c1-it', 'tgov-c1-t0', 'tgov-c1-t1', 'tgov-c1-t2', 'tgov-c1-t3', 'tgov-c1-t4', 'tgov-c1-terms', 'tgov-c1-moral']);
  var W1 = ['tgov-c1-w0', 'tgov-c1-w1'];
  var st1 = K.stepper({ all: ALL1, wires: W1 });
  var rev1 = function (n) { return RL1.slice(0, n).concat(RB1.slice(0, n), ['tgov-c1-rc']); };
  var exp1 = EL1.concat(EB1, ['tgov-c1-ec']);
  S.push({
    level: 'core', id: 'gov-funding', title: '公共部門の財源のしくみ', pillar: '財源', file: 'funding.md',
    tag: '市には<b>売上も利益もありません</b>。税と移転財源が入り、サービスが出ていきます。承認された予算ごとに 1 年ずつです。',
    code: N1.code,
    html: svg(wire('tgov-c1-w0', 'M 282 175 L 516 175', {}) + wire('tgov-c1-w1', 'M 516 225 L 282 225', {})) +
      node('tgov-c1-res', 60, 140, 220, 120, '<b>住民と事業者</b><small>82,000 人</small>', 'blue') +
      node('tgov-c1-city', 520, 140, 220, 120, '<b>星空市</b><small>一般会計</small>', 'green') +
      cap('tgov-c1-rc', 20, 50, 370, '入るお金 · 十億円 · 2026 年度') +
      cap('tgov-c1-ec', 410, 50, 370, '出るお金 · 十億円 · 2026 年度') +
      R1.map(function (r, k) {
        return I('tgov-c1-rl' + k, 20, Y1(k), r[0], { w: 160, h: 30, cls: 'tgov-blab hidden' }) +
          I('tgov-c1-rb' + k, 188, Y1(k), '<span>' + bn(r[1]) + '</span>', { w: Math.max(48, r[1] * PX1), h: 30, cls: 'tgov-bar ' + r[2] + ' hidden' });
      }).join('') +
      E1.map(function (r, k) {
        return I('tgov-c1-el' + k, 410, Y1(k), r[0], { w: 150, h: 30, cls: 'tgov-blab hidden' }) +
          I('tgov-c1-eb' + k, 568, Y1(k), '<span>' + bn(r[1]) + '</span>', { w: Math.max(48, r[1] * PX1), h: 30, cls: 'tgov-bar ' + r[2] + ' hidden' });
      }).join('') +
      cap('tgov-c1-rt', 20, 330, 370, fm('歳入合計：{0}', bn(R1_T))) +
      cap('tgov-c1-et', 410, 330, 370, fm('歳出合計：{0}', bn(E1_T))) +
      tag('tgov-c1-it', 410, 356, 370, fm('IT（全部署）：<b>{0}</b> · 歳出の {1}%', bn(IT1), IT1_P), 'blue') +
      MONTHS.map(function (m, k) { return I('tgov-c1-m' + k, 40 + k * 60, 190, m, { w: 56, h: 40, cls: 'tgov-cell gray hidden' }); }).join('') +
      tag('tgov-c1-t0', 40, 140, 240, '2026 年度は <b>4 月 1 日</b>に始まる', 'green') +
      tag('tgov-c1-t1', 516, 140, 240, '<b>3 月 31 日</b>に終わる', 'red') +
      tag('tgov-c1-t2', 40, 252, 400, '議会は年度の前、<b>3 月</b>に予算を議決', 'blue') +
      tag('tgov-c1-t3', 40, 300, 720, '3 月 31 日に残ったお金は戻る：翌年は使えない', 'amber') +
      tag('tgov-c1-t4', 40, 340, 720, '1 年を超える契約には別の承認が必要', 'purple') +
      I('tgov-c1-terms', 160, 70, hd('よく出てくる言葉') +
        li('<b>予算</b> yosan · 予算') + li('<b>一般会計</b> ippan kaikei · 一般会計') +
        li('<b>地方交付税</b> chihou koufuzei · 地方交付税') + li('<b>決算</b> kessan · 年度の実績') +
        li('<b>債務負担行為</b> saimu futan koui · 将来の年度の支出を約束する承認'), { w: 480, cls: 'card gray tgov-side hidden' }) +
      K.moral('tgov-c1-moral', 0, 400, 800, '公金は目的を決めて毎年議決される：それが買い方を形づくる'),
    steps: [
      st1({ line: N1.at('h', 'no'), say: '市は客に何も売りません。<b>税と移転財源</b>が入り、<b>サービス</b>が出ていきます。目指す利益はありません。',
        on: 'tgov-c1-res tgov-c1-city', w: W1, run: function (a) {
          a.send('tgov-c1-res', 'tgov-c1-city', '税');
          a.later(800, function () { a.send('tgov-c1-city', 'tgov-c1-res', 'サービス'); });
        }, wait: 3800 }),
      st1({ line: N1.at('h2', 'tax'), say: fm('星空市の自前の<b>地方税</b>（住民税、固定資産税）は {0} 十億円。財源の {1}% にすぎません。', bn(R1[0][1]), TAX1_P),
        on: rev1(1), run: function (a) { a.flash('tgov-c1-rb0'); } }),
      st1({ line: N1.at('tr'), say: fm('<b>移転財源</b>が {0}% を加えます。地方交付税は豊かな地域と貧しい地域の差をならし、補助金は市が担う国の事業をまかないます。', TR1_P),
        on: rev1(4), wait: 4000 }),
      st1({ line: N1.at('bond'), say: '<b>地方債</b>は借入れで、主に学校や道路など長く使う資産のためです。使用料などの収入が残りを埋めます。',
        on: rev1(6).concat(['tgov-c1-rt']) }),
      st1({ line: N1.at('h3', 'out'), say: fm('出るお金は入るお金と等しくなければなりません。最大の項目は<b>福祉</b>で {0}%：児童手当、介護、困っている人への支援です。', WEL1_P),
        on: rev1(6).concat(exp1, ['tgov-c1-rt', 'tgov-c1-et']), run: function (a) { a.flash('tgov-c1-eb0'); }, wait: 4000 }),
      st1({ line: N1.at('it'), say: fm('<b>IT</b> は歳出の約 {0}% で、多くの部署に分散しています。小さくても、すべてのサービスが IT に頼っています。', IT1_P),
        on: rev1(6).concat(exp1, ['tgov-c1-rt', 'tgov-c1-et', 'tgov-c1-it']), run: function (a) { a.flash('tgov-c1-eb3'); } }),
      st1({ line: N1.at('h4', 'fy', 'vote'), say: '日本の会計年度は<b>4 月 1 日から 3 月 31 日</b>です。議会は年度が始まる前の 3 月に予算を議決します。',
        on: MO1.concat(['tgov-c1-t0', 'tgov-c1-t1', 'tgov-c1-t2']), run: function (a) {
          K.mark(a, MO1, [], 'tgov-on');
          a.add('tgov-c1-m0', 'tgov-on'); a.add('tgov-c1-m11', 'tgov-on');
        } }),
      st1({ line: N1.at('roll'), say: '各年度は独立しています。<b>使い残したお金は繰り越せません</b>。だから事業は 3 月までの完了を急ぎ、複数年の契約には特別な承認が必要です。',
        on: MO1.concat(['tgov-c1-t0', 'tgov-c1-t1', 'tgov-c1-t2', 'tgov-c1-t3', 'tgov-c1-t4']), run: function (a) {
          K.mark(a, MO1, ['tgov-c1-m9', 'tgov-c1-m10', 'tgov-c1-m11'], 'tgov-on');
        }, wait: 4200 }),
      st1({ line: N1.at('h5', 'j1', 'j2', 'j3'), say: 'これらの言葉を覚えましょう。どの公共プロジェクトにも出てきます。要点：<b>年度ごと・目的別のお金</b>が、行政の IT の買い方を形づくります。',
        on: 'tgov-c1-terms tgov-c1-moral', wait: 4200 })
    ]
  });

  /* ======================= 2. National vs local government ======================= */
  var N2 = K.notes('gov-national-local', [
    ['h', '# 国と地方の行政'],
    ['three', '3 つの階層：国、都道府県、市区町村'],
    ['', ''],
    ['h2', '# だれが何をするか'],
    ['mun', '市区町村：住民が訪れる窓口'],
    ['pref', '都道府県：警察、高校、広域の仕事'],
    ['nat', '国：法律、年金、国税'],
    ['del', '国の仕事の一部は市区町村が担う'],
    ['', ''],
    ['h3', '# お金'],
    ['gap', '国は税を多く集め、地方は多く使う'],
    ['', ''],
    ['h4', '# IT にとってなぜ重要か'],
    ['dup', '同じ法律、ばらばらのシステム'],
    ['da', 'デジタル庁（2021 年）が共通ルールを定める'],
    ['', ''],
    ['h5', '# 日本語の用語'],
    ['j1', '都道府県 todoufuken · 都道府県'],
    ['j2', '市区町村 shikuchouson · 市区町村'],
    ['j3', '法定受託事務 · 地方が担う国の仕事']
  ]);
  var MUN2 = 1718, WARDS2 = 23, PREF2 = 47;
  var TAX2 = [60, 40], SPEND2 = [40, 60];            /* nation : local, rough shares in % (rounded) */
  K.check(MUN2 + WARDS2 === 1741 && TAX2[0] + TAX2[1] === 100 && SPEND2[0] + SPEND2[1] === 100, 'gov-national-local');
  var T2 = ['tgov-c2-nat', 'tgov-c2-pref', 'tgov-c2-mun'];
  var GRID2 = K.ids('tgov-c2-g', 24);
  var ALL2 = T2.concat(GRID2, ['tgov-c2-res', 'tgov-c2-side', 'tgov-c2-tc', 'tgov-c2-tn', 'tgov-c2-tl', 'tgov-c2-sc', 'tgov-c2-sn', 'tgov-c2-sl',
    'tgov-c2-gc', 'tgov-c2-da', 'tgov-c2-moral']);
  var W2 = ['tgov-c2-w0', 'tgov-c2-w1'];
  var st2 = K.stepper({ all: ALL2, wires: W2, side: 'tgov-c2-side' });
  var TW2 = 270;
  S.push({
    level: 'core', id: 'gov-national-local', title: '国と地方の行政サービス', pillar: '構造', file: 'levels.md',
    tag: '法律の多くは国が作りますが、住民が実際に使うサービスの多くは<b>市の窓口</b>が届けます。',
    code: N2.code,
    html: svg(wire('tgov-c2-w0', 'M 40 100 L 24 100 L 24 300 L 38 300', {}) + wire('tgov-c2-w1', 'M 260 352 L 260 342', {})) +
      node('tgov-c2-nat', 40, 60, 440, 80, '<b>国</b><small>府省庁</small>', 'purple') +
      node('tgov-c2-pref', 40, 160, 440, 80, fm('<b>{0} 都道府県</b><small>広域のサービス</small>', PREF2), 'blue') +
      node('tgov-c2-mun', 40, 260, 440, 80, fm('<b>{0} 市区町村</b><small>{1} 市町村 + 東京 {2} 区</small>', K.num(MUN2 + WARDS2), K.num(MUN2), WARDS2), 'green') +
      tag('tgov-c2-res', 150, 354, 220, '住民の愛子さん', 'gray') +
      I('tgov-c2-side', 510, 60, '', { w: 270, cls: 'card gray tgov-side hidden' }) +
      cap('tgov-c2-tc', 510, 64, TW2, '税の徴収（おおよその割合）') +
      I('tgov-c2-tn', 510, 90, '<span>' + fm('国 {0}%', TAX2[0]) + '</span>', { w: TW2 * TAX2[0] / 100, h: 40, cls: 'tgov-seg purple hidden' }) +
      I('tgov-c2-tl', 510 + TW2 * TAX2[0] / 100, 90, '<span>' + fm('地方 {0}%', TAX2[1]) + '</span>', { w: TW2 * TAX2[1] / 100, h: 40, cls: 'tgov-seg green hidden' }) +
      cap('tgov-c2-sc', 510, 150, TW2, '最終支出（おおよその割合）') +
      I('tgov-c2-sn', 510, 176, '<span>' + fm('国 {0}%', SPEND2[0]) + '</span>', { w: TW2 * SPEND2[0] / 100, h: 40, cls: 'tgov-seg purple hidden' }) +
      I('tgov-c2-sl', 510 + TW2 * SPEND2[0] / 100, 176, '<span>' + fm('地方 {0}%', SPEND2[1]) + '</span>', { w: TW2 * SPEND2[1] / 100, h: 40, cls: 'tgov-seg green hidden' }) +
      GRID2.map(function (id, k) {
        var tones = ['blue', 'green', 'amber', 'purple', 'red', 'gray'];
        return I(id, 514 + (k % 6) * 44, 110 + Math.floor(k / 6) * 38, '', { w: 36, h: 28, cls: 'tgov-mini ' + tones[(k * 5 + Math.floor(k / 6)) % 6] + ' hidden' });
      }).join('') +
      cap('tgov-c2-gc', 510, 64, 270, '1 つの箱 = 1 つの市の独自システム') +
      tag('tgov-c2-da', 510, 280, 270, '<b>デジタル庁</b> · 2021 年 9 月から', 'purple') +
      K.moral('tgov-c2-moral', 0, 400, 800, '法律は上から、サービスの多くは市の窓口で'),
    steps: [
      st2({ line: N2.at('h', 'three'), say: '日本の行政には<b>3 つの階層</b>があります。住民の愛子さんは 3 つすべてと関わりますが、主に一番下の階層と関わります。',
        on: T2.concat(['tgov-c2-res']), w: 'tgov-c2-w1', run: function (a) { K.mark(a, T2, [], 'tgov-on'); } }),
      st2({ line: N2.at('h2', 'mun'), say: fm('約 {0} の<b>市区町村</b>が窓口を担います。住民記録、健康保険、児童手当、学校、ごみです。', K.num(MUN2 + WARDS2)),
        on: T2.concat(['tgov-c2-res']), w: 'tgov-c2-w1',
        side: ['市区町村', '住民基本台帳と証明書', '国民健康保険', '児童手当の支給', '小学校、ごみ収集'],
        run: function (a) { K.mark(a, T2, ['tgov-c2-mun'], 'tgov-on'); a.send('tgov-c2-res', 'tgov-c2-mun', '転入'); }, wait: 4000 }),
      st2({ line: N2.at('pref'), say: fm('{0} の<b>都道府県</b>は広域の仕事を担います。警察、高校、そして単独ではすべてを担えない小さな町の支援です。', PREF2),
        on: T2.concat(['tgov-c2-res']), w: 'tgov-c2-w1',
        side: ['都道府県', '警察', '県立高校', '災害時の調整', '小規模市町村の支援'],
        run: function (a) { K.mark(a, T2, ['tgov-c2-pref'], 'tgov-on'); } }),
      st2({ line: N2.at('nat'), say: '<b>国</b>は法律を作り、一部のサービスを直接運営します。公的年金、国税、出入国管理です。',
        on: T2.concat(['tgov-c2-res']), w: 'tgov-c2-w1',
        side: ['国', '法律と全国の基準', '公的年金', '国税', '出入国管理'],
        run: function (a) { K.mark(a, T2, ['tgov-c2-nat'], 'tgov-on'); } }),
      st2({ line: N2.at('del'), say: '国の仕事の一部は<b>委託</b>されています。市区町村が国に代わって戸籍を管理し、国政選挙を行います。',
        on: T2.concat(['tgov-c2-res']), w: 'tgov-c2-w0 tgov-c2-w1',
        side: ['法定受託事務', '戸籍', '国政選挙', 'ルールは国、仕事は市'],
        run: function (a) { K.mark(a, T2, ['tgov-c2-nat', 'tgov-c2-mun'], 'tgov-on'); }, wait: 4000 }),
      st2({ line: N2.at('h3', 'gap'), say: fm('国は税の約 {0}% を集めますが、最終支出の約 {1}% は地方が行います。その差を<b>移転財源</b>が埋めます。', TAX2[0], SPEND2[1]),
        on: T2.concat(['tgov-c2-tc', 'tgov-c2-tn', 'tgov-c2-tl', 'tgov-c2-sc', 'tgov-c2-sn', 'tgov-c2-sl']),
        run: function (a) { K.mark(a, T2, [], 'tgov-on'); a.send('tgov-c2-tn', 'tgov-c2-sl', '移転財源'); }, wait: 4200 }),
      st2({ line: N2.at('h4', 'dup'), say: '何十年もの間、各市区町村は同じ国の法律のために<b>独自のシステム</b>を買ってきました。法改正が 1 回あると、同じ改修に何度も費用を払うことになりました。',
        on: T2.concat(GRID2, ['tgov-c2-gc']), run: function (a) { K.mark(a, T2, ['tgov-c2-mun'], 'tgov-on'); }, wait: 4200 }),
      st2({ line: N2.at('da'), say: '2021 年 9 月から、<b>デジタル庁</b>がすべての階層に共通するルールと基盤を定めています。その仕事は後のレッスンで出てきます。',
        on: T2.concat(GRID2, ['tgov-c2-gc', 'tgov-c2-da']), run: function (a) {
          K.mark(a, T2, ['tgov-c2-nat'], 'tgov-on');
          GRID2.forEach(function (id) { K.tone(a, id, 'blue'); });
        }, wait: 4000 }),
      st2({ line: N2.at('h5', 'j1', 'j2', 'j3'), say: 'だから公共 IT プロジェクトを計画するときは、まず法律、予算、窓口を<b>どの階層</b>が持つかを確かめましょう。それぞれ違うことがよくあります。',
        on: T2.concat(['tgov-c2-res', 'tgov-c2-moral']), w: 'tgov-c2-w0 tgov-c2-w1',
        side: ['最初に問うこと', '法律は誰のもの？', '誰が払う？', '住民に対応するのは誰？'],
        run: function (a) { K.mark(a, T2, [], 'tgov-on'); } })
    ]
  });

  /* ======================= 3. From policy to service: how public IT is bought ======================= */
  var N3 = K.notes('gov-it-chain', [
    ['h', '# 政策からサービスへ'],
    ['buyer', '買い手は公的機関で、公金を使う'],
    ['', ''],
    ['h2', '# 流れ'],
    ['c1', '1. 法律や政策がニーズを生む'],
    ['c2', '2. 予算要求、翌年度分を議決'],
    ['c3', '3. ベンダーの入札前に仕様書を作る'],
    ['c4', '4. 入札：公開でルールに基づく競争'],
    ['c5', '5. 契約、構築、3 月までに検収'],
    ['c6', '6. 運用：毎年の保守料'],
    ['c7', '7. 更改：約 5 年後に再び入札'],
    ['', ''],
    ['h3', '# なぜ調達が IT を形づくるのか'],
    ['fix', '範囲を早く固定し、大きな事前設計に'],
    ['lock', '現行ベンダーがシステムを一番よく知る'],
    ['', ''],
    ['h4', '# 日本語の用語'],
    ['j1', '仕様書 shiyousho · 仕様書'],
    ['j2', '入札 nyuusatsu · 入札'],
    ['j3', '検収 kenshuu · 検収']
  ]);
  var CH3 = [['法令・政策', '法令・政策', 'purple'], ['予算', '予算', 'blue'], ['仕様書', '仕様書', 'blue'], ['入札', '入札', 'amber'],
    ['構築', '構築・検収', 'green'], ['運用', '保守・運用', 'green'], ['更改', '更改', 'gray']];
  /* Hoshizora City tax system renewal (fictional), ¥M */
  var BUDGET3 = 180, BIDS3 = [['ベンダー A', 176], ['ベンダー B', 168], ['ベンダー C', 190]], OPS3 = 30, YEARS3 = 5;
  var valid3 = BIDS3.filter(function (b) { return b[1] <= BUDGET3; });
  var WIN3 = valid3.reduce(function (m, b) { return b[1] < m[1] ? b : m; });
  var TCO3 = WIN3[1] + OPS3 * YEARS3;
  var OPSP3 = Math.round(100 * OPS3 * YEARS3 / TCO3);
  K.check(valid3.length === 2 && BIDS3.indexOf(WIN3) === 1 && TCO3 === 318 && OPSP3 === 47, 'gov-it-chain');
  var CN3 = K.ids('tgov-c3-n', 7), CW3 = K.ids('tgov-c3-w', 6);
  var BD3 = K.ids('tgov-c3-b', 3);
  var SEGW3 = 440;
  var ALL3 = CN3.concat(BD3, ['tgov-c3-side', 'tgov-c3-ceil', 'tgov-c3-bc', 'tgov-c3-sb', 'tgov-c3-so', 'tgov-c3-tc', 'tgov-c3-one', 'tgov-c3-moral']);
  var WALL3 = CW3.concat(['tgov-c3-loop']);
  var st3 = K.stepper({ all: ALL3, wires: WALL3, side: 'tgov-c3-side' });
  var upto3 = function (n) { return CN3.slice(0, n); };
  var wto3 = function (n) { return CW3.slice(0, Math.max(0, n - 1)); };
  var on3 = function (a, k) { K.mark(a, CN3, k == null ? [] : ['tgov-c3-n' + k], 'tgov-on'); };
  var bidY3 = function (k) { return 214 + k * 46; };
  var BPX3 = 1.9;
  S.push({
    level: 'core', id: 'gov-it-chain', title: '政策からサービスへ：公共 IT の買い方', pillar: 'バリューチェーン', file: 'chain.md',
    tag: '行政では<b>買い方のルール</b>（予算、仕様書、入札）が、利用者と同じくらいシステムを形づくります。',
    code: N3.code,
    html: svg(CW3.map(function (id, k) { return wire(id, 'M ' + (120 + k * 110) + ' 102 L ' + (130 + k * 110) + ' 102', {}); }).join('') +
        wire('tgov-c3-loop', 'M 730 136 L 730 160 L 290 160 L 290 140', { cls: 'dashed' })) +
      CH3.map(function (c, k) { return node('tgov-c3-n' + k, 20 + k * 110, 70, 100, 64, '<b>' + c[0] + '</b><small>' + c[1] + '</small>', c[2]); }).join('') +
      cap('tgov-c3-bc', 20, 184, 470, fm('税務システムの入札額（百万円）· 予算 {0}', BUDGET3)) +
      BIDS3.map(function (b, k) {
        return I('tgov-c3-b' + k, 20, bidY3(k), '<span>' + b[0] + ' · ' + b[1] + '</span>', { w: b[1] * BPX3, h: 34, cls: 'tgov-bar gray hidden' });
      }).join('') +
      I('tgov-c3-ceil', 20 + BUDGET3 * BPX3, 204, '<span>' + fm('予算 {0}', BUDGET3) + '</span>', { w: 2, h: 150, cls: 'tgov-vline red hidden' }) +
      cap('tgov-c3-tc', 20, 190, SEGW3, fm('5 年間の費用：{0} 百万円', TCO3)) +
      I('tgov-c3-sb', 20, 216, '<span>' + fm('構築 {0}', WIN3[1]) + '</span>', { w: Math.round(SEGW3 * WIN3[1] / TCO3), h: 54, cls: 'tgov-seg blue hidden' }) +
      I('tgov-c3-so', 20 + Math.round(SEGW3 * WIN3[1] / TCO3), 216, '<span>' + fm('運用 {0} × {1} = {2}', OPS3, YEARS3, OPS3 * YEARS3) + '</span>', { w: SEGW3 - Math.round(SEGW3 * WIN3[1] / TCO3), h: 54, cls: 'tgov-seg green hidden' }) +
      tag('tgov-c3-one', 20, 300, 440, '次の入札：<b>入札するのは現行ベンダーだけ</b>', 'red') +
      I('tgov-c3-side', 510, 184, '', { w: 270, cls: 'card gray tgov-side hidden' }) +
      K.moral('tgov-c3-moral', 0, 400, 800, '買い手のルールは、利用者と同じくらいシステムを形づくる'),
    steps: [
      st3({ line: N3.at('h', 'buyer', 'h2', 'c1'), say: '買い手は公金を使う<b>公的機関</b>です。始まりは法律や政策で、ここでは税制改正により、星空市は税務システムを更新しなければなりません。',
        on: upto3(1), side: ['ニーズ', '来年 4 月に税法が変わる', '旧システムは 10 年前のもの', '継ぎはぎより更新が安い'],
        run: function (a) { on3(a, 0); }, wait: 4000 }),
      st3({ line: N3.at('c2'), say: fm('税務課は翌年度予算に <b>{0} 百万円</b>を要求します。議会が議決するまで何も買えません。', BUDGET3),
        on: upto3(2), w: wto3(2), side: ['予算要求', fm('構築費 {0} 百万円', BUDGET3), '秋に要求', '3 月に新年度分を議決'],
        run: function (a) { on3(a, 1); } }),
      st3({ line: N3.at('c3'), say: '職員はベンダーを選ぶ前に<b>仕様書</b>を書きます。システムが何を、いつまでにすべきかです。ベンダーは事前に意見を出せますが、決めるのは市です。',
        on: upto3(3), w: wto3(3), side: ['仕様書', '機能と件数', 'セキュリティとアクセシビリティ', '納期と受入テスト'],
        run: function (a) { on3(a, 2); } }),
      st3({ line: N3.at('c4'), say: fm('公開の<b>入札</b>：資格があれば誰でも入札できます。ベンダー C は予算 {0} 百万円を超えたので勝てません。ここでは有効な最低価格の入札が勝ちます。', BUDGET3),
        on: upto3(4).concat(BD3, ['tgov-c3-ceil', 'tgov-c3-bc']), w: wto3(4),
        side: ['入札', '入札公告', '全入札者に同じルール', fm('{0} が {1} 百万円で落札', WIN3[0], WIN3[1])],
        run: function (a) {
          on3(a, 3);
          BIDS3.forEach(function (b, k) { K.tone(a, 'tgov-c3-b' + k, b === WIN3 ? 'green' : b[1] > BUDGET3 ? 'red' : 'gray'); });
        }, wait: 4200 }),
      st3({ line: N3.at('c5'), say: '範囲を固定した契約です。ベンダーが構築し、市がテストして<b>検収</b>します。支払いは検収の後で、3 月になることが多いです。',
        on: upto3(5), w: wto3(5), side: ['契約と構築', '範囲と価格を固定', '受入テスト（検収）', '検収後に支払い'],
        run: function (a) { on3(a, 4); } }),
      st3({ line: N3.at('c6'), say: fm('その後、システムは何年も動きます。年 {0} 百万円なら、運用は 5 年間の費用の <b>{1}%</b>。構築費は請求の一部にすぎません。', OPS3, OPSP3),
        on: upto3(6).concat(['tgov-c3-tc', 'tgov-c3-sb', 'tgov-c3-so']), w: wto3(6),
        side: ['運用（保守・運用）', '毎年の保守契約', '法改正、修正、ヘルプデスク', fm('5 年間の費用の {0}%', OPSP3)],
        run: function (a) { on3(a, 5); }, wait: 4200 }),
      st3({ line: N3.at('c7', 'lock'), say: '約 5 年後、市は<b>再び入札</b>します。現行ベンダーがシステムとデータを一番よく知っているので、入札がそこ 1 社だけになることがよくあります。',
        on: upto3(7).concat(['tgov-c3-one']), w: wto3(7).concat(['tgov-c3-loop']),
        side: ['更改', '次のサイクルの新しい入札', '他社にはリスク：古いデータ、古い設計', '結果：ベンダーロックイン'],
        run: function (a) { on3(a, 6); }, wait: 4200 }),
      st3({ line: N3.at('h3', 'fix', 'lock'), say: 'だから公共 IT は今の形になります。1 年前に範囲を固定し、<b>大きな事前設計</b>、3 月の締切、そしてベンダーとの長い関係です。',
        on: upto3(7), w: wto3(7).concat(['tgov-c3-loop']),
        side: ['ルールが生むもの', 'ウォーターフォール、ビッグバン型の事業', '3 月に向けた年度末の駆け込み', '更改時の少ない入札者'],
        run: function (a) { on3(a, null); }, wait: 4200 }),
      st3({ line: N3.at('h4', 'j1', 'j2', 'j3'), say: '公共 IT を変えるには、買い方を変えます。小さなロット、オープンな仕様、市が所有するデータ。後のレッスンで使う手段です。',
        on: upto3(7).concat(['tgov-c3-moral']), w: wto3(7).concat(['tgov-c3-loop']),
        side: ['役立つ手段', '小さく分けたロット', 'オープンで標準的な仕様', '契約にデータと出口のルール'],
        run: function (a) { on3(a, null); }, wait: 4200 })
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'gov-funding': {
      facts: [
        ['会計年度', '日本では国も地方公共団体も 4 月 1 日から 3 月 31 日'],
        ['一般会計', '主たる予算。国民健康保険などの区分経理は特別会計（特別会計）で扱う'],
        ['地方交付税', '税源の差をならすために国が地方公共団体に配分するお金'],
        ['会計年度独立の原則', '各年度の支出はその年度の予算から払う。使い残しは繰り越せない'],
        ['債務負担行為', '複数年の契約に使う、将来の年度に支出することを予算で承認するもの'],
        ['決算', '年度の実績。年度終了後に報告され、監査を受ける']
      ],
      pitfalls: [
        '1 月に公的機関へ「今年度」の仕事を提案する：予算は何か月も前に決まっている。',
        '市が利益を追うと考える：市は予算内で届けたサービスで評価される。',
        '複数年の承認なしに、2 つの年度にまたがって支払う事業を計画する。'
      ],
      uses: [
        '顧客の秋の予算要求に入るように提案の時期を合わせる。',
        '市の公表予算を読み、IT にいくら使っているかを知る。',
        'なぜ 3 月 31 日までに検収が必要かをベンダーのチームに説明する。'
      ],
      interview: [
        { q: '公共 IT プロジェクトの多くが 3 月に終わるのはなぜですか？', a: '会計年度が 3 月 31 日に終わり、各年度の予算はその年度内に執行・検収・支払いしなければならないからです。' },
        { q: '日本の市のお金はどこから来ますか？', a: '自前の地方税、国と都道府県からの移転財源（地方交付税と補助金）、長く使う資産のための地方債、そして使用料です。' }
      ]
    },
    'gov-national-local': {
      facts: [
        ['3 つの階層', '国、47 都道府県、市区町村'],
        ['市区町村', '1,718 市町村と東京 23 特別区：合計 1,741'],
        ['法定受託事務', '戸籍や国政選挙など、市区町村が国に代わって行う国の仕事'],
        ['税と支出', '税は国が多くを集め、最終支出は地方公共団体が多くを行う'],
        ['デジタル庁', 'すべての階層のデジタル行政を率いるため、2021 年 9 月 1 日に発足']
      ],
      pitfalls: [
        '法律を作った省がそのまま住民向けのシステムも運営すると思い込む。',
        '市の窓口で誰が働くかを聞かずに、全国一律の解決策を設計する。',
        '小さな町には IT 職員が数人しかいないことを忘れる。'
      ],
      uses: [
        '事業の開始前に、法律、予算、窓口をどの階層が持つかを整理する。',
        'ベンダーが同じシステムを何百もの町に売る理由を理解する。',
        '住民が主に市と関わる理由を外国人の同僚に説明する。'
      ],
      interview: [
        { q: '新しい国の児童手当が発表されました。家庭に支給するのは誰ですか？', a: '通常は市区町村です。国のルールと国のお金で行うので、市のシステムを変える必要があります。' },
        { q: 'なぜ日本には別々の地方システムがこれほど多くなったのですか？', a: '各市区町村が同じ法律のために独自のシステムを買ってカスタマイズしたので、同じ改修が何度も作られたからです。' }
      ]
    },
    'gov-it-chain': {
      facts: [
        ['仕様書', '発注者の要求を、ベンダーの入札前にまとめたもの。契約の基礎'],
        ['意見招請 / RFI', '入札前に仕様書案についてベンダーに意見を求めること'],
        ['入札', '公共契約のためのルールに基づく競争。一般競争入札が原則'],
        ['予定価格', '発注者が支払う上限額。これを超える入札は落札できない'],
        ['検収', '発注者が成果物が契約どおりかを確認すること。その後に支払い'],
        ['総保有コスト（TCO）', '構築費に複数年の運用費を加えたもの。運用が半分以上になることも多い']
      ],
      pitfalls: [
        '構築費だけで入札を比べ、5 年間の保守費を無視する。',
        '現行ベンダーの製品に合わせて仕様書を書き、他社が入札できなくする。',
        'データ出力と出口を契約から外す。'
      ],
      uses: [
        '予算要求と入札公告に合わせて営業カレンダーを組む。',
        '更改の前に、市がオープンな仕様書を書くのを支援する。',
        '議会への報告のために 5 年間の費用を見積もる。'
      ],
      interview: [
        { q: '更改時に入札が 1 社だけになりやすいのはなぜですか？', a: '現行ベンダーはシステム、データ、職員をよく知っています。他社には引き継ぎのリスクと費用が大きく見えるので入札しないのです。' },
        { q: '調達はなぜ公共事業をウォーターフォールに向かわせるのですか？', a: '範囲と価格が仕様書と単年度予算で固定されるので、設計を先に済ませる必要があり、変更が難しいからです。' }
      ]
    }
  });
})();
