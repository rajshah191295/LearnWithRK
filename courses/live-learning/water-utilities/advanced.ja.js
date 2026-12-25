/* Water & Utilities track: Advanced lessons (level 'adv'):
 * ageing pipes and risk-based renewal, rules / water quality / resilience, and digital and AI use cases.
 * Stage is 800 x 450 px; NOTES panel, step `line` numbers are 0-indexed note lines.
 * Every step paints its full end state; every number comes from the fixed data below, with checks that throw.
 * People, companies and figures are fictional examples; Japan facts are structural, as of 2026.
 * Every class and id starts with twaterutili- (CSS: advanced.css, shared kit in core.css). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'twaterutili-';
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
  var box = function (id, x, y, w, html, t, more, h) { return I(id, x, y, html, { w: w, h: h, cls: 'card ' + (t || 'gray') + ' ' + P + 'box hidden' + (more ? ' ' + more : '') }); };
  var chip = function (id, x, y, w, html, t) { return I(id, x, y, html, { w: w, cls: P + 'chip ' + (t || 'gray') + ' hidden' }); };
  var moral = function (id, text) { return I(id, 40, 398, '<span>' + text + '</span>', { w: 720, cls: 'moral hidden' }); };
  var field = function (label, val, vid) { return '<div class="field"><i>' + label + '</i>' + tf('<b id="{0}">', vid || '') + val + '</b></div>'; };
  var fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var S = [];

  /* ======================= 1. Ageing pipes and risk-based renewal ======================= */
  (function () {
    var p = P + 'a1-', ids = mk(p);
    var KM = 1000;
    /* age bands: [label, km, tone, past the 40-year legal life?] */
    var AGE = [['0〜19年', 240, 'green', 0], ['20〜39年', 340, 'blue', 0], ['40〜49年', 260, 'amber', 1], ['50年以上', 160, 'red', 1]];
    var SUM = AGE.reduce(function (s, b) { return s + b[1]; }, 0);
    var OLD = AGE.reduce(function (s, b) { return s + (b[3] ? b[1] : 0); }, 0);
    var OLDP = Math.round(100 * OLD / KM);
    var RENEW = 7, LIFE = 100, COSTKM = 120;              /* km a year, planning life in years, ¥M per km */
    var RATE = Math.round(1000 * RENEW / KM) / 10;
    var CYCLE = Math.round(KM / RENEW);
    var NEEDKM = KM / LIFE, BUDGET = RENEW * COSTKM, NEED = NEEDKM * COSTKM, GAP = NEED - BUDGET;
    /* pipes: [id, built, material, where, likelihood 1-5, consequence 1-5] */
    var PIPES = [
      ['P-101', 1968, '鋳鉄管', '病院へ向かう幹線', 4, 5],
      ['P-214', 1979, 'ダクタイル鋳鉄管', '住宅団地', 3, 2],
      ['P-305', 1972, '石綿セメント管', '短い行き止まり', 5, 1],
      ['P-412', 1985, '塩ビ管', '線路の横断部の下', 3, 4],
      ['P-520', 2001, 'ダクタイル・耐震継手', '通学路', 1, 3]
    ];
    var RISK = PIPES.map(function (q) { return q[4] * q[5]; });
    var byAge = PIPES.map(function (q, k) { return k; }).sort(function (x, y) { return PIPES[x][1] - PIPES[y][1]; }).slice(0, 2);
    var byRisk = PIPES.map(function (q, k) { return k; }).sort(function (x, y) { return RISK[y] - RISK[x]; }).slice(0, 2);
    var cut = function (ks) { return ks.reduce(function (s, k) { return s + RISK[k]; }, 0); };
    var CUTAGE = cut(byAge), CUTRISK = cut(byRisk);
    if (SUM !== KM || OLD !== 420 || OLDP !== 42 || RATE !== 0.7 || CYCLE !== 143 || NEEDKM !== 10 || BUDGET !== 840 || NEED !== 1200 || GAP !== 360 ||
      RISK.join() !== '20,6,5,12,3' || CUTAGE !== 25 || CUTRISK !== 32 || byAge.join() !== '0,2' || byRisk.join() !== '0,3') throw new Error('pipe-renewal: data');
    var name = function (ks) { return ks.map(function (k) { return PIPES[k][0]; }).join(' + '); };

    var ROWS = ids('r0 r1 r2 r3');
    var html = box(p + 'age', 20, 14, 360, hd('川波水道局 · ' + fmt(KM) + ' km の配水管') +
      AGE.map(function (b, k) {
        return tf('<div id="{0}" class="{1}a1-r {2}"><b>{3}</b>', ROWS[k], P, b[2], b[0]) +
          tf('<span class="{0}hbar"><i style="--v:{1}"></i></span><em>{2} km</em></div>', P, Math.round(100 * b[1] / 340), b[1]);
      }).join('') + field('法定耐用年数 40 年超', '–', p + 'old'), 'gray');
    html += box(p + 'ren', 400, 14, 380, hd('更新は追いついているか') +
      field('毎年の更新延長', '–', p + 'v0') + field('全管を一巡するには', '–', p + 'v1') +
      field('計画寿命 ' + LIFE + '年なら', '–', p + 'v2') + field('費用（1 km あたり ¥' + COSTKM + 'M）', '–', p + 'v3'), 'gray');
    /* risk matrix 5 x 5: row 0 = likelihood 5 */
    var MX = 62, MY = 40, CW = 46, CH = 28;
    var cells = '';
    for (var r = 0; r < 5; r++) {
      for (var c = 0; c < 5; c++) {
        var sc = (5 - r) * (c + 1);
        cells += tf('<i class="{0}"></i>', sc >= 15 ? 'red' : sc >= 8 ? 'amber' : 'green');
      }
    }
    html += I(p + 'mx', MX, MY, cells, { w: CW * 5, h: CH * 5, cls: P + 'a1-mx hidden' });
    html += I(p + 'ly', 18, MY + 2, '多発', { w: 40, cls: P + 'lbl hidden', style: 'text-align:right' });
    html += I(p + 'ln', 18, MY + CH * 5 - 14, 'まれ', { w: 40, cls: P + 'lbl hidden', style: 'text-align:right' });
    html += I(p + 'cx', MX, MY + CH * 5 + 4, '影響度：小 → 大', { w: CW * 5, cls: P + 'lbl hidden', style: 'text-align:center' });
    var PINS = ids('q0 q1 q2 q3 q4');
    PIPES.forEach(function (q, k) {
      html += I(PINS[k], MX + (q[5] - 1) * CW + 5, MY + (5 - q[4]) * CH + 4, q[0].slice(2), { w: 36, cls: P + 'a1-pin hidden' });
    });
    html += box(p + 'list', 312, 14, 468, hd('更新候補の管') + tf('<table class="{0}a1-tbl"><tr><th>管</th><th>布設</th><th>場所</th><th>L × C</th></tr>', P) +
      PIPES.map(function (q, k) {
        return tf('<tr id="{0}"><td><b>{1}</b></td><td>{2} · {3}</td><td>{4}</td><td>{5} × {6} = <b>{7}</b></td></tr>', p + 't' + k, q[0], q[1], q[2], q[3], q[4], q[5], RISK[k]);
      }).join('') + '</table>', 'gray');
    html += chip(p + 'gap', 20, 212, 272, tf('予算不足 年 ¥{0}M：選ぶ必要あり', GAP), 'red');
    html += chip(p + 'ca', 312, 212, 226, '古い順： ' + name(byAge) + ' → ' + CUTAGE, 'gray');
    html += chip(p + 'cr', 554, 212, 226, 'リスク順： ' + name(byRisk) + ' → ' + CUTRISK, 'green');
    html += box(p + 'why', 20, 262, 760, hd('リスク順が勝つ理由') + '<small>' + PIPES[2][0] + ' は最も古いが、破損しても数軒が数時間断水するだけです。 ' +
      PIPES[3][0] + ' は新しいものの、線路の下で破損すると列車が止まり、線路が水につかります。</small>', 'green');
    html += chip(p + 'eq', 20, 340, 760, '耐震管・耐震継手で更新 · スコアは施設台帳に記録', 'blue');
    html += moral(p + 'moral', '更新は年齢ではなくリスクで決める。');
    var TR = ids('t0 t1 t2 t3 t4');
    var MXS = ids('mx ly ln cx');
    var ALL = ids('age ren list gap ca cr why eq moral').concat(MXS, PINS);

    var st = function (a, on, o) {
      o = o || {};
      paint(a, ALL, ids(on).concat(o.mx ? MXS : [], o.pins ? PINS : []));
      a.text(p + 'old', o.old ? tf('{0} km · {1}%', OLD, OLDP) : '–');
      mark(a, ROWS, o.old ? ROWS.slice(2) : [], P + 'hl');
      a.text(p + 'v0', o.ren ? tf('{0} km · {1}%', RENEW, RATE) : '–');
      a.text(p + 'v1', o.ren ? tf('{0} 年', CYCLE) : '–');
      a.text(p + 'v2', o.need ? tf('年 {0} km', NEEDKM) : '–');
      a.text(p + 'v3', o.need ? tf('¥{0}M（予算 ¥{1}M）', fmt(NEED), BUDGET) : '–');
      tone(a, p + 'ren', o.need ? 'red' : o.ren ? 'amber' : 'gray');
      var pick = o.pick === 'risk' ? byRisk : o.pick === 'age' ? byAge : [];
      mark(a, TR, pick.map(function (k) { return TR[k]; }), P + 'a1-on');
      mark(a, PINS, pick.map(function (k) { return PINS[k]; }), P + 'a1-sel');
    };

    S.push({
      level: 'adv', id: 'pipe-renewal', title: '老朽管とリスクに基づく更新', pillar: 'アセットマネジメント', file: 'pipe-renewal.md',
      tag: '成長期に布設された管は、予算で更新できる速さを超えて傷んでいます。そこで事業体は <b>リスク = 発生可能性 × 影響度</b> で更新を決めます。',
      code: [
        '# 老朽管（架空の川波水道局）',
        '配水管：1,000 km',
        '経過年数別：240 · 340 · 260 · 160 km（0〜19、20〜39、40〜49、50年以上）',
        '日本の管路の法定耐用年数：40 年（会計上の数字）',
        '超過：420 km = 42%',
        '',
        '# 管路更新率',
        '年 7 km = 0.7% → 一巡に 143 年',
        '寿命 100 年で計画 → 年 10 km',
        '1 km ¥120M なら ¥1,200M 必要、予算は ¥840M',
        '',
        '# リスクに基づく優先順位',
        'リスク = 破損の発生可能性 × 影響度（各 1〜5）',
        '発生可能性：管種、経過年数、破損履歴、土壌',
        '影響度：口径、病院、鉄道、断水する需要者',
        '',
        '# 今年の予算は 2 件分',
        '古い順：P-101 + P-305 → リスク削減 25',
        'リスク順：P-101 + P-412 → リスク削減 32',
        '耐震管・耐震継手で更新',
        '',
        '# まとめ',
        '更新は年齢ではなくリスクで決める'
      ].join('\n'),
      html: html,
      steps: [
        { line: [0, 1, 2], say: '架空の <b>川波水道局</b> は 1,000 km の配水管を持っています。多くは市が急成長した時期に布設されたので、年齢構成の真ん中がふくらんでいます。',
          run: function (a) { st(a, 'age'); a.flash(ROWS); }, wait: 3800 },
        { line: [3, 4], say: '日本の会計ルールでは管路の <b>法定耐用年数は 40 年</b> です。実際はもっと長持ちする管も多いですが、よく使われる目安で、ここでは <b>420 km（42%）</b> が超えています。',
          run: function (a) { st(a, 'age', { old: 1 }); a.flash(p + 'old'); }, wait: 4200 },
        { line: [6, 7], say: '水道局の更新は <b>年 7 km</b>、管路更新率 0.7% です。このペースでは、全管を一度更新するのに <b>143 年</b> かかります。',
          run: function (a) { st(a, 'age ren', { old: 1, ren: 1 }); a.flash(ids('v0 v1')); }, wait: 4000 },
        { line: [8, 9], say: '寿命 100 年で計画すると <b>年 10 km</b> が必要です。1 km ¥120M なら ¥1,200M で、予算 ¥840M に対し毎年 <b>¥360M の不足</b> です。',
          run: function (a) { st(a, 'age ren', { old: 1, ren: 1, need: 1 }); a.flash(ids('v2 v3')); }, wait: 4200 },
        { line: [11, 12], say: '古い管をすべて更新することはできないので、1 本ずつ採点します。<b>リスク = 破損の発生可能性 × 影響度</b>、それぞれ 1〜5 です。',
          run: function (a) { st(a, 'gap', { ren: 1, need: 1, mx: 1 }); a.flash(p + 'mx'); }, wait: 3800 },
        { line: [13, 14], say: '発生可能性は管種、経過年数、過去の破損、土壌から、影響度は口径と給水先から決まります。5 本の候補をマトリクスに置きます。',
          run: function (a) { st(a, 'gap list', { ren: 1, need: 1, mx: 1, pins: 1 }); a.flash(PINS); }, wait: 4200 },
        { line: [16, 17], say: '予算は 2 件分です。<b>古い順</b> なら P-101 と P-305。行き止まりの管は古いものの、破損しても影響を受ける人はわずかです。リスク削減：<b>25</b>。',
          run: function (a) { st(a, 'gap list ca', { ren: 1, need: 1, mx: 1, pins: 1, pick: 'age' }); a.flash(p + 'ca'); }, wait: 4400 },
        { line: [18], say: '<b>リスク順</b> なら P-101 と、線路の下を通る新しめの P-412。同じお金でリスク削減は <b>32</b> です。',
          run: function (a) { st(a, 'gap list ca cr why', { ren: 1, need: 1, mx: 1, pins: 1, pick: 'risk' }); a.flash(p + 'cr'); }, wait: 4000 },
        { line: [19, 21, 22], say: '更新には <b>耐震管と耐震継手</b> を使い、病院や避難所への管が次の大地震に耐えるようにします。スコアは施設台帳に残し、毎年見直します。',
          run: function (a) { st(a, 'gap list ca cr why eq moral', { ren: 1, need: 1, mx: 1, pins: 1, pick: 'risk' }); a.flash(p + 'eq'); }, wait: 4200 }
      ]
    });
  })();

  /* ======================= 2. Rules, water quality and resilience ======================= */
  (function () {
    var p = P + 'a2-', ids = mk(p);
    /* risks: [key, label, likelihood 1-3, impact 1-3, tone] */
    var RISKS = [
      ['eq', '地震', 2, 3], ['pipe', '管路の老朽化', 3, 2], ['pfas', '新たな汚染物質', 2, 2],
      ['cyber', 'サイバー攻撃', 1, 3], ['drought', '渇水', 1, 2], ['staff', '技術者の減少', 3, 1]
    ];
    var SCORE = RISKS.map(function (r) { return r[2] * r[3]; });
    var SEIS = [38, 60];                                  /* % of trunk mains earthquake-resistant: now, target */
    var PFAS = 50;                                        /* ng/L, provisional target for PFOS + PFOA */
    var TOP = SCORE.indexOf(Math.max.apply(null, SCORE));
    if (SCORE.join() !== '6,6,4,3,2,3' || TOP !== 0 || RISKS.length !== 6) throw new Error('rules-risks: data');

    var WSP = [['危害', '何が起こりうるか'], ['防護', '何で防ぐか'], ['監視', '効いているとどう分かるか'], ['対応', '効かないときどうするか']];
    var html = box(p + 'act', 20, 14, 240, hd('水道法') + '<small>給水の認可、国の水質基準（51 項目）、毎年の水質検査計画、有資格の職員。</small>', 'blue', '', 104);
    html += box(p + 'gov', 280, 14, 240, hd('所管') + '<small>2024 年 4 月から：上下水道は国土交通省、水質基準は環境省。</small>', 'purple', '', 104);
    html += box(p + 'amd', 540, 14, 240, hd('2018 年の法改正') + '<small>施設台帳の作成を義務化、広域連携を推進、民間による運営（コンセッション）も可能に。</small>', 'amber', '', 104);
    var WX = function (k) { return 20 + 195 * k; };
    var WC = ids('w0 w1 w2 w3'), WW = ids('ww0 ww1 ww2');
    html += svg(WW.map(function (id, k) { return wire(id, tf('M {0} 152 L {1} 152', WX(k) + 177, WX(k + 1) - 4), { cls: P + 'wb' }); }).join(''));
    WSP.forEach(function (w, k) { html += chip(WC[k], WX(k), 134, 175, '<b>' + w[0] + '</b>: ' + w[1], 'blue'); });
    /* heat map 3 x 3, row 0 = likelihood 3 */
    var HX = 60, HY = 196, HW = 86, HH = 50;
    var cells = '';
    for (var r = 0; r < 3; r++) for (var c = 0; c < 3; c++) {
      var sc = (3 - r) * (c + 1);
      cells += tf('<i class="{0}"></i>', sc >= 6 ? 'red' : sc >= 3 ? 'amber' : 'green');
    }
    html += I(p + 'hm', HX, HY, cells, { w: HW * 3, h: HH * 3, cls: P + 'a2-hm hidden' });
    html += I(p + 'ly', 14, HY + 2, '多発', { w: 46, cls: P + 'lbl hidden', style: 'text-align:right' });
    html += I(p + 'ln', 14, HY + HH * 3 - 14, 'まれ', { w: 46, cls: P + 'lbl hidden', style: 'text-align:right' });
    html += I(p + 'ix', HX, HY + HH * 3 + 4, '影響：小 → 大', { w: HW * 3, cls: P + 'lbl hidden', style: 'text-align:center' });
    var used = {};
    var PINS = RISKS.map(function (q) { return p + 'q-' + q[0]; });
    RISKS.forEach(function (q, k) {
      var key = q[2] + '-' + q[3], n = used[key] || 0;
      used[key] = n + 1;
      html += I(PINS[k], HX + (q[3] - 1) * HW + 4, HY + (3 - q[2]) * HH + 4 + 22 * n, q[1], { w: HW - 8, cls: P + 'a2-pin hidden' });
    });
    var CTRL = [
      ['eq', '地震', tf('基幹管路の耐震化 {0}% → {1}%、区域間の連絡管、給水車と緊急貯水槽', SEIS[0], SEIS[1]), 'red'],
      ['pipe', '管路の老朽化', '施設台帳にもとづくリスク順の更新', 'red'],
      ['pfas', '新たな汚染物質', tf('PFOS + PFOA を暫定目標値（{0} ng/L）で検査、活性炭を準備', PFAS), 'amber'],
      ['cyber', 'サイバー攻撃', 'SCADA は専用ネットワーク、オフラインのバックアップ、手動運転の訓練', 'amber']
    ];
    var CR = CTRL.map(function (c) { return p + 'c-' + c[0]; });
    html += box(p + 'ctl', 334, 192, 446, hd('主なリスクと対策') + CTRL.map(function (c, k) {
      return tf('<div id="{0}" class="{1}a2-c {2}"><b>{3}</b><span>{4}</span></div>', CR[k], P, c[3], c[1], c[2]);
    }).join(''), 'gray');
    html += moral(p + 'moral', '法律は最低ライン。次の 1 円の使い道はリスク台帳が決める。');
    var HMS = ids('hm ly ln ix');
    var ALL = ids('act gov amd ctl moral').concat(WC, HMS, PINS);

    var st = function (a, on, o) {
      o = o || {};
      paint(a, ALL, ids(on).concat(o.wsp ? WC : [], o.hm ? HMS.concat(PINS) : []));
      wires(a, WW, o.wsp ? WW : []);
      mark(a, CR, (o.ctl || []).map(function (k) { return CR[k]; }), P + 'a2-on');
      mark(a, PINS, o.hl === undefined ? [] : [PINS[o.hl]], P + 'a1-sel');
    };
    var TOPROW = 'act gov amd';

    S.push({
      level: 'adv', id: 'rules-risks', title: '法規制・水質・強靱化', pillar: '規制とリスク', file: 'rules-risks.md',
      tag: '法律が決めるのは <b>最低ライン</b>：認可、水質基準、検査です。何から直すかは <b>水安全計画</b> とリスク台帳が決めます。',
      code: [
        '# 法規制（日本）',
        '水道法：認可、水質基準、水質検査計画',
        '水質基準 51 項目、蛇口で遊離残留塩素 0.1 mg/L 以上',
        '2024 年 4 月から：国土交通省（水道整備）+ 環境省（水質）',
        '2018 年改正：施設台帳、広域連携、コンセッション',
        '',
        '# 水安全計画',
        '危害 → 防護 → 監視 → 対応、水源から蛇口まで',
        '',
        '# リスク台帳（発生可能性 × 影響、1〜3）',
        '地震 6 · 管路の老朽化 6 · 新たな汚染物質 4',
        'サイバー攻撃 3 · 技術者の減少 3 · 渇水 2',
        '',
        '# 対策',
        '基幹管路の耐震化 38% → 60%',
        'PFOS + PFOA：暫定目標値 50 ng/L',
        'サイバー：OT ネットワークの分離、オフラインのバックアップ、訓練',
        '',
        '# まとめ',
        '法律は最低ライン。次の 1 円の使い道はリスク台帳が決める'
      ].join('\n'),
      html: html,
      steps: [
        { line: [0, 1], say: '日本では <b>水道法</b> が、誰が水道水を供給できるかを決めています。認可を受けた事業者（多くは市町村）で、水質検査計画と有資格の職員が必要です。',
          run: function (a) { st(a, 'act'); a.flash(p + 'act'); }, wait: 3800 },
        { line: [2], say: '水道水は細菌から金属、味まで <b>51 項目の水質基準</b> を満たし、蛇口で遊離残留塩素を <b>0.1 mg/L</b> 以上保つ必要があります。',
          run: function (a) { st(a, 'act'); a.flash(p + 'act', P + 'hl'); }, wait: 3800 },
        { line: [3], say: '<b>2024 年 4 月</b> に所管が移りました。水道整備は下水道とあわせて国土交通省が、水質基準は <b>環境省</b> が担当します。',
          run: function (a) { st(a, 'act gov'); a.flash(p + 'gov'); }, wait: 4000 },
        { line: [4], say: '<b>2018 年の改正</b> で、施設台帳の整備が義務になり、市町村の連携が進められ、市が認可を持ったまま民間企業に運営を任せることも可能になりました。',
          run: function (a) { st(a, TOPROW); a.flash(p + 'amd'); }, wait: 4200 },
        { line: [6, 7], say: '事業体の中では <b>水安全計画</b> で水源から蛇口までをたどります。危害ごとに、防ぐ手段、監視の方法、失敗したときの対応を決めます。',
          run: function (a) { st(a, TOPROW, { wsp: 1 }); a.flash(WC); }, wait: 4200 },
        { line: [9, 10, 11], say: '<b>リスク台帳</b> では各リスクを発生可能性 × 影響で採点します。上位は地震と管路の老朽化。サイバー攻撃はまれでも影響は深刻です。',
          run: function (a) { st(a, TOPROW, { wsp: 1, hm: 1 }); a.flash(PINS); }, wait: 4200 },
        { line: [13, 14], say: '<b>地震</b> には、基幹管路の耐震化率を 38% から 60% に上げ、区域どうしをつないで融通できるようにし、給水車を計画します。',
          run: function (a) { st(a, TOPROW + ' ctl', { wsp: 1, hm: 1, ctl: [0], hl: 0 }); a.flash(CR[0]); }, wait: 4200 },
        { line: [15], say: 'PFAS などの <b>新たな汚染物質</b> には、PFOS + PFOA を暫定目標値 <b>50 ng/L</b> で検査し、追加する処理を決めておきます。',
          run: function (a) { st(a, TOPROW + ' ctl', { wsp: 1, hm: 1, ctl: [0, 1, 2], hl: 2 }); a.flash(CR[2]); }, wait: 4200 },
        { line: [16, 18, 19], say: '<b>サイバー</b> には、SCADA を専用ネットワークに置き、オフラインのバックアップと手動運転の訓練を行います。法律は最低ライン、次の 1 円は台帳が決めます。',
          run: function (a) { st(a, TOPROW + ' ctl moral', { wsp: 1, hm: 1, ctl: [0, 1, 2, 3], hl: 3 }); a.flash(CR[3]); }, wait: 4400 }
      ]
    });
  })();

  /* ======================= 3. Digital and AI use cases ======================= */
  (function () {
    var p = P + 'a3-', ids = mk(p);
    var BREAKS = 200;
    var TOPS = [10, 20, 30];                              /* % of km inspected, best-scored first */
    var AGEC = [25, 42, 55], MLC = [40, 62, 76];          /* % of last year's breaks found in that share */
    var N10 = [AGEC[0] * BREAKS / 100, MLC[0] * BREAKS / 100];
    var POWER = 500, SAVE = 12;                           /* ¥M a year for pumping; % saved */
    var POWER2 = POWER * (100 - SAVE) / 100;
    var AL = [60, 18, 14];                                /* acoustic alerts → checked by a person → real leaks */
    var PREC = Math.round(100 * AL[2] / AL[1]);
    if (N10.join() !== '50,80' || POWER2 !== 440 || PREC !== 78 || MLC.some(function (v, k) { return v <= AGEC[k]; })) throw new Error('ai-use-cases: data');

    var FEAT = ['管種と口径', '経過年数', '土壌と地下水', '水圧', '上を通る交通', '近くの過去の破損'];
    var html = box(p + 'feat', 20, 14, 250, hd('管ごとの入力データ') + FEAT.map(function (f) {
      return tf('<div class="blue {0}row"><i class="{0}sw"></i><b>{1}</b></div>', P, f);
    }).join(''), 'gray', '', 170);
    html += chip(p + 'model', 20, 190, 250, 'モデル → 破損リスクスコア 0〜100', 'purple');
    var AB = ids('g0 g1 g2'), MB = ids('m0 m1 m2');
    html += box(p + 'chart', 290, 14, 490, hd('昨年の破損 ' + BREAKS + ' 件のうち上位の管に含まれた割合') +
      tf('<div class="{0}a3-plot">', P) + TOPS.map(function (t, k) {
        return tf('<div class="{0}a3-g"><div class="{0}a3-bars">', P) +
          tf('<span id="{0}" class="gray {1}a3-b" style="--v:0"><em>{2}%</em></span>', AB[k], P, AGEC[k]) +
          tf('<span id="{0}" class="blue {1}a3-b" style="--v:0"><em>{2}%</em></span>', MB[k], P, MLC[k]) +
          tf('</div><small>延長の上位 {0}%</small></div>', t);
      }).join('') + tf('<div class="{0}a3-key"><span class="gray"><i></i>古い順</span><span class="blue"><i></i>モデルのスコア</span></div></div>', P), 'gray', '', 200);
    var CARDS = [
      ['acou', '音響 AI', tf('夜間ロガーが管の音を記録し、モデルが漏水らしい音を検出。警報 {0} 件 → 確認 {1} 件 → 実際の漏水 {2} 件。', AL[0], AL[1], AL[2]), 'blue'],
      ['pump', 'ポンプ運転計画', tf('明日の需要を時間ごとに予測し、電気が安い時間に配水池を満たします。電力費 年 ¥{0}M → ¥{1}M。', POWER, POWER2), 'green'],
      ['meter', 'スマートメーターの通知', '24 時間止まらない流量は宅内の漏水のサイン。需要者に知らせます。', 'amber'],
      ['guard', 'ガードレール', 'まず GIS データを整え、スコアの理由を示し、技術者が承認し、モデルは OT ネットワークにつながない。', 'red']
    ];
    var CI = CARDS.map(function (c) { return p + c[0]; });
    CARDS.forEach(function (c, k) {
      html += box(CI[k], 20 + 195 * k, 230, 180, hd(c[1]) + '<small>' + c[2] + '</small>', c[3], '', 156);
    });
    html += moral(p + 'moral', 'AI は作業班を正しい管へ導く。決めて掘るのは人。');
    var ALL = ids('feat model chart moral').concat(CI);

    var st = function (a, on, o) {
      o = o || {};
      paint(a, ALL, ids(on));
      AB.forEach(function (id, k) { a.css(id, '--v', o.age ? AGEC[k] : 0); });
      MB.forEach(function (id, k) { a.css(id, '--v', o.ml ? MLC[k] : 0); });
      mark(a, AB, o.age ? AB : [], P + 'on');
      mark(a, MB, o.ml ? MB : [], P + 'on');
      mark(a, [AB[0], MB[0]], o.focus ? [AB[0], MB[0]] : [], P + 'a3-hl');
    };

    S.push({
      level: 'adv', id: 'ai-use-cases', title: 'デジタルと AI の活用事例', pillar: 'デジタルと AI', file: 'ai-use-cases.md',
      tag: '破損・音・メーターのデータで学習したモデルが <b>どこから調べるか</b> を示します。価値は、同じ予算でより多くの問題を見つけることにあります。',
      code: [
        '# 管路の破損予測',
        '入力：管種、口径、経過年数、土壌、水圧、交通、過去の破損',
        '10 年分の破損記録で学習 → 管ごとのリスクスコア',
        '',
        '# 役に立った？ 200 件の破損のうち上位の管に含まれた割合',
        '延長の上位 10%：古い順 25% · モデル 40%',
        '上位 20%：42% 対 62% · 上位 30%：55% 対 76%',
        '同じ調査予算で、対象にできる破損が 50 件から 80 件に',
        '',
        '# ほかの活用事例',
        '音響 AI：警報 60 件 → 確認 18 件 → 漏水 14 件（78%）',
        'ポンプ運転計画：電力費 年 ¥500M → ¥440M（−12%）',
        'スマートメーター：24 時間続く流量 = 宅内漏水',
        '',
        '# ガードレール',
        'きれいなデータ、説明できるスコア、技術者の承認',
        'モデルは OT ネットワークにつながない',
        '',
        '# まとめ',
        'AI は作業班を正しい管へ導く。決めて掘るのは人'
      ].join('\n'),
      html: html,
      steps: [
        { line: [0, 1], say: '<b>破損予測モデル</b> はすべての管を見ます。管種、経過年数、土壌、水圧、上を通る交通、近くの破損です。',
          run: function (a) { st(a, 'feat'); a.flash(p + 'feat'); }, wait: 3800 },
        { line: [2], say: 'GIS と結びつけた <b>10 年分の破損記録</b> から学習し、すべての管に 0〜100 のリスクスコアを付けます。',
          run: function (a) { st(a, 'feat model'); a.flash(p + 'model'); }, wait: 3600 },
        { line: [4, 5, 6], say: '昨年の <b>破損 200 件</b> で試します。古い順に並べると、延長の上位 10% に 25%、上位 30% に 55% が含まれていました。',
          run: function (a) { st(a, 'feat model chart', { age: 1 }); }, wait: 4000 },
        { line: [5, 6], say: '<b>モデルのスコア</b> で並べると、同じ範囲に 40%、62%、76% が入ります。年数だけでは見逃す危ない管をモデルは見つけます。',
          run: function (a) { st(a, 'feat model chart', { age: 1, ml: 1 }); a.flash(MB); }, wait: 4000 },
        { line: [7], say: '管網の 10% 分という同じ予算で、対象にできる破損が <b>50 件から 80 件</b> に増えます。大事なのはアルゴリズムではなく、この費用対効果です。',
          run: function (a) { st(a, 'feat model chart', { age: 1, ml: 1, focus: 1 }); }, wait: 4000 },
        { line: [9, 10], say: '<b>音響 AI</b> は夜間ロガーで音を聞きます。警報 60 件のうち人が 18 件を確認し、14 件が本当の漏水でした。掘削の 78% が的中です。',
          run: function (a) { st(a, 'feat model chart acou', { age: 1, ml: 1 }); a.flash(CI[0]); }, wait: 4000 },
        { line: [11], say: '<b>需要予測</b> があれば、電気が安い時間に配水池を満たせます。ポンプの電力費は年 ¥500M から <b>¥440M</b> に下がります。',
          run: function (a) { st(a, 'chart acou pump', { age: 1, ml: 1 }); a.flash(CI[1]); }, wait: 3800 },
        { line: [12], say: '<b>スマートメーター</b> は 24 時間止まらない流量を見つけます。トイレの水漏れや宅内の破裂です。通知すれば需要者は高額請求に驚かずに済みます。',
          run: function (a) { st(a, 'chart acou pump meter', { age: 1, ml: 1 }); a.flash(CI[2]); }, wait: 3800 },
        { line: [14, 15, 16], say: '<b>ガードレール</b>：まず GIS の欠けを直し、スコアが高い理由を示し、技術者が承認し、モデルを SCADA に直接つながないこと。',
          run: function (a) { st(a, 'chart acou pump meter guard', { age: 1, ml: 1 }); a.flash(CI[3]); }, wait: 4200 },
        { line: [18, 19], say: 'どの事例も形は同じです。データ → 順位付きリスト → 人が動く。成果は防いだ破損と節約した円で測ります。',
          run: function (a) { st(a, 'chart acou pump meter guard moral', { age: 1, ml: 1 }); }, wait: 3600 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'pipe-renewal': {
      facts: [
        ['法定耐用年数', '資産の会計上の寿命。日本の水道管は 40 年。実際の使用年数はもっと長いことが多い。'],
        ['管路更新率', '1 年に更新した管路延長 ÷ 総延長。'],
        ['管路経年化率', '法定耐用年数を超えた延長 ÷ 総延長。'],
        ['破損の発生可能性', '管がどれだけ壊れやすいか。管種、経過年数、履歴、土壌から見る。'],
        ['破損の影響度', '破損したときの深刻さ：断水する需要者、重要施設、被害、交通。'],
        ['水道施設台帳', 'すべての管と施設の台帳。2018 年の改正以降、日本の水道事業者に作成が義務付けられている。']
      ],
      pitfalls: [
        '古い順に更新すること。古くても健全で影響の小さい管もあれば、新しくても危ない管もある。',
        '会計上の 40 年を実際の寿命と考え、超えた管すべてに慌てること。',
        '「管種不明・年度不明」だらけの GIS でリスクを採点すること。スコアを信じる前にデータを直す。'
      ],
      uses: [
        '長期の更新計画と、料金改定の根拠となる財政計画。',
        'どの管から耐震管に替えるかの判断。'
      ],
      interview: [
        { q: 'ある市は毎年配水管の 0.7% を更新しています。これは何を意味しますか？', a: '管網を一巡するのに約 143 年かかり、多くの管の寿命よりずっと長い。投資を増やすか優先順位を絞らない限り、未更新の管と破損率は増えていく。' },
        { q: '更新する管の順位をどう決めますか？', a: '発生可能性（管種、年数、破損、土壌）と影響度（口径、重要な需要者、鉄道と道路）を採点して掛け合わせ、1 円あたりのリスク削減が大きい順に予算を付け、毎年見直す。' }
      ]
    },
    'rules-risks': {
      facts: [
        ['水道法', '日本の水道水供給の基本となる法律。認可、水質基準、検査、施設を定める。'],
        ['水質基準', '51 項目の国の基準値。事業者は毎年の水質検査計画を公表する。'],
        ['水安全計画', 'WHO が勧める水源から蛇口までの手法：危害、防護、監視、対応。'],
        ['コンセッション', '市が所有権と認可を持ったまま、民間事業者が契約にもとづいて事業を運営する。'],
        ['耐震管', '地盤が動いても伸びて抜けないように設計された継手を持つ管。'],
        ['PFAS（PFOS / PFOA）', '分解されにくい人工の化学物質。日本では PFOS と PFOA の合計で 50 ng/L の暫定目標値がある。']
      ],
      pitfalls: [
        '法令を守れば十分と考えること。すべての検査に合格していても、地震で基幹管路を失うことはある。',
        '一度書いたきりで、事故や新しい知見のあとも見直さないリスク台帳。',
        'OT と IT のネットワークがつながっていると、IT 担当者の作業が施設の安全に影響しうることを忘れること。'
      ],
      uses: [
        '毎年の予算編成で、減らせるリスクの大きさで事業に順位を付ける。',
        'コンサルタントが事業体の水安全計画や事業継続計画をつくる。'
      ],
      interview: [
        { q: '2024 年 4 月、日本の水道の所管はどう変わりましたか？', a: '水道行政は厚生労働省から、すでに下水道を担当していた国土交通省へ移り、水質基準は環境省へ移った。' },
        { q: '水安全計画とは何ですか？', a: '水源から蛇口までを順に見て、何が起こりうるか、何で防ぐか、どう監視するか、防げなかったらどうするかを整理したもの。' }
      ]
    },
    'ai-use-cases': {
      facts: [
        ['破損予測', '過去の破損と資産データで学習し、壊れる可能性で管を採点するモデル。'],
        ['捕捉率', 'スコア上位の範囲に含まれた実際の破損の割合。モデルを公平に評価する指標。'],
        ['音響ロガー', 'バルブや消火栓に付け、夜間に管の音を記録して漏水を探すセンサー。'],
        ['ポンプ運転計画', '需要予測からポンプの運転を計画し、配水池の水位を安全に保ちながら電力費を下げること。'],
        ['連続流量の通知', 'スマートメーターのルール：流量がゼロに下がらなければ宅内漏水が疑われる。']
      ],
      pitfalls: [
        '全管での正解率でモデルを評価すること。1 年でほとんどの管は壊れないので、「壊れない」と言えばいつも正解になる。',
        '修理記録の多くが管 ID と結びついていない GIS の破損データで学習すること。',
        '人と安全確認を挟まずに、モデルが SCADA に設定値を書き込むようにすること。'
      ],
      uses: [
        '毎年の更新リスト、漏水調査のルート、ポンプの運転計画。',
        'お客さま対応：スマートメーターによる早めの漏水通知。'
      ],
      interview: [
        { q: '破損予測モデルに価値があることをどう示しますか？', a: '過去データで検証する。昨年のデータで管を並べ、今年の破損のうち上位 10% に入った件数を年数だけの順位と比べ、その差を防げる破損と金額に直す。' },
        { q: '水道の AI でなぜ人の判断を残すのですか？', a: '判断が公衆衛生と安全に関わり、データには欠けがあり、物理的におかしなスコアは技術者なら気づけるから。' }
      ]
    }
  });
})();
