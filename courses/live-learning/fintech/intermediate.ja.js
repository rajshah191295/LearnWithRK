/* FinTech & Digital Banking track: Intermediate lessons (level 'mid').
 * The onboarding funnel and eKYC, the systems behind an embedded card (sample architecture), and a KPI dashboard.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; steps find their lines by key with N.at('key').
 * Every step paints its full end state, so a deep link or a jump lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples. General education, not financial or legal advice.
 * CSS: core.css (shared kit classes ftk-) and intermediate.css (ids and classes ftm-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  /* ---------- kit (the same block opens every level file) ---------- */
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var f = function (s) { var v = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return v[+k + 1]; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var num = function (v, d) { var s = (d ? v.toFixed(d) : String(Math.round(v))); return s.replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var yen = function (v) { return (v < 0 ? '−' : '') + '¥' + num(Math.abs(v)); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (html) { return '<div class="ftk-li">' + html + '</div>'; };
  var moral = function (id, text) { return I(id, 0, 400, '<span>' + text + '</span>', { w: 800, cls: 'moral ftk-moral hidden' }); };
  var sideBox = function (id) { return I(id, 506, 14, '', { w: 274, cls: 'card gray ftk-side hidden' }); };
  /* side panel: a heading and bullet lines */
  var side = function (a, id, title, lines) { a.text(id, hd(title) + lines.map(li).join('')); };
  /* notes panel: rows of [key, text]; N.code for the panel, N.at('k1', 'k2') -> [line indexes] */
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0) throw new Error('fintech ' + name + ': notes key not found: ' + arguments[k]);
          out.push(i);
        }
        return out;
      }
    };
  };
  /* show exactly the ids in `on` (space separated) among `all` */
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };
  /* draw exactly the wires in `on` among `all` */
  var wires = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
  };

  var S = [];

  /* ======================= 1. Onboarding funnel and eKYC ======================= */
  var ob = notes('digital-onboarding-funnel', [
    ['h1', '# オンボーディングのファネル · Tsubame Money、1 か月'],
    ['in', 'アプリのインストール → 登録開始'],
    ['id', '本人確認（eKYC）を提出'],
    ['ok', '承認：スクリーニング、不正チェック、目視審査'],
    ['fd', '最初の入金（入金または給与受取の設定）'],
    ['ac', '30 日後もアクティブ'],
    ['b1', ''],
    ['h2', '# ファネルを読む'],
    ['cv', 'ステップ転換率 = 次のステップ ÷ このステップ'],
    ['lk', '一番大きな漏れから直す'],
    ['b2', ''],
    ['h3', '# 日本の eKYC'],
    ['jp', '本人確認書類の写真＋自撮り、またはマイナンバーカードの IC チップ読み取り'],
    ['rl', '確認は簡単に、でも弱くしない']
  ]);
  /* [stage, people this month] */
  var OB = [['アプリのインストール', 80000], ['登録開始', 40000], ['本人確認書類を提出', 25000], ['承認済み', 20000], ['最初の入金', 16000], ['30 日目もアクティブ', 12000]];
  var OB_N = OB.map(function (r) { return r[1]; });
  var OB_FIX = 30000; /* ID submitted after the capture fix; later step rates stay the same */
  var OB_AFTER = OB_N.map(function (v, k) { return k < 2 ? v : 0; });
  OB_AFTER[2] = OB_FIX;
  for (var obk = 3; obk < OB_N.length; obk++) OB_AFTER[obk] = OB_AFTER[obk - 1] * OB_N[obk] / OB_N[obk - 1];
  var obPct = function (arr, k) { return k ? Math.round(arr[k] * 1000 / arr[k - 1]) / 10 : 100; };
  var OB_LOSS = OB_N.map(function (v, k) { return k ? OB_N[k - 1] - v : 0; });
  var OB_LEAK = OB_LOSS.indexOf(Math.max.apply(null, OB_LOSS.slice(2)));
  if (OB_N[5] * 100 / OB_N[0] !== 15 || obPct(OB_N, 2) !== 62.5 || obPct(OB_N, 3) !== 80 || OB_LEAK !== 2 || OB_LOSS[2] !== 15000 ||
    OB_AFTER[3] !== 24000 || OB_AFTER[4] !== 19200 || OB_AFTER[5] !== 14400 || OB_AFTER[5] - OB_N[5] !== 2400) throw new Error('digital-onboarding-funnel: data');
  var OB_X = 170, OB_MAXW = 220, OB_Y0 = 56, OB_DY = 46;
  var obW = function (v) { return Math.round(v * OB_MAXW / OB_N[0]); };
  var OB_L = ids('ftm-ob-l', 6), OB_B = ids('ftm-ob-b', 6), OB_V = ids('ftm-ob-v', 6);
  var OB_ALL = OB_L.concat(OB_B, OB_V, ['ftm-ob-cap', 'ftm-ob-alert', 'ftm-ob-gain', 'ftm-ob-side', 'ftm-ob-moral']);
  /* arr = counts; leak = colour the leak row red; fixed = colour the improved rows green */
  var obRows = function (a, arr, leak, fixed) {
    arr.forEach(function (v, k) {
      a.css('ftm-ob-b' + k, 'width', obW(v) + 'px');
      a.text('ftm-ob-v' + k, num(v) + (k ? ' · ' + obPct(arr, k) + '%' : ''));
      tone(a, 'ftm-ob-b' + k, (leak && k === OB_LEAK) ? 'red' : (fixed && k >= OB_LEAK) ? 'green' : 'blue');
    });
  };
  var obShow = function (n, extra) { return ['ftm-ob-cap ftm-ob-side'].concat(OB_L.slice(0, n), OB_B.slice(0, n), OB_V.slice(0, n)).join(' ') + ' ' + (extra || ''); };
  S.push({
    level: 'mid', id: 'digital-onboarding-funnel', title: 'デジタルオンボーディングと eKYC', pillar: 'プロセス', file: 'onboarding.md',
    tag: '登録者は、インストールからアクティブまで一連のステップを通ります。一つずつ測り、確認を弱めずに<b>一番大きな漏れ</b>を直します。',
    code: ob.code,
    html:
      I('ftm-ob-cap', 20, 18, '1 か月の登録：各ステップの人数 · ステップ転換率', { w: 464, cls: 'ftk-cap hidden' }) +
      OB.map(function (r, k) {
        var y = OB_Y0 + k * OB_DY;
        return I('ftm-ob-l' + k, 20, y + 8, r[0], { w: 142, cls: 'ftk-lab ftm-rl hidden' }) +
          I('ftm-ob-b' + k, OB_X, y, '', { w: obW(r[1]), h: 32, cls: 'ftk-bar blue hidden' }) +
          I('ftm-ob-v' + k, OB_X + OB_MAXW + 8, y + 8, num(r[1]), { w: 98, cls: 'ftk-lab ftm-nl hidden' });
      }).join('') +
      I('ftm-ob-alert', 20, 334, f('一番大きな漏れ：{0} 人が本人確認で離脱', num(OB_LOSS[OB_LEAK])), { w: 464, h: 44, cls: 'ftk-alert hidden' }) +
      I('ftm-ob-gain', 20, 340, f('改善後：月のアクティブ利用者 {0} 人（+{1}）', num(OB_AFTER[5]), num(OB_AFTER[5] - OB_N[5])), { w: 464, cls: 'ftk-tag green hidden' }) +
      sideBox('ftm-ob-side') +
      moral('ftm-ob-moral', 'すべてのステップを測り、一番の漏れを直し、確認は強く保つ'),
    steps: [
      { line: ob.at('h1', 'in'), say: f('先月 {0} 人が Tsubame Money のアプリをインストールしましたが、<b>登録を始めた</b>のは {1} 人だけ。半分は最初の画面の前にいなくなります。', num(OB_N[0]), num(OB_N[1])), run: function (a) {
        obRows(a, OB_N, false, false);
        side(a, 'ftm-ob-side', 'オンボーディング', ['ダウンロードを<b>確認済みのアクティブな</b>顧客に変える。', '最初に求めるのは少しだけ：電話番号、メール、パスコード。',
          '画面が 1 つ増えるたびに、少しずつ人が減る。']);
        paint(a, OB_ALL, obShow(2));
      }, wait: 4000 },
      { line: ob.at('id'), say: f('次はオンラインでの本人確認、<b>eKYC</b> です。{1} 人のうち書類を送ったのは {0} 人だけ、ステップ転換率は {2}% です。', num(OB_N[2]), num(OB_N[1]), obPct(OB_N, 2)), run: function (a) {
        obRows(a, OB_N, false, false);
        side(a, 'ftm-ob-side', 'eKYC（オンライン本人確認）', ['<b>KYC</b>：顧客の本人確認。口座開設前の法的な義務。',
          'オンラインでは、本人確認書類と自撮りを撮影するか、スマホで書類の IC チップを読み取る。']);
        paint(a, OB_ALL, obShow(3));
        a.flash('ftm-ob-b2');
      }, wait: 4200 },
      { line: ob.at('ok'), say: f('{0} 人が<b>承認</b>。残りは制裁リストのスクリーニングや不正チェックで落ちるか、目視審査の列で待っています。', num(OB_N[3])), run: function (a) {
        obRows(a, OB_N, false, false);
        side(a, 'ftm-ob-side', '「承認」の裏側', ['<b>スクリーニング</b>：制裁リストや高リスクのリストに載っていないか？', '<b>不正チェック</b>：偽造書類、多数の口座に同じ顔、危険な端末。',
          '<b>目視審査</b>：判断のつかない案件を人が確認する。']);
        paint(a, OB_ALL, obShow(4));
        a.flash('ftm-ob-b3');
      }, wait: 4000 },
      { line: ob.at('fd'), say: f('承認された口座も、お金が入るまでは何も生みません。{0} 人が<b>最初の入金</b>をするか、給与の振込先を移します。', num(OB_N[4])), run: function (a) {
        obRows(a, OB_N, false, false);
        side(a, 'ftm-ob-side', '最初の入金', ['銀行口座の連携や給与受取の設定へ導く歓迎画面。', '初回チャージに少額の特典を出すアプリもある。CAC に含める。']);
        paint(a, OB_ALL, obShow(5));
        a.flash('ftm-ob-b4');
      }, wait: 4000 },
      { line: ob.at('ac'), say: f('30 日後も<b>アクティブ</b>なのは {0} 人、インストールの {1}% です。ビジネスケースに必要なのはこの数字です。', num(OB_N[5]), OB_N[5] * 100 / OB_N[0]), run: function (a) {
        obRows(a, OB_N, false, false);
        side(a, 'ftm-ob-side', '開いただけでなくアクティブ', ['「アクティブ」を一度定義し（例：月 1 回の支払い）、変えない。',
          'CAC のレッスンにそのままつながる：支出はアクティブ顧客数で割る。']);
        paint(a, OB_ALL, obShow(6));
        a.flash('ftm-ob-b5');
      }, wait: 4000 },
      { line: ob.at('h2', 'cv', 'lk'), say: f('各<b>ステップ転換率</b>を読み、失った人数を数えます。登録開始の後では、本人確認のステップが最も多く失います：<b>{0}</b> 人。', num(OB_LOSS[OB_LEAK])), run: function (a) {
        obRows(a, OB_N, true, false);
        side(a, 'ftm-ob-side', 'ステップごとに失った人数', [f('登録 → 本人確認：<b>{0}</b>', num(OB_LOSS[2])), f('本人確認 → 承認：{0}', num(OB_LOSS[3])),
          f('承認 → 最初の入金：{0} · → アクティブ：{1}', num(OB_LOSS[4]), num(OB_LOSS[5]))]);
        paint(a, OB_ALL, obShow(6, 'ftm-ob-alert'));
      }, wait: 4400 },
      { line: ob.at('h3', 'jp'), say: '操作の録画で理由がわかります：ぼやけた書類写真、反射、そして自撮り確認に 2 回失敗してあきらめる人。', run: function (a) {
        obRows(a, OB_N, true, false);
        side(a, 'ftm-ob-side', '日本の eKYC', ['主な方法：本人確認書類の写真と自撮り、またはスマホで<b>マイナンバーカード</b>の IC チップを読み取る。',
          '日本は偽造しにくい IC チップ読み取りへ移行しつつある。']);
        paint(a, OB_ALL, obShow(6, 'ftm-ob-alert'));
      }, wait: 4200 },
      { line: ob.at('rl'), say: f('Tsubame はリアルタイムのガイドと IC チップ読み取りを追加。書類の提出率は {0}% に上がり、後のステップの率が同じなら、アクティブ利用者は <b>{1}</b> 人に増えます。', obPct(OB_AFTER, 2), num(OB_AFTER[5])), run: function (a) {
        obRows(a, OB_AFTER, false, true);
        side(a, 'ftm-ob-side', '簡単に、でも弱くしない', ['カメラを案内する：「もっと近づけて」「反射が強すぎます」。', 'より早い方法として IC チップ読み取りを用意する。',
          'スクリーニングと不正のルールはまったく同じまま。']);
        paint(a, OB_ALL, obShow(6, 'ftm-ob-gain'));
        a.flash('ftm-ob-gain');
      }, wait: 4600 },
      { line: ob.at('h2', 'lk', 'rl'), say: 'オンボーディングを独立したプロダクトとして扱いましょう：ファネル図を 1 枚、週次のレビュー、ステップごとに担当者を 1 人。', run: function (a) {
        obRows(a, OB_AFTER, false, true);
        side(a, 'ftm-ob-side', '次に見るもの', ['新規口座の不正率：流れがスムーズになっても不正を増やしてはいけない。',
          '承認までの時間と、目視審査の列の長さ。']);
        paint(a, OB_ALL, obShow(6, 'ftm-ob-gain ftm-ob-moral'));
      }, wait: 4200 }
    ]
  });

  /* ======================= 2. Systems behind an embedded card ======================= */
  var ar = notes('embedded-card-architecture', [
    ['h1', '# Mochi Market のカード · アーキテクチャ例'],
    ['own', 'ブランドアプリ · BaaS プラットフォーム · 提携銀行'],
    ['kyc', '登録：アプリ → BaaS API → KYC ベンダー'],
    ['led', '台帳：すべての残高を複式簿記で'],
    ['b1', ''],
    ['h2', '# カード払い 1 回'],
    ['path', '店 → カードネットワーク → 処理会社 → オーソリサービス'],
    ['dec', 'オーソリ：不正スコア＋残高確認 → 承認'],
    ['hold', '承認額は確保されるが、まだ動かない'],
    ['set', '翌日：精算ファイルで確保額が計上に変わる'],
    ['b2', ''],
    ['h3', '# データ'],
    ['dw', 'イベント → データウェアハウス → KPI、報告、照合']
  ]);
  /* boxes: [name, role, column, row, tone] */
  var AR = [
    ['Mochi Market アプリ', 'ブランド：画面と顧客', 0, 0, 'green'],
    ['BaaS API', 'Kumo Rails：口座、カード', 1, 0, 'blue'],
    ['KYC ベンダー', '書類と自撮りの確認', 2, 0, 'purple'],
    ['カード処理会社', 'カードの電文を処理', 0, 1, 'gray'],
    ['オーソリサービス', '承認または拒否', 1, 1, 'blue'],
    ['不正検知エンジン', '支払いごとにスコア', 2, 1, 'purple'],
    ['カードネットワーク', '銀行間をつなぐ', 0, 2, 'gray'],
    ['台帳', '全残高を複式で記録', 1, 2, 'blue'],
    ['データウェアハウス', '報告と KPI', 2, 2, 'purple'],
    ['店とアクワイアラー', 'カードを使う場所', 0, 3, 'gray'],
    ['提携銀行', '免許、預かり金の口座', 1, 3, 'amber']
  ];
  var AR_X = [20, 184, 348], AR_Y = [14, 104, 194, 284], AR_W = 136, AR_H = 62;
  /* time budget of the BaaS side, ms (example figures) */
  var AR_LAT = [['オーソリサービス', 30], ['不正スコア', 60], ['台帳の確認', 20]], AR_BUDGET = 300, AR_AMT = 3200;
  var AR_LT = sum(AR_LAT.map(function (r) { return r[1]; }));
  if (AR.length !== 11 || AR_LT !== 110 || AR_LT * 2 > AR_BUDGET) throw new Error('embedded-card-architecture: data');
  var AR_B = ids('ftm-ar-b', AR.length);
  var AR_ALL = AR_B.concat(['ftm-ar-lat', 'ftm-ar-side', 'ftm-ar-moral']);
  var arMid = function (k) { return { x: AR_X[AR[k][2]] + AR_W / 2, y: AR_Y[AR[k][3]] + AR_H / 2 }; };
  /* wires: [id, from box, to box] (neighbours only: same row or same column) */
  var AR_WS = [['ftm-ar-w0', 0, 1], ['ftm-ar-w1', 1, 2], ['ftm-ar-w2', 9, 6], ['ftm-ar-w3', 6, 3], ['ftm-ar-w4', 3, 4], ['ftm-ar-w5', 4, 5],
    ['ftm-ar-w6', 4, 7], ['ftm-ar-w7', 7, 10], ['ftm-ar-w8', 7, 8], ['ftm-ar-w9', 1, 4]];
  var arPath = function (p, q) {
    var A = arMid(p), B = arMid(q);
    if (A.y === B.y) { var dx = B.x > A.x ? 1 : -1; return 'M ' + (A.x + dx * AR_W / 2) + ' ' + A.y + ' L ' + (B.x - dx * AR_W / 2) + ' ' + B.y; }
    var dy = B.y > A.y ? 1 : -1; return 'M ' + A.x + ' ' + (A.y + dy * AR_H / 2) + ' L ' + B.x + ' ' + (B.y - dy * AR_H / 2);
  };
  var AR_W_IDS = AR_WS.map(function (w) { return w[0]; });
  var AR_W_PAY = 'ftm-ar-w0 ftm-ar-w1 ftm-ar-w7 ftm-ar-w2 ftm-ar-w3 ftm-ar-w4 ftm-ar-w9 ftm-ar-w5 ftm-ar-w6';
  var arBox = function (r, k) {
    return I('ftm-ar-b' + k, AR_X[r[2]], AR_Y[r[3]], '<b>' + r[0] + '</b><small id="ftm-ar-s' + k + '">' + r[1] + '</small>', { w: AR_W, h: AR_H, cls: 'ftk-box ' + r[4] + ' hidden' });
  };
  /* ledger state: 0 normal, 1 hold, 2 posted; on = boxes to highlight */
  var arSet = function (a, led, on) {
    a.text('ftm-ar-s7', [AR[7][1], f('確保：{0}', yen(AR_AMT)), f('計上済み：{0}', yen(AR_AMT))][led]);
    AR_B.forEach(function (id, k) { if (on.indexOf(k) >= 0) a.add(id, 'ftk-on'); else a.rm(id, 'ftk-on'); });
  };
  var arShow = function (boxes, extra) { return boxes.map(function (k) { return 'ftm-ar-b' + k; }).join(' ') + ' ftm-ar-side ' + (extra || ''); };
  var AR_CARD = [0, 1, 2, 7, 10, 9, 6, 3, 4], AR_EVERY = range(AR.length);
  S.push({
    level: 'mid', id: 'embedded-card-architecture', title: '組込型カードを支えるシステム', pillar: 'システム', file: 'architecture.md',
    tag: 'ブランドのカードは、別々の会社が持つ多くのシステムで動いています。<b>支払い 1 回</b>を追い、そこから出てくるデータも見ましょう。',
    code: ar.code,
    html:
      svg(AR_WS.map(function (w) { return wire(w[0], arPath(w[1], w[2]), {}); }).join('')) +
      AR.map(arBox).join('') +
      I('ftm-ar-lat', 20, 356, f('BaaS 側：{0} + {1} + {2} = <b>{3} ms</b>（予算 {4} ms、例）', AR_LAT[0][1], AR_LAT[1][1], AR_LAT[2][1], AR_LT, AR_BUDGET), { w: 464, cls: 'ftk-tag blue hidden' }) +
      sideBox('ftm-ar-side') +
      moral('ftm-ar-moral', '各ホップに担当者、契約、制限時間、ログがある'),
    steps: [
      { line: ar.at('h1', 'own'), say: 'Mochi Market（架空のショッピングアプリ）は自社カードを提供しています。<b>ブランドアプリ</b>がやりとりする相手は 1 社、<b>BaaS プラットフォーム</b>の Kumo Rails です。', run: function (a) {
        arSet(a, 0, [0, 1]);
        side(a, 'ftm-ar-side', '誰が何を持つか', ['<b>ブランド</b>：アプリ、ブランド、顧客との関係。', '<b>BaaS プラットフォーム</b>：API、台帳、カードプログラム。',
          '<b>提携銀行</b>：免許とお金。']);
        wires(a, AR_W_IDS, 'ftm-ar-w0'); paint(a, AR_ALL, arShow([0, 1]));
      }, wait: 4000 },
      { line: ar.at('kyc'), say: '登録時、アプリは顧客の情報を BaaS API に送り、API は <b>KYC ベンダー</b>を呼んで書類と自撮りを確認します。', run: function (a) {
        arSet(a, 0, [2]);
        side(a, 'ftm-ar-side', '登録の流れ', ['ブランド自身は本人確認書類の画像を保存しない。', 'ベンダーは合格、不合格、「要確認」のいずれかを返す。',
          'KYC の法的責任を誰が負うかは、銀行との契約で決める。']);
        wires(a, AR_W_IDS, 'ftm-ar-w0 ftm-ar-w1'); paint(a, AR_ALL, arShow([0, 1, 2]));
        a.send('ftm-ar-b0', 'ftm-ar-b1', 'sign-up'); a.later(700, function () { a.send('ftm-ar-b1', 'ftm-ar-b2', 'ID'); });
      }, wait: 4000 },
      { line: ar.at('led'), say: '<b>台帳</b>はすべての顧客残高を複式簿記で記録します。実際のお金は提携銀行の<b>預かり金口座</b>にあり、両者は常に一致していなければなりません。', run: function (a) {
        arSet(a, 0, [7, 10]);
        side(a, 'ftm-ar-side', '台帳と銀行', ['台帳：誰がいくら持っているかを 1 行ずつ。', '銀行：合計を預かる 1 つの口座。',
          '毎日、台帳の合計 = 銀行残高。違えばインシデント。']);
        wires(a, AR_W_IDS, 'ftm-ar-w0 ftm-ar-w1 ftm-ar-w7'); paint(a, AR_ALL, arShow([0, 1, 2, 7, 10]));
      }, wait: 4400 },
      { line: ar.at('h2', 'path'), say: f('買い物客がカードで {0} を払います。要求は店の<b>アクワイアラー</b>から<b>カードネットワーク</b>を通って<b>処理会社</b>に届き、処理会社が Kumo のオーソリサービスに問い合わせます。', yen(AR_AMT)), run: function (a) {
        arSet(a, 0, [9, 6, 3, 4]);
        side(a, 'ftm-ar-side', 'オーソリ要求', ['カード番号（トークン化）、金額、店、国。', '買い物客はレジで待っているので、どのホップも速くなければならない。']);
        wires(a, AR_W_IDS, 'ftm-ar-w0 ftm-ar-w1 ftm-ar-w7 ftm-ar-w2 ftm-ar-w3 ftm-ar-w4 ftm-ar-w9'); paint(a, AR_ALL, arShow(AR_CARD));
        a.send('ftm-ar-b9', 'ftm-ar-b6', yen(AR_AMT)); a.later(700, function () { a.send('ftm-ar-b6', 'ftm-ar-b3', yen(AR_AMT)); });
        a.later(1400, function () { a.send('ftm-ar-b3', 'ftm-ar-b4', yen(AR_AMT)); });
      }, wait: 4400 },
      { line: ar.at('dec'), say: f('オーソリサービスは<b>不正検知エンジン</b>にスコアを、<b>台帳</b>に残高を問い合わせてから答えます。この部分にかかるのは {0} ms。', AR_LT), run: function (a) {
        arSet(a, 0, [4, 5, 7]);
        side(a, 'ftm-ar-side', '判断', ['スコアが低く、残高が足りれば承認。', '時間内に答えないシステムがあれば、代替ルールが決める。',
          '予算は一例。実際の上限はネットワークが決める。']);
        wires(a, AR_W_IDS, AR_W_PAY); paint(a, AR_ALL, arShow(AR_CARD.concat([5]), 'ftm-ar-lat'));
        a.send('ftm-ar-b4', 'ftm-ar-b5', 'スコアは？'); a.later(700, function () { a.send('ftm-ar-b4', 'ftm-ar-b7', '残高は？'); });
      }, wait: 4400 },
      { line: ar.at('hold'), say: f('答えがレジに戻ります：<b>承認</b>。台帳は残高に {0} の<b>確保（ホールド）</b>をかけますが、お金はまだ動いていません。', yen(AR_AMT)), run: function (a) {
        arSet(a, 1, [7]);
        side(a, 'ftm-ar-side', '承認済み、未精算', ['確保は顧客が使える残高を減らす。', '精算されない確保は数日後に解除される。']);
        wires(a, AR_W_IDS, AR_W_PAY); paint(a, AR_ALL, arShow(AR_CARD.concat([5])));
        a.send('ftm-ar-b4', 'ftm-ar-b9', 'approved', 'ok');
      }, wait: 4000 },
      { line: ar.at('set'), say: '翌日、ネットワークが<b>精算ファイル</b>を送ります。台帳は確保を<b>計上</b>に変え、提携銀行が預かり金口座から支払います。', run: function (a) {
        arSet(a, 2, [7, 10]);
        side(a, 'ftm-ar-side', '精算（セトルメント）', ['クリアリング：精算するすべての支払いをファイルに並べる。', 'セトルメント：銀行間で実際にお金が動く。',
          '金額は確保額と違うことがある（チップ、為替レート）。']);
        wires(a, AR_W_IDS, AR_W_PAY); paint(a, AR_ALL, arShow(AR_CARD.concat([5])));
        a.send('ftm-ar-b7', 'ftm-ar-b10', yen(AR_AMT));
      }, wait: 4400 },
      { line: ar.at('h3', 'dw'), say: 'すべてのイベントは<b>データウェアハウス</b>に流れます：ブランド向けの KPI、銀行と規制当局向けの報告、そして毎日の照合。', run: function (a) {
        arSet(a, 2, [8]);
        side(a, 'ftm-ar-side', '出ていくデータ', ['イベント：登録、支払い、確保、計上、異議申し立て。', 'ブランドは自社の顧客を、銀行はプログラム全体を見る。']);
        wires(a, AR_W_IDS, AR_W_IDS.join(' ')); paint(a, AR_ALL, arShow(AR_EVERY));
        a.send('ftm-ar-b7', 'ftm-ar-b8', 'events');
      }, wait: 4200 },
      { line: ar.at('h1', 'own', 'dw'), say: 'システムは 11、会社は少なくとも 5 社。何かが壊れたら、それが誰の箱で、契約に何と書いてあるかを知る必要があります。', run: function (a) {
        arSet(a, 2, []);
        side(a, 'ftm-ar-side', '問うべきこと', ['この箱が止まったら誰が対応する？', '制限時間と代替手段は？', '各ステップはどこに記録される？']);
        wires(a, AR_W_IDS, AR_W_IDS.join(' ')); paint(a, AR_ALL, arShow(AR_EVERY, 'ftm-ar-moral'));
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. KPI dashboard ======================= */
  var kp = notes('fintech-kpis', [
    ['h1', '# Tsubame Money · 月次 KPI'],
    ['act', 'アクティブ率 = アクティブ ÷ 全顧客'],
    ['pri', 'メイン口座率 = メイン口座 ÷ アクティブ'],
    ['arpu', 'ARPU = 収益 ÷ アクティブ利用者'],
    ['cts', '提供コスト = 変動費 ÷ アクティブ利用者'],
    ['fr', '不正損失 (bp) = 不正損失 ÷ カード利用額 × 10,000'],
    ['sup', 'アクティブ 1,000 人あたりの問い合わせ'],
    ['b1', ''],
    ['h2', '# ドライバー：メイン口座'],
    ['mix', 'メイン ¥1,800 · その他 ¥400（月あたり）'],
    ['lev', 'メイン口座率 25% → 30%：ARPU ¥750 → ¥820'],
    ['b2', ''],
    ['own', 'KPI ごとに定義 1 つ、目標 1 つ、担当者 1 人']
  ]);
  var KP_REG = 1000000, KP_ACT = 400000, KP_PRI = 100000, KP_PRI_ARPU = 1800, KP_OTH_ARPU = 400, KP_CTS = 450;
  var KP_SPEND = 16000, KP_FRAUD = 19.2; /* ¥ million this month */
  var KP_CONTACTS = 24000, KP_PRI2 = 30;
  var kpArpu = function (priPct) { return (priPct * KP_PRI_ARPU + (100 - priPct) * KP_OTH_ARPU) / 100; };
  var KP_PRI_PCT = KP_PRI * 100 / KP_ACT, KP_ARPU = kpArpu(KP_PRI_PCT), KP_ARPU2 = kpArpu(KP_PRI2);
  var KP_GAIN = (KP_ARPU2 - KP_ARPU) * KP_ACT / 1e6;
  /* [name, value, unit, target text, higher is better, target, tone] */
  var KP = [
    ['アクティブ率', KP_ACT * 100 / KP_REG, '%', '≥ 45%', true, 45, 'amber'],
    ['メイン口座率', KP_PRI_PCT, '%', '≥ 30%', true, 30, 'amber'],
    ['ARPU / 月', KP_ARPU, '¥', '≥ ¥700', true, 700, 'green'],
    ['提供コスト', KP_CTS, '¥', '≤ ¥450', false, 450, 'green'],
    ['不正損失', Math.round(KP_FRAUD * 10000 / KP_SPEND * 10) / 10, 'bp', '≤ 10 bp', false, 10, 'red'],
    ['問い合わせ / 1,000 人', KP_CONTACTS * 1000 / KP_ACT, '', '≤ 50', false, 50, 'red']
  ];
  KP.forEach(function (r) {
    var meets = r[4] ? r[1] >= r[5] : r[1] <= r[5];
    if (meets !== (r[6] === 'green')) throw new Error('fintech-kpis: tone of ' + r[0]);
  });
  if (KP[0][1] !== 40 || KP_PRI_PCT !== 25 || KP_ARPU !== 750 || KP_ARPU - KP_CTS !== 300 || KP[4][1] !== 12 || KP[5][1] !== 60 ||
    KP_ARPU2 !== 820 || KP_GAIN !== 28) throw new Error('fintech-kpis: data');
  var kpVal = function (r) { return r[2] === '¥' ? yen(r[1]) : r[2] === '%' ? r[1] + '%' : r[2] === 'bp' ? r[1] + ' bp' : num(r[1]); };
  var KP_T = ids('ftm-kp-t', 6);
  var KP_ALL = KP_T.concat(['ftm-kp-r0', 'ftm-kp-r1', 'ftm-kp-lev', 'ftm-kp-side', 'ftm-kp-moral']);
  var kpShow = function (n, extra) { return KP_T.slice(0, n).join(' ') + ' ftm-kp-side ' + (extra || ''); };
  /* the first n tiles show their status tone */
  var kpTone = function (a, n) { KP.forEach(function (r, k) { tone(a, 'ftm-kp-t' + k, k < n ? r[6] : 'gray'); }); };
  S.push({
    level: 'mid', id: 'fintech-kpis', title: 'フィンテックの KPI ダッシュボード', pillar: 'KPI', file: 'kpis.md',
    tag: 'ネオバンクの状態は 6 つの数字でわかります：<b>成長</b>、<b>お金</b>、そして<b>リスクと運用</b>。それぞれに明確な定義と担当者が必要です。',
    code: kp.code,
    html:
      KP.map(function (r, k) {
        return I('ftm-kp-t' + k, 20 + (k % 3) * 158, 14 + Math.floor(k / 3) * 112, '<small>' + r[0] + '</small><b>' + kpVal(r) + '</b><i>' + f('目標 {0}', r[3]) + '</i>',
          { w: 148, h: 100, cls: 'ftk-kpi gray hidden' });
      }).join('') +
      I('ftm-kp-r0', 20, 246, '<i></i><span>' + f('メイン口座：{0}', num(KP_PRI)) + '</span><b>' + f('{0} / 月', yen(KP_PRI_ARPU)) + '</b>', { w: 464, h: 38, cls: 'ftk-row green hidden' }) +
      I('ftm-kp-r1', 20, 292, '<i></i><span>' + f('その他のアクティブ利用者：{0}', num(KP_ACT - KP_PRI)) + '</span><b>' + f('{0} / 月', yen(KP_OTH_ARPU)) + '</b>', { w: 464, h: 38, cls: 'ftk-row gray hidden' }) +
      I('ftm-kp-lev', 20, 342, f('メイン口座率 {0}% → {1}%：ARPU {2} → {3}、<b>月 +{4}百万円</b>', KP_PRI_PCT, KP_PRI2, yen(KP_ARPU), yen(KP_ARPU2), KP_GAIN), { w: 464, cls: 'ftk-tag green hidden' }) +
      sideBox('ftm-kp-side') +
      moral('ftm-kp-moral', 'KPI は少なく、定義は明確に、担当者は 1 人ずつ'),
    steps: [
      { line: kp.at('h1', 'act'), say: f('<b>アクティブ率</b>：顧客 {1} 人のうち {0} 人が今月口座を使い、{2}%。目標は 45% なので、タイルは琥珀色です。', num(KP_ACT), num(KP_REG), KP[0][1]), run: function (a) {
        kpTone(a, 1);
        side(a, 'ftm-kp-side', '成長', ['全登録者を数えると事業がよく見えすぎる。', '緑 = 目標どおり、琥珀色 = 少しずれ、赤 = すぐ対応。']);
        paint(a, KP_ALL, kpShow(1));
      }, wait: 4000 },
      { line: kp.at('pri'), say: f('<b>メイン口座率</b>：アクティブ利用者のうち {0} 人が給与をここで受け取り、{1}%。この顧客たちが収益の大半をもたらします。', num(KP_PRI), KP_PRI_PCT), run: function (a) {
        kpTone(a, 2);
        side(a, 'ftm-kp-side', 'メイン口座', ['給与が入り、請求の支払いに使う口座。', '勝ち取るのは難しいが、こうした利用者はめったに離れない。']);
        paint(a, KP_ALL, kpShow(2));
        a.flash('ftm-kp-t1');
      }, wait: 4000 },
      { line: kp.at('arpu'), say: f('<b>ARPU</b>（利用者 1 人あたり平均収益）は月 {0}。目標の {1} を上回っています。', yen(KP_ARPU), yen(KP[2][5])), run: function (a) {
        kpTone(a, 3);
        side(a, 'ftm-kp-side', 'お金', ['収益：インターチェンジ、プラン、外貨、預金利ざや。', 'アクティブ率と同じく、必ずアクティブ利用者で割る。']);
        paint(a, KP_ALL, kpShow(3));
        a.flash('ftm-kp-t2');
      }, wait: 3800 },
      { line: kp.at('cts'), say: f('<b>提供コスト</b>は {0} で目標どおり。ARPU から提供コストを引くと、基礎レッスンの貢献利益 {1} になります。', yen(KP_CTS), yen(KP_ARPU - KP_CTS)), run: function (a) {
        kpTone(a, 4);
        side(a, 'ftm-kp-side', '貢献利益', [f('{0} − {1} = 1 人あたり月 <b>{2}</b>。', num(KP_ARPU), num(KP_CTS), yen(KP_ARPU - KP_CTS)), '両側を見る：ARPU の上昇がコストの上昇を隠すことがある。']);
        paint(a, KP_ALL, kpShow(4));
        a.flash('ftm-kp-t3');
      }, wait: 4000 },
      { line: kp.at('fr'), say: f('<b>不正損失</b>：カード利用額 {1}百万円のうち {0}百万円を失うと <b>{2} bp</b>（ベーシスポイント、1% の 100 分の 1）。目標は 10 なので赤です。', KP_FRAUD, num(KP_SPEND), KP[4][1]), run: function (a) {
        kpTone(a, 5);
        side(a, 'ftm-kp-side', 'リスク', [f('{0} ÷ {1} × 10,000 = <b>{2} bp</b>。', KP_FRAUD, num(KP_SPEND), KP[4][1]), 'ベーシスポイントなら小さな損失も月ごとに比べやすい。']);
        paint(a, KP_ALL, kpShow(5));
        a.flash('ftm-kp-t4');
      }, wait: 4400 },
      { line: kp.at('sup'), say: f('<b>アクティブ 1,000 人あたりの問い合わせ</b>：今月の問い合わせ {0} 件で {1}。ここも赤：アプリの何かが利用者を混乱させています。', num(KP_CONTACTS), KP[5][1]), run: function (a) {
        kpTone(a, 6);
        side(a, 'ftm-kp-side', '運用', ['問い合わせ理由の上位を毎週読む。', '理由を 1 つ直すたびに、提供コストと解約が下がる。']);
        paint(a, KP_ALL, kpShow(6));
        a.flash('ftm-kp-t5');
      }, wait: 4000 },
      { line: kp.at('h2', 'mix'), say: f('ARPU が {0} なのはなぜ？ 利用者を分けると、メイン口座の人は月 {1}、その他はわずか {2} です。', yen(KP_ARPU), yen(KP_PRI_ARPU), yen(KP_OTH_ARPU)), run: function (a) {
        kpTone(a, 6);
        side(a, 'ftm-kp-side', 'ドライバーツリー', [f('{0}% × {1} + {2}% × {3} = <b>{4}</b>.', KP_PRI_PCT, num(KP_PRI_ARPU), 100 - KP_PRI_PCT, num(KP_OTH_ARPU), yen(KP_ARPU)),
          'KPI を、それを動かす要素に分解する。']);
        paint(a, KP_ALL, kpShow(6, 'ftm-kp-r0 ftm-kp-r1'));
      }, wait: 4200 },
      { line: kp.at('lev'), say: f('メイン口座率を {0}% から {1}% に上げると ARPU は {2} に上がります：新しい利用者なしで月 <b>{3}百万円</b>の増加です。', KP_PRI_PCT, KP_PRI2, yen(KP_ARPU2), KP_GAIN), run: function (a) {
        kpTone(a, 6);
        side(a, 'ftm-kp-side', 'レバー', [f('({0} − {1}) × {2} = {3}百万円。', num(KP_ARPU2), num(KP_ARPU), num(KP_ACT), KP_GAIN), 'アイデア：給与振込先の変更を簡単に、公共料金の支払い、給料日向け機能。']);
        paint(a, KP_ALL, kpShow(6, 'ftm-kp-r0 ftm-kp-r1 ftm-kp-lev'));
        a.flash('ftm-kp-lev');
      }, wait: 4400 },
      { line: kp.at('own'), say: 'ダッシュボードが役立つのは、各タイルに<b>定義が 1 つ</b>、目標、そして赤になったら動く<b>担当者</b>がいるときだけです。', run: function (a) {
        kpTone(a, 6);
        side(a, 'ftm-kp-side', '赤いタイルの担当者', ['不正損失：不正・リスク責任者。', '問い合わせ：カスタマーオペレーション責任者。', 'メイン口座率：グロース担当のプロダクトマネージャー。']);
        paint(a, KP_ALL, kpShow(6, 'ftm-kp-r0 ftm-kp-r1 ftm-kp-lev ftm-kp-moral'));
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'digital-onboarding-funnel': {
      facts: [
        ['ファネル', '新しい顧客が通る一連のステップと、各ステップの人数'],
        ['ステップ転換率', '次のステップに進んだ人数 ÷ このステップの人数'],
        ['eKYC', 'オンラインで行う本人確認。書類の写真と自撮り、または本人確認書類の IC チップ読み取りなど'],
        ['スクリーニング', '制裁リストなどの高リスクリストと人物を照合すること'],
        ['目視審査', '自動ルールで判断できない案件を人が確認すること']
      ],
      pitfalls: [
        '転換率を上げるために確認を弱める。不正と規制当局がその穴を見つける。',
        '全体の率だけを見る：1 つの悪いステップが合計の中に隠れる。',
        '「アクティブ」の定義を月ごとに変え、推移が意味を失う。'
      ],
      uses: [
        'グロースチームは毎週ファネルを見直し、1 ステップずつテストする。',
        'コンプライアンスチームは KYC ベンダーの誤拒否率を確認する。',
        'プロダクトチームは操作の録画で、どこで人があきらめるかを見る。'
      ],
      interview: [
        { q: '登録は増えたのにアクティブ利用者は横ばい。どこを見る？', a: '登録後のファネルの各ステップ：書類提出、承認、最初の入金、30 日後の利用。転換率が下がったステップを見つけ、その理由を調べます。' },
        { q: 'リスクを増やさずに eKYC の完了率を上げるには？', a: '撮影を簡単にし（カメラのガイド、再試行、IC チップ読み取りの道）、スクリーニングと不正のルールは同じまま保ち、新規口座の不正率を見守ります。' }
      ]
    },
    'embedded-card-architecture': {
      facts: [
        ['オーソリ（与信）', 'カード払いをリアルタイムで承認または拒否すること'],
        ['確保（ホールド）', '精算前に残高から取り置く承認額'],
        ['精算（セトルメント）', 'クリアリングの後、銀行間でお金を動かすこと'],
        ['台帳', 'すべての残高と動きの記録。複式簿記で管理する'],
        ['預かり金口座', 'すべての顧客のお金を預かる提携銀行の 1 つの口座。誰がいくら持つかは台帳が示す']
      ],
      pitfalls: [
        '不正検知エンジンや台帳が遅いときの代替手段がなく、レジで支払いが失敗する。',
        '確保を最終的な計上として扱う。返金や精算額は違うことがある。',
        '契約があいまい：深夜 2 時の障害に誰が対応すべきか誰も知らない。'
      ],
      uses: [
        'ブランドはこうした図で BaaS 事業者を選び、サービスレベルを合意する。',
        '提携銀行はプログラムを承認する前にこの図を確認する。',
        'オンコールのチームはインシデント中、壊れたホップを探すのに使う。'
      ],
      interview: [
        { q: '組込型カードでのカード払いの流れを説明してください。', a: '店からアクワイアラー、カードネットワーク、処理会社へ。処理会社が BaaS のオーソリサービスに問い合わせ、不正と残高を確認して承認します。台帳が確保をかけ、翌日の精算で計上に変わり、提携銀行が支払います。' },
        { q: '台帳と銀行口座を毎日照合しなければならないのはなぜ？', a: '台帳は各顧客が何を持つかを示し、銀行は実際のお金を預かります。差があれば、顧客のお金が足りないか、誤って記録されています。' }
      ]
    },
    'fintech-kpis': {
      facts: [
        ['アクティブ率', 'アクティブ利用者 ÷ 全顧客'],
        ['メイン口座率', 'メイン口座 ÷ アクティブ利用者'],
        ['ARPU', '収益 ÷ アクティブ利用者（月あたり）'],
        ['ベーシスポイント（bp）', '1% の 100 分の 1：10 bp = 0.10%'],
        ['ドライバーツリー', 'KPI を、それを動かす要素に分解したもの']
      ],
      pitfalls: [
        'KPI が多すぎる：すべてをダッシュボードに載せると、何も注目されない。',
        'チームごとに「アクティブ」の定義が違う。',
        '担当者のいない赤いタイル。毎月話し合われ、誰も直さない。'
      ],
      uses: [
        '月次の取締役会資料と投資家向け報告。',
        '各担当者が自分のタイルを説明する週次の事業レビュー。',
        '提携銀行はプログラム全体で不正損失と苦情を追う。'
      ],
      interview: [
        { q: 'ネオバンクのダッシュボードに載せる KPI は？', a: '成長にはアクティブ率とメイン口座率、お金には ARPU と提供コスト、リスクと運用には bp で表した不正損失と問い合わせ数。それぞれに目標と担当者をつけます。' },
        { q: '今月 ARPU が 5% 下がった。どう調べる？', a: 'ドライバーツリーで分けます：収益の種類（インターチェンジ、プラン、預金）と利用者のグループ（メイン口座か否か、新規か既存か）で分け、どこが動いたかを見つけます。' }
      ]
    }
  });
})();
