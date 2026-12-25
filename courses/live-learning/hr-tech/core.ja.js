/* Human Resources & HR Tech track: Foundations lessons (level 'core'): the employee lifecycle, how HR tech
 * makes money, and the people-cost terms (headcount, FTE, full cost, turnover).
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; notes are [key, text] pairs and steps find
 * their lines by key (keys are never translated), so Japanese stays aligned.
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest; wires()
 * draws exactly the listed wires), so a deep link or jump lands on the same picture as playback.
 * Numbers on stage come from fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples (Kumo Foods, Aiko Mori ...). Prices are example prices.
 * This file also defines window.THR, the helper kit the other level files of this track reuse
 * (core.js always loads first). CSS: core.css (every class and id prefixed thrtech-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  /* ======================= helper kit (shared by the whole track) ======================= */
  var TONES = 'gray blue green red amber purple';
  var T = window.THR = {
    I: I, svg: svg, wire: wire, TONES: TONES,
    tone: function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); },
    range: function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; },
    ids: function (p, n) { return T.range(n).map(function (k) { return p + k; }); },
    sum: function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); },
    /* f('Stock {0} → {1}', 50, 30): one translatable sentence with numbered slots */
    f: function (s) { var args = arguments; return s.replace(/\{(\d+)\}/g, function (m, k) { return String(args[+k + 1]); }); },
    num: function (n) { return Math.round(n).toLocaleString('en-US'); },
    yen: function (n) { return (n < 0 ? '−¥' : '¥') + Math.abs(Math.round(n)).toLocaleString('en-US'); },
    pct: function (x, d) { return (x * 100).toFixed(d === undefined ? 1 : d) + '%'; },
    hd: function (t) { return '<div class="hd">' + t + '</div>'; },
    li: function (html, cls) { return '<div class="thrtech-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; },
    fld: function (k, v, cls) { return '<div class="field' + (cls ? ' ' + cls : '') + '"><i>' + k + '</i><b>' + v + '</b></div>'; },
    /* rows: [label, value] or [label, value, 'sum'] */
    kv: function (rows) {
      return '<div class="thrtech-kv">' + rows.map(function (r) {
        var c = r[2] ? ' class="thrtech-sum"' : '';
        return '<i' + c + '>' + r[0] + '</i><span' + c + '>' + r[1] + '</span>';
      }).join('') + '</div>';
    },
    moral: function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral thrtech-moral hidden' }); },
    side: function (id, x, y, w) { return I(id, x || 478, y || 34, '', { w: w || 302, cls: 'card gray thrtech-side hidden' }); },
    check: function (ok, name) { if (!ok) throw new Error('hr-tech ' + name + ': data drifted'); },
    /* notes panel from [key, text] pairs; at('k1', 'k2') -> line index (or array) by key */
    notes: function (name, pairs) {
      var keys = pairs.map(function (p) { return p[0]; });
      return {
        code: pairs.map(function (p) { return p[1]; }).join('\n'),
        at: function () {
          var out = [];
          for (var k = 0; k < arguments.length; k++) {
            var i = keys.indexOf(arguments[k]);
            if (i < 0) throw new Error('hr-tech ' + name + ': no note line ' + arguments[k]);
            out.push(i);
          }
          return out.length === 1 ? out[0] : out;
        }
      };
    },
    /* 'a b' or ['a', 'b c'] -> ['a', 'b', 'c'] */
    split: function (on) { return [].concat(on).join(' ').split(/\s+/).filter(Boolean); },
    /* show exactly the ids in `on` among `all` */
    paint: function (a, all, on) {
      var list = T.split(on), keep = {};
      list.forEach(function (k) { keep[k] = 1; });
      var off = all.filter(function (k) { return !keep[k]; });
      if (off.length) a.hide(off);
      if (list.length) a.show(list);
    },
    /* draw exactly the wires in `on` among `all` */
    wires: function (a, all, on) {
      var list = T.split(on), keep = {};
      list.forEach(function (k) { keep[k] = 1; });
      all.forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
    },
    /* add class c to exactly the ids in `on` among `all` */
    mark: function (a, all, on, c) {
      var list = T.split(on), keep = {};
      list.forEach(function (k) { keep[k] = 1; });
      all.forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
    },
    line: function (x1, y1, x2, y2) { return 'M ' + x1 + ' ' + y1 + ' L ' + x2 + ' ' + y2; },
    /* a line from (x1,y1) to (x2,y2) with a fraction t cut off each end */
    seg: function (x1, y1, x2, y2, t) {
      var dx = x2 - x1, dy = y2 - y1;
      return T.line(Math.round(x1 + dx * t), Math.round(y1 + dy * t), Math.round(x2 - dx * t), Math.round(y2 - dy * t));
    }
  };
  var f = T.f, yen = T.yen, num = T.num, hd = T.hd, li = T.li, fld = T.fld, kv = T.kv, paint = T.paint, wires = T.wires, mark = T.mark;

  var S = [];

  /* ======================= 1. The employee lifecycle ======================= */
  var A_N = T.notes('hr-lifecycle', [
    ['h1', '# 従業員ライフサイクル'],
    ['d1', 'どの仕事も6つの段階を通ります:'],
    ['d2', '採用 → 入社 → 育成 → 給与 → 定着 → 退職'],
    ['s0', ''],
    ['h2', '# 各段階でデータが生まれる'],
    ['l1', '- 採用: 求人、候補者、内定'],
    ['l2', '- 入社: 契約、銀行口座、ID、アカウント'],
    ['l3', '- 育成: 目標、研修、評価'],
    ['l4', '- 給与: 給与、労働時間、税、社会保険'],
    ['l5', '- 定着: サーベイ、昇給の見直し、昇進'],
    ['l6', '- 退職: 最終日、最終給与、アクセス削除'],
    ['s1', ''],
    ['h3', '# 一つの記録がすべてをつなぐ'],
    ['r1', '- 内定から退職まで一つの社員番号'],
    ['r2', '- 離職率 = 退職者 ÷ 平均人数'],
    ['s2', ''],
    ['h4', '# まとめ'],
    ['t1', '一人、一つの記録、6つの段階']
  ]);
  /* Kumo Foods, one year */
  var A_START = 400, A_HIRES = 60, A_LEAVERS = 48, A_END = A_START + A_HIRES - A_LEAVERS, A_AVG = (A_START + A_END) / 2;
  var A_TURN = A_LEAVERS / A_AVG;
  T.check(A_END === 412 && A_AVG === 406 && T.pct(A_TURN) === '11.8%', 'hr-lifecycle');
  /* [stage, systems, tone] */
  var A_ST = [['採用', 'ATS', 'green'], ['入社', '人事システム · 入社手続き', 'blue'], ['育成', 'タレント · 研修', 'purple'],
    ['給与', '給与計算 · 勤怠', 'amber'], ['定着', 'サーベイ · 評価', 'red'], ['退職', '退職手続き', 'gray']];
  var A_C = { x: 232, y: 212 }, A_RX = 170, A_RY = 140, A_BW = 136, A_BH = 52;
  var A_PT = A_ST.map(function (s, k) {
    var t = (-90 + 60 * k) * Math.PI / 180;
    return { x: Math.round(A_C.x + A_RX * Math.cos(t)), y: Math.round(A_C.y + A_RY * Math.sin(t)) };
  });
  var A_S = T.ids('thrtech-lc-s', 6), A_W = T.ids('thrtech-lc-w', 6);
  var A_ALL = A_S.concat(['thrtech-lc-rec', 'thrtech-lc-side', 'thrtech-lc-moral']);
  /* what the record shows after each stage: [status, [label, value]] */
  var A_REC = [['内定承諾', ['入社日', '4月1日']], ['在籍', ['アカウント', '作成済']], ['在籍', ['研修', '2コース']],
    ['在籍', ['給与', '¥320,000']], ['在籍', ['サーベイ', '4.2 / 5']], ['退職済み', ['アクセス', '削除済み']]];
  /* side text per stage: [heading, line 1, line 2] */
  var A_SIDE = [
    ['採用 · ATS', '管理職が<b>求人申請</b>を出します。ATS (採用管理システム) が候補者を集めます。', '愛子さんは<b>内定</b>を受けて承諾します。候補者の記録が従業員の記録になります。'],
    ['入社 · 人事システム', '契約、銀行口座、税と社会保険の情報、そして<b>マイナンバー</b>を集めます。', 'ITがアカウントを作り、<b>初日</b>から仕事ができます。'],
    ['育成 · タレントと研修', '目標を決め、研修を割り当て、管理職が<b>評価</b>を書きます。', 'スキルと評価は、後の昇進の判断のために残します。'],
    ['給与 · 給与計算と勤怠', '毎月、勤怠の時間が<b>給与計算</b>に入ります: 総支給、税、社会保険、手取り。', '給与計算に間違いは許されません。給料日には正しくなければなりません。'],
    ['定着 · サーベイと評価', '<b>エンゲージメントサーベイ</b>、昇給の見直し、昇進が、良い人材を引き留めます。', '人を補充するコストは、たいてい引き留めるよりずっと高くつきます。'],
    ['退職 · 退職手続き', '最終日、<b>最終給与</b>、次の勤務先に出す書類、そして同じ日にアクセス削除。', '記録は法律が求める期間だけ保管し、その後削除します。']
  ];
  var aRec = function (a, k, cls) {
    var r = A_REC[k];
    a.text('thrtech-lc-rec', '<b>E-1042</b><small>森 愛子</small>' + fld('状態', r[0], k === 5 ? 'thrtech-bad' : '') + fld(r[1][0], r[1][1]));
    if (cls) a.add('thrtech-lc-rec', 'thrtech-alert'); else a.rm('thrtech-lc-rec', 'thrtech-alert');
  };
  var aStage = function (a, k) {
    mark(a, A_S, k < 0 ? [] : ['thrtech-lc-s' + k], 'thrtech-on');
    mark(a, A_S, A_S.filter(function (id, j) { return k >= 0 && j > k; }), 'thrtech-dim');
  };
  S.push({
    level: 'core', id: 'hr-lifecycle', title: '従業員ライフサイクル', pillar: 'ライフサイクル', file: 'lifecycle.md',
    tag: 'どの仕事も<b>採用 → 入社 → 育成 → 給与 → 定着 → 退職</b>を通り、段階ごとに専用のシステムとデータがあります。',
    code: A_N.code,
    html: svg(A_PT.map(function (p, k) { var q = A_PT[(k + 1) % 6]; return wire('thrtech-lc-w' + k, T.seg(p.x, p.y, q.x, q.y, 0.3), {}); }).join('')) +
      A_ST.map(function (s, k) {
        return I('thrtech-lc-s' + k, A_PT[k].x - A_BW / 2, A_PT[k].y - A_BH / 2, '<b>' + s[0] + '</b><small>' + s[1] + '</small>', { w: A_BW, h: A_BH, cls: 'thrtech-node ' + s[2] + ' hidden' });
      }).join('') +
      I('thrtech-lc-rec', A_C.x - 78, A_C.y - 58, '', { w: 156, cls: 'thrtech-emp blue hidden' }) +
      T.side('thrtech-lc-side') +
      T.moral('thrtech-lc-moral', '一人、一つの記録、6つの段階'),
    steps: [
      { line: A_N.at('h1', 'd1', 'd2'), say: 'どの仕事も6つの段階を通ります: <b>採用、入社、育成、給与、定着、退職</b>。人事の仕事も人事ソフトも、このループに沿っています。', run: function (a) {
        aStage(a, -1);
        a.text('thrtech-lc-side', hd('クモフーズ') + li(f('従業員<b>{0}</b>人の、福岡の食品メーカーです。', A_START)) +
          li('6人の人事チームが、毎年全員についてこのループを回しています。'));
        paint(a, A_ALL, A_S.concat('thrtech-lc-side')); wires(a, A_W, A_W);
      }, wait: 3600 },
      { line: A_N.at('h2', 'l1'), say: '<b>採用</b>: 管理職が求人を出し、候補者が応募し、一人が内定を受けます。愛子さんは承諾し、社員番号E-1042を受け取ります。', run: function (a) {
        aStage(a, 0); aRec(a, 0);
        a.text('thrtech-lc-side', hd(A_SIDE[0][0]) + li(A_SIDE[0][1]) + li(A_SIDE[0][2]));
        paint(a, A_ALL, A_S.concat('thrtech-lc-side thrtech-lc-rec')); wires(a, A_W, A_W);
        a.flash('thrtech-lc-s0');
      }, wait: 3800 },
      { line: A_N.at('l2'), say: '<b>入社</b>: 契約、銀行口座、税の情報が人事システムに入り、初日の前にITがアカウントを作ります。', run: function (a) {
        aStage(a, 1); aRec(a, 1);
        a.text('thrtech-lc-side', hd(A_SIDE[1][0]) + li(A_SIDE[1][1]) + li(A_SIDE[1][2]));
        paint(a, A_ALL, A_S.concat('thrtech-lc-side thrtech-lc-rec')); wires(a, A_W, A_W);
        a.flash('thrtech-lc-s1');
      }, wait: 3800 },
      { line: A_N.at('l3'), say: '<b>育成</b>: 目標、研修、評価。このデータが後で昇進や昇給を決めます。', run: function (a) {
        aStage(a, 2); aRec(a, 2);
        a.text('thrtech-lc-side', hd(A_SIDE[2][0]) + li(A_SIDE[2][1]) + li(A_SIDE[2][2]));
        paint(a, A_ALL, A_S.concat('thrtech-lc-side thrtech-lc-rec')); wires(a, A_W, A_W);
        a.flash('thrtech-lc-s2');
      }, wait: 3600 },
      { line: A_N.at('l4'), say: '<b>給与</b>: 毎月、勤怠の時間が給与計算に流れます。給料日に必ず正しくなければならない唯一の段階です。', run: function (a) {
        aStage(a, 3); aRec(a, 3);
        a.text('thrtech-lc-side', hd(A_SIDE[3][0]) + li(A_SIDE[3][1]) + li(A_SIDE[3][2]));
        paint(a, A_ALL, A_S.concat('thrtech-lc-side thrtech-lc-rec')); wires(a, A_W, A_W);
        a.flash('thrtech-lc-s3');
      }, wait: 3800 },
      { line: A_N.at('l5'), say: '<b>定着</b>: サーベイ、昇給の見直し、昇進。良い人を引き留めるほうが、新しく採用するより安くつきます。', run: function (a) {
        aStage(a, 4); aRec(a, 4);
        a.text('thrtech-lc-side', hd(A_SIDE[4][0]) + li(A_SIDE[4][1]) + li(A_SIDE[4][2]));
        paint(a, A_ALL, A_S.concat('thrtech-lc-side thrtech-lc-rec')); wires(a, A_W, A_W);
        a.flash('thrtech-lc-s4');
      }, wait: 3600 },
      { line: A_N.at('l6'), say: '<b>退職</b>: 最終給与、次の勤務先への書類、そして最終日にすべてのアカウントを閉じます。', run: function (a) {
        aStage(a, 5); aRec(a, 5, true);
        a.text('thrtech-lc-side', hd(A_SIDE[5][0]) + li(A_SIDE[5][1]) + li(A_SIDE[5][2]));
        paint(a, A_ALL, A_S.concat('thrtech-lc-side thrtech-lc-rec')); wires(a, A_W, A_W);
        a.flash('thrtech-lc-s5');
      }, wait: 3800 },
      { line: A_N.at('h3', 'r1', 'r2'), say: f('一つの社員番号がすべての段階をつなぎます。1年でクモは{0}人を採用し{1}人が退職しました。離職率は<b>{2}</b>です。', A_HIRES, A_LEAVERS, T.pct(A_TURN)), run: function (a) {
        mark(a, A_S, A_S, 'thrtech-on'); mark(a, A_S, [], 'thrtech-dim');
        a.text('thrtech-lc-rec', '<b>E-1042</b><small>一つのID、6つの段階</small>' + fld('システム', '6') + fld('記録', '1'));
        a.rm('thrtech-lc-rec', 'thrtech-alert');
        a.text('thrtech-lc-side', hd('クモフーズの1年') + kv([['期首', num(A_START)], ['採用', '+' + A_HIRES], ['退職済み', '−' + A_LEAVERS], ['期末', num(A_END), 1]]) +
          li(f('離職率 = {0} ÷ 平均 {1} = <b>{2}</b>', A_LEAVERS, A_AVG, T.pct(A_TURN))));
        paint(a, A_ALL, A_S.concat('thrtech-lc-side thrtech-lc-rec')); wires(a, A_W, A_W);
      }, wait: 4200 },
      { line: A_N.at('h4', 't1'), say: '一人、一つの記録、6つの段階。このトラックの人事システムは、どれもこのループの<b>一部分</b>を受け持ちます。', run: function (a) {
        mark(a, A_S, A_S, 'thrtech-on'); mark(a, A_S, [], 'thrtech-dim');
        a.text('thrtech-lc-rec', '<b>E-1042</b><small>一つのID、6つの段階</small>' + fld('システム', '6') + fld('記録', '1'));
        a.rm('thrtech-lc-rec', 'thrtech-alert');
        a.text('thrtech-lc-side', hd('次へ') + li('各段階のソフトを誰が売り、どう課金しているか。') + li('給与以外も含めて、人が本当にいくらかかるか。'));
        paint(a, A_ALL, A_S.concat('thrtech-lc-side thrtech-lc-rec thrtech-lc-moral')); wires(a, A_W, A_W);
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. How HR tech makes money ======================= */
  var B_N = T.notes('hr-money', [
    ['h1', '# 人事テックの稼ぎ方'],
    ['d1', '買い手: 人事部長とCFO'],
    ['s0', ''],
    ['h2', '# ベンダーの4つの課金方法'],
    ['m1', '- ソフトウェア: 従業員1人あたり月額 (PEPM)'],
    ['m2', '- アウトソーシング (BPO): 給与明細1枚ごと、または業務ごと'],
    ['m3', '- 求人サイト: 掲載ごと'],
    ['m4', '- 人材紹介会社: 成功報酬、初年度年収の%'],
    ['s1', ''],
    ['h3', '# 給与ソフトが乗り換えられにくい理由'],
    ['k1', '- 乗り換えは危険: 給与は絶対に失敗できない'],
    ['k2', '- だから契約は何年も続き、解約は少ない'],
    ['s2', ''],
    ['h4', '# 支出を読む'],
    ['r1', '- 採用の手数料はソフト代を上回ることが多い'],
    ['s3', ''],
    ['h5', '# まとめ'],
    ['t1', '1人ごと、明細ごと、採用ごと']
  ]);
  var B_HC = 400;
  var B_MOD = [['コア人事', 400], ['給与計算', 300], ['勤怠', 200]];
  var B_PEPM = T.sum(B_MOD.map(function (m) { return m[1]; })), B_SUITE = B_PEPM * B_HC * 12;
  var B_SLIP = 1200, B_BPO = B_SLIP * B_HC * 12;
  var B_POSTS = 10, B_POST = 250000, B_BOARDS = B_POSTS * B_POST;
  var B_FEE = 0.35, B_PAY = 5000000, B_AHIRES = 6, B_PERHIRE = B_FEE * B_PAY, B_AGENCY = B_PERHIRE * B_AHIRES;
  var B_TOTAL = B_SUITE + B_BOARDS + B_AGENCY, B_ASHARE = B_AGENCY / B_TOTAL;
  T.check(B_PEPM === 900 && B_SUITE === 4320000 && B_BPO === 5760000 && B_BOARDS === 2500000 && B_PERHIRE === 1750000 &&
    B_AGENCY === 10500000 && B_TOTAL === 17320000 && T.pct(B_ASHARE, 0) === '61%', 'hr-money');
  /* vendor cards: [name, how they charge, tone] */
  var B_V = [['人事ソフトスイート', 'サブスクリプション · PEPM', 'blue'], ['給与アウトソーシング (BPO)', '明細1枚ごとの料金', 'purple'],
    ['求人サイト', '掲載ごとの料金', 'amber'], ['人材紹介会社', '成功報酬 · 年収の%', 'red']];
  var B_VY = [34, 118, 202, 286], B_VX = 196, B_VW = 256;
  var B_C = T.ids('thrtech-mn-v', 4), B_W = T.ids('thrtech-mn-w', 4);
  var B_ALL = B_C.concat(['thrtech-mn-buy', 'thrtech-mn-side', 'thrtech-mn-moral']);
  /* vals[k] = yearly figure on card k (or '') */
  var bCards = function (a, vals, on) {
    B_V.forEach(function (v, k) {
      a.text('thrtech-mn-v' + k, hd(v[0]) + '<div class="thrtech-cap">' + v[1] + '</div>' + (vals[k] ? fld('年額', vals[k]) : ''));
    });
    mark(a, B_C, on === undefined ? [] : ['thrtech-mn-v' + on], 'thrtech-alert');
  };
  var bShow = function (a, n, extra) {
    paint(a, B_ALL, B_C.slice(0, n).concat(['thrtech-mn-buy', 'thrtech-mn-side'], extra || []));
    wires(a, B_W, B_W.slice(0, n));
  };
  S.push({
    level: 'core', id: 'hr-money', title: '人事テックの稼ぎ方', pillar: 'ビジネス', file: 'money.md',
    tag: '人事テックのベンダーは<b>従業員1人ごと</b>、<b>明細1枚ごと</b>、<b>採用1件ごと</b>に課金し、採用の手数料が最大の項目になることがよくあります。',
    code: B_N.code,
    html: svg(B_VY.map(function (y, k) { return wire('thrtech-mn-w' + k, T.line(150, 214, B_VX - 4, y + 36), { cls: 'dashed' }); }).join('')) +
      I('thrtech-mn-buy', 20, 172, '<b>クモフーズ</b><small>' + f('従業員{0}人', B_HC) + '</small><small>¥を支払う</small>', { w: 130, h: 84, cls: 'thrtech-node green hidden' }) +
      B_V.map(function (v, k) { return I('thrtech-mn-v' + k, B_VX, B_VY[k], '', { w: B_VW, cls: 'card thrtech-card ' + v[2] + ' hidden' }); }).join('') +
      T.side('thrtech-mn-side') +
      T.moral('thrtech-mn-moral', '1人ごと、明細ごと、採用ごと'),
    steps: [
      { line: B_N.at('h1', 'd1'), say: '人事テックに払うのは誰でしょう? クモフーズのような会社です。<b>人事部長</b>が選び、<b>CFO</b>が予算を承認します。', run: function (a) {
        bCards(a, []);
        a.text('thrtech-mn-side', hd('買い手') + li(f('クモフーズ: 従業員<b>{0}</b>人、人事チーム6人。', B_HC)) +
          li('ライフサイクルのいくつもの段階でベンダーに支払っています。お金の流れを追ってみましょう。'));
        bShow(a, 0);
      }, wait: 3400 },
      { line: B_N.at('h2', 'm1'), say: f('人事スイートは<b>従業員1人あたり月額</b> (PEPM) で課金します。モジュールごとに価格が加わり、ここでは月額¥{0} PEPMです。', B_PEPM), run: function (a) {
        bCards(a, [], 0);
        a.text('thrtech-mn-side', hd('価格表 (価格は例)') +
          kv(B_MOD.map(function (m) { return [m[0], yen(m[1]) + ' PEPM']; }).concat([['合計', yen(B_PEPM) + ' PEPM', 1]])) +
          li('モジュールが増えるほど、1人あたりの価格は上がります。'));
        bShow(a, 1);
      }, wait: 3800 },
      { line: B_N.at('m1'), say: f('{0} × {1}人 × 12か月 = 年<b>{2}</b>。クモが採用すると、ベンダーの売上も伸びます。', yen(B_PEPM), B_HC, yen(B_SUITE)), run: function (a) {
        bCards(a, [yen(B_SUITE)], 0);
        a.text('thrtech-mn-side', hd('継続収益') + li(f('{0} × {1} × 12 = <b>{2}</b>', yen(B_PEPM), B_HC, yen(B_SUITE))) +
          li('ベンダーはこれを<b>ARR</b> (年間経常収益) と呼びます。顧客の人数とともに伸びます。'));
        bShow(a, 1);
      }, wait: 3800 },
      { line: B_N.at('h3', 'k1', 'k2'), say: '給与ソフトは<b>乗り換えられにくい</b>製品です。変えると給料日を間違える危険があるため、企業は何年も契約し、めったに解約しません。', run: function (a) {
        bCards(a, [yen(B_SUITE)], 0);
        a.text('thrtech-mn-side', hd('顧客が離れない理由') + li('給料日の失敗は、全従業員に一度に響きます。', 'thrtech-no') +
          li('だから給与の移行は、並行稼働を含む数か月のプロジェクトです。') + li('解約が少ないので、給与はベンダーにとって貴重な製品です。', 'thrtech-yes'));
        bShow(a, 1);
      }, wait: 3800 },
      { line: B_N.at('m2'), say: f('給与を<b>外部委託</b>する会社もあります。BPO会社は明細1枚ごとに課金します: {0} × {1} × 12 = 年{2}。', yen(B_SLIP), B_HC, yen(B_BPO)), run: function (a) {
        bCards(a, [yen(B_SUITE), yen(B_BPO)], 1);
        a.text('thrtech-mn-side', hd('アウトソーシング (BPO)') + li('BPO = ビジネス・プロセス・アウトソーシング。ベンダーのスタッフが業務を回します。') +
          li('買うのはソフトだけでなく、人と業務です。クモは使っていません。'));
        bShow(a, 2);
      }, wait: 3800 },
      { line: B_N.at('m3'), say: f('候補者を探すため、クモは<b>求人サイト</b>に掲載ごとに払います: {0}件 × {1} = {2}。', B_POSTS, yen(B_POST), yen(B_BOARDS)), run: function (a) {
        bCards(a, [yen(B_SUITE), yen(B_BPO), yen(B_BOARDS)], 2);
        a.text('thrtech-mn-side', hd('求人サイト') + li('採用できてもできなくても、広告に払います。') +
          li(f('{0}件 × {1} = <b>{2}</b>', B_POSTS, yen(B_POST), yen(B_BOARDS))));
        bShow(a, 3);
      }, wait: 3600 },
      { line: B_N.at('m4'), say: f('<b>人材紹介会社</b>は成功したときだけ課金し、この例では初年度年収の約{0}、1件{1}です。', T.pct(B_FEE, 0), yen(B_PERHIRE)), run: function (a) {
        bCards(a, [yen(B_SUITE), yen(B_BPO), yen(B_BOARDS), yen(B_AGENCY)], 3);
        a.text('thrtech-mn-side', hd('人材紹介会社') + li(f('{0} × {1} = 1件<b>{2}</b>', T.pct(B_FEE, 0), yen(B_PAY), yen(B_PERHIRE))) +
          li(f('今年の採用{0}人 = <b>{1}</b>', B_AHIRES, yen(B_AGENCY))));
        bShow(a, 4);
      }, wait: 3800 },
      { line: B_N.at('h4', 'r1'), say: f('クモの支出を合計すると、紹介会社が<b>{0}</b>を占めます。だから人事テックはリファラルや直接採用のツールも売っています。', T.pct(B_ASHARE, 0)), run: function (a) {
        bCards(a, [yen(B_SUITE), yen(B_BPO), yen(B_BOARDS), yen(B_AGENCY)], 3);
        a.text('thrtech-mn-side', hd('クモの今年の人事支出') +
          kv([['人事スイート', yen(B_SUITE)], ['求人サイト', yen(B_BOARDS)], ['人材紹介会社', yen(B_AGENCY)], ['合計', yen(B_TOTAL), 1]]) +
          li(f('紹介会社 = 合計の<b>{0}</b>', T.pct(B_ASHARE, 0)), 'thrtech-no'));
        bShow(a, 4);
      }, wait: 4200 },
      { line: B_N.at('h5', 't1'), say: '1人ごと、明細ごと、採用ごと: <b>ベンダーの課金方法</b>を知れば、何を伸ばしたいのかがわかります。', run: function (a) {
        bCards(a, [yen(B_SUITE), yen(B_BPO), yen(B_BOARDS), yen(B_AGENCY)]);
        a.text('thrtech-mn-side', hd('価格でベンダーを読む') + li('PEPM: あなたが成長すると伸びる。') + li('明細ごと: あなたの業務を代わりに回す。') + li('採用ごと: あなたが外から採用すると儲かる。'));
        bShow(a, 4, 'thrtech-mn-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. People costs: headcount, FTE, full cost, turnover ======================= */
  var C_N = T.notes('hr-cost', [
    ['h1', '# 人を数える'],
    ['c1', '人数: 何人いるか'],
    ['c2', 'FTE: 常勤換算で、どれだけの労働時間か'],
    ['c3', 'FTE = 週の労働時間 ÷ フルタイムの時間 (40)'],
    ['s0', ''],
    ['h2', '# 人にかかるコスト'],
    ['p1', '- 給与は始まりにすぎない'],
    ['p2', '- 会社負担の社会保険も'],
    ['p3', '- 福利厚生と通勤手当も'],
    ['s1', ''],
    ['h3', '# 離職率'],
    ['u1', '離職率 = 退職者 ÷ 平均人数'],
    ['u2', '退職者1人ごとに採用・研修・生産性の損失がかかる'],
    ['s2', ''],
    ['h4', '# まとめ'],
    ['t1', '給与だけでなく、人数・FTE・総コストを数える']
  ]);
  /* store team: [count, weekly hours] */
  var C_GRP = [[10, 40], [12, 20], [4, 10]], C_FULL = 40;
  var C_HC = T.sum(C_GRP.map(function (g) { return g[0]; }));
  var C_FTE = T.sum(C_GRP.map(function (g) { return g[0] * g[1] / C_FULL; }));
  var C_SAL = 4800000, C_SIR = 0.15, C_SI = C_SAL * C_SIR, C_BEN = 180000, C_COST = C_SAL + C_SI + C_BEN, C_X = C_COST / C_SAL;
  var C_REPL = 1500000, C_TURNCOST = A_LEAVERS * C_REPL;
  T.check(C_HC === 26 && C_FTE === 17 && C_SI === 720000 && C_COST === 5700000 && C_X.toFixed(2) === '1.19' && C_TURNCOST === 72000000, 'hr-cost');
  var C_PEOPLE = [];
  C_GRP.forEach(function (g, gi) { for (var j = 0; j < g[0]; j++) C_PEOPLE.push({ g: gi, j: j, fill: g[1] / C_FULL }); });
  var C_P = T.ids('thrtech-cs-p', C_HC), C_ROWY = [62, 122, 182];
  var C_GL = ['フルタイム · 40時間', 'パート · 20時間', 'パート · 10時間'];
  var C_BS = 13; /* px per person in the count bars */
  var C_MPX = 72; /* px per ¥1M in the cost bar */
  var C_SEG = [['thrtech-cs-c0', C_SAL, 'blue'], ['thrtech-cs-c1', C_SI, 'amber'], ['thrtech-cs-c2', C_BEN, 'purple']];
  var C_FIX = ['thrtech-cs-g0', 'thrtech-cs-g1', 'thrtech-cs-g2', 'thrtech-cs-hcl', 'thrtech-cs-hc', 'thrtech-cs-ftel', 'thrtech-cs-fte',
    'thrtech-cs-c0', 'thrtech-cs-c1', 'thrtech-cs-c2', 'thrtech-cs-cl', 'thrtech-cs-turn', 'thrtech-cs-side', 'thrtech-cs-moral'];
  var C_ALL = C_P.concat(C_FIX);
  var cX = function (k) { var p = C_PEOPLE[k]; return 30 + 34 * p.j; };
  /* fte: show partial fills; segs: how many cost segments */
  var cPeople = function (a, fte) {
    C_PEOPLE.forEach(function (p, k) { a.css('thrtech-cs-p' + k, '--f', fte ? String(p.fill) : '1'); });
  };
  var cBars = function (a, hc, fte) {
    a.css('thrtech-cs-hc', 'width', (hc ? C_HC * C_BS : 0) + 'px');
    a.css('thrtech-cs-fte', 'width', (fte ? C_FTE * C_BS : 0) + 'px');
  };
  var cCost = function (a, n) {
    var x = 30;
    C_SEG.forEach(function (s, k) {
      var w = k < n ? Math.round(s[1] / 1e6 * C_MPX) : 0;
      a.css(s[0], 'left', x + 'px'); a.css(s[0], 'width', w + 'px'); x += w;
    });
  };
  var cBase = function (a, o) {
    cPeople(a, o.fte); cBars(a, o.hc, o.fteBar); cCost(a, o.cost || 0);
    var on = C_P.concat(['thrtech-cs-g0', 'thrtech-cs-g1', 'thrtech-cs-g2', 'thrtech-cs-side']);
    if (o.hc) on.push('thrtech-cs-hcl', 'thrtech-cs-hc');
    if (o.fteBar) on.push('thrtech-cs-ftel', 'thrtech-cs-fte');
    if (o.cost) on.push('thrtech-cs-cl', 'thrtech-cs-c0', 'thrtech-cs-c1', 'thrtech-cs-c2');
    if (o.turn) on.push('thrtech-cs-turn');
    if (o.moral) on.push('thrtech-cs-moral');
    paint(a, C_ALL, on);
  };
  S.push({
    level: 'core', id: 'hr-cost', title: '人数・FTE・人にかかる総コスト', pillar: '重要用語', file: 'people-cost.md',
    tag: '人事は<b>人数</b>を、予算は<b>FTE</b>を数え、人には<b>給与</b>以上のコストがかかります。',
    code: C_N.code,
    html: C_GL.map(function (t, k) { return I('thrtech-cs-g' + k, 30, C_ROWY[k] - 22, t, { w: 300, cls: 'thrtech-cap hidden' }); }).join('') +
      C_PEOPLE.map(function (p, k) { return I('thrtech-cs-p' + k, cX(k), C_ROWY[p.g], '<i></i>', { w: 26, h: 30, cls: 'thrtech-dot hidden' }); }).join('') +
      I('thrtech-cs-hcl', 30, 232, '人数', { w: 92, h: 22, cls: 'thrtech-blab hidden' }) +
      I('thrtech-cs-hc', 130, 232, '<span>' + C_HC + '</span>', { w: 0, h: 22, cls: 'thrtech-bar blue hidden' }) +
      I('thrtech-cs-ftel', 30, 262, 'FTE', { w: 92, h: 22, cls: 'thrtech-blab hidden' }) +
      I('thrtech-cs-fte', 130, 262, '<span>' + C_FTE + '</span>', { w: 0, h: 22, cls: 'thrtech-bar green hidden' }) +
      I('thrtech-cs-cl', 30, 300, f('従業員1人の年間総コスト: <b>{0}</b>', yen(C_COST)), { w: 430, cls: 'thrtech-cap hidden' }) +
      C_SEG.map(function (s) { return I(s[0], 30, 326, '', { w: 0, h: 30, cls: 'thrtech-bar ' + s[2] + ' hidden' }); }).join('') +
      I('thrtech-cs-turn', 30, 300, '', { w: 430, cls: 'thrtech-tag red hidden' }) +
      T.side('thrtech-cs-side') +
      T.moral('thrtech-cs-moral', '給与だけでなく、人数・FTE・総コストを数える'),
    steps: [
      { line: C_N.at('h1'), say: 'クモフーズのある店舗チーム。人事と経理は<b>違う数え方</b>をしますが、どちらも正しいのです。', run: function (a) {
        a.text('thrtech-cs-side', hd('店舗チーム') + li('フルタイムの人もいれば、パートの人もいます。') + li('四角1つが1人で、塗りの量が週の労働時間を表します。'));
        cBase(a, {});
      }, wait: 3200 },
      { line: C_N.at('c1'), say: f('<b>人数</b>は人を数えます: {0}人。一人ひとりに契約、給与明細、評価が必要です。', C_HC), run: function (a) {
        a.text('thrtech-cs-side', hd('人数') + kv(C_GRP.map(function (g, k) { return [C_GL[k], String(g[0])]; }).concat([['人数', String(C_HC), 1]])));
        cBase(a, { hc: 1 }); a.flash('thrtech-cs-hc');
      }, wait: 3400 },
      { line: C_N.at('c2', 'c3'), say: f('<b>FTE</b> (常勤換算) は労働時間を数えます。20時間は0.5 FTE。チームは<b>{0} FTE</b>です。', C_FTE), run: function (a) {
        a.text('thrtech-cs-side', hd('FTE = 時間 ÷ 40') + kv(C_GRP.map(function (g, k) { return [f('{0} × {1}時間 ÷ 40', g[0], g[1]), String(g[0] * g[1] / C_FULL)]; }).concat([['FTE', String(C_FTE), 1]])));
        cBase(a, { hc: 1, fte: 1, fteBar: 1 }); a.flash('thrtech-cs-fte');
      }, wait: 3800 },
      { line: C_N.at('c2'), say: f('どちらも大事です。管理職は<b>{0}人分の評価</b>を書きますが、予算が払うのは<b>{1} FTE</b>分の仕事です。', C_HC, C_FTE), run: function (a) {
        a.text('thrtech-cs-side', hd('どちらの数字をいつ使う?') + li(f('人数 ({0}): 契約、給与明細、評価、席、ライセンス。', C_HC)) +
          li(f('FTE ({0}): 予算、シフト計画、労働1時間あたりのコスト。', C_FTE)) + li('レポートがどちらを使っているか、必ず書きます。', 'thrtech-yes'));
        cBase(a, { hc: 1, fte: 1, fteBar: 1 });
      }, wait: 3800 },
      { line: C_N.at('h2', 'p1'), say: f('次はお金です。フルタイムのチームリーダー、ケンの年収は<b>{0}</b>。でも、これは始まりにすぎません。', yen(C_SAL)), run: function (a) {
        a.text('thrtech-cs-side', hd('ケンの年間コスト') + kv([['給与', yen(C_SAL)]]));
        cBase(a, { hc: 1, fte: 1, fteBar: 1, cost: 1 }); a.flash('thrtech-cs-c0');
      }, wait: 3400 },
      { line: C_N.at('p2', 'p3'), say: f('会社は社会保険 (ここでは約{0}) と福利厚生も払います。ケンの本当のコストは<b>{1}</b>で、給与の{2}倍です。', T.pct(C_SIR, 0), yen(C_COST), C_X.toFixed(2)), run: function (a) {
        a.text('thrtech-cs-side', hd('ケンの年間コスト') + kv([['給与', yen(C_SAL)], [f('会社負担の社会保険 ({0})', T.pct(C_SIR, 0)), yen(C_SI)],
          ['福利厚生・通勤', yen(C_BEN)], ['総コスト', yen(C_COST), 1]]) +
          li('料率は例です。実際の料率は保険者と年度によって違います。'));
        cBase(a, { hc: 1, fte: 1, fteBar: 1, cost: 3 }); a.flash('thrtech-cs-c1 thrtech-cs-c2');
      }, wait: 4200 },
      { line: C_N.at('h3', 'u1'), say: f('<b>離職率</b> = 退職者 ÷ 平均人数。クモ全体では {0} ÷ {1} = 年<b>{2}</b>です。', A_LEAVERS, A_AVG, T.pct(A_TURN)), run: function (a) {
        a.text('thrtech-cs-turn', f('離職率 = {0} ÷ {1} = <b>{2}</b>', A_LEAVERS, A_AVG, T.pct(A_TURN)));
        a.text('thrtech-cs-side', hd('離職率') + li('期末の人数ではなく、期間の<b>平均</b>人数を使います。') +
          li('何を数えるか明記します。定年退職や契約満了も退職者に含めますか?'));
        cBase(a, { hc: 1, fte: 1, fteBar: 1, turn: 1 });
      }, wait: 3800 },
      { line: C_N.at('u2'), say: f('退職者1人に約{0} (手数料、研修、生産性の損失) かかるなら、離職はクモに年<b>{1}</b>のコストです。', yen(C_REPL), yen(C_TURNCOST)), run: function (a) {
        a.text('thrtech-cs-turn', f('退職者{0}人 × {1} = 年<b>{2}</b>', A_LEAVERS, yen(C_REPL), yen(C_TURNCOST)));
        a.text('thrtech-cs-side', hd('退職のコスト') + li('後任のための紹介会社や求人サイトの手数料。') + li('新しい人が一人前になるまでの何週間もの研修。') +
          li(f('例: 退職者1人あたり<b>{0}</b>。', yen(C_REPL)), 'thrtech-no'));
        cBase(a, { hc: 1, fte: 1, fteBar: 1, turn: 1 }); a.flash('thrtech-cs-turn');
      }, wait: 4000 },
      { line: C_N.at('h4', 't1'), say: '<b>人数・FTE・総コスト</b>を数えれば、人事とも経理とも、それぞれの数字で話せます。', run: function (a) {
        a.text('thrtech-cs-side', hd('3つの数字') + li(f('人数 <b>{0}</b> · FTE <b>{1}</b>', C_HC, C_FTE)) + li(f('総コストは給与の<b>{0}倍</b>', C_X.toFixed(2))) +
          li(f('離職率 <b>{0}</b>', T.pct(A_TURN))));
        cBase(a, { hc: 1, fte: 1, fteBar: 1, cost: 3, moral: 1 });
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'hr-lifecycle': {
      facts: [['従業員ライフサイクル', '採用、入社、育成、給与、定着、退職: どの仕事も通る段階'],
        ['人事システム (HRIS)', '人事情報システム: 誰が、どの職務で、どの契約で働いているかの基幹システム'],
        ['ATS', '採用管理システム: 求人、候補者、面接、内定'],
        ['退職手続き', '退職の手続き: 最終給与、書類、備品の返却、アクセス削除']],
      pitfalls: ['各段階を別々のプロジェクトとして扱い、それぞれが従業員データのコピーを持つ。',
        '退職者のシステムアクセスを最終日ではなく数日後に削除する。',
        '離職率を平均ではなく期末の人数で計算する。'],
      uses: ['新しい人事ソフトを買う前に、どのシステムがどの段階を受け持つか整理する。',
        '新入社員が初日にPC、アカウント、最初の仕事を持てるよう入社手続きを設計する。'],
      interview: [{ q: '従業員ライフサイクルと、各段階で生まれるデータを説明してください。', a: '採用 (求人申請、候補者、内定)、入社 (契約、口座、税、アカウント)、育成 (目標、研修、評価)、給与 (労働時間、総支給から手取りまで)、定着 (サーベイ、昇給の見直し)、退職 (最終給与、アクセス削除)。一つの社員番号ですべてをつなぐべきです。' }]
    },
    'hr-money': {
      facts: [['PEPM', '従業員1人あたり月額: 人事ソフトの一般的な価格単位'],
        ['ARR', '年間経常収益: ベンダーが毎年見込むサブスクリプション収入'],
        ['BPO', 'ビジネス・プロセス・アウトソーシング: ベンダーのスタッフが給与計算などの業務を代行する'],
        ['成功報酬', '候補者が採用されたときだけ払う紹介会社の手数料。初年度年収の一定割合が多い']],
      pitfalls: ['ソフトの価格だけを比べ、導入や連携のコストを無視する。',
        'PEPMの請求が人数とともに自動で増えることを忘れる。',
        '紹介会社の手数料のほうが大きいのに、ソフトの支出だけを見る。'],
      uses: ['ビジネスケースを作る: ソフト代と、削減できる時間や紹介手数料を比べる。',
        '価格の上限つきで給与ソフトの複数年契約を交渉する。'],
      interview: [{ q: '給与ソフトはなぜ乗り換えられにくい製品とされるのですか?', a: '乗り換えると全従業員の給料日を間違える危険があり、数か月の並行稼働が必要で、税と社会保険にも関わるからです。顧客は長期契約を結び、めったに解約しません。' }]
    },
    'hr-cost': {
      facts: [['人数', '雇用している人の数'],
        ['FTE', '常勤換算: 総労働時間 ÷ フルタイムの時間'],
        ['雇用の総コスト', '給与に会社負担の社会保険、福利厚生、手当を加えたもの'],
        ['離職率', '期間中の退職者 ÷ その期間の平均人数']],
      pitfalls: ['人数とFTEを、どちらか書かずに一つの表で報告する。',
        '新しい採用を給与だけで予算化し、後で実際のコストがずっと高いと気づく。',
        '自己都合の退職者と定年・契約満了を、断りなく混ぜる。'],
      uses: ['要員計画: 新店舗に何FTEが必要で、総コストはいくらか。',
        '部門別の離職率とそのコストを取締役会に報告する。'],
      interview: [{ q: '週40時間の人が10人、20時間の人が8人いるチームの人数とFTEは?', a: '人数18人。FTE = 10 + 8 × 20/40 = 14。' }]
    }
  });
})();
