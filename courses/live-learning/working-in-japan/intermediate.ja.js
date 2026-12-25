/* Working in Japan as an Engineer track: Intermediate lessons (level 'mid'):
 * hō-ren-sō, nemawashi and ringi; where engineers work (SIer, in-house, foreign firms); hours, overtime and leave.
 * Stage is 800 x 450 px; NOTES panel lines are found by key with `at`. Every step paints its full end state.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples. Labour rules: general education as of 2026,
 * not legal advice; check the official source (MHLW). CSS: core.css (wj-) + intermediate.css (wj2-). */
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

  /* ======================= 4. Hō-ren-sō, nemawashi and ringi ======================= */
  var hN = notes('wij-horenso', [
    ['h1', '# 報連相'],
    ['r1', '- 報告: 進み具合と結果を伝える'],
    ['r2', '- 連絡: 事実と変更を早く共有する'],
    ['r3', '- 相談: 決める前に相談する'],
    ['', ''],
    ['h2', '# 悪い知らせほど早く'],
    ['b1', '- 2日目に伝えた遅れは計画の変更'],
    ['b2', '- 締め切り日に伝えた遅れは危機'],
    ['', ''],
    ['h3', '# 根回し'],
    ['n1', '- 会議の前に関係者と1人ずつ話す'],
    ['n2', '- 会議はすでに合意したことを確認する場'],
    ['', ''],
    ['h4', '# 稟議'],
    ['g1', '- 書面の提案が承認の印を集めて上へ回る'],
    ['g2', '- 決まるまでは遅く、実行は速い'],
    ['', ''],
    ['h5', '# ポイント'],
    ['t1', '- 早く共有し、よく相談し、驚かせない']
  ]);
  var H_KIND = [['報告', 'ほうこく', 'ログイン API: 5本中3本完了', 'blue'],
    ['連絡', 'れんらく', 'お客様がデモを木曜に変更しました', 'amber'],
    ['相談', 'そうだん', 'キャッシュの直し方が2つあります。どちらがよいですか?', 'green']];
  var H_DAYS = 10, H_FOUND = 2, H_SLIP = 3;
  var H_LEFT_EARLY = H_DAYS - H_FOUND, H_LEFT_LATE = 0;
  var H_PEOPLE = [['営業リーダー', 'デモの日程が知りたい'], ['インフラリーダー', '切り戻し計画が欲しい'], ['QA リーダー', 'テストに2日欲しい'], ['部長', '費用が知りたい']];
  var H_RINGI = [['担当', '自分'], ['課長', '課長'], ['部長', '部長'], ['本部長', '本部長']];
  var H_RDAYS = [1, 2, 3, 2], H_RTOTAL = sum(H_RDAYS);
  if (H_LEFT_EARLY !== 8 || H_RTOTAL !== 8 || H_PEOPLE.length !== 4 || H_RINGI.length !== H_RDAYS.length) throw new Error('wij-horenso: data');
  var H_K = ids('wj2-hk', 3), H_P = ids('wj2-hp', 4), H_R = ids('wj2-hr', 4), H_ST = ids('wj2-hs', 4);
  var H_PX = [40, 230, 420, 610];                  /* stakeholder x */
  var H_RX = [40, 230, 420, 610];                  /* ringi approver x */
  var H_CELL = 56;                                 /* timeline px per day */
  var hTimeline = function (id, y, label, toldDay, cls) {
    var cells = range(H_DAYS).map(function (d) {
      var c = d + 1 <= toldDay ? 'wj-hit' : '';
      if (d + 1 === toldDay) c = cls === 'red' ? 'wj-bad' : 'wj-amb';
      return '<i class="' + c + '" style="min-width:' + (H_CELL - 4) + 'px">' + (d + 1) + '</i>';
    }).join('');
    return I(id, 40, y, '<div class="wj-cap">' + label + '</div><div class="wj-months">' + cells + '</div>', { w: 720, cls: 'hidden' });
  };
  var H_ALL = H_K.concat(H_P, H_R, ['wj2-hyou', 'wj2-hlead', 'wj2-hta', 'wj2-htb', 'wj2-hra', 'wj2-hrb', 'wj2-htable', 'wj2-hme', 'wj2-hmeet',
    'wj2-hdoc', 'wj2-hrt', 'wj2-hmoral']);
  var hKinds = function (a, on) { mark(a, H_K, on, 'glow'); H_K.forEach(function (id) { if (on.indexOf(id) >= 0 || !on.length) a.rm(id, 'dim'); else a.add(id, 'dim'); }); };
  var hPeople = function (a, n) { H_P.forEach(function (id, k) { tone(a, id, k < n ? 'green' : 'gray'); a.text(id, '<b>' + H_PEOPLE[k][0] + '</b><small>' + (k < n ? '✓ ' + H_PEOPLE[k][1] : '?') + '</small>'); }); };
  var hRingi = function (a, n) {
    H_R.forEach(function (id, k) { a.rm(id, 'wj-on wj-done'); if (k < n) a.add(id, 'wj-done'); if (k === n) a.add(id, 'wj-on'); });
    H_ST.forEach(function (id, k) { a.css(id, 'opacity', k < n ? '1' : '0'); });
    a.move('wj2-hdoc', H_RX[Math.min(n, 3)] + 40, 96);
    var d = sum(H_RDAYS.slice(0, n));
    a.text('wj2-hrt', n >= 4 ? f('<b>{0}営業日</b>で承認。すぐに作業開始', d) : f('{0}日目 · {1}の承認待ち', d, H_RINGI[n][1]));
  };
  S.push({
    level: 'mid', id: 'wij-horenso', title: '報連相・根回し・稟議', pillar: 'チーム文化', file: 'horenso.md',
    tag: '日本のチームは<b>驚かせない</b>ことで回ります: 早めに報告・連絡・相談し、会議の前に合意します。',
    code: hN.code,
    html:
      H_KIND.map(function (k, j) {
        return I('wj2-hk' + j, 20 + j * 260, 16, hd(k[0] + ' · ' + k[1]) + li('“' + k[2] + '”'), { w: 240, cls: 'card ' + k[3] + ' hidden' });
      }).join('') +
      I('wj2-hyou', 80, 230, '<b>ユキ</b><small>エンジニア</small>', { w: 150, h: 60, cls: 'wj-node hidden' }) +
      I('wj2-hlead', 570, 230, '<b>佐藤さん</b><small>チームリーダー</small>', { w: 150, h: 60, cls: 'wj-node hidden' }) +
      hTimeline('wj2-hta', 40, f('A: ユキさんは{1}日目に{0}日の遅れに気づき、その日にチームに伝える', H_SLIP, H_FOUND), H_FOUND, 'amber') +
      I('wj2-hra', 40, 120, f('対応できる日数は残り{0}日: 機能を次のリリースへ回す、QA に早く始めてもらう', H_LEFT_EARLY), { w: 720, cls: 'wj-tag green hidden' }) +
      hTimeline('wj2-htb', 200, f('B: 同じ遅れを締め切りの{0}日目まで黙っている', H_DAYS), H_DAYS, 'red') +
      I('wj2-hrb', 40, 280, f('残り{0}日: お客様はリリース当日に知る', H_LEFT_LATE), { w: 720, cls: 'wj-tag red hidden' }) +
      I('wj2-htable', 300, 150, '<b>木曜の会議</b><small>新しいリリース計画を決める</small>', { w: 200, h: 70, cls: 'wj-node hidden' }) +
      H_PEOPLE.map(function (p, k) { return I('wj2-hp' + k, H_PX[k], k % 2 ? 300 : 30, '', { w: 150, h: 58, cls: 'wj-node hidden' }); }).join('') +
      I('wj2-hme', 40, 150, '🙂 ユキ', { w: 80, cls: 'wj-tok hidden' }) +
      I('wj2-hmeet', 520, 160, '', { w: 250, cls: 'wj-tag green hidden' }) +
      H_RINGI.map(function (r, k) {
        return I('wj2-hr' + k, H_RX[k], 150, '<b>' + r[0] + '</b><small>' + r[1] + '</small><span class="wj-stamp" id="wj2-hs' + k + '" style="opacity:0">印</span>' +
          '<small>' + f('{0}日', H_RDAYS[k]) + '</small>', { w: 150, h: 120, cls: 'wj-node hidden' });
      }).join('') +
      I('wj2-hdoc', H_RX[0] + 40, 96, '📄 稟議書', { w: 80, cls: 'wj-tok hidden' }) +
      I('wj2-hrt', 40, 300, '', { w: 720, cls: 'wj-tag amber hidden' }) +
      moral('wj2-hmoral', '早く共有し、よく相談し、驚かせない'),
    steps: [
      { line: hN.at('h1'), say: '日本のチームでは<b>報連相</b>という言葉を使います: 報告・連絡・相談。リーダーは仕事が終わったときだけでなく、こまめに期待しています。', run: function (a) {
        paint(a, H_ALL, H_K.join(' ') + ' wj2-hyou wj2-hlead'); hKinds(a, []);
      }, wait: 3800 },
      { line: hN.at('r1'), say: '<b>報告</b>: 進み具合と結果を、聞かれる前に。ユキさんは毎日、ログイン API の状況を佐藤さんに伝えます。', run: function (a) {
        paint(a, H_ALL, H_K.join(' ') + ' wj2-hyou wj2-hlead'); hKinds(a, ['wj2-hk0']);
        a.send('wj2-hyou', 'wj2-hlead', '3/5 完了');
      }, wait: 3600 },
      { line: hN.at('r2'), say: '<b>連絡</b>: 事実と変更を、分かったらすぐに共有します。デモ日程の変更のような小さなことでもです。', run: function (a) {
        paint(a, H_ALL, H_K.join(' ') + ' wj2-hyou wj2-hlead'); hKinds(a, ['wj2-hk1']);
        a.send('wj2-hyou', 'wj2-hlead', 'デモ → 木曜');
      }, wait: 3600 },
      { line: hN.at('r3'), say: '<b>相談</b>: 他の人に影響することは決める前に相談します。問題だけでなく選択肢を持っていきましょう。', run: function (a) {
        paint(a, H_ALL, H_K.join(' ') + ' wj2-hyou wj2-hlead'); hKinds(a, ['wj2-hk2']);
        a.send('wj2-hyou', 'wj2-hlead', 'A か B か?');
        a.later(900, function () { a.send('wj2-hlead', 'wj2-hyou', 'B で、ありがとう', 'ok'); });
      }, wait: 3800 },
      { line: hN.at('h2', 'b1'), say: f('悪い知らせほど<b>早く</b>。ユキさんは{1}日目に{0}日の遅れに気づき、すぐに伝えます。計画を直す時間が{2}日あります。', H_SLIP, H_FOUND, H_LEFT_EARLY), run: function (a) {
        paint(a, H_ALL, 'wj2-hta wj2-hra');
      }, wait: 4200 },
      { line: hN.at('b2'), say: '同じ遅れを締め切りまで黙っていると、<b>時間がまったく</b>残りません。もう危機で、信頼も傷つきます。', run: function (a) {
        paint(a, H_ALL, 'wj2-hta wj2-hra wj2-htb wj2-hrb');
      }, wait: 4000 },
      { line: hN.at('h3', 'n1'), say: '<b>根回し</b>は土台づくりです。木曜の会議の前に、ユキさんは関係者と1人ずつ話し、その要望を計画に入れます。', run: function (a) {
        paint(a, H_ALL, 'wj2-htable wj2-hme ' + H_P.join(' ')); hPeople(a, 0);
        a.move('wj2-hme', 360, 240);
        H_P.forEach(function (id, k) {
          a.later(500 + 650 * k, function () { a.move('wj2-hme', H_PX[k] + 35, k % 2 ? 260 : 96); hPeople(a, k + 1); });
        });
      }, wait: 4600 },
      { line: hN.at('n2'), say: '会議では誰も驚きません。どの懸念も計画に入っているので、数分で合意します。会議は決定を<b>確認</b>する場です。', run: function (a) {
        paint(a, H_ALL, 'wj2-htable wj2-hme wj2-hmeet ' + H_P.join(' ')); hPeople(a, 4); a.move('wj2-hme', 360, 240);
        a.text('wj2-hmeet', '15分で合意 ✓'); tone(a, 'wj2-htable', 'green'); a.add('wj2-htable', 'wj-done');
      }, wait: 4000 },
      { line: hN.at('h4', 'g1', 'g2'), say: f('費用や大きな変更には<b>稟議</b>が必要なことが多いです。書面の提案が上へ回り、承認の印を集めます。ここでは{0}営業日かかります。', H_RTOTAL), run: function (a) {
        a.rm('wj2-htable', 'wj-done');
        paint(a, H_ALL, H_R.join(' ') + ' wj2-hdoc wj2-hrt'); hRingi(a, 0);
        range(4).forEach(function (k) { a.later(600 + 700 * k, function () { hRingi(a, k + 1); }); });
      }, wait: 5000 },
      { line: hN.at('h5', 't1'), say: '決めるのは遅く、動くのは速い。全員が合意していれば、誰も作業を止めません。早く共有し、よく相談し、驚かせないこと。', run: function (a) {
        paint(a, H_ALL, H_R.join(' ') + ' wj2-hdoc wj2-hrt wj2-hmoral'); hRingi(a, 4);
      }, wait: 3600 }
    ]
  });

  /* ======================= 5. Where engineers work ======================= */
  var cN = notes('wij-company-types', [
    ['h1', '# 3種類の勤め先'],
    ['c1', '- SIer: 顧客企業のシステムを作る'],
    ['c2', '- 自社開発: 自社のプロダクトを作る'],
    ['c3', '- 外資系: 海外企業の日本拠点'],
    ['', ''],
    ['h2', '# 多重下請け'],
    ['m1', '- 顧客 → 元請け SIer → 二次請け → 三次請け'],
    ['m2', '- 各層がマージンを取る'],
    ['m3', '- 下の層ほど給与は低く、設計への発言権も小さい'],
    ['', ''],
    ['h3', '# SES(客先常駐)'],
    ['s1', '- エンジニアが顧客のオフィスで働く'],
    ['', ''],
    ['h4', '# 日々の仕事も違う'],
    ['d1', '- SIer: 仕様書、レビュー、ドキュメント。日本語が多い'],
    ['d2', '- 自社開発: プロダクトチーム、頻繁なリリース'],
    ['d3', '- 外資系: 英語、給与は高め、安定性は低め'],
    ['', ''],
    ['h5', '# ポイント'],
    ['t1', '- 入社前に、商流のどこにいるか聞く']
  ]);
  var C_TIERS = [['顧客', 'Tsubame 保険'], ['元請け SIer', 'Ginga Systems'], ['二次請け', 'Kaze Tech'], ['三次請け', 'Mori Soft']];
  var C_PRICE = [1200000, 950000, 800000, 700000];  /* per engineer-month, what each tier receives (example) */
  var C_KEEP = C_PRICE.slice(0, 3).map(function (p, k) { return p - C_PRICE[k + 1]; });
  var C_KEPT = sum(C_KEEP), C_PCT = Math.round(100 * C_KEPT / C_PRICE[0]);
  if (C_KEEP.join() !== '250000,150000,100000' || C_KEPT !== 500000 || C_PCT !== 42 || C_PRICE[3] + C_KEPT !== C_PRICE[0]) throw new Error('wij-company-types: data');
  var C_POS = [[20, 40], [210, 115], [400, 190], [590, 265]];
  var C_T = ids('wj2-ct', 4), C_M = ids('wj2-cm', 3), C_W = ids('wj2-cw', 3);
  /* comparison grid: rows x 3 employer types, score 1-3 (typical, varies by company) */
  var C_ROWS = [['英語で足りる', [1, 2, 3]], ['リリースの速さ', [1, 3, 2]], ['給与水準', [2, 2, 3]], ['雇用の安定', [3, 2, 1]]];
  var dots = function (n) { return '<span class="wj2-dots">' + range(3).map(function (k) { return '<i class="' + (k < n ? 'on' : '') + '"></i>'; }).join('') + '</span>'; };
  var C_ALL = C_T.concat(C_M, ['wj2-cc0', 'wj2-cc1', 'wj2-cc2', 'wj2-cgrid', 'wj2-ckept', 'wj2-cspec', 'wj2-ceng', 'wj2-cses', 'wj2-cask', 'wj2-cmoral']);
  var cTiers = function (a, n) {
    C_T.forEach(function (id, k) { a.rm(id, 'wj-on wj-done'); if (k < n) a.add(id, 'wj-done'); if (k === n) a.add(id, 'wj-on'); });
    C_M.forEach(function (id, k) { if (k < n) a.show(id); else a.hide(id); });
    C_W.forEach(function (id, k) { if (k < n) a.draw(id); else a.rm(id, 'drawn'); });
  };
  S.push({
    level: 'mid', id: 'wij-company-types', title: 'エンジニアの勤め先: SIer・自社開発・外資系', pillar: '業界', file: 'employers.md',
    tag: '同じ職種名でも、<b>SIer</b>、自社開発企業、外資系では日々の仕事が違います。',
    code: cN.code,
    html:
      svg(C_W.map(function (id, k) {
        var p = C_POS[k], q = C_POS[k + 1];
        return wire(id, 'M ' + (p[0] + 90) + ' ' + (p[1] + 64) + ' L ' + (p[0] + 90) + ' ' + (q[1] + 30) + ' L ' + q[0] + ' ' + (q[1] + 30), {});
      }).join('')) +
      I('wj2-cc0', 20, 30, hd('SIer · システムインテグレーター') + li('銀行・保険・工場・自治体のシステムを作り運用する') + li('プロジェクト、仕様書、長いスケジュール'), { w: 240, cls: 'card blue hidden' }) +
      I('wj2-cc1', 280, 30, hd('自社開発') + li('自社のアプリやサービスを作る') + li('プロダクトチームが出すものに責任を持つ'), { w: 240, cls: 'card green hidden' }) +
      I('wj2-cc2', 540, 30, hd('外資系') + li('世界的な企業の日本拠点') + li('英語、グローバルなツール、成果主義の給与'), { w: 240, cls: 'card purple hidden' }) +
      C_TIERS.map(function (t, k) {
        return I('wj2-ct' + k, C_POS[k][0], C_POS[k][1], '<b>' + t[0] + '</b><small>' + t[1] + '</small><small class="wj2-amt">' + yen(C_PRICE[k]) + '</small>', { w: 180, h: 64, cls: 'wj-node hidden' });
      }).join('') +
      C_KEEP.map(function (v, k) {
        return I('wj2-cm' + k, C_POS[k][0] + 190, C_POS[k][1] + 6, f('{0} を取る', yen(v)), { w: 150, cls: 'wj-tag amber hidden' });
      }).join('') +
      I('wj2-ckept', 20, 350, f('エンジニア1人月に顧客は {0} を払い、{1}({2}%)は Mori Soft より上の層に残る', yen(C_PRICE[0]), yen(C_KEPT), C_PCT), { w: 560, cls: 'wj-tag red hidden' }) +
      I('wj2-cspec', 20, 190, hd('誰が決める?') + li('要件と設計: 顧客と元請け') + li('下の層は受け取った仕様どおりに作る'), { w: 300, cls: 'card gray hidden' }) +
      I('wj2-ceng', 630, 340, '👤 レン', { w: 80, cls: 'wj-tok hidden' }) +
      I('wj2-cses', 20, 290, hd('SES · 客先常駐') + li('レンさんは Mori Soft の社員だが、毎日 Tsubame のオフィスで働く') + li('聞くこと: 誰が自分を管理し、常駐はどのくらい続くか?'), { w: 540, cls: 'card amber hidden' }) +
      I('wj2-cgrid', 20, 16, hd('よくある傾向(会社による)') +
        '<table class="wj2-grid"><tr><th></th><th>SIer</th><th>自社開発</th><th>外資系</th></tr>' +
        C_ROWS.map(function (r, k) { return '<tr id="wj2-cg' + k + '"><td>' + r[0] + '</td>' + r[1].map(function (n) { return '<td>' + dots(n) + '</td>'; }).join('') + '</tr>'; }).join('') +
        '</table>', { w: 760, cls: 'card gray hidden' }) +
      I('wj2-cask', 20, 270, hd('入社前に聞くこと') + li('エンドクライアントは誰で、自社は何次請けか?') + li('どこで働き、誰が自分の仕事をレビューするか?'), { w: 760, cls: 'card blue hidden' }) +
      moral('wj2-cmoral', '入社前に、商流のどこにいるか聞く'),
    steps: [
      { line: cN.at('h1', 'c1', 'c2', 'c3'), say: '日本のエンジニアの仕事の多くは、3種類の勤め先のどれかです: <b>SIer</b>、<b>自社開発</b>企業、<b>外資系</b>企業の日本拠点。', run: function (a) {
        paint(a, C_ALL, 'wj2-cc0 wj2-cc1 wj2-cc2'); a.rm(C_W, 'drawn');
      }, wait: 4000 },
      { line: cN.at('h2', 'm1'), say: f('大きな IT プロジェクトは何社もの商流を下っていきます。Tsubame 保険は元請け SIer にエンジニア1人月あたり {0} を払います。', yen(C_PRICE[0])), run: function (a) {
        paint(a, C_ALL, C_T.join(' ')); cTiers(a, 0);
      }, wait: 3800 },
      { line: cN.at('m2'), say: f('<b>各層がマージンを取り</b>、残りを下へ流します: 元請けが {0}、二次請けが {1} を取ります。', yen(C_KEEP[0]), yen(C_KEEP[1])), run: function (a) {
        paint(a, C_ALL, C_T.join(' ')); cTiers(a, 1);
        a.later(900, function () { cTiers(a, 2); });
        a.send('wj2-ct0', 'wj2-ct1', '¥'); a.later(900, function () { a.send('wj2-ct1', 'wj2-ct2', '¥'); });
      }, wait: 4200 },
      { line: cN.at('m2'), say: f('三次請けの Mori Soft には {0} が残ります。顧客が払った額の {1}% はその上に残りました。', yen(C_PRICE[3]), C_PCT), run: function (a) {
        paint(a, C_ALL, C_T.join(' ') + ' wj2-ckept'); cTiers(a, 3);
        a.send('wj2-ct2', 'wj2-ct3', '¥');
      }, wait: 4000 },
      { line: cN.at('m3'), say: '下の層は一般に給与が低く、<b>発言権も小さい</b>です: 要件と設計は上で決まり、受け取った仕様どおりに作ります。', run: function (a) {
        paint(a, C_ALL, C_T.join(' ') + ' wj2-cspec'); cTiers(a, 3); a.add('wj2-ct3', 'wj-bad');
      }, wait: 4000 },
      { line: cN.at('h3', 's1'), say: '<b>SES</b>(客先常駐)では、エンジニアは顧客のオフィスで働きます。レンさんは Mori Soft の社員で、毎日 Tsubame に常駐しています。', run: function (a) {
        a.rm('wj2-ct3', 'wj-bad');
        paint(a, C_ALL, C_T.join(' ') + ' wj2-ceng wj2-cses'); cTiers(a, 3); a.hide(C_M);
        a.move('wj2-ceng', 630, 340); a.later(400, function () { a.move('wj2-ceng', 70, 116); });
      }, wait: 4200 },
      { line: cN.at('h4', 'd1', 'd2'), say: '日々の仕事も違います。SIer では仕様書・レビュー・ドキュメント、自社開発チームは頻繁にリリースし、プロダクトに責任を持ちます。', run: function (a) {
        paint(a, C_ALL, 'wj2-cgrid'); a.rm(C_W, 'drawn'); mark(a, ids('wj2-cg', 4), ['wj2-cg1'], 'wj2-row');
      }, wait: 4000 },
      { line: cN.at('d3'), say: '外資系は給与が高く英語で働くことが多い一方、チームを急に縮小することもあります。表は<b>傾向</b>で、決まりではありません。', run: function (a) {
        paint(a, C_ALL, 'wj2-cgrid'); a.rm(C_W, 'drawn'); mark(a, ids('wj2-cg', 4), ['wj2-cg2', 'wj2-cg3'], 'wj2-row');
      }, wait: 4000 },
      { line: cN.at('h5', 't1'), say: '入社前に、エンドクライアントは誰か、何次請けか、どこで働くかを聞きましょう。答えが給与・スキル・毎日を左右します。', run: function (a) {
        paint(a, C_ALL, 'wj2-cgrid wj2-cask wj2-cmoral'); a.rm(C_W, 'drawn'); mark(a, ids('wj2-cg', 4), [], 'wj2-row');
      }, wait: 3800 }
    ]
  });

  /* ======================= 6. Working hours, overtime and paid leave ======================= */
  var wN = notes('wij-hours-leave', [
    ['h1', '# 法定労働時間'],
    ['w1', '- 1日8時間、週40時間'],
    ['w2', '- 残業には労使協定(36協定)が必要'],
    ['', ''],
    ['h2', '# 残業'],
    ['c1', '- 原則の上限: 月45時間、年360時間'],
    ['c2', '- 割増は25%以上。月60時間を超えると50%'],
    ['', ''],
    ['h3', '# 年次有給休暇'],
    ['l1', '- 6か月後に10日(出勤率80%)'],
    ['l2', '- 勤続年数とともに増え、最大20日'],
    ['l3', '- 会社は年5日を取らせる義務がある'],
    ['', ''],
    ['h4', '# 日本のカレンダー'],
    ['j1', '- 国民の祝日は16日。ゴールデンウィーク、お盆、年末年始'],
    ['', ''],
    ['h5', '# ポイント'],
    ['t1', '- 労働時間を記録し、休暇は早めに計画する']
  ]);
  var W_DAY = 8, W_WEEK = W_DAY * 5;
  var W_OT = [8, 12, 10, 9], W_OT_SUM = sum(W_OT), W_CAP = 45, W_HIGH = 60;
  var W_HOURLY = 2400, W_PREM = 125, W_OTRATE = W_HOURLY * W_PREM / 100, W_OTPAY = W_OTRATE * W_OT_SUM;
  var W_LADDER = [['0.5', 10], ['1.5', 11], ['2.5', 12], ['3.5', 14], ['4.5', 16], ['5.5', 18], ['6.5+', 20]];
  var W_MUST = 5, W_TAKEN = 2, W_PLAN = W_MUST - W_TAKEN;
  var cumul = W_OT.map(function (v, k) { return sum(W_OT.slice(0, k + 1)); });
  if (W_WEEK !== 40 || W_OT_SUM !== 39 || W_OT_SUM > W_CAP || W_OTRATE !== 3000 || W_OTPAY !== 117000 || W_LADDER[6][1] !== 20 || W_PLAN !== 3) throw new Error('wij-hours-leave: data');
  var W_HPX = 5.6;                                 /* px per overtime hour on the month bar */
  var W_LPX = 11;                                  /* px per leave day */
  var W_D = ids('wj2-wd', 5), W_L = ids('wj2-wl', 7);
  var W_ALL = ['wj2-wweek', 'wj2-w36', 'wj2-wmon', 'wj2-wpay', 'wj2-wlad', 'wj2-wmust', 'wj2-wcal', 'wj2-wmoral'];
  var wMonth = function (a, n, animate) {
    W_OT.forEach(function (v, k) {
      var w = k < n ? Math.round(v * W_HPX) : 0;
      if (animate && k === n - 1) grow(a, 'wj2-wo' + k, w); else a.css('wj2-wo' + k, 'width', w + 'px');
    });
    a.text('wj2-wmt', f('ここまで {0} 時間', n ? cumul[n - 1] : 0));
  };
  var wLadder = function (a, n) { W_L.forEach(function (id, k) { a.css(id, 'width', (k < n ? W_LADDER[k][1] * W_LPX : 0) + 'px'); }); };
  S.push({
    level: 'mid', id: 'wij-hours-leave', title: '労働時間・残業・有給休暇', pillar: '労働のルール', file: 'hours.md',
    tag: '<b>数字</b>を知りましょう: 週40時間、残業の上限、割増賃金、毎年増える有給休暇。',
    code: wN.code,
    html:
      I('wj2-wweek', 20, 16, hd(f('ケンタさんの1週間 · 1日 {0} 時間、週 {1} 時間', W_DAY, W_WEEK)) +
        '<div class="wj2-week">' + ['月', '火', '水', '木', '金'].map(function (d, k) {
          return '<div class="wj2-wcol"><i class="wj2-wbar" id="wj2-wd' + k + '"></i><span>' + d + '</span></div>';
        }).join('') + '</div>', { w: 360, cls: 'card blue hidden' }) +
      I('wj2-w36', 400, 16, hd('36協定 · 「サブロク協定」') +
        li('会社と従業員の代表が締結') + li('労働基準監督署に届出') +
        li('これがないと残業は一切できない'), { w: 380, cls: 'card amber hidden' }) +
      I('wj2-wmon', 20, 16, hd('今月の残業(週ごと)') +
        '<div class="wj2-mbar"><div class="wj-stack wj2-nogap">' + W_OT.map(function (v, k) { return '<i class="wj-seg ' + ['blue', 'purple', 'blue', 'purple'][k] + '" id="wj2-wo' + k + '"><span>' + v + '</span></i>'; }).join('') + '</div>' +
        '<em class="wj2-line amber" style="left:' + Math.round(W_CAP * W_HPX) + 'px"><b>' + f('上限 {0} 時間', W_CAP) + '</b></em>' +
        '<em class="wj2-line red" style="left:' + Math.round(W_HIGH * W_HPX) + 'px"><b>' + f('{0} h: 50%', W_HIGH) + '</b></em></div>' +
        '<div class="wj-cap" id="wj2-wmt"></div>', { w: 440, cls: 'card gray hidden' }) +
      I('wj2-wpay', 480, 16, hd('残業代') +
        '<div class="field"><i>時間単価</i><b>' + yen(W_HOURLY) + '</b></div>' +
        '<div class="field"><i>' + f('× {0}%(割増)', W_PREM) + '</i><b>' + yen(W_OTRATE) + '</b></div>' +
        '<div class="field"><i>' + f('× {0} h', W_OT_SUM) + '</i><b>' + yen(W_OTPAY) + '</b></div>', { w: 300, cls: 'card green hidden' }) +
      I('wj2-wlad', 20, 190, hd('勤続年数ごとの有給休暇日数') +
        W_LADDER.map(function (r, k) {
          return '<div class="wj2-lrow"><span>' + f('{0} 年', r[0]) + '</span><i class="wj-seg green" id="wj2-wl' + k + '"><span>' + r[1] + '</span></i></div>';
        }).join(''), { w: 440, cls: 'card green hidden' }) +
      I('wj2-wmust', 480, 190, hd(f('{0}日ルール', W_MUST)) +
        '<div class="wj-months">' + range(W_MUST).map(function (k) { return '<i id="wj2-wm' + k + '">' + (k + 1) + '</i>'; }).join('') + '</div>' +
        li(f('ケンタさんは10月までに {0} 日取得', W_TAKEN)) + li(f('残りの <b>{0}</b> 日は上司が一緒に計画', W_PLAN)), { w: 300, cls: 'card amber hidden' }) +
      I('wj2-wcal', 20, 16, hd('日本のカレンダー') +
        '<div class="row"><span class="chip blue">国民の祝日 16日</span><span class="chip green">ゴールデンウィーク · 4月末〜5月初め</span>' +
        '<span class="chip amber">お盆 · 8月中旬</span><span class="chip purple">年末年始 · 12/29〜1/3ごろ</span></div>' +
        li('年末年始は休むオフィスが多く、お盆とゴールデンウィークは旅行の繁忙期。休暇は早めに予約を'), { w: 760, cls: 'card gray hidden' }) +
      moral('wj2-wmoral', '労働時間を記録し、休暇は早めに計画する'),
    steps: [
      { line: wN.at('h1', 'w1'), say: f('労働基準法が基準を定めています: <b>1日{0}時間、週{1}時間</b>。ケンタさんの契約もちょうどそのとおりです。', W_DAY, W_WEEK), run: function (a) {
        paint(a, W_ALL, 'wj2-wweek');
        W_D.forEach(function (id, k) { a.css(id, 'height', '0px'); a.later(80 + 120 * k, function () { a.css(id, 'height', (W_DAY * 12) + 'px'); }); });
      }, wait: 3600 },
      { line: wN.at('w2'), say: '残業を少しでもさせるには、会社と従業員の書面の<b>36協定</b>を労働基準監督署に届け出る必要があります。', run: function (a) {
        paint(a, W_ALL, 'wj2-wweek wj2-w36'); W_D.forEach(function (id) { a.css(id, 'height', (W_DAY * 12) + 'px'); });
      }, wait: 4000 },
      { line: wN.at('h2', 'c1'), say: f('2019年の改正以降、原則の上限は<b>月{0}時間</b>、年360時間です。ケンタさんの今月は週ごとに積み上がり、{1}時間です。', W_CAP, W_OT_SUM), run: function (a) {
        paint(a, W_ALL, 'wj2-wmon'); wMonth(a, 0);
        range(4).forEach(function (k) { a.later(300 + 600 * k, function () { wMonth(a, k + 1, true); }); });
      }, wait: 4800 },
      { line: wN.at('c2'), say: f('残業1時間ごとに少なくとも<b>25%の割増</b>: {0} × 1.25 = {1}。{2}時間で{3}です。月60時間を超えると割増は50%です。', yen(W_HOURLY), yen(W_OTRATE), W_OT_SUM, yen(W_OTPAY)), run: function (a) {
        paint(a, W_ALL, 'wj2-wmon wj2-wpay'); wMonth(a, 4);
      }, wait: 4400 },
      { line: wN.at('h3', 'l1'), say: '<b>有給休暇</b>は6か月後から: 所定の出勤日の80%以上働いていれば10日です。', run: function (a) {
        paint(a, W_ALL, 'wj2-wmon wj2-wpay wj2-wlad'); wMonth(a, 4); wLadder(a, 0);
        a.later(100, function () { wLadder(a, 1); });
      }, wait: 3800 },
      { line: wN.at('l2'), say: '勤続年数ごとに増え、6年半後には年<b>20日</b>になります。使わなかった日は翌年まで繰り越せます。', run: function (a) {
        paint(a, W_ALL, 'wj2-wmon wj2-wpay wj2-wlad'); wMonth(a, 4); wLadder(a, 1);
        range(6).forEach(function (k) { a.later(200 + 280 * k, function () { wLadder(a, k + 2); }); });
      }, wait: 4400 },
      { line: wN.at('l3'), say: f('2019年から、10日以上ある人には年<b>{0}日以上</b>取らせることが会社の義務です。ケンタさんは{1}日取ったので、上司があと{2}日を一緒に計画します。', W_MUST, W_TAKEN, W_PLAN), run: function (a) {
        paint(a, W_ALL, 'wj2-wmon wj2-wpay wj2-wlad wj2-wmust'); wMonth(a, 4); wLadder(a, 7);
        range(W_MUST).forEach(function (k) { a.rm('wj2-wm' + k, 'wj-hit wj-amb'); a.add('wj2-wm' + k, k < W_TAKEN ? 'wj-hit' : 'wj-amb'); });
      }, wait: 4400 },
      { line: wN.at('h4', 'j1'), say: '日本には<b>国民の祝日が16日</b>あり、さらにゴールデンウィーク、お盆、年末年始は多くのオフィスが静かになるか休みます。それを踏まえて計画しましょう。', run: function (a) {
        paint(a, W_ALL, 'wj2-wcal wj2-wlad wj2-wmust'); wLadder(a, 7);
      }, wait: 3800 },
      { line: wN.at('h5', 't1'), say: '労働時間と休暇は自分でも記録しましょう。数字がおかしければ早めに人事へ。ルールは変わるので<b>公式情報で確認</b>を。', run: function (a) {
        paint(a, W_ALL, 'wj2-wmon wj2-wpay wj2-wlad wj2-wmust wj2-wmoral'); wMonth(a, 4); wLadder(a, 7);
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'wij-horenso': {
      facts: [
        ['報連相', '報連相: 報告・連絡・相談。日本のチームで共有する基本の習慣'],
        ['根回し', '根回し: 会議の前に1対1で話し、会議で合意できるようにすること'],
        ['稟議', '稟議: 書面の提案を、印や電子承認で上の階層が承認する仕組み'],
        ['議事録', '議事録: 会議の記録。当日中に送ることが多い']
      ],
      pitfalls: [
        '仕事が終わるまで何も言わない。',
        '上の人がいる会議で、大きな反対を初めて口にする。',
        '選択肢を持たず、問題だけを相談する。'
      ],
      uses: [
        'チャットで短い日報: やったこと、次、困りごと。',
        '設計レビューの前に関係者を1人ずつ訪ねる。'
      ],
      interview: [
        { q: '2日目に、自分の作業が3日遅れると分かった。どうする?', a: 'その日のうちにリーダーへ、理由、新しい見積もり、範囲を減らす・助けを得るなどの選択肢を伝えます。時間があるうちに計画を変えられます。' },
        { q: '根回しとは何で、なぜ役立つ?', a: '会議の前に関係者と1人ずつ話すことです。懸念が提案に入るので、会議はすぐに確認で終わり、誰の顔もつぶしません。' }
      ]
    },
    'wij-company-types': {
      facts: [
        ['SIer', 'システムインテグレーター: 顧客企業のシステムを作り運用する'],
        ['元請け', '元請け: 顧客と直接契約する会社'],
        ['多重下請け', '多重下請け: 仕事が何社にもわたって下へ流れること'],
        ['SES', 'システムエンジニアリングサービス: 顧客先に常駐するエンジニア。月額契約が多い'],
        ['外資系', '外資系: 外国資本の会社の日本での事業']
      ],
      pitfalls: [
        '何次請けかを聞かずに仕事を受ける。',
        '「自社開発」なら必ずツールややり方が新しいと思い込む。',
        '外資系の高い給与だけを見て、雇用の安定を考えない。'
      ],
      uses: [
        '面接で聞く: エンドクライアントは誰で、どこで働くか?',
        '次に欲しいスキルが身につく最初の勤め先を選ぶ。'
      ],
      interview: [
        { q: '下請けの下の層のエンジニアの給与が低くなりがちなのはなぜ?', a: '上の各層が顧客の支払額からマージンを取るため、下の層に届くお金が少なくなり、設計を決めることもほとんどないからです。' }
      ]
    },
    'wij-hours-leave': {
      facts: [
        ['法定労働時間', '法定労働時間: 1日8時間、週40時間'],
        ['36協定', '残業の前に必要な協定。労働基準監督署に届出'],
        ['残業の上限', '原則は月45時間・年360時間。特別条項でも厳しい上限の範囲内'],
        ['割増賃金', '割増賃金: 25%以上。月60時間を超えると50%'],
        ['年次有給休暇', '年次有給休暇: 6か月後に10日、最大20日まで増える']
      ],
      pitfalls: [
        '自分の労働時間を記録しない。',
        '有給休暇を使わず、2年で失効させる。',
        'ゴールデンウィークやお盆の休暇を直前に予約する。'
      ],
      uses: [
        '給与明細の残業欄を自分の記録と照らし合わせる。',
        '4月に上司と1年分の休暇を計画する。'
      ],
      interview: [
        { q: 'フルタイムの従業員は6か月後に何日の有給休暇をもらえる?', a: '所定の出勤日の80%以上働いていれば10日。毎年増え、最大20日です。' }
      ]
    }
  });
})();
