/* Negotiation track — Real world lessons (level 'pro'): salary & offers, vendor & contract deals,
 * closing & writing the agreement.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates (0-indexed, looked up by text with `at`, which throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest), so a
 * deep link or fast-forward lands on the same picture as live playback.
 * People are simple schematic SVG figures; all names and companies are fictional.
 * CSS: realworld.css (every class and id prefixed ng4-). */
(function () {
  'use strict';
  var I = LL.item;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var r1 = function (v) { return Math.round(v * 10) / 10; };
  var money = function (v) { return '$' + r1(v) + 'k'; };

  /* step line lookup: at('text a', 'text b') -> index (or array of indexes) of the first note line containing each text */
  var finder = function (lines, tag) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error('negotiation realworld ' + tag + ': note line not found: ' + arguments[k]);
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

  /* ---- a person: head, body, eyes, three mouths (ok / happy / sad) ---- */
  var FIG = '<svg class="ng4-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="ng4-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<circle class="ng4-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="ng4-eye" cx="27" cy="18.5" r="1.8"/><circle class="ng4-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="ng4-mo ng4-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="ng4-mo ng4-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="ng4-mo ng4-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b>' + (role ? '<small>' + role + '</small>' : ''), { w: 64, cls: 'ng4-fig ' + (cls || 'gray') + ' hidden' });
  };
  var mood = function (a, id, m) { a.rm(id, 'ng4-hap ng4-sad'); if (m) a.add(id, 'ng4-' + m); };
  /* speech bubbles: the left one points at the left person, the right one at the right person */
  var FL = { x: 40, y: 296 }, FR = { x: 696, y: 296 };
  var bubL = function (id, cls) { return I(id, 116, 300, '', { w: 280, cls: 'ng4-bub ng4-l ' + (cls || 'blue') + ' hidden' }); };
  var bubR = function (id, cls) { return I(id, 404, 300, '', { w: 280, cls: 'ng4-bub ng4-r ' + (cls || 'purple') + ' hidden' }); };
  var li = function (html, cls) { return '<div class="ng4-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; };

  var S = [];

  /* ======================= 1. Salary & offers ======================= */
  var slCode = [
    '# 回答する前に',
    '- お礼を伝え、検討の時間をもらう（1–2 日）',
    '- まずオファー全体を書面でもらう',
    '',
    '# 自分の数字を把握する',
    '- 市場相場：3 つ以上の情報源（調査、同業者、求人広告）',
    '- BATNA：断った場合の最善の選択肢',
    '- 撤退ライン：受け入れられる最低の条件',
    '- 目標：意欲的だが根拠を示せる水準',
    '',
    '# 希望を伝える',
    '- まず熱意を示す：「入社を楽しみにしています」',
    '- 数字を 1 つ＋理由：「…に基づき」',
    '- そして間を置く — 相手に答えてもらう',
    '',
    '# パッケージ全体を交渉する',
    '- 基本給、入社一時金、株式報酬、賞与 %',
    '- 入社日、リモート日数、役職、学習予算',
    '- 交換条件：「基本給が上限なら、…はできませんか？」',
    '',
    '# きれいにまとめる',
    '- 1 年目の価値を BATNA と比較する',
    '- すべての項目をメールで確認する',
    '- 受諾は 1 回だけ — その後は交渉しない'
  ];
  var slAt = finder(slCode, 'salary');
  /* all money in $k per year */
  var SL = { OFFER: 90, BATNA: 88, WALK: 94, TARGET: 106, CAP: 100 };
  var SL_SRC = [['給与調査', '2026 年版レポート', 92, 108], ['同業者', '2 人、同じ職種', 95, 105], ['求人広告', '類似の職種 6 件', 88, 112]];
  var SL_MID = Math.round(SL_SRC.reduce(function (s, r) { return s + (r[2] + r[3]) / 2; }, 0) / SL_SRC.length);
  var SL_LO = Math.min.apply(null, SL_SRC.map(function (r) { return r[2]; }));
  var SL_HI = Math.max.apply(null, SL_SRC.map(function (r) { return r[3]; }));
  /* package agreed: base (capped), one-time signing bonus, yearly learning budget */
  var SL_BASE = SL.CAP, SL_SIGN = 8, SL_LEARN = 2;
  var SL_Y1 = SL_BASE + SL_SIGN + SL_LEARN, SL_Y2 = SL_BASE + SL_LEARN;
  if (SL_MID !== 100 || SL_LO !== 88 || SL_HI !== 112) throw new Error('salary-negotiation: market data');
  if (!(SL.BATNA < SL.WALK && SL.OFFER < SL.WALK && SL.WALK <= SL.CAP && SL.TARGET > SL.CAP)) throw new Error('salary-negotiation: numbers');
  if (SL_Y1 !== 110 || SL_Y2 !== 102 || SL_Y2 < SL.WALK) throw new Error('salary-negotiation: package');
  /* the range bar: $80k..$115k over x 40..640 */
  var SL_X0 = 40, SL_W = 600, SL_MIN = 80, SL_MAX = 115, SL_BY = 234;
  var slX = function (v) { return Math.round(SL_X0 + (v - SL_MIN) / (SL_MAX - SL_MIN) * SL_W); };
  /* markers: [key, label, value, up/dn, tone] */
  var SL_MK = [
    ['o', '最初の提示', SL.OFFER, 'up', 'amber'],
    ['m', '市場の中央値', SL_MID, 'up', 'blue'],
    ['t', 'あなたの目標', SL.TARGET, 'up', 'green'],
    ['b', 'BATNA：現職に残る', SL.BATNA, 'dn', 'gray'],
    ['w', '撤退ライン', SL.WALK, 'dn', 'red'],
    ['c', '相手の上限', SL.CAP, 'dn', 'purple']
  ];
  var slMk = function (m) {
    var x = slX(m[2]), up = m[3] === 'up';
    return I('ng4-s-mk-' + m[0], x - 50, up ? SL_BY - 44 : SL_BY + 24, '<small>' + m[1] + '</small><b>' + money(m[2]) + '</b>', { w: 100, h: 30, cls: 'ng4-mk ng4-' + m[3] + ' ' + m[4] + ' hidden' });
  };
  var SL_PKG = [
    ['基本給', money(SL_BASE), '当初 ' + money(SL.OFFER), 'blue'],
    ['入社一時金', money(SL_SIGN), 'one-time', 'green'],
    ['学習', money(SL_LEARN) + ' / 年', '講座、書籍', 'green'],
    ['リモート', '週 2 日', '書面で明記', 'purple'],
    ['入社日', '6 月 1 日', '退職予告の期間を確保', 'amber']
  ];
  var SL_BARS = [
    ['BATNA · 現職', SL.BATNA, 'gray'],
    ['最初のオファー', SL.OFFER, 'amber'],
    ['最終 · 1 年目', SL_Y1, 'green'],
    ['最終 · 2 年目以降', SL_Y2, 'blue']
  ];
  var SL_BMAX = 120, SL_TRACK = 300;
  var SL_ALL = ['ng4-s-maya', 'ng4-s-ken', 'ng4-s-bm', 'ng4-s-bk', 'ng4-s-offer', 'ng4-s-res', 'ng4-s-bar', 'ng4-s-zopa',
    'ng4-s-pkg', 'ng4-s-cmp', 'ng4-s-mail', 'ng4-s-moral'].concat(SL_MK.map(function (m) { return 'ng4-s-mk-' + m[0]; }));
  var SL_P = 'ng4-s-maya ng4-s-ken ';
  var slMk$ = function (keys) { return keys.split('').map(function (k) { return 'ng4-s-mk-' + k; }).join(' '); };
  var slBars = function (a, on) { SL_BARS.forEach(function (b, k) { a.css('ng4-s-b' + k, 'width', (on ? Math.round(b[1] / SL_BMAX * SL_TRACK) : 0) + 'px'); }); };
  var slMood = function (a, m, k) { mood(a, 'ng4-s-maya', m); mood(a, 'ng4-s-ken', k); };
  S.push({
    level: 'pro', id: 'salary-negotiation', title: '給与とオファーの交渉', pillar: 'キャリア', file: 'job-offer.md',
    tag: '自分の<b>数字</b>を把握し、<b>理由</b>を添えて希望を伝え、パッケージ全体を交渉します。そして書面で確認します。',
    code: slCode.join('\n'),
    html: fig('ng4-s-maya', FL.x, FL.y, 'Maya', '候補者 · あなた', 'blue') +
      fig('ng4-s-ken', FR.x, FR.y, 'Ken', '採用担当 · ShopCo', 'purple') +
      bubL('ng4-s-bm', 'blue') + bubR('ng4-s-bk', 'purple') +
      I('ng4-s-offer', 40, 16, '<div class="hd">オファー · ShopCo</div>' +
        li('職種：シニアデータアナリスト') + li('基本給：<b>' + money(SL.OFFER) + '</b> / 年') + li('賞与・その他：<i>記載なし</i>'), { w: 250, cls: 'card amber hidden' }) +
      I('ng4-s-res', 310, 16, '<div class="hd">市場調査 · 同じ職種、同じ都市</div>' +
        SL_SRC.map(function (r) { return li('<b>' + r[0] + '</b> <span class="ng4-mut">' + r[1] + '</span><span class="ng4-num">' + money(r[2]) + '–' + money(r[3]) + '</span>'); }).join('') +
        li('3 つのレンジの中央 <span class="ng4-num">≈ ' + money(SL_MID) + '</span>', 'ng4-yes'), { w: 330, cls: 'card blue hidden' }) +
      I('ng4-s-bar', SL_X0, SL_BY, '<span class="ng4-end ng4-e0">' + money(SL_MIN) + '</span><span class="ng4-end ng4-e1">' + money(SL_MAX) + '</span>', { w: SL_W, h: 10, cls: 'ng4-scale hidden' }) +
      I('ng4-s-zopa', slX(SL.WALK), SL_BY - 6, '<span>ZOPA</span>', { w: slX(SL.CAP) - slX(SL.WALK), h: 22, cls: 'ng4-zopa hidden' }) +
      SL_MK.map(slMk).join('') +
      I('ng4-s-pkg', 40, 16, '<div class="hd">パッケージ · 基本給だけではない</div><div class="ng4-tiles">' + SL_PKG.map(function (t) {
        return '<div class="ng4-tile ' + t[3] + '"><small>' + t[0] + '</small><b>' + t[1] + '</b><em>' + t[2] + '</em></div>';
      }).join('') + '</div>', { w: 600, cls: 'card green hidden' }) +
      I('ng4-s-cmp', 40, 150, '<div class="hd">年あたりの価値 · BATNA との比較</div>' + SL_BARS.map(function (b, k) {
        return '<div class="ng4-bar"><span class="ng4-bn">' + b[0] + '</span><span class="ng4-bt"><i id="ng4-s-b' + k + '" class="' + b[2] + '"></i></span><b>' + money(b[1]) + '</b></div>';
      }).join(''), { w: 600, cls: 'card gray hidden' }) +
      I('ng4-s-mail', 40, 16, '<div class="ng4-mailh"><span>宛先：Ken（ShopCo）</span><span>件名：オファー — 合意内容の確認</span></div>' +
        '<div class="ng4-p">Ken さん、本日はありがとうございました。以下の内容で確認させてください。</div>' +
        li('基本給 <b>' + money(SL_BASE) + '</b> / 年') +
        li('入社一時金 <b>' + money(SL_SIGN) + '</b>、初回の給与と一緒に支給') +
        li('学習予算 <b>' + money(SL_LEARN) + '</b> / 年 · リモートは週 <b>2 日</b>') +
        li('入社日 <b>6 月 1 日</b>') +
        '<div class="ng4-p">更新したオファーレターをお送りいただけますか？ 喜んで署名いたします。</div>', { w: 600, cls: 'ng4-mail hidden' }) +
      moral('ng4-s-moral', '撤退ラインを把握し、理由を添えて伝え、パッケージで交換し、書面に残す'),
    steps: [
      { line: slAt('お礼を伝え', 'オファー全体'), say: 'オファーが届きました。その場では答えません。<b>お礼を伝え</b>、喜んでいることを示し、<b>オファー全体を書面で</b>もらうよう頼みます。', run: function (a) {
        a.text('ng4-s-bk', 'ぜひ ShopCo に入社していただきたいです！ オファーは基本給 <b>' + money(SL.OFFER) + '</b> です。');
        a.text('ng4-s-bm', 'ありがとうございます。本当にうれしいです！ オファーの全内容を書面でお送りいただけますか？ 木曜日までにお返事します。');
        paint(a, SL_ALL, SL_P + 'ng4-s-offer ng4-s-bm ng4-s-bk');
        slMood(a, 'hap', 'hap');
      }, wait: 3800 },
      { line: slAt('市場相場'), say: '少なくとも 3 つの情報源で<b>市場相場</b>を調べます。ここでは中央値は約 <b>' + money(SL_MID) + '</b> です。オファーは低めです。', run: function (a) {
        paint(a, SL_ALL, SL_P + 'ng4-s-offer ng4-s-res ng4-s-bar ' + slMk$('om'));
        slMood(a, null, null);
      }, wait: 3800 },
      { line: slAt('BATNA：', '撤退ライン：', '目標：'), say: '次は自分の数字です。<b>BATNA</b>（現職に残る場合 ' + money(SL.BATNA) + '）、<b>撤退ライン</b>は ' + money(SL.WALK) + ' で、意欲的な<b>目標</b>は ' + money(SL.TARGET) + '.', run: function (a) {
        paint(a, SL_ALL, SL_P + 'ng4-s-offer ng4-s-res ng4-s-bar ' + slMk$('omtbw'));
        slMood(a, null, null);
      }, wait: 4000 },
      { line: slAt('まず熱意', '数字を 1 つ'), say: '希望を伝えます。まず<b>熱意</b>を示し、次に相手が上司にそのまま説明できる<b>理由</b>を添えて<b>数字を 1 つ</b>伝えます。', run: function (a) {
        a.text('ng4-s-bm', 'ぜひ入社したいと考えています。この職種の市場データと、価格設定プロジェクトでの成果に基づき、希望額は <b>' + money(SL.TARGET) + '</b>.');
        paint(a, SL_ALL, SL_P + 'ng4-s-offer ng4-s-res ng4-s-bar ng4-s-bm ' + slMk$('omtbw'));
        slMood(a, 'hap', null);
      }, wait: 4000 },
      { line: slAt('そして間を置く'), say: 'そして<b>話すのをやめます</b>。Ken が給与レンジの上限を明かします。基本給の <b>ZOPA</b> は ' + money(SL.WALK) + '–' + money(SL.CAP) + ' です。', run: function (a) {
        a.text('ng4-s-bm', '<i>（間を置いて待つ）</i>');
        a.text('ng4-s-bk', 'おっしゃることはわかります。このレベルの給与レンジでは、基本給の上限は <b>' + money(SL.CAP) + '</b> です。');
        paint(a, SL_ALL, SL_P + 'ng4-s-offer ng4-s-res ng4-s-bar ng4-s-zopa ng4-s-bm ng4-s-bk ' + slMk$('omtbwc'));
        slMood(a, null, null);
      }, wait: 4000 },
      { line: slAt('基本給、入社一時金', '入社日、リモート', '交換条件：'), say: '基本給には上限があるので、パッケージの残りで<b>交換</b>します。入社一時金、学習予算、リモート日数、入社日です。', run: function (a) {
        a.text('ng4-s-bm', '基本給の上限が ' + money(SL.CAP) + 'であれば、<b>入社一時金</b>と学習予算を追加していただけませんか？');
        a.text('ng4-s-bk', 'はい。一時金として <b>' + money(SL_SIGN) + '</b>、さらに学習用に年 ' + money(SL_LEARN) + ' をご用意できます。');
        paint(a, SL_ALL, SL_P + 'ng4-s-pkg ng4-s-bm ng4-s-bk');
        slBars(a, false);
        slMood(a, 'hap', 'hap');
      }, wait: 4000 },
      { line: slAt('1 年目の価値'), say: 'BATNA と比べます。1 年目の価値は <b>' + money(SL_Y1) + '</b>、2 年目以降は ' + money(SL_Y2) + ' です。どちらも撤退ラインを上回っています。', run: function (a) {
        paint(a, SL_ALL, SL_P + 'ng4-s-pkg ng4-s-cmp');
        slBars(a, true);
        slMood(a, 'hap', null);
      }, wait: 4000 },
      { line: slAt('すべての項目を'), say: '同じ日のうちに<b>すべての項目をメールで</b>確認します。記憶は人によって食い違いますし、採用担当も承認のためにどのみち必要です。', run: function (a) {
        a.text('ng4-s-bk', 'ありがとうございます、Maya さん。更新したレターの承認を取ります。');
        paint(a, SL_ALL, SL_P + 'ng4-s-mail ng4-s-bk');
        slMood(a, null, 'hap');
      }, wait: 3800 },
      { line: slAt('受諾は 1 回'), say: 'レターの内容が一致したら、<b>受諾は 1 回だけ</b>にして交渉をやめます。良い関係でスタートしましょう。', run: function (a) {
        a.text('ng4-s-bm', 'レターの内容は一致しています。喜んでお受けします。6 月 1 日にお会いしましょう！');
        paint(a, SL_ALL, SL_P + 'ng4-s-mail ng4-s-bm ng4-s-moral');
        slMood(a, 'hap', 'hap');
      }, wait: 4200 }
    ]
  });

  /* ======================= 2. Vendor & contract negotiation ======================= */
  var vnCode = [
    '# 準備する',
    '- 必須条件と、あれば望ましい条件を分ける',
    '- 2 社目の見積もりを取る：それが BATNA になる',
    '- 3 年間の総コストを比較する（TCO）',
    '',
    '# 価格以外の交渉材料',
    '- 契約期間と数量',
    '- 支払い時期（前払い、net 30 / 60）',
    '- 更新時の値上げ上限：毎年の値上げを制限',
    '- 初期費用、トレーニング、サポートレベル',
    '',
    '# 譲るのではなく交換する',
    '- 「3 年契約するなら、その代わりに…」',
    '- 譲るときは必ず見返りを得る',
    '',
    '# 自分を守る',
    '- SLA とサービスクレジット',
    '- 解約条項とデータエクスポート',
    '- 損害賠償責任とセキュリティの条項',
    '',
    '# パートナーシップを保つ',
    '- ベンダーにも利益が必要',
    '- 担当者とレビュー日を決める'
  ];
  var vnAt = finder(vnCode, 'vendor');
  /* quotes in $k: yearly price, one-time setup, yearly increase */
  var VN_Q = [
    { n: 'CloudNest', price: 40, setup: 10, up: 0.10, note: '必須条件すべて ✓ · モバイルアプリ ✓', t: 'purple' },
    { n: 'Datawise', price: 36, setup: 20, up: 0.05, note: '必須条件すべて ✓ · モバイルアプリなし', t: 'gray' }
  ];
  var tco = function (price, setup, up) { var s = setup; for (var y = 0; y < 3; y++) s += price * Math.pow(1 + up, y); return r1(s); };
  var VN_TA = tco(VN_Q[0].price, VN_Q[0].setup, VN_Q[0].up);
  var VN_TB = tco(VN_Q[1].price, VN_Q[1].setup, VN_Q[1].up);
  /* trades: [we give, we get] — applied to CloudNest */
  var VN_TR = [['3 年契約', '更新時の値上げ上限 年 3%'], ['年間前払い', '価格から 5% 割引'], ['リファレンス顧客になる', '初期費用の免除']];
  var VN_NEW = { price: VN_Q[0].price * 0.95, setup: 0, up: 0.03 };
  var VN_TN = tco(VN_NEW.price, VN_NEW.setup, VN_NEW.up);
  if (VN_TA !== 142.4 || VN_TB !== 133.5 || VN_TN !== 117.5 || r1(VN_TA - VN_TN) !== 24.9) throw new Error('vendor-negotiation: TCO data');
  if (!(VN_Q[1].price < VN_Q[0].price && VN_TN < VN_TB)) throw new Error('vendor-negotiation: story');
  var VN_ROWS = [['CloudNest · 見積もりどおり', VN_TA, 'purple'], ['Datawise · BATNA', VN_TB, 'gray'], ['CloudNest · 交渉後', VN_TN, 'green']];
  var VN_BMAX = 150, VN_TRACK = 300;
  var VN_LEV = [['価格', '定価 vs 割引'], ['契約期間', '1 年または 3 年'], ['支払い', '前払い · net 30 / 60'], ['更新時の値上げ上限', '年間の値上げ上限'], ['初期設定とトレーニング', '費用、時間数'], ['SLA と解約', 'クレジット、データエクスポート']];
  var VN_CL = [
    ['価格', money(VN_NEW.price) + ' / 年、前払い · 更新時の値上げ上限 3% · 初期費用 $0'],
    ['SLA', '稼働率 99.9%、月単位で測定'],
    ['サービスクレジット', '未達 1 回ごとに月額料金の 10%'],
    ['解約', 'SLA が 3 か月連続で未達なら解約できる'],
    ['データエクスポート', '全データを標準形式で、30 日以内にエクスポート'],
    ['セキュリティ', '年 1 回のセキュリティレビュー · データはリージョン内に保存'],
    ['担当者', 'CloudNest のアカウントマネージャー + ShopCo の IT 責任者 · 四半期ごとのレビュー']
  ];
  var VN_ALL = ['ng4-v-sam', 'ng4-v-lina', 'ng4-v-bs', 'ng4-v-bl', 'ng4-v-req', 'ng4-v-q0', 'ng4-v-q1', 'ng4-v-tco', 'ng4-v-lev', 'ng4-v-tr', 'ng4-v-cl', 'ng4-v-moral'];
  var VN_P = 'ng4-v-sam ng4-v-lina ';
  /* bars: n = how many rows are filled (rows beyond n are faded, width 0) */
  var vnBars = function (a, n) {
    VN_ROWS.forEach(function (r, k) {
      a.css('ng4-v-b' + k, 'width', (k < n ? Math.round(r[1] / VN_BMAX * VN_TRACK) : 0) + 'px');
      if (k < n) a.rm('ng4-v-r' + k, 'ng4-off'); else a.add('ng4-v-r' + k, 'ng4-off');
    });
  };
  var vnTrades = function (a, n) { range(VN_TR.length).forEach(function (k) { if (k < n) a.rm('ng4-v-t' + k, 'ng4-off'); else a.add('ng4-v-t' + k, 'ng4-off'); }); };
  var vnMood = function (a, s, l) { mood(a, 'ng4-v-sam', s); mood(a, 'ng4-v-lina', l); };
  S.push({
    level: 'pro', id: 'vendor-negotiation', title: 'ベンダー・契約交渉', pillar: 'ビジネス', file: 'vendor-deal.md',
    tag: '<b>総コスト</b>で比較し、2 社目の見積もりを BATNA として持ち、交渉材料を<b>交換</b>します。そして契約で自分を守ります。',
    code: vnCode.join('\n'),
    html: fig('ng4-v-sam', FL.x, FL.y, 'Sam', '購入担当 · ShopCo', 'blue') +
      fig('ng4-v-lina', FR.x, FR.y, 'Lina', '営業 · CloudNest', 'purple') +
      bubL('ng4-v-bs', 'blue') + bubR('ng4-v-bl', 'purple') +
      I('ng4-v-req', 40, 16, '<div class="hd">ShopCo に必要なもの · 新しいサポートデスク用ソフトウェア</div><div class="ng4-cols">' +
        '<div><div class="ng4-cap">必須条件</div>' + li('シングルサインオン（SSO）') + li('稼働率 99.9%') + li('全データをいつでもエクスポートできる') + '</div>' +
        '<div><div class="ng4-cap">あれば望ましい条件</div>' + li('モバイルアプリ') + li('カスタムレポート') + '</div></div>', { w: 600, cls: 'card blue hidden' }) +
      VN_Q.map(function (q, k) {
        return I('ng4-v-q' + k, 40 + k * 310, 16, '<div class="hd">見積もり · ' + q.n + '</div>' +
          li('価格 <span class="ng4-num">' + money(q.price) + ' / 年</span>') +
          li('初期費用 <span class="ng4-num">' + money(q.setup) + '</span>') +
          li('年間の値上げ <span class="ng4-num">最大 ' + Math.round(q.up * 100) + '%</span>') +
          '<div class="ng4-note">' + q.note + '</div>', { w: 290, cls: 'card ' + q.t + ' hidden' });
      }).join('') +
      I('ng4-v-tco', 40, 170, '<div class="hd">3 年間の総コスト · 初期費用 + 年額 3 年分</div>' + VN_ROWS.map(function (r, k) {
        return '<div class="ng4-bar" id="ng4-v-r' + k + '"><span class="ng4-bn">' + r[0] + '</span><span class="ng4-bt"><i id="ng4-v-b' + k + '" class="' + r[2] + '"></i></span><b>' + money(r[1]) + '</b></div>';
      }).join(''), { w: 600, cls: 'card gray hidden' }) +
      I('ng4-v-lev', 40, 16, '<div class="hd">価格以外の交渉材料</div><div class="ng4-grid">' + VN_LEV.map(function (l) {
        return '<div class="ng4-lev"><b>' + l[0] + '</b><small>' + l[1] + '</small></div>';
      }).join('') + '</div>', { w: 600, cls: 'card amber hidden' }) +
      I('ng4-v-tr', 40, 16, '<div class="hd">譲るのではなく交換する · 譲るときは必ず見返りを得る</div>' + VN_TR.map(function (t, k) {
        return '<div class="ng4-trade" id="ng4-v-t' + k + '"><span class="ng4-give">譲るもの：<b>' + t[0] + '</b></span><i>⇄</i><span class="ng4-get">得るもの：<b>' + t[1] + '</b></span></div>';
      }).join(''), { w: 600, cls: 'card green hidden' }) +
      I('ng4-v-cl', 40, 16, '<div class="hd">契約チェックリスト · 署名の前に書面にする</div>' + VN_CL.map(function (c) {
        return '<div class="ng4-kv"><span>' + c[0] + '</span><b>' + c[1] + '</b></div>';
      }).join(''), { w: 600, cls: 'card purple hidden' }) +
      moral('ng4-v-moral', '総コストで比較し、本物の代替案を持ち、譲るときは必ず見返りを得る'),
    steps: [
      { line: vnAt('必須条件'), say: 'Sam は ShopCo のためにサポートデスク用ソフトウェアを購入しようとしています。まず<b>必須条件</b>と<b>あれば望ましい条件</b>を分けます。そうすれば、何を譲れるかがわかります。', run: function (a) {
        a.text('ng4-v-bs', '誰かと話す前に、<b>本当に</b>必要なものは何でしょう？');
        paint(a, VN_ALL, VN_P + 'ng4-v-req ng4-v-bs');
        vnBars(a, 0); vnMood(a, null, null);
      }, wait: 3800 },
      { line: vnAt('2 社目の見積もりを取る'), say: '<b>実際の見積もりを 2 社</b>から取ります。Datawise は年額が安く見えます。そして CloudNest が譲らない場合、それが Sam の <b>BATNA</b> になります。', run: function (a) {
        a.text('ng4-v-bl', 'CloudNest の価格は<b>' + money(VN_Q[0].price) + ' / 年</b>です。市場で最高のツールですよ。');
        a.text('ng4-v-bs', 'ありがとうございます。ほかのベンダーも検討しているので、全体像を見てみましょう。');
        paint(a, VN_ALL, VN_P + 'ng4-v-q0 ng4-v-q1 ng4-v-bs ng4-v-bl');
        vnBars(a, 0); vnMood(a, null, 'hap');
      }, wait: 4000 },
      { line: vnAt('総コストを比較'), say: '<b>3 年間の総コスト</b>で比較します。初期費用と毎年の値上げを含めると、CloudNest は ' + money(VN_TA) + ' 対 ' + money(VN_TB) + '.', run: function (a) {
        paint(a, VN_ALL, VN_P + 'ng4-v-q0 ng4-v-q1 ng4-v-tco');
        vnBars(a, 2); vnMood(a, null, null);
      }, wait: 4000 },
      { line: vnAt('契約期間', '支払い時期', '更新時の値上げ上限', '初期費用'), say: '価格は数ある交渉材料の 1 つにすぎません。契約期間、支払い時期、更新時の値上げ上限、初期設定、サポートも、すべて<b>動かせます</b>。', run: function (a) {
        a.text('ng4-v-bs', '価格は交渉材料の 1 つです。契約期間、支払い、更新、初期設定といった<b>取引全体</b>を見ましょう。');
        paint(a, VN_ALL, VN_P + 'ng4-v-lev ng4-v-tco ng4-v-bs');
        vnBars(a, 2); vnMood(a, null, null);
      }, wait: 3800 },
      { line: vnAt('「3 年契約するなら', '譲るときは'), say: '譲るのではなく交換します。<b>「もし</b> 3 年契約するなら、<b>その代わりに</b>値上げを 3% に抑えてもらえますか？」', run: function (a) {
        a.text('ng4-v-bs', '<b>もし</b> 3 年契約するなら、<b>その代わりに</b>更新時の値上げを 3% に抑えてもらえますか？');
        a.text('ng4-v-bl', '3 年契約なら、はい、対応できます。');
        paint(a, VN_ALL, VN_P + 'ng4-v-tr ng4-v-tco ng4-v-bs ng4-v-bl');
        vnTrades(a, 1); vnBars(a, 2); vnMood(a, 'hap', null);
      }, wait: 4000 },
      { line: vnAt('譲るときは必ず'), say: 'さらに 2 つの交換で、それぞれ譲る代わりに得ます。<b>前払い</b>で 5% 割引、<b>リファレンス</b>になる代わりに初期費用を無料にします。', run: function (a) {
        a.text('ng4-v-bs', '年額を前払いするので 5% 割引してください。初期費用を免除していただけるなら、リファレンス顧客にもなります。');
        a.text('ng4-v-bl', 'どちらも問題ありません。決まりですね。');
        paint(a, VN_ALL, VN_P + 'ng4-v-tr ng4-v-tco ng4-v-bs ng4-v-bl');
        vnTrades(a, 3); vnBars(a, 2); vnMood(a, 'hap', 'hap');
      }, wait: 4000 },
      { line: vnAt('総コストを比較'), say: '総額を再確認します。CloudNest は 3 年間で <b>' + money(VN_TN) + '</b> になりました。見積もりより ' + money(VN_TA - VN_TN) + ' 安く、BATNA も下回っています。', run: function (a) {
        paint(a, VN_ALL, VN_P + 'ng4-v-tr ng4-v-tco');
        vnTrades(a, 3); vnBars(a, 3); vnMood(a, 'hap', 'hap');
      }, wait: 4000 },
      { line: vnAt('SLA と', '解約条項', '損害賠償責任'), say: '次に取引を<b>守ります</b>。サービスクレジット付きの SLA、撤退の手段、データエクスポート、セキュリティの条件です。', run: function (a) {
        a.text('ng4-v-bs', '合意しているうちに、SLA、解約、データの条件を今書面にしておきましょう。');
        paint(a, VN_ALL, VN_P + 'ng4-v-cl ng4-v-bs');
        vnMood(a, null, null);
      }, wait: 4000 },
      { line: vnAt('ベンダーにも', '担当者と'), say: 'CloudNest にも利益があります。3 年契約の顧客、前払いの現金、そしてリファレンスです。<b>担当者</b>とレビュー日を決めます。', run: function (a) {
        a.text('ng4-v-bl', 'お互いにとって良い取引ですね。最初の四半期レビューでお会いしましょう！');
        paint(a, VN_ALL, VN_P + 'ng4-v-cl ng4-v-bl ng4-v-moral');
        vnMood(a, 'hap', 'hap');
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. Closing & writing the agreement ======================= */
  var clCode = [
    '# クロージングのタイミングのサイン',
    '- ラウンドごとに譲歩が小さくなる',
    '- 質問が細部に移る：日付、誰が、どうやって',
    '',
    '# クロージングの手',
    '- これまでの合意をすべて要約する',
    '- テスト：「今日合意するのを妨げるものはありますか？」',
    '- 最後の交換：「…するなら、金曜までに署名できますか？」',
    '- 終盤の「ニブリング（nibble）」？ 交換条件で応じる',
    '',
    '# 合意書を書く',
    '- 当事者、範囲、価格、日付',
    '- 変更、解約、紛争の解決方法',
    '- あいまいな言葉 → 数字と日付',
    '',
    '# 署名の前に',
    '- メモと照らして読み返す',
    '- 双方が同じ版に署名する',
    '',
    '# 署名の後に',
    '- お礼を伝え、キックオフを設定する',
    '- 90 日後に取引がうまくいっているか見直す'
  ];
  var clAt = finder(clCode, 'closing');
  /* price moves per round in $k (our side); the price starts at $60k */
  var CL_START = 60, CL_MOVES = [6, 3, 1, 0.5];
  var CL_FINAL = r1(CL_START - CL_MOVES.reduce(function (s, v) { return s + v; }, 0));
  if (CL_FINAL !== 49.5) throw new Error('closing-deal: price data');
  CL_MOVES.forEach(function (v, k) { if (k && v >= CL_MOVES[k - 1]) throw new Error('closing-deal: moves must shrink'); });
  var CL_PTS = [
    ['価格', money(CL_FINAL) + ' を 3 回払い'],
    ['範囲', '12 ページ + 決済機能'],
    ['公開', '6 月 30 日'],
    ['支援', '公開後 3 か月'],
    ['入社日', '4 月 1 日'],
    ['学習', '2 日間、金曜までの署名が条件']
  ];
  /* agreement rows: [label, vague draft wording or null, precise wording] */
  var CL_DOC = [
    ['当事者', null, 'ShopCo Ltd · BrightWorks Ltd'],
    ['範囲', 'Web サイトのリニューアル', '12 ページ + 決済機能、仕様書 v3 のとおり'],
    ['価格', null, money(CL_FINAL) + ' · 開始時、ベータ時、公開時に支払い'],
    ['日付', 'ASAP で開始、夏ごろ公開', '4 月 1 日開始 · 6 月 30 日公開'],
    ['支援', '妥当なサポート', '3 か月 · 1 営業日以内に返答'],
    ['学習', 'ある程度のトレーニング', '現地で 2 日間、6 月中'],
    ['変更', null, '追加作業は見積もりを出し、書面で承認'],
    ['解約 · 紛争', null, '30 日前の通知 · 役員間で協議、その後は調停人']
  ];
  var CL_VAGUE = CL_DOC.filter(function (r) { return r[1]; }).length;
  if (CL_VAGUE !== 4 || CL_DOC.length !== 8) throw new Error('closing-deal: agreement data');
  var CL_ALL = ['ng4-c-lina', 'ng4-c-tom', 'ng4-c-bl', 'ng4-c-bt', 'ng4-c-chart', 'ng4-c-sig', 'ng4-c-sum', 'ng4-c-doc', 'ng4-c-after', 'ng4-c-moral'];
  var CL_P = 'ng4-c-lina ng4-c-tom ';
  /* summary rows: state per row: 0 hidden, 1 open (?), 2 agreed */
  var clSum = function (a, st) {
    CL_PTS.forEach(function (p, k) {
      var s = st[k] || 0, id = 'ng4-c-p' + k;
      if (s === 0) a.add(id, 'ng4-off'); else a.rm(id, 'ng4-off');
      a.text('ng4-c-pv' + k, s === 2 ? p[1] : '?');
      a.text('ng4-c-pk' + k, s === 2 ? '✓' : '…');
      tone(a, id, s === 2 ? (k === 5 ? 'amber' : 'green') : 'red');
    });
  };
  /* agreement: mode 0 draft (vague words), 1 precise, 2 precise + checked + signed */
  var clDoc = function (a, mode) {
    if (mode >= 1) a.add('ng4-c-doc', 'ng4-fixed'); else a.rm('ng4-c-doc', 'ng4-fixed');
    if (mode >= 2) a.add('ng4-c-doc', 'ng4-checked'); else a.rm('ng4-c-doc', 'ng4-checked');
    a.text('ng4-c-dn', mode >= 2 ? CL_DOC.length + ' / ' + CL_DOC.length + ' 行がメモと一致' : mode === 1 ? CL_VAGUE + ' 件の曖昧な表現を明確化' : 'ドラフト v1');
  };
  var clMood = function (a, l, t) { mood(a, 'ng4-c-lina', l); mood(a, 'ng4-c-tom', t); };
  S.push({
    level: 'pro', id: 'closing-deal', title: 'クロージングと合意書の作成', pillar: 'クロージング', file: 'closing.md',
    tag: 'サインを見つけ、<b>要約</b>して最後の交換をします。そして取引を、双方が署名する<b>正確な</b>言葉にします。',
    code: clCode.join('\n'),
    html: fig('ng4-c-lina', FL.x, FL.y, 'Lina', 'BrightWorks · あなた', 'blue') +
      fig('ng4-c-tom', FR.x, FR.y, 'Tom', '顧客 · ShopCo', 'purple') +
      bubL('ng4-c-bl', 'blue') + bubR('ng4-c-bt', 'purple') +
      I('ng4-c-chart', 40, 16, '<div class="hd">ラウンドごとの値下げ幅 · Web サイト制作プロジェクト</div>' + CL_MOVES.map(function (v, k) {
        return '<div class="ng4-bar"><span class="ng4-bn">ラウンド ' + (k + 1) + '</span><span class="ng4-bt"><i class="amber" style="width:' + Math.round(v / CL_MOVES[0] * 300) + 'px"></i></span><b>−' + money(v) + '</b></div>';
      }).join('') + li(money(CL_START) + ' → <b>' + money(CL_FINAL) + '</b> · 下げ幅が小さくなる＝「限界に近い」', 'ng4-yes'), { w: 600, cls: 'card amber hidden' }) +
      I('ng4-c-sig', 160, 236, 'サイン：日付、担当者、次のステップについての質問', { w: 400, cls: 'ng4-tag green hidden' }) +
      I('ng4-c-sum', 40, 16, '<div class="hd">要約 · 合意した内容</div>' + CL_PTS.map(function (p, k) {
        return '<div class="ng4-kv ng4-pt" id="ng4-c-p' + k + '"><span>' + p[0] + '</span><b id="ng4-c-pv' + k + '">' + p[1] + '</b><em id="ng4-c-pk' + k + '">✓</em></div>';
      }).join(''), { w: 600, cls: 'card green hidden' }) +
      I('ng4-c-doc', 112, 12, '<div class="ng4-doch"><b>合意書 · Web サイトのリニューアル</b><span id="ng4-c-dn">ドラフト v1</span></div>' + CL_DOC.map(function (r) {
        return '<div class="ng4-dr"><span>' + r[0] + '</span><b>' + (r[1] ? '<s class="ng4-vague">' + r[1] + '</s><span class="ng4-prec">' + r[2] + '</span>' : r[2]) + '</b><em>✓</em></div>';
      }).join('') + '<div class="ng4-sigs"><span><i>T. Mori</i>ShopCo</span><span><i>L. Park</i>BrightWorks</span></div>', { w: 576, cls: 'ng4-doc hidden' }) +
      I('ng4-c-after', 40, 16, '<div class="hd">署名の後</div>' +
        li('Tom のチームへのお礼のメッセージ · 今日') +
        li('キックオフミーティング · <b>4 月 3 日</b>') +
        li('初回支払いの請求書 · キックオフ時') +
        li('取引のレビュー：双方にとってうまくいっているか？ · <b>7 月 1 日</b>（90 日後）'), { w: 600, cls: 'card blue hidden' }) +
      moral('ng4-c-moral', '要約し、最後の交換をし、正確に書く。そして約束を守る'),
    steps: [
      { line: clAt('譲歩が小さくなる'), say: 'Lina（あなた）は ShopCo に Web サイト制作プロジェクトを売り込んでいます。あなたの値下げ幅はラウンドごとに<b>小さく</b>なっています。限界に近いという明確なサインです。', run: function (a) {
        a.text('ng4-c-bl', money(CL_FINAL) + ' がこの範囲での最善の価格です。');
        paint(a, CL_ALL, CL_P + 'ng4-c-chart ng4-c-bl');
        clMood(a, null, null);
      }, wait: 4000 },
      { line: clAt('質問が細部に移る'), say: 'Tom の質問が<b>細部</b>に移ります。誰が、いつ、どうやって。人は「はい」と言う準備ができてくると、こうした質問をします。', run: function (a) {
        a.text('ng4-c-bt', '進めるとしたら、御社のチームはいつ開始できますか？ それと、窓口はどなたになりますか？');
        paint(a, CL_ALL, CL_P + 'ng4-c-chart ng4-c-sig ng4-c-bt');
        clMood(a, null, null);
      }, wait: 3800 },
      { line: clAt('これまでの合意をすべて要約'), say: 'クロージングのときです。まず、これまでに合意したことをすべて<b>要約</b>し、まだ決まっていないことも確認します。', run: function (a) {
        a.text('ng4-c-bl', 'これまでに合意した内容を要約させてください…');
        paint(a, CL_ALL, CL_P + 'ng4-c-sum ng4-c-bl');
        clSum(a, [2, 2, 2, 2, 1, 0]); clMood(a, null, null);
      }, wait: 3800 },
      { line: clAt('テスト：'), say: 'クロージングできるか試します。<b>「今日合意するのを妨げるものは何かありますか？」</b> その答えで、最後に残った本当の問題がわかります。', run: function (a) {
        a.text('ng4-c-bl', '今日合意するのを妨げるものは何かありますか？');
        a.text('ng4-c-bt', '開始日だけです。<b>4 月 1 日</b>に開始していただく必要があります。');
        paint(a, CL_ALL, CL_P + 'ng4-c-sum ng4-c-bl ng4-c-bt');
        clSum(a, [2, 2, 2, 2, 1, 0]); clMood(a, null, null);
      }, wait: 4000 },
      { line: clAt('最後の交換'), say: '<b>最後の交換</b>をします。開始日を譲り、署名日を得ます。これですべての項目が合意されました。', run: function (a) {
        a.text('ng4-c-bl', '<b>もし</b> 4 月 1 日に開始するなら、金曜までに署名していただけますか？');
        a.text('ng4-c-bt', 'はい。金曜までに署名できます。');
        paint(a, CL_ALL, CL_P + 'ng4-c-sum ng4-c-bl ng4-c-bt');
        clSum(a, [2, 2, 2, 2, 2, 0]); clMood(a, 'hap', 'hap');
      }, wait: 3800 },
      { line: clAt('nibble'), say: '終盤の<b>ニブリング</b>：「…それと無料トレーニングも？」 ただ与えるのではなく、何かと結びつけます。ここでは金曜までの署名です。', run: function (a) {
        a.text('ng4-c-bt', 'あ、それと無料トレーニングも含まれますよね？');
        a.text('ng4-c-bl', '金曜までに署名していただけるので、<b>トレーニング 2 日間</b>をお付けできます。');
        paint(a, CL_ALL, CL_P + 'ng4-c-sum ng4-c-bl ng4-c-bt');
        clSum(a, [2, 2, 2, 2, 2, 2]); clMood(a, null, null);
      }, wait: 4000 },
      { line: clAt('当事者、範囲', '変更、解約'), say: '書面にします。当事者、範囲、価格、日付、そして<b>変更、解約、紛争</b>についても、皆が友好的なうちに書きます。', run: function (a) {
        paint(a, CL_ALL, CL_P + 'ng4-c-doc');
        clDoc(a, 0); clMood(a, null, null);
      }, wait: 3800 },
      { line: clAt('あいまいな言葉'), say: '<b>あいまいな言葉</b>を探します。「ASAP」「妥当な」「いくらか」。それぞれを数字か日付に置き換えます。', run: function (a) {
        paint(a, CL_ALL, CL_P + 'ng4-c-doc');
        clDoc(a, 1); clMood(a, null, null);
      }, wait: 4000 },
      { line: clAt('読み返す', '双方が同じ版に署名'), say: 'メモと照らして<b>1 行ずつ</b>読み返し、双方が<b>同じ版</b>に署名します。', run: function (a) {
        paint(a, CL_ALL, CL_P + 'ng4-c-doc');
        clDoc(a, 2); clMood(a, 'hap', 'hap');
      }, wait: 4000 },
      { line: clAt('お礼を伝え', 'うまくいっているか見直す'), say: 'お礼を伝え、キックオフを設定し、90 日後に取引を<b>見直します</b>。良いクロージングは良い関係の始まりです。', run: function (a) {
        a.text('ng4-c-bt', 'ありがとう、Lina さん。キックオフを楽しみにしています。');
        a.text('ng4-c-bl', 'ありがとうございます！ 4 月 3 日にお会いしましょう。');
        paint(a, CL_ALL, CL_P + 'ng4-c-after ng4-c-bl ng4-c-bt ng4-c-moral');
        clMood(a, 'hap', 'hap');
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'salary-negotiation': {
      facts: [
        ['ほとんどのオファーには余地がある', '多くの雇用主はカウンターオファーを想定しています。丁寧で理由のある要望によってオファーを失うことはまれです'],
        ['総報酬', '基本給、賞与、株式報酬、入社一時金、福利厚生、休暇、リモート日数、学習予算、役職のすべてに価値があります'],
        ['BATNA', '現職、別のオファー、または転職活動。強いほど落ち着いて交渉できます'],
        ['給与レンジ', '多くの企業には給与レンジがあります。基本給が上限でも、パッケージの他の部分は動くことがよくあります'],
        ['アンカリング', '理由のある調べた数字が枠組みを決めます。「もう少しどうですか？」のようなあいまいな要望は断られやすくなります']
      ],
      pitfalls: [
        'オファー全体を書面で見る前に、電話でその場で受諾する。',
        '理由なしに数字を出す、または下限が希望額より低いレンジを示す。',
        '別のオファーについて嘘をつく。発覚すると信頼を損ないます。',
        '基本給だけを交渉し、賞与、株式報酬、入社日、学習予算を見落とす。',
        '「はい」と言った後で交渉を蒸し返す。'
      ],
      uses: [
        '新しい仕事のオファー、社内昇進、新しいチームへの異動。',
        '年次の給与見直し：成果、市場データ、明確な要望を持参する。',
        'フリーランスや業務委託の単価：同じ手順で、日額、範囲、支払い条件を交渉する。'
      ],
      interview: [
        { q: '採用担当者に早い段階で希望年収を聞かれました。何と答えますか？', a: '関心を示し、その職種の給与レンジを尋ねます。さらに求められたら、下限でも満足できる調べたレンジを伝えます。あるいは、まず職務についてもっと知りたいと伝えます。' },
        { q: '基本給は固定だと言われました。交渉は終わりですか？', a: 'いいえ。入社一時金、株式報酬、賞与 %、入社日、リモート日数、役職、学習予算、早期の給与見直しについて尋ねます。' }
      ]
    },

    'vendor-negotiation': {
      facts: [
        ['TCO', '総保有コスト（total cost of ownership）：契約期間全体の初期費用、ライセンス料、毎年の値上げ、トレーニング、サポート、解約コスト'],
        ['競合見積もり', '本物の 2 つ目の選択肢は BATNA になり、正直な市場情報も得られます'],
        ['更新時の値上げ上限', '毎年の値上げの上限。囲い込まれた後のあなたを守ります'],
        ['SLA', 'サービスレベル合意（service level agreement）：測定可能な約束（稼働率、応答時間）と、未達の場合のサービスクレジット'],
        ['ロックイン', '乗り換えコストは時間とともに増えます。データエクスポートと解約条項が BATNA を保ちます']
      ],
      pitfalls: [
        '初年度の価格だけを比較し、初期費用や毎年の値上げを無視する。',
        '見返りなしに長期契約や前払いを約束する。',
        'SLA、解約、データの条項を読まずに「標準条件」を受け入れる。',
        'ベンダーを厳しく締め付けすぎて、後でサービス品質を下げられる。',
        '実際には持っていない 2 社目の見積もりについてはったりをかける。'
      ],
      uses: [
        'ソフトウェアやクラウドのサブスクリプション、アウトソーシング、IT サービス。',
        'オフィスの賃貸、設備、物流の契約。',
        '更新：選択肢が残るよう、終了日の 3–6 か月前に始める。'
      ],
      interview: [
        { q: 'ベンダーが価格を下げてくれません。ほかに何を交渉できますか？', a: '契約期間、支払い時期、更新時の値上げ上限、初期費用、トレーニング時間、サポートレベル、SLA クレジット、解約条件、データエクスポートです。' },
        { q: 'なぜ更新時の値上げ上限を求めるのですか？', a: 'ツールに依存すると乗り換えは高くつくため、更新時にはベンダーの立場が強くなります。上限を設ければ、まだ選択肢があるうちに将来の値上げを抑えられます。' }
      ]
    },

    'closing-deal': {
      facts: [
        ['クロージングのサイン', '譲歩が小さくなる、細部やタイミングについての質問、「もし」ではなく「いつ」の話になる'],
        ['テストクロージング', '準備ができているかを試す質問：「今日合意するのを妨げるものは何かありますか？」'],
        ['ニブル', '取引がまとまったように見えた後の小さな追加要求。交換条件か丁寧な断りで応じます'],
        ['正確な条件', '「ASAP」や「妥当な」といった言葉ではなく、数字、日付、名前、文書（仕様書 v3）'],
        ['法務レビュー', '大規模またはリスクの高い契約では、署名の前に資格のある弁護士に確認してもらいます']
      ],
      pitfalls: [
        '未決の項目がすべて片づく前に、急いで署名する。',
        '書面作成を相手任せにして、相手のドラフトを確認しない。',
        '後で双方が別々に解釈するあいまいな言葉。',
        '「お互いを信頼しているから」と、変更依頼、解約、紛争について書き忘れる。',
        '祝った後で、約束したことを実行しない。'
      ],
      uses: [
        '営業・顧客との契約、パートナーシップ、サービス契約。',
        '社内の合意：部門間の取り決めの後に書面で要約を残す。',
        '仕事のオファーや賃貸契約：最終文書をメモと照らして読む。'
      ],
      interview: [
        { q: '署名の直前に、相手がもう 1 つ要求してきました。どうしますか？', a: '落ち着いて対応します。丁寧に断るか、自分にとって価値のあるものと交換します（「今日署名いただけるなら／前払いなら、追加できます」）。' },
        { q: '署名の前に、合意書をどう確認しますか？', a: 'メモと照らして 1 行ずつ読み、あいまいな言葉を数字と日付に変え、変更、解約、紛争を確認し、双方が同じ版に署名することを確かめます。' }
      ]
    }
  });
})();
