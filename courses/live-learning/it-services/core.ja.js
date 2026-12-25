/* IT Services & System Integration track: Foundations lessons (level 'core'):
 * how IT services firms make money, T&M vs fixed price, 請負 vs 準委任, and the SI value chain.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); notes are written as
 * [key, text] pairs and steps find their lines by key (N.at('key')), so translations stay aligned.
 * Every step paints its full end state (paint() shows exactly the listed items, wires() draws exactly the
 * listed wires), so a deep link or a jump lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples. CSS: core.css (every class and id starts with itsv-).
 *
 * This file also defines window.ITSV, the small toolkit the other level files of this track reuse
 * (core.js is always loaded first). */
(function () {
  'use strict';
  var TONES = 'gray blue green red amber purple';
  var K = window.ITSV = {
    I: LL.item, svg: LL.svg, wire: LL.wire, TONES: TONES,
    /* set exactly one tone on ids */
    tone: function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); },
    range: function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; },
    ids: function (p, n) { return K.range(n).map(function (k) { return p + k; }); },
    sum: function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); },
    /* fill {0} {1} … in a sentence; the whole template is one string for translation */
    fm: function (s) { var args = arguments; return String(s).replace(/\{(\d)\}/g, function (m, k) { return args[+k + 1]; }); },
    yen: function (n) { return '¥' + Math.round(n).toLocaleString('en-US'); },
    num: function (n) { return Math.round(n).toLocaleString('en-US'); },
    check: function (ok, msg) { if (!ok) throw new Error('it-services: data drifted: ' + msg); },
    /* notes panel from [key, text] pairs: { code, at(key, ...) -> line index or array } */
    notes: function (name, pairs) {
      var keys = pairs.map(function (p) { return p[0]; });
      return {
        code: pairs.map(function (p) { return p[1]; }).join('\n'),
        at: function () {
          var out = [];
          for (var k = 0; k < arguments.length; k++) {
            var i = keys.indexOf(arguments[k]);
            if (i < 0) throw new Error('it-services ' + name + ': no note line ' + arguments[k]);
            out.push(i);
          }
          return out.length === 1 ? out[0] : out;
        }
      };
    },
    /* show exactly the ids in `on` (space-separated string or array) among `all` */
    paint: function (a, all, on) {
      var list = Array.isArray(on) ? on : on.split(/\s+/).filter(Boolean), keep = {};
      list.forEach(function (k) { keep[k] = 1; });
      var off = all.filter(function (k) { return !keep[k]; });
      if (off.length) a.hide(off);
      if (list.length) a.show(list);
    },
    /* draw exactly the wires in `on` among `all` */
    wires: function (a, all, on) {
      var list = Array.isArray(on) ? on : on.split(/\s+/).filter(Boolean), keep = {};
      list.forEach(function (k) { keep[k] = 1; });
      all.forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
    },
    /* class c on exactly the ids in `on` among `all` */
    mark: function (a, all, on, c) {
      var keep = {};
      on.forEach(function (k) { keep[k] = 1; });
      all.forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
    },
    /* set a bar's width in px */
    width: function (a, id, px) { a.css(id, 'width', Math.max(0, Math.round(px)) + 'px'); },
    hd: function (t) { return '<div class="hd">' + t + '</div>'; },
    li: function (html, cls) { return '<div class="itsv-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; },
    /* a Japanese term: kanji · reading · English */
    jp: function (j, r, e) {
      return '<span class="itsv-jp">' + j + '</span> <span class="itsv-ro">' + r + '</span>' + (e ? ' <span class="itsv-en">· ' + e + '</span>' : '');
    },
    /* a step maker for one lesson: cfg { all, wires, side } -> step({ line, say, on, w, side: [title, row…], run, wait }) */
    stepper: function (cfg) {
      return function (o) {
        return { line: o.line, say: o.say, wait: o.wait || 3800, run: function (a) {
          var on = Array.isArray(o.on) ? o.on.slice() : (o.on || '').split(/\s+/).filter(Boolean);
          if (cfg.side && o.side) {
            a.text(cfg.side, K.hd(o.side[0]) + o.side.slice(1).map(function (r) { return K.li(r); }).join(''));
            on.push(cfg.side);
          }
          K.paint(a, cfg.all, on);
          K.wires(a, cfg.wires || [], o.w || []);
          if (o.run) o.run(a);
        } };
      };
    },
    /* a vertical bar standing on baseline y0 (or hanging below it when v < 0) */
    vbar: function (a, id, y0, v, px) {
      var h = Math.max(2, Math.round(Math.abs(v) * px));
      a.css(id, 'height', h + 'px');
      a.css(id, 'top', (v >= 0 ? y0 - h : y0) + 'px');
    },
    moral: function (id, x, y, w, text) { return LL.item(id, x, y, '<span>' + text + '</span>', { w: w, cls: 'moral itsv-moral hidden' }); }
  };

  var I = K.I, svg = K.svg, wire = K.wire, fm = K.fm, yen = K.yen, hd = K.hd, li = K.li, jp = K.jp;
  var S = [];

  /* ======================= 1. How an IT services firm earns money ======================= */
  var N1 = K.notes('its-revenue-lines', [
    ['h', '# ITサービス企業の稼ぎ方'],
    ['sell', '売るのは箱（製品）ではなく、人の時間とノウハウ'],
    ['', ''],
    ['h2', '# 五つのサービスライン'],
    ['l1', '1. コンサルティング：IT戦略、計画、助言'],
    ['l2', '2. システムインテグレーション（SI）：システムを構築・連携'],
    ['l3', '3. 保守運用：システムを動かし続ける'],
    ['l4', '4. アウトソーシング：IT部門の機能を丸ごと有償で運営'],
    ['l5', '5. 再販：ライセンスとハードウェア、薄い利益'],
    ['', ''],
    ['h3', '# 二種類の売上'],
    ['proj', 'フロー（プロジェクト）：一回きり、再受注が必要'],
    ['rec', 'ストック（継続）：月額料金、毎年更新'],
    ['', ''],
    ['h4', '# 粗利率 =（売上 − 提供原価）÷ 売上'],
    ['mix', 'サービスラインの構成が会社の利益を決める'],
    ['', ''],
    ['h5', '# 日本語の用語'],
    ['j1', '受託開発 jutaku kaihatsu · 請け負って行うシステム開発'],
    ['j2', '保守運用 hoshu unyou · システムの保守と運用']
  ]);
  /* Sakura Systems (fictional), one fiscal year: [line, revenue ¥M, gross margin %, tone, recurring?] */
  var L1 = [
    ['コンサルティング', 800, 40, 'purple', 0],
    ['システムインテグレーション', 4600, 25, 'blue', 0],
    ['保守運用', 3000, 30, 'green', 1],
    ['アウトソーシング', 1000, 20, 'amber', 1],
    ['再販', 600, 8, 'gray', 0]
  ];
  var L1_REV = K.sum(L1.map(function (r) { return r[1]; }));
  var L1_GP = L1.map(function (r) { return r[1] * r[2] / 100; });
  var L1_GPT = K.sum(L1_GP);
  var L1_GPM = Math.round(1000 * L1_GPT / L1_REV) / 10;
  var L1_RECV = K.sum(L1.filter(function (r) { return r[4]; }).map(function (r) { return r[1]; }));
  var L1_RECP = Math.round(100 * L1_RECV / L1_REV);
  K.check(L1_REV === 10000 && L1_GPT === 2618 && L1_GPM === 26.2 && L1_RECV === 4000 && L1_RECP === 40, 'its-revenue-lines');
  var L1_PX = 230 / 4600;              /* bar px per ¥M */
  var L1_Y = function (k) { return 96 + k * 46; };
  var L1_LAB = K.ids('itsv-c1-l', 5), L1_BAR = K.ids('itsv-c1-b', 5);
  var L1_BARS = L1_LAB.concat(L1_BAR);
  var L1_ALL = L1_BARS.concat(['itsv-c1-cl', 'itsv-c1-fm', 'itsv-c1-ax', 'itsv-c1-sp', 'itsv-c1-sr', 'itsv-c1-st', 'itsv-c1-side', 'itsv-c1-moral']);
  var L1_W = ['itsv-c1-w0', 'itsv-c1-w1'];
  /* bars: mode 'rev' (revenue) or 'gp' (gross profit), `upTo` lines visible */
  var l1Bars = function (a, mode, upTo) {
    L1.forEach(function (r, k) {
      var v = mode === 'gp' ? L1_GP[k] : r[1];
      K.width(a, 'itsv-c1-b' + k, Math.max(v * L1_PX, 26));
      a.text('itsv-c1-b' + k, '<span>' + (mode === 'gp' ? yen(v) + 'M · ' + r[2] + '%' : yen(v) + 'M') + '</span>');
      K.tone(a, 'itsv-c1-b' + k, r[3]);
    });
    a.text('itsv-c1-ax', mode === 'gp' ? 'Sakura Systems · ライン別粗利（¥M · 粗利率）' : 'Sakura Systems · サービスライン別売上（¥M、年間）');
    return L1_BARS.filter(function (id) { return +id.slice(-1) < upTo; });
  };
  var l1Side = function (a, title, rows) { a.text('itsv-c1-side', hd(title) + rows.map(function (r) { return li(r); }).join('')); };
  S.push({
    level: 'core', id: 'its-revenue-lines', title: 'ITサービス企業の稼ぎ方', pillar: 'ビジネスモデル', file: 'revenue.md',
    tag: 'ITサービス企業は<b>人の時間とノウハウ</b>を売ります。サービスラインの構成が利益を決めます。',
    code: N1.code,
    html: svg(wire('itsv-c1-w0', 'M 262 150 L 432 150', {}) + wire('itsv-c1-w1', 'M 432 210 L 262 210', {})) +
      I('itsv-c1-cl', 40, 120, hd('発注者') + '<b>Midori Bank</b>' + li('新しい融資システムと、その運用を担う会社が必要'), { w: 220, cls: 'card blue hidden' }) +
      I('itsv-c1-fm', 436, 120, hd('ITサービス企業') + '<b>Sakura Systems</b>' + li('エンジニア1,200人、自社製品なし'), { w: 220, cls: 'card green hidden' }) +
      I('itsv-c1-ax', 20, 60, 'Sakura Systems · サービスライン別売上（¥M、年間）', { w: 440, cls: 'itsv-cap hidden' }) +
      L1.map(function (r, k) {
        return I('itsv-c1-l' + k, 20, L1_Y(k), r[0], { w: 150, h: 32, cls: 'itsv-blab hidden' }) +
          I('itsv-c1-b' + k, 180, L1_Y(k), '', { w: 40, h: 32, cls: 'itsv-bar ' + r[3] + ' hidden' });
      }).join('') +
      I('itsv-c1-sp', 20, 340, '', { w: Math.round(440 * (100 - L1_RECP) / 100), h: 46, cls: 'itsv-seg itsv-seg-l blue hidden' }) +
      I('itsv-c1-sr', 20 + Math.round(440 * (100 - L1_RECP) / 100), 340, '', { w: Math.round(440 * L1_RECP / 100), h: 46, cls: 'itsv-seg itsv-seg-r green hidden' }) +
      I('itsv-c1-st', 20, 312, fm('総売上 {0}M', yen(L1_REV)), { w: 440, cls: 'itsv-cap hidden' }) +
      I('itsv-c1-side', 490, 56, '', { w: 290, cls: 'card gray itsv-side hidden' }) +
      K.moral('itsv-c1-moral', 0, 400, 800, '売るのは時間とスキル：ラインの構成が利益率を決める'),
    steps: [
      { line: N1.at('h', 'sell'), say: 'ITサービス企業には<b>自社製品がありません</b>。エンジニアの時間とノウハウを、銀行のような発注者に売ります。', run: function (a) {
        K.paint(a, L1_ALL, 'itsv-c1-cl itsv-c1-fm');
        K.wires(a, L1_W, L1_W);
        a.send('itsv-c1-fm', 'itsv-c1-cl', 'engineers');
        a.later(700, function () { a.send('itsv-c1-cl', 'itsv-c1-fm', '¥'); });
      }, wait: 3600 },
      { line: N1.at('h2', 'l1'), say: '<b>コンサルティング</b>は最も小さいラインですが、最も利益率が高い分野です。助言や計画で、システムを作る前に行うことが多いです。', run: function (a) {
        var on = l1Bars(a, 'rev', 1);
        l1Side(a, 'コンサルティング', ['IT戦略、システムのロードマップ、パッケージ選定。', 'シニア人材、高い日単価、低リスク。']);
        K.paint(a, L1_ALL, on.concat(['itsv-c1-ax', 'itsv-c1-side']));
        K.wires(a, L1_W, []);
      }, wait: 3400 },
      { line: N1.at('l2'), say: '<b>システムインテグレーション</b>（SI）は最大のラインです。一社の発注者のためにシステムを設計・構築・連携するプロジェクトです。', run: function (a) {
        var on = l1Bars(a, 'rev', 2);
        l1Side(a, 'システムインテグレーション（SI）', ['新しいシステムを作る、または複数のシステムやパッケージをつなぐ。', '大人数で数か月。プロジェクトが終われば売上も終わる。']);
        K.paint(a, L1_ALL, on.concat(['itsv-c1-ax', 'itsv-c1-side']));
        K.wires(a, L1_W, []);
        a.flash('itsv-c1-b1');
      }, wait: 3600 },
      { line: N1.at('l3'), say: '稼働後もシステムは動かし続ける必要があります。<b>保守運用</b>は何年も月額料金をもたらします。', run: function (a) {
        var on = l1Bars(a, 'rev', 3);
        l1Side(a, '保守運用', ['バグ修正、パッチ適用、監視、ユーザー対応。', '毎年更新される固定の月額料金。']);
        K.paint(a, L1_ALL, on.concat(['itsv-c1-ax', 'itsv-c1-side']));
        K.wires(a, L1_W, []);
      }, wait: 3400 },
      { line: N1.at('l4', 'l5'), say: '<b>アウトソーシング</b>はIT部門の機能を丸ごと有償で運営し、ライセンスやハードウェアの<b>再販</b>は薄い利益で売上を上乗せします。', run: function (a) {
        var on = l1Bars(a, 'rev', 5);
        l1Side(a, 'アウトソーシングと再販', ['<b>アウトソーシング</b>：発注者のヘルプデスクやデータセンターを運営。', '<b>再販</b>：発注者がサーバーやライセンスを会社経由で購入。価格の大半はメーカーに渡る。']);
        K.paint(a, L1_ALL, on.concat(['itsv-c1-ax', 'itsv-c1-side']));
        K.wires(a, L1_W, []);
      }, wait: 3800 },
      { line: N1.at('h3', 'proj', 'rec'), say: fm('売上{0}Mのうち<b>{1}%</b>がストック収益（保守運用とアウトソーシング）。残りは毎年受注し直す必要があります。', yen(L1_REV), L1_RECP), run: function (a) {
        var on = l1Bars(a, 'rev', 5);
        a.text('itsv-c1-sp', '<span>フロー</span><b>' + (100 - L1_RECP) + '%</b>');
        a.text('itsv-c1-sr', '<span>ストック</span><b>' + L1_RECP + '%</b>');
        l1Side(a, 'フロー収益とストック収益', ['フロー収益は波がある：受注を逃すとエンジニアが待機になる。', 'ストック収益は安定しているため、投資家や銀行から高く評価されます。']);
        K.paint(a, L1_ALL, on.concat(['itsv-c1-ax', 'itsv-c1-side', 'itsv-c1-sp', 'itsv-c1-sr', 'itsv-c1-st']));
        K.wires(a, L1_W, []);
      }, wait: 3800 },
      { line: N1.at('h4'), say: fm('次に各ラインの<b>粗利</b>：売上から、提供した人とモノの原価を引いたもの。合計{0}M、{1}%です。', yen(L1_GPT), L1_GPM), run: function (a) {
        var on = l1Bars(a, 'gp', 5);
        l1Side(a, '粗利率', [fm('SI：売上{0}M × 25% = {1}M。', yen(L1[1][1]), yen(L1_GP[1])), fm('再販：{0}M × 8% = わずか{1}M。', yen(L1[4][1]), yen(L1_GP[4])), fm('全社の粗利率は<b>{0}%</b>です。', L1_GPM)]);
        K.paint(a, L1_ALL, on.concat(['itsv-c1-ax', 'itsv-c1-side']));
        K.wires(a, L1_W, []);
      }, wait: 4000 },
      { line: N1.at('mix'), say: 'だから<b>構成</b>が重要です。コンサルと保守が増えると利益率が上がり、再販が増えると売上は伸びても利益はほぼ増えません。', run: function (a) {
        var on = l1Bars(a, 'gp', 5);
        l1Side(a, '構成の読み方', ['高利益率：コンサルティング、保守。', '規模大・利益率中：SI。', '低利益率：再販、大型アウトソーシング案件。', '経営者は売上総額だけでなく構成を見ます。']);
        K.paint(a, L1_ALL, on.concat(['itsv-c1-ax', 'itsv-c1-side']));
        K.wires(a, L1_W, []);
        a.flash('itsv-c1-b0'); a.flash('itsv-c1-b2');
      }, wait: 3800 },
      { line: N1.at('h5', 'j1', 'j2'), say: '日本では、顧客の注文でシステムを作ることを<b>受託開発</b>、動かし続けることを<b>保守運用</b>と呼びます。', run: function (a) {
        var on = l1Bars(a, 'gp', 5);
        l1Side(a, '日本語の用語', [jp('受託開発', 'jutaku kaihatsu', 'contract development'), jp('保守運用', 'hoshu unyou', '保守運用'), jp('SIer', 'esu-ai-yaa', 'system integrator')]);
        K.paint(a, L1_ALL, on.concat(['itsv-c1-ax', 'itsv-c1-side', 'itsv-c1-moral']));
        K.wires(a, L1_W, []);
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. Time & materials vs fixed price ======================= */
  var N2 = K.notes('its-tm-fixed', [
    ['h', '# 同じ仕事の二つの価格設定'],
    ['est', '見積：20人月 × ¥1,000,000'],
    ['', ''],
    ['h2', '# タイム・アンド・マテリアル（T&M）'],
    ['tm1', '- 顧客は実際の工数分を支払う'],
    ['tm2', '- 超過したら？顧客の支払いが増える'],
    ['', ''],
    ['h3', '# 固定価格'],
    ['fp1', '- 合意した範囲に一つの価格'],
    ['fp2', '- ベンダーはリスクバッファを上乗せ（ここでは15%）'],
    ['fp3', '- 超過したら？ベンダーの粗利が減る'],
    ['', ''],
    ['h4', '# リスクを負うのは誰？'],
    ['r1', 'T&M → 顧客 · 固定価格 → ベンダー'],
    ['', ''],
    ['h5', '# 選び方'],
    ['c1', '範囲が明確で安定 → 固定価格'],
    ['c2', '範囲が不明確・変化する → T&M'],
    ['c3', '中間案：上限付きT&M、またはフェーズごとの価格']
  ]);
  /* fixed data: estimate in person-months (pm), rate and cost per pm in ¥M, buffer % */
  var T2 = { pm: 20, rate: 1.0, cost: 0.7, buffer: 15 };
  var T2_PRICE = Math.round(T2.pm * T2.rate * (100 + T2.buffer)) / 100;           /* fixed price ¥M */
  var T2_CASES = [20, 26, 30];                                                     /* actual effort, pm */
  var t2 = function (pm) {
    var cost = Math.round(pm * T2.cost * 10) / 10, tm = Math.round(pm * T2.rate * 10) / 10;
    return { cost: cost, tm: tm, tmM: Math.round((tm - cost) * 10) / 10, fpM: Math.round((T2_PRICE - cost) * 10) / 10,
      tmP: Math.round(1000 * (tm - cost) / tm) / 10, fpP: Math.round(1000 * (T2_PRICE - cost) / T2_PRICE) / 10 };
  };
  var T2_R = T2_CASES.map(t2);
  var T2_BE = Math.round(10 * T2_PRICE / T2.cost) / 10;                          /* break-even effort for fixed price */
  K.check(T2_PRICE === 23 && T2_R[0].tmM === 6 && T2_R[0].fpM === 9 && T2_R[1].tm === 26 && T2_R[1].cost === 18.2 &&
    T2_R[1].fpM === 4.8 && T2_R[1].tmM === 7.8 && T2_R[2].fpM === 2 && T2_R[2].fpP === 8.7 && T2_R[1].fpP === 20.9 && T2_BE === 32.9, 'its-tm-fixed');
  var T2_Y0 = 330, T2_PX = 6.6;
  var T2_BARS = ['itsv-c2-tr', 'itsv-c2-tc', 'itsv-c2-fr', 'itsv-c2-fc'];
  var T2_ALL = T2_BARS.concat(['itsv-c2-tt', 'itsv-c2-ft', 'itsv-c2-tl', 'itsv-c2-fl', 'itsv-c2-tm', 'itsv-c2-fm', 'itsv-c2-sc', 'itsv-c2-be', 'itsv-c2-side', 'itsv-c2-moral']);
  /* ids shown for case k (`which`: 'tm', 'fp' or 'both'); also sets every bar and label */
  var t2Case = function (a, k, which) {
    var r = T2_R[k];
    a.text('itsv-c2-sc', fm('実績工数：<b>{0}人月</b>', T2_CASES[k]));
    K.vbar(a, 'itsv-c2-tr', T2_Y0, r.tm, T2_PX); a.text('itsv-c2-tr', '<span>' + yen(r.tm * 1e6) + '</span>');
    K.vbar(a, 'itsv-c2-tc', T2_Y0, r.cost, T2_PX); a.text('itsv-c2-tc', '<span>' + yen(r.cost * 1e6) + '</span>');
    K.vbar(a, 'itsv-c2-fr', T2_Y0, T2_PRICE, T2_PX); a.text('itsv-c2-fr', '<span>' + yen(T2_PRICE * 1e6) + '</span>');
    K.vbar(a, 'itsv-c2-fc', T2_Y0, r.cost, T2_PX); a.text('itsv-c2-fc', '<span>' + yen(r.cost * 1e6) + '</span>');
    a.text('itsv-c2-tm', fm('粗利 {0} · {1}%', yen(r.tmM * 1e6), r.tmP));
    a.text('itsv-c2-fm', fm('粗利 {0} · {1}%', yen(r.fpM * 1e6), r.fpP));
    K.tone(a, 'itsv-c2-fm', r.fpP < 15 ? 'red' : r.fpP < 25 ? 'amber' : 'green');
    K.tone(a, 'itsv-c2-tm', 'green');
    var on = ['itsv-c2-tt', 'itsv-c2-ft', 'itsv-c2-tl', 'itsv-c2-fl', 'itsv-c2-sc'];
    if (which !== 'fp') on = on.concat(['itsv-c2-tr', 'itsv-c2-tc', 'itsv-c2-tm']);
    if (which !== 'tm') on = on.concat(['itsv-c2-fr', 'itsv-c2-fc', 'itsv-c2-fm']);
    return on;
  };
  var st2 = K.stepper({ all: T2_ALL, side: 'itsv-c2-side' });
  S.push({
    level: 'core', id: 'its-tm-fixed', title: 'タイム・アンド・マテリアル vs 固定価格', pillar: '価格設定', file: 'pricing.md',
    tag: '同じプロジェクトでも時間単位でも一括価格でも売れます。その選択が<b>超過分を誰が払うか</b>を決めます。',
    code: N2.code,
    html:
      I('itsv-c2-sc', 20, 16, '', { w: 440, cls: 'itsv-tag blue hidden' }) +
      I('itsv-c2-be', 20, 16, fm('固定価格の損益分岐点は<b>{0}人月</b>', T2_BE), { w: 440, cls: 'itsv-tag red hidden' }) +
      I('itsv-c2-tt', 30, 62, hd('タイム・アンド・マテリアル'), { w: 190, cls: 'itsv-c hidden' }) +
      I('itsv-c2-ft', 250, 62, hd('固定価格'), { w: 190, cls: 'itsv-c hidden' }) +
      I('itsv-c2-tr', 44, 200, '', { w: 74, h: 100, cls: 'itsv-vbar blue hidden' }) +
      I('itsv-c2-tc', 128, 200, '', { w: 74, h: 100, cls: 'itsv-vbar gray hidden' }) +
      I('itsv-c2-fr', 264, 200, '', { w: 74, h: 100, cls: 'itsv-vbar purple hidden' }) +
      I('itsv-c2-fc', 348, 200, '', { w: 74, h: 100, cls: 'itsv-vbar gray hidden' }) +
      I('itsv-c2-tl', 30, T2_Y0 + 4, '<span>顧客の支払い</span><span>ベンダーの原価</span>', { w: 190, cls: 'itsv-c2-lab hidden' }) +
      I('itsv-c2-fl', 250, T2_Y0 + 4, '<span>顧客の支払い</span><span>ベンダーの原価</span>', { w: 190, cls: 'itsv-c2-lab hidden' }) +
      I('itsv-c2-tm', 30, 366, '', { w: 200, cls: 'itsv-tag green hidden' }) +
      I('itsv-c2-fm', 250, 366, '', { w: 200, cls: 'itsv-tag green hidden' }) +
      I('itsv-c2-side', 490, 56, '', { w: 290, cls: 'card gray itsv-side hidden' }) +
      K.moral('itsv-c2-moral', 0, 406, 800, 'T&M：リスクは顧客 · 固定：リスクはベンダー'),
    steps: [
      st2({ line: N2.at('h', 'est'), say: fm('Sakura Systemsはあるプロジェクトを<b>{0}人月</b>（人月：エンジニア一人の一か月分）と見積もり、単価{1}で販売します。', T2.pm, yen(T2.rate * 1e6)),
        on: 'itsv-c2-tt itsv-c2-ft',
        side: ['見積', fm('{0}人月 × {1} = {2}。', T2.pm, yen(T2.rate * 1e6), yen(T2.pm * T2.rate * 1e6)), fm('Sakuraの人月あたり原価は約{0}です（給与、オフィス、間接費）。', yen(T2.cost * 1e6)), 'では、価格はどう決めるべきでしょうか？'] }),
      st2({ line: N2.at('h2', 'tm1'), say: fm('<b>タイム・アンド・マテリアル</b>では、顧客は実際の工数分を支払います。計画通りなら{0}で、粗利は{1}です。', yen(T2_R[0].tm * 1e6), yen(T2_R[0].tmM * 1e6)),
        run: function (a) { a.show(t2Case(a, 0, 'tm')); },
        side: ['タイム・アンド・マテリアル（T&M）', '毎月の作業時間 × 合意した単価。', 'ベンダーはどの時間にも同じ粗利を得ます。', '作業が増えると顧客の請求額も増えます。'] }),
      st2({ line: N2.at('h3', 'fp1', 'fp2'), say: fm('<b>固定価格</b>では、Sakuraは{0}%のリスクバッファを加え、工数に関係なく合意範囲に{1}を提示します。', T2.buffer, yen(T2_PRICE * 1e6)),
        run: function (a) { a.show(t2Case(a, 0, 'both')); },
        side: ['固定価格', fm('{0} + {1}%のバッファ = {2}。', yen(T2.pm * T2.rate * 1e6), T2.buffer, yen(T2_PRICE * 1e6)), fm('計画通りなら粗利率は{0}%でT&Mより高く、リスクを負う見返りです。', T2_R[0].fpP)] }),
      st2({ line: N2.at('tm2', 'fp3'), say: fm('作業が<b>{0}人月</b>かかったとします。T&Mなら顧客は{1}を払い、固定価格なら粗利率は{2}%に下がります。', T2_CASES[1], yen(T2_R[1].tm * 1e6), T2_R[1].fpP),
        run: function (a) { a.show(t2Case(a, 1, 'both')); a.flash('itsv-c2-fm'); },
        side: ['30%の超過', fm('T&M：請求は{0}に増え、Sakuraは{1}%を確保。', yen(T2_R[1].tm * 1e6), T2_R[1].tmP), fm('固定：売上は{0}のまま、原価は{1}に増加。', yen(T2_PRICE * 1e6), yen(T2_R[1].cost * 1e6))] }),
      st2({ line: N2.at('fp3'), say: fm('{0}人月では固定価格の粗利率はほぼゼロ（{1}%）で、<b>{2}</b>を超えるとSakuraは赤字です。', T2_CASES[2], T2_R[2].fpP, T2_BE),
        run: function (a) { var on = t2Case(a, 2, 'both'); on[on.indexOf('itsv-c2-sc')] = 'itsv-c2-be'; a.show(on); a.hide('itsv-c2-sc'); a.flash('itsv-c2-fc'); },
        side: ['損益分岐点', fm('固定価格{0} ÷ 人月原価{1} = {2}人月。', yen(T2_PRICE * 1e6), yen(T2.cost * 1e6), T2_BE), 'それを超えた月はすべて損失、「赤字プロジェクト」です。'] }),
      st2({ line: N2.at('h4', 'r1'), say: 'つまり価格モデルが超過の<b>リスクを誰が負うか</b>を決めます。T&Mなら顧客、固定価格ならベンダーです。',
        run: function (a) { a.show(t2Case(a, 1, 'both')); },
        side: ['リスクを負うのは誰？', '<b>T&M</b>：コストリスクは顧客が負いますが、ベンダーも良い仕事が必要です。', '<b>固定</b>：コストリスクはベンダーが負うため、バッファを見込み、範囲を守ります。', '顧客が作業を追加したときは、変更要求が固定価格を守ります。'] }),
      st2({ line: N2.at('h5', 'c1', 'c2', 'c3'), say: '固定価格は<b>明確で安定した範囲</b>に、T&Mは不明確・変化する作業に向きます。多くの案件はフェーズごとに組み合わせます。',
        run: function (a) { a.show(t2Case(a, 0, 'both')); },
        side: ['モデルの選び方', '<b>固定</b>：要件確定後の、明確に定義された開発。', '<b>T&M</b>：調査、要件定義、アジャイルチーム、サポート。', '<b>混合</b>：上限付きT&M、またはフェーズごとの新価格。'] }),
      st2({ line: N2.at('r1', 'c3'), say: '日本では、固定価格の開発は通常<b>請負</b>契約、工数ベースの作業は<b>準委任</b>契約です。次のレッスンで学びます。',
        on: 'itsv-c2-moral',
        run: function (a) { a.show(t2Case(a, 1, 'both')); },
        side: ['日本語の名称', jp('一括請負', 'ikkatsu ukeoi', '成果に対する固定価格'), jp('準委任', 'jun-inin', '注意を尽くした作業に対して支払い'), jp('人月単価', 'ningetsu tanka', 'rate per person-month')] })
    ]
  });

  /* ======================= 3. 請負 vs 準委任 vs 派遣 ======================= */
  var N3 = K.notes('its-ukeoi-junin', [
    ['h', '# 日本でIT業務を買う三つの方法'],
    ['u', '請負 ukeoi · 完成した成果に対する契約'],
    ['j', '準委任 jun-inin · 注意を尽くして業務を行う契約'],
    ['d', '派遣 haken · 労働者派遣：顧客が要員を指示'],
    ['', ''],
    ['h2', '# 約束する内容'],
    ['p1', '請負：成果物を完成させる'],
    ['p2', '準委任：専門家としての注意で業務を行う（善管注意義務）'],
    ['', ''],
    ['h3', '# 支払いの時期と方法'],
    ['m1', '請負：成果の検収時'],
    ['m2', '準委任：工数払い、または成果払い（成果完成型、2020年から）'],
    ['', ''],
    ['h4', '# 日々の指示を出すのは誰'],
    ['i1', '請負 / 準委任：ベンダー自身のリーダー'],
    ['i2', '派遣：派遣契約のもとで顧客'],
    ['i3', '請負で顧客がベンダー要員を指示 = 偽装請負（違法）'],
    ['', ''],
    ['h5', '# 成果に不具合があるとき'],
    ['f1', '請負：契約不適合責任 · 修補、減額、損害賠償'],
    ['f2', '（2020年の民法改正で瑕疵担保責任から変更）'],
    ['', ''],
    ['h6', '# SIプロジェクトでの典型的な使い方'],
    ['t1', '要件定義 → 準委任 · 設計・製造・テスト → 請負'],
    ['t2', '保守運用 → 準委任、通常は月額料金']
  ]);
  /* rows of the comparison table: [row title, 請負, 準委任, 派遣] */
  var T3 = [
    ['約束する内容', '完成した成果物', '専門家としての注意を尽くした業務', '労働者の労働力'],
    ['支払いの対象', '成果（検収時）', '工数（または成果：成果完成型）', '労働時間'],
    ['日々の指示', 'ベンダーのリーダー', 'ベンダーのリーダー', '顧客'],
    ['不具合時', '契約不適合責任', '注意義務のみ', '品質は顧客が管理'],
    ['典型的な業務', '設計、製造、テスト', '要件定義、保守', '顧客チーム内の要員']
  ];
  var T3_COLS = [['請負', 'ukeoi', 'blue'], ['準委任', 'jun-inin', 'green'], ['派遣', 'haken', 'amber']];
  K.check(T3.length === 5 && T3.every(function (r) { return r.length === 4; }), 'its-ukeoi-junin');
  var T3_X = function (c) { return 170 + c * 206; }, T3_Y = function (r) { return 100 + r * 58; };
  var T3_RH = K.ids('itsv-c3-h', 5), T3_CH = K.ids('itsv-c3-k', 3);
  var T3_CELL = [];
  T3.forEach(function (r, i) { T3_COLS.forEach(function (c, j) { T3_CELL.push('itsv-c3-r' + i + 'c' + j); }); });
  var t3Rows = function (n) { var on = T3_CH.slice(); for (var i = 0; i < n; i++) { on.push(T3_RH[i]); for (var j = 0; j < 3; j++) on.push('itsv-c3-r' + i + 'c' + j); } return on; };
  var T3_SCN = ['itsv-c3-cm', 'itsv-c3-vl', 'itsv-c3-en', 'itsv-c3-warn', 'itsv-c3-ok'];
  var T3_W = ['itsv-c3-w0', 'itsv-c3-w1', 'itsv-c3-w2'];
  var T3_ALL = T3_RH.concat(T3_CH, T3_CELL, T3_SCN, ['itsv-c3-moral']);
  var st3 = K.stepper({ all: T3_ALL, wires: T3_W });
  var t3Hot = function (a, row) { K.mark(a, T3_CELL, row < 0 ? [] : [0, 1, 2].map(function (j) { return 'itsv-c3-r' + row + 'c' + j; }), 'itsv-on'); };
  S.push({
    level: 'core', id: 'its-ukeoi-junin', title: '請負・準委任・派遣：日本の契約形態', pillar: '契約', file: 'contracts.md',
    tag: '日本のIT業務は<b>成果</b>（請負）、<b>注意を尽くした業務</b>（準委任）、<b>要員</b>（派遣）として買われ、それぞれ誰がチームを指示するかが決まります。',
    code: N3.code,
    html: svg(wire('itsv-c3-w0', 'M 200 140 L 200 262', { cls: 'itsv-wr itsv-thick' }) + wire('itsv-c3-w1', 'M 560 140 L 560 262', { cls: 'itsv-wg' }) +
        wire('itsv-c3-w2', 'M 610 300 L 646 300', { cls: 'itsv-wg' })) +
      T3_COLS.map(function (c, j) {
        return I('itsv-c3-k' + j, T3_X(j), 50, '<b class="itsv-jp">' + c[0] + '</b><small>' + c[1] + '</small>', { w: 196, h: 42, cls: 'itsv-node itsv-on ' + c[2] + ' hidden' });
      }).join('') +
      T3.map(function (r, i) {
        return I('itsv-c3-h' + i, 6, T3_Y(i), r[0], { w: 152, h: 52, cls: 'itsv-blab hidden' }) +
          T3_COLS.map(function (c, j) { return I('itsv-c3-r' + i + 'c' + j, T3_X(j), T3_Y(i), r[j + 1], { w: 196, h: 52, cls: 'itsv-node ' + c[2] + ' hidden' }); }).join('');
      }).join('') +
      I('itsv-c3-cm', 90, 64, hd('顧客の管理者') + 'Midori Bank', { w: 220, cls: 'card blue hidden' }) +
      I('itsv-c3-vl', 450, 64, hd('ベンダーのリーダー') + 'Sakura Systems', { w: 220, cls: 'card green hidden' }) +
      I('itsv-c3-en', 450, 266, hd('ベンダーのエンジニア') + 'Sakura Systems', { w: 160, cls: 'card green hidden' }) +
      I('itsv-c3-warn', 300, 180, '<b>偽装請負</b> · 派遣契約なしに顧客がベンダー要員を指示すること', { w: 300, cls: 'itsv-tag red hidden' }) +
      I('itsv-c3-ok', 650, 266, hd('依頼') + 'ベンダーのリーダーを通す', { w: 140, cls: 'card gray hidden' }) +
      K.moral('itsv-c3-moral', 0, 400, 800, '約束したのは成果か、業務か、要員かを知る'),
    steps: [
      st3({ line: N3.at('h', 'u', 'j', 'd'), say: '日本のIT業務の主な買い方は三つ：<b>請負</b>（成果）、<b>準委任</b>（注意を尽くした業務）、<b>派遣</b>（派遣要員）です。', on: T3_CH,
        run: function (a) { t3Hot(a, -1); a.move('itsv-c3-en', 450, 266); } }),
      st3({ line: N3.at('h2', 'p1', 'p2'), say: '<b>請負</b>ではベンダーは成果物の完成を約束し、<b>準委任</b>では成果ではなく、専門家としての注意で業務を行うことを約束します。', on: t3Rows(1),
        run: function (a) { t3Hot(a, 0); a.move('itsv-c3-en', 450, 266); } }),
      st3({ line: N3.at('h3', 'm1', 'm2'), say: '請負は顧客が成果を<b>検収</b>したときに支払われます。準委任は工数で支払われますが、2020年の民法改正以降は成果に連動させることもできます。', on: t3Rows(2),
        run: function (a) { t3Hot(a, 1); a.move('itsv-c3-en', 450, 266); } }),
      st3({ line: N3.at('h4', 'i1', 'i2'), say: '請負と準委任では<b>ベンダー自身のリーダー</b>がエンジニアを指示します。顧客が日々の指示を出せるのは派遣だけです。', on: t3Rows(3),
        run: function (a) { t3Hot(a, 2); a.move('itsv-c3-en', 450, 266); } }),
      st3({ line: N3.at('i3'), say: '請負や準委任の契約で顧客の管理者がベンダーのエンジニアを指示すると、<b>偽装請負</b>となり、労働法に違反します。',
        on: 'itsv-c3-cm itsv-c3-vl itsv-c3-en itsv-c3-warn', w: 'itsv-c3-w0',
        run: function (a) { a.move('itsv-c3-en', 120, 266); a.send('itsv-c3-cm', 'itsv-c3-en', '今日これをやって', 'bad'); } }),
      st3({ line: N3.at('i1', 'i3'), say: '正しい流れ：依頼は<b>ベンダーのリーダー</b>に出し、リーダーがチームに作業を割り当てます。',
        on: 'itsv-c3-cm itsv-c3-vl itsv-c3-en itsv-c3-ok', w: 'itsv-c3-w1 itsv-c3-w2',
        run: function (a) { a.move('itsv-c3-en', 450, 266); a.send('itsv-c3-cm', 'itsv-c3-vl', '要求'); a.later(700, function () { a.send('itsv-c3-vl', 'itsv-c3-en', '作業', 'ok'); }); } }),
      st3({ line: N3.at('h5', 'f1', 'f2'), say: '請負の成果に不具合があれば、ベンダーは<b>契約不適合責任</b>（修補、減額、損害賠償）を負います。準委任が負うのは成果ではなく注意義務です。', on: t3Rows(4),
        run: function (a) { a.move('itsv-c3-en', 450, 266); t3Hot(a, 3); } }),
      st3({ line: N3.at('h6', 't1', 't2'), say: 'よくある形：<b>要件定義</b>は準委任（成果がまだ不明確）、<b>設計からテスト</b>は請負、保守は再び準委任。', on: t3Rows(5).concat(['itsv-c3-moral']),
        run: function (a) { a.move('itsv-c3-en', 450, 266); t3Hot(a, 4); } })
    ]
  });

  /* ======================= 4. The SI value chain and cash ======================= */
  var N4 = K.notes('its-value-chain', [
    ['h', '# 最初の接点から保守まで'],
    ['c1', '1. RFP（提案依頼書）：顧客がニーズを示す'],
    ['c2', '2. 提案・見積'],
    ['c3', '3. 契約：請負または準委任'],
    ['c4', '4. デリバリー：要件定義 → 設計 → 製造 → テスト'],
    ['c5', '5. 検収 → 請求'],
    ['c6', '6. 保守運用'],
    ['', ''],
    ['h2', '# 受注にはお金がかかる'],
    ['w1', '提案は無償：10件中3件受注なら、失注7件の費用は'],
    ['w2', '受注した3件の粗利でまかなう'],
    ['', ''],
    ['h3', '# 入金は遅い'],
    ['k1', 'エンジニアの給与は毎月払い'],
    ['k2', '請負プロジェクトは検収時に請求'],
    ['k3', '入金は翌月末が多い'],
    ['k4', 'マイルストーン払いで資金ギャップを縮小'],
    ['', ''],
    ['h4', '# チェーンは循環する'],
    ['l1', '保守が次の改善を発見 → 新プロジェクト']
  ]);
  var V4 = [['RFP', '提案依頼', 'gray'], ['提案', '提案・見積', 'purple'], ['契約', '契約', 'blue'], ['デリバリー', '開発', 'green'],
    ['検収', '検収', 'amber'], ['請求', '請求', 'amber'], ['保守', '保守運用', 'green']];
  var V4_BIDS = 10, V4_WON = 3;
  /* a 6-month 請負 project: cost ¥3M per month, price ¥24M; invoiced at acceptance (month 6), paid in month 7.
     Milestones: ¥8M invoiced at months 2, 4, 6, each paid the month after. Cumulative cash per month 1–7 (¥M). */
  var V4_COST = 3, V4_PRICE = 24, V4_MONTHS = 7, V4_MSPAY = 8;
  var v4Cash = function (pays) {
    var c = 0, out = [];
    for (var m = 1; m <= V4_MONTHS; m++) { if (m <= 6) c -= V4_COST; c += pays[m] || 0; out.push(c); }
    return out;
  };
  var V4_ONE = v4Cash({ 7: V4_PRICE }), V4_MS = v4Cash({ 3: V4_MSPAY, 5: V4_MSPAY, 7: V4_MSPAY });
  var V4_GAP1 = -Math.min.apply(null, V4_ONE), V4_GAP2 = -Math.min.apply(null, V4_MS);
  K.check(V4_ONE.join() === '-3,-6,-9,-12,-15,-18,6' && V4_MS.join() === '-3,-6,-1,-4,1,-2,6' && V4_GAP1 === 18 && V4_GAP2 === 6 &&
    V4.length === 7 && 3 * V4_MSPAY === V4_PRICE, 'its-value-chain');
  var V4_NX = function (k) { return 14 + k * 112; };
  var V4_N = K.ids('itsv-c4-n', 7), V4_W = K.ids('itsv-c4-w', 6).concat(['itsv-c4-wl']);
  var V4_D = K.ids('itsv-c4-d', V4_BIDS), V4_B = K.ids('itsv-c4-b', V4_MONTHS), V4_M = K.ids('itsv-c4-m', V4_MONTHS);
  var V4_Y0 = 256, V4_PX = 5.5;
  var V4_ALL = V4_N.concat(V4_D, V4_B, V4_M, ['itsv-c4-dc', 'itsv-c4-ax', 'itsv-c4-cc', 'itsv-c4-gap', 'itsv-c4-side', 'itsv-c4-moral']);
  var V4_CHART = V4_B.concat(V4_M, ['itsv-c4-ax', 'itsv-c4-cc', 'itsv-c4-gap']);
  var v4Nodes = function (a, hot) { K.mark(a, V4_N, hot.map(function (k) { return 'itsv-c4-n' + k; }), 'itsv-on'); };
  var v4Chart = function (a, data, gap, title) {
    data.forEach(function (v, k) {
      K.vbar(a, 'itsv-c4-b' + k, V4_Y0, v, V4_PX);
      K.tone(a, 'itsv-c4-b' + k, v < 0 ? 'red' : 'green');
      a.text('itsv-c4-b' + k, '<span class="' + (v < 0 ? 'itsv-dn' : 'itsv-up') + '">' + v + '</span>');
    });
    a.text('itsv-c4-cc', title);
    a.text('itsv-c4-gap', fm('最大の資金ギャップ：<b>{0}</b>', yen(gap * 1e6)));
  };
  var st4 = K.stepper({ all: V4_ALL, wires: V4_W, side: 'itsv-c4-side' });
  S.push({
    level: 'core', id: 'its-value-chain', title: 'SIのバリューチェーン：RFPから入金まで', pillar: 'バリューチェーン', file: 'value-chain.md',
    tag: 'SI案件は<b>RFP</b>から提案、契約、デリバリー、検収、請求へと進み、入金は<b>最後</b>です。',
    code: N4.code,
    html: svg(K.range(6).map(function (k) { return wire('itsv-c4-w' + k, 'M ' + (V4_NX(k) + 98) + ' 52 L ' + (V4_NX(k + 1) + 2) + ' 52', {}); }).join('') +
        wire('itsv-c4-wl', 'M ' + (V4_NX(6) + 48) + ' 82 C ' + (V4_NX(6) + 48) + ' 118, ' + (V4_NX(3) + 48) + ' 118, ' + (V4_NX(3) + 48) + ' 84', { cls: 'itsv-wg' })) +
      V4.map(function (v, k) {
        return I('itsv-c4-n' + k, V4_NX(k), 24, '<b>' + v[0] + '</b><small>' + v[1] + '</small>', { w: 96, h: 56, cls: 'itsv-node ' + v[2] + ' hidden' });
      }).join('') +
      I('itsv-c4-dc', 20, 136, fm('Sakuraの昨年の提案：{1}件中{0}件受注', V4_WON, V4_BIDS), { w: 450, cls: 'itsv-cap hidden' }) +
      K.range(V4_BIDS).map(function (k) {
        return I('itsv-c4-d' + k, 24 + k * 44, 170, k < V4_WON ? '✓' : '✗', { w: 36, h: 36, cls: 'itsv-c4-dot ' + (k < V4_WON ? 'green' : 'gray') + ' hidden' });
      }).join('') +
      I('itsv-c4-cc', 20, 136, '', { w: 450, cls: 'itsv-cap hidden' }) +
      I('itsv-c4-ax', 20, V4_Y0, '', { w: 450, h: 2, cls: 'itsv-c4-axis hidden' }) +
      K.range(V4_MONTHS).map(function (k) {
        return I('itsv-c4-b' + k, 40 + k * 62, V4_Y0 - 20, '', { w: 44, h: 20, cls: 'itsv-vbar itsv-c4-cb green hidden' }) +
          I('itsv-c4-m' + k, 34 + k * 62, 386, fm('M{0}', k + 1), { w: 56, cls: 'itsv-small itsv-c hidden' });
      }).join('') +
      I('itsv-c4-gap', 240, 170, '', { w: 230, cls: 'itsv-tag red hidden' }) +
      I('itsv-c4-side', 490, 136, '', { w: 290, cls: 'card gray itsv-side hidden' }) +
      K.moral('itsv-c4-moral', 0, 408, 800, '利益は検収時に生まれ、それまで資金がもつ必要がある'),
    steps: [
      st4({ line: N4.at('h', 'c1', 'c2', 'c3', 'c4', 'c5', 'c6'), say: 'SI案件は<b>チェーン</b>に沿って進みます：RFP、提案、契約、デリバリー、検収、請求、そして何年もの保守。',
        on: V4_N, w: V4_W.slice(0, 6), run: function (a) { v4Nodes(a, []); },
        side: ['SIのバリューチェーン', 'それぞれの段階に固有の文書と人がいます：営業、PM、エンジニア、経理。', '一つの案件を追います：Midori Logisticsは新しい配送システムを必要としています。'] }),
      st4({ line: N4.at('c1', 'c2'), say: '顧客が<b>RFP</b>を送り、ベンダーは提案と見積で応えます。提案作業は<b>無償</b>です。',
        on: V4_N, w: V4_W.slice(0, 6), run: function (a) { v4Nodes(a, [0, 1]); a.send('itsv-c4-n0', 'itsv-c4-n1', 'RFP'); },
        side: ['RFP → 提案', 'RFPには顧客のニーズ、予算の範囲、期限が書かれています。', '提案はこう答えます：進め方、体制、スケジュール、価格。'] }),
      st4({ line: N4.at('h2', 'w1', 'w2'), say: fm('Sakuraの昨年の提案は<b>{1}件中{0}件</b>受注でした。失注した{2}件の費用は、受注した{0}件の粗利でまかなう必要があります。', V4_WON, V4_BIDS, V4_BIDS - V4_WON),
        on: V4_N.concat(V4_D, ['itsv-c4-dc']), w: V4_W.slice(0, 6), run: function (a) { v4Nodes(a, [1]); },
        side: ['受注率', fm('受注率 = {0} ÷ {1} = {2}%。', V4_WON, V4_BIDS, Math.round(100 * V4_WON / V4_BIDS)), '勝てる案件に応札しましょう。提案一つにシニアの時間が何週間もかかります。'] }),
      st4({ line: N4.at('c3', 'c4'), say: '契約を結ぶと、<b>契約</b>形態（請負か準委任）で何を納め、どう支払われるかが決まり、チームがデリバリーを行います。',
        on: V4_N, w: V4_W.slice(0, 6), run: function (a) { v4Nodes(a, [2, 3]); a.send('itsv-c4-n2', 'itsv-c4-n3', '請負'); },
        side: ['契約 → デリバリー', 'デリバリーは要件定義、設計、製造、テストと進みます。', 'コストの大半とリスクの大半がここにあります。'] }),
      st4({ line: N4.at('c5'), say: '顧客がシステムをテストして<b>検収</b>します。請負契約では、そこで初めてSakuraは請求書を送れます。',
        on: V4_N, w: V4_W.slice(0, 6), run: function (a) { v4Nodes(a, [4, 5]); a.send('itsv-c4-n4', 'itsv-c4-n5', '¥'); },
        side: ['検収 → 請求', '検収 (kenshuu)：顧客が成果が契約どおりか確認すること。', '売上は通常ここで計上され、請求書が発行されます。'] }),
      st4({ line: N4.at('h3', 'k1', 'k2', 'k3'), say: fm('しかしエンジニアの給与は<b>毎月</b>払いです。検収後の一括払いだと、入金前にSakuraは{0}を立て替えます。', yen(V4_GAP1 * 1e6)),
        on: V4_CHART, run: function (a) { v4Nodes(a, []); v4Chart(a, V4_ONE, V4_GAP1, '累積キャッシュ、最後に一括払い（¥M）'); },
        side: ['資金ギャップ', fm('原価：月{0}を6か月。', yen(V4_COST * 1e6)), fm('価格{0}、検収時に請求し、翌月入金。', yen(V4_PRICE * 1e6)), '大手SIerは耐えられますが、小さな下請けは苦しみます。'] }),
      st4({ line: N4.at('k4'), say: fm('<b>マイルストーン払い</b>を三回にすれば、同じ案件でも必要資金は最大{0}で済みます。利益は同じでリスクは小さくなります。', yen(V4_GAP2 * 1e6)),
        on: V4_CHART, run: function (a) { v4Nodes(a, []); v4Chart(a, V4_MS, V4_GAP2, '累積キャッシュ、マイルストーン払い三回（¥M）'); },
        side: ['マイルストーン', fm('2、4、6か月目に{0}ずつ、それぞれ翌月入金。', yen(V4_MSPAY * 1e6)), fm('最終キャッシュは同じく+{0}。', yen(V4_MS[6] * 1e6)), 'マイルストーンごとに検収された成果物が必要です。'] }),
      st4({ line: N4.at('c6', 'h4', 'l1'), say: '<b>保守</b>は顧客を何年もつなぎとめ、次の改善を見つけ、チェーンが再び始まります。',
        on: V4_N.concat(['itsv-c4-moral']), w: V4_W, run: function (a) { v4Nodes(a, [6, 3]); a.send('itsv-c4-n6', 'itsv-c4-n3', '次のアイデア'); },
        side: ['チェーンは循環する', '新規プロジェクトの多くは既存顧客から生まれます。', '良い保守チームが最高の営業チームです。'] })
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'its-revenue-lines': {
      facts: [
        ['システムインテグレーション（SI）', '顧客一社のためにシステムを設計・構築・連携すること（通常はプロジェクト）'],
        ['保守運用', '稼働中のシステムを健全に保つこと：修正、パッチ、監視、ユーザーサポート。通常は月額料金'],
        ['粗利率', '（売上 − 直接デリバリー原価）÷ 売上。原価の大半はエンジニアの人件費と下請け費'],
        ['ストック収益', '継続中の契約で毎月・毎年繰り返し入る売上'],
        ['受託開発 · 保守運用', '受託開発・保守運用、日本のSIerの二本柱']
      ],
      pitfalls: [
        '利益がほとんど出ない再販案件で売上を追う。',
        '大型プロジェクトが翌年も繰り返すかのように数える。',
        '失注すると待機（ベンチ）のエンジニアにも給与がかかることを忘れる。'
      ],
      uses: [
        'ITサービス企業の年次報告書を読む：セグメント別の売上と利益率。',
        '事業計画でどのサービスラインを伸ばすか決める。',
        '保守が開発とは別契約である理由を顧客に説明する。'
      ],
      interview: [
        { q: 'ITサービス企業がストック型の保守収益を好むのはなぜですか？', a: '安定して予測しやすく、プロジェクトの合間もエンジニアの稼働を保ち、通常は単発の開発より利益率が高いからです。' },
        { q: '売上は10%伸びたのに利益が減りました。まず何を確認しますか？', a: '構成です。成長が低利益率の再販やアウトソーシング、あるいは超過した固定価格案件から来ているかもしれません。' }
      ]
    },
    'its-tm-fixed': {
      facts: [
        ['タイム・アンド・マテリアル（T&M）', '顧客は実際に使った工数に合意単価を掛けて支払う。通常は月次の作業時間に基づく'],
        ['固定価格', '合意範囲に一つの価格。節約分はベンダーのもの、超過分もベンダーが負担'],
        ['リスクバッファ（コンティンジェンシー）', '見積誤差や既知のリスクに備えて固定価格に上乗せする金額'],
        ['損益分岐工数', '固定価格 ÷ 人月原価。これを超えるとプロジェクトは赤字'],
        ['人月 · 人月単価', '人月（エンジニア一人の一か月分）· 人月あたりの請求単価']
      ],
      pitfalls: [
        '要件が固まる前に固定価格を提示する。',
        '固定価格で「小さな」追加依頼を変更要求なしに受ける。',
        'T&Mならベンダーにリスクはないと考える：チームが悪ければ顧客を失う。'
      ],
      uses: [
        '提案のフェーズごとに契約モデルを選ぶ。',
        '固定価格がT&M見積より高い理由を顧客に説明する。',
        'アジャイルチームに上限付きT&M：合意した上限まで工数で支払う。'
      ],
      interview: [
        { q: '固定価格が同じ内容のT&M見積より高くなるのはなぜですか？', a: 'ベンダーが超過リスクを負うのでバッファを上乗せします。その代わり顧客はコストを予測できます。' },
        { q: '固定価格を断るのはどんなときですか？', a: '範囲がまだ不明確か変わりそうなときです。調査と要件定義はまず工数で、開発の価格はその後で固定します。' }
      ]
    },
    'its-ukeoi-junin': {
      facts: [
        ['請負（うけおい）', '民法上の請負契約：ベンダーは成果の完成を約束し、その対価を受け取る'],
        ['準委任（じゅんいにん）', '準委任：ベンダーは専門家としての注意（善管注意義務）をもって業務を行うことを約束する'],
        ['成果完成型 準委任', '成果に対して支払う準委任。2020年の改正で民法に明記'],
        ['派遣（はけん）', '労働者派遣：顧客が要員を指示する。派遣元には許可が必要'],
        ['偽装請負', '偽装請負：請負や準委任の契約なのに、実際は顧客がベンダーの要員を指示している状態'],
        ['契約不適合責任', '成果が契約に適合しないときの責任。2020年の改正で瑕疵担保責任に代わった']
      ],
      pitfalls: [
        '顧客の管理者が、顧客先に常駐するベンダーのエンジニアに日々の作業を指示する。',
        '誰もまだ成果を定義できない要件定義作業を請負で契約する。',
        '準委任は「責任なし」と思い込む：注意義務は依然として適用される。'
      ],
      uses: [
        '一つのプロジェクトを準委任の要件定義契約と請負の開発契約に分ける。',
        'すべての依頼を受けるベンダーのリーダーを置いて常駐チームを組む。',
        '契約書案の検収条項と不具合条項を確認する。'
      ],
      interview: [
        { q: '請負と準委任の違いは何ですか？', a: '請負は成果の完成を約束し検収時に支払われます。準委任は業務を注意深く行うことを約束し、通常は工数で支払われます。' },
        { q: 'あなたは常駐のベンダーエンジニアで、顧客の管理者から直接作業を頼まれました。どうしますか？', a: '丁寧に自分のリーダー経由にしてもらい、リーダーが顧客と作業を合意します。直接の指示は偽装請負になります。' }
      ]
    },
    'its-value-chain': {
      facts: [
        ['RFI / RFP', '情報提供依頼 / 提案依頼：顧客がベンダーにアイデアや入札を求める方法（提案依頼書）'],
        ['受注率', '受注した提案数 ÷ 提出した提案数'],
        ['検収（けんしゅう）', '検収：納品された成果が契約どおりか顧客が確認すること'],
        ['マイルストーン払い', '定められた成果物の検収時に請求する価格の一部'],
        ['資金ギャップ', '顧客の入金前に支払う資金。会社が立て替える必要がある']
      ],
      pitfalls: [
        'すべてのRFPに応札し、勝てない提案にシニアの時間を費やす。',
        '長い請負プロジェクトで最後に一括払いだけにする。',
        '検収条項があいまいで、顧客が検収と請求を遅らせられる。'
      ],
      uses: [
        'どのRFPに応えるか決める（応札 / 見送り）。',
        '契約でマイルストーンと支払条件を交渉する。',
        '何か月も入金を待つ下請け企業の資金計画を立てる。'
      ],
      interview: [
        { q: '黒字のプロジェクトでも小さなIT企業を苦しめるのはなぜですか？', a: '原価は毎月払いなのに入金は検収後です。マイルストーンがないと、資金ギャップが会社の資金力を超えることがあります。' },
        { q: '新規SIプロジェクトの多くはどこから来ますか？', a: '既存顧客です。保守チームが次のニーズに気づき、顧客もすでにベンダーを信頼しています。' }
      ]
    }
  });
})();
