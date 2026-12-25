/* Kanji Builder track: Real-world lessons (level 'pro'): station and shop signs, a client email, a kanji plan
 * for working life. Adds four views to the engine from core.js (window.TKB): signs, doc (a text with marked
 * words and callouts), tiles (a kanji set) and words (a word grid). Every step paints its full end state.
 * The station, companies, people and email are fictional. Figures are computed from fixed data and checked.
 * CSS: core.css + realworld.css (every class and id starts with tkanjibuild-). */
(function () {
  'use strict';
  var T = window.TKB, lesson = T.lesson, fail = T.fail, D = T.D, P = T.P, note = T.note, J = T.J, checkS = T.checkS;
  var S = [];

  /* ---------- extra views ---------- */
  /* signs: { items: [{ s: S, st: plate | door | exit | shop }], note } */
  T.V.signs = function (d, w) {
    if (!d.items.length || d.items.length > 4) fail(w, 'signs: 1-4 items');
    return '<div class="' + P + 'sgs">' + d.items.map(function (it, k) {
      checkS(it.s, w);
      return '<div class="' + P + 'sg ' + P + 'sg-' + (it.st || 'plate') + ' ' + P + 'pop"' + D(k * 400) + '><b>' + it.s[0] + '</b></div>';
    }).join('') + '</div><div class="' + P + 'sgs ' + P + 'sgr">' + d.items.map(function (it, k) {
      return '<div class="' + P + 'sgt ' + P + 'pop"' + D(k * 400 + 300) + '>' + J(['' + it.s[1], '', it.s[2], it.s[3]]) + '</div>';
    }).join('') + '</div>' + note(d.note, d.items.length * 400 + 500);
  };

  /* doc: { title, lines: [[[text, key]...]], keys: { key: [label, tone, text] }, on: [keys], note } */
  T.V.doc = function (d, w) {
    var on = d.on || [];
    on.forEach(function (k) { if (!d.keys[k]) fail(w, 'doc: no key ' + k); });
    return '<div class="' + P + 'dw"><div class="' + P + 'doc">' + (d.title ? '<div class="' + P + 'dt">' + d.title + '</div>' : '') +
      d.lines.map(function (ln) {
        return '<div class="' + P + 'dl">' + ln.map(function (sg) {
          if (!sg[1]) return sg[0];
          if (!d.keys[sg[1]]) fail(w, 'doc: no key ' + sg[1]);
          return '<span class="' + P + 'mk ' + d.keys[sg[1]][1] + (on.indexOf(sg[1]) >= 0 ? ' ' + P + 'on' : '') + '">' + sg[0] + '</span>';
        }).join('') + '</div>';
      }).join('') + '</div><div class="' + P + 'calls">' +
      on.map(function (k, j) {
        var c = d.keys[k];
        return '<div class="' + P + 'call ' + c[1] + ' ' + P + 'pop"' + D(300 + j * 350) + '><b>' + c[0] + '</b>' + c[2] + '</div>';
      }).join('') + '</div></div>' + note(d.note, 600 + on.length * 350);
  };

  /* tiles: { h, count: text, k: [[kanji, reading]], t, note } */
  T.V.tiles = function (d, w) {
    if (!d.k.length || d.k.length > 33) fail(w, 'tiles: 1-33 kanji');
    return '<div class="' + P + 'tth ' + (d.t || 'blue') + '"><span>' + d.h + '</span><b>' + d.count + '</b></div>' +
      '<div class="' + P + 'tiles">' + d.k.map(function (k, j) {
        if (k.length !== 2 || k[0].length !== 1) fail(w, 'tile ' + k[0]);
        return '<div class="' + P + 'tile ' + (d.t || 'blue') + ' ' + P + 'pop"' + D(j * 45) + '><b>' + k[0] + '</b><span>' + k[1] + '</span></div>';
      }).join('') + '</div>' + note(d.note, d.k.length * 45 + 300);
  };

  /* words: { items: [S], cols, t, note } */
  T.V.words = function (d, w) {
    if (!d.items.length || d.items.length > 12) fail(w, 'words: 1-12 items');
    return '<div class="' + P + 'wds" style="--n:' + (d.cols || 4) + '">' + d.items.map(function (s, k) {
      checkS(s, w);
      return '<div class="card ' + (d.t || 'blue') + ' ' + P + 'wd ' + P + 'pop"' + D(k * 90) + '>' + J(s) + '</div>';
    }).join('') + '</div>' + note(d.note, d.items.length * 90 + 300);
  };

  /* ======================= 10. Station and shop signs ======================= */
  var SIGN_KANJI = [['出', 'で'], ['口', 'ぐち'], ['入', 'いり'], ['改', 'カイ'], ['札', 'サツ'], ['乗', 'の'], ['換', 'か'], ['北', 'きた'],
    ['南', 'みなみ'], ['東', 'ひがし'], ['西', 'にし'], ['営', 'エイ'], ['業', 'ギョウ'], ['中', 'チュウ'], ['準', 'ジュン'], ['備', 'ビ'],
    ['押', 'お'], ['引', 'ひ'], ['非', 'ヒ'], ['常', 'ジョウ'], ['禁', 'キン'], ['煙', 'エン']];
  var SIGN_WORDS = '出口 入口 改札 乗り換え 北口 南口 東口 西口 営業中 準備中 押 引 非常口 禁煙';
  /* every kanji in the sign words is in the tile set, and every tile is used */
  (function () {
    var used = {}, set = {};
    SIGN_KANJI.forEach(function (k) { if (set[k[0]]) fail('kb-signs', 'duplicate ' + k[0]); set[k[0]] = 1; });
    SIGN_WORDS.replace(/[\u4e00-\u9fff]/g, function (c) { if (!set[c]) fail('kb-signs', 'missing tile ' + c); used[c] = 1; return c; });
    if (Object.keys(used).length !== SIGN_KANJI.length || SIGN_KANJI.length !== 22) fail('kb-signs', 'tile count');
  })();
  S.push(lesson({
    level: 'pro', key: 'p1', id: 'kb-signs', title: '駅の看板を読む', pillar: '移動する', file: 'kb-signs.md',
    tag: '日本での最初の週：駅や店の看板は<b>少ない漢字</b>を使い回しています。まずその22字を覚えれば、道がわかります。',
    moral: 'まず看板の22字を覚えよう：駅を通り抜けられる',
    code: [
      '# 日本での最初の週',
      '看板は少ない漢字を使い回す',
      '',
      '# 出入り',
      '出口 でぐち · 入口 いりぐち',
      '改札 かいさつ · 乗り換え のりかえ',
      '',
      '# 方角',
      '北口 南口 東口 西口：北・南・東・西の出口',
      '',
      '# 店とドア',
      '営業中 開いている · 準備中 準備している (閉まっている)',
      '押 おす · 引 ひく',
      '',
      '# 安全',
      '非常口 ひじょうぐち · 禁煙 たばこ禁止',
      '',
      '# 同僚からのメッセージ',
      '西口の改札を出たところで待っています。',
      '',
      '# 看板の漢字',
      '上の看板はすべて22字でカバーできる'
    ],
    steps: [
      { at: ['# 出入り', '出口 でぐち · 入口 いりぐち'], head: ['出口と入口', 'でぐちといりぐち', 'deguchi to iriguchi', '出口と入口'],
        say: 'バンガロール出身の新人エンジニア、プリヤが日本で初めて電車を降ります。いちばん必要な2つの看板：<b>出口</b> (でぐち) と<b>入口</b> (いりぐち)。',
        v: 'signs', d: { items: [{ s: ['出口', 'でぐち', 'deguchi', '出口'], st: 'plate' }, { s: ['入口', 'いりぐち', 'iriguchi', '入口'], st: 'plate' }],
          note: 'どちらも<b>口</b> (くち) で終わります：通り抜ける出入り口です。' } },
      { at: ['出口 でぐち · 入口 いりぐち'], head: ['出 + 口', 'で + ぐち', 'de + guchi', '出る + 出入り口'],
        say: '部品から組み立てます：<b>出</b> (でる) + <b>口</b> (くち、出入り口) = 外に出る出入り口。ここでは 口 を<b>ぐち</b>と読むことに注意。',
        v: 'build', d: { parts: [['出', '出る · で'], ['口', '出入り口 · ぐち']], result: ['出口', 'でぐち', 'deguchi', '出口'], t: 'amber',
          hook: '私たちのフック：出 は<b>山が2つ</b>重なったように見える。それを乗り越えて出口へ。' } },
      { at: ['改札 かいさつ · 乗り換え のりかえ'], head: ['改札と乗り換え', 'かいさつとのりかえ', 'kaisatsu to norikae', '改札と乗り換え'],
        say: '駅の中：<b>改札</b>はICカードをタッチするところ、<b>乗り換え</b> (乗換 とも) は乗り換えの案内です。',
        v: 'signs', d: { items: [{ s: ['改札', 'かいさつ', 'kaisatsu', '改札'], st: 'plate' }, { s: ['乗り換え', 'のりかえ', 'norikae', '乗り換え (電車を替える)'], st: 'plate' }],
          note: '乗る (のる) + 換える (かえる)：<b>乗るものを替える</b>。' } },
      { at: ['# 方角', '北口 南口 東口 西口：北・南・東・西の出口'], head: ['東西南北', 'とうざいなんぼく', 'tōzai nanboku', '4つの方角'],
        say: '大きな駅では出口を方角で呼びます。違う出口で待ち合わせると、かなり離れてしまうことも。',
        v: 'signs', d: { items: [{ s: ['北口', 'きたぐち', 'kitaguchi', '北の出口'], st: 'plate' }, { s: ['南口', 'みなみぐち', 'minamiguchi', '南の出口'], st: 'plate' },
          { s: ['東口', 'ひがしぐち', 'higashiguchi', '東の出口'], st: 'plate' }, { s: ['西口', 'にしぐち', 'nishiguchi', '西の出口'], st: 'plate' }],
          note: '東 のフック：<b>木</b> (木) の向こうから<b>太陽</b> (日) がのぼる、東。' } },
      { at: ['# 店とドア', '営業中 開いている · 準備中 準備している (閉まっている)', '押 おす · 引 ひく'], head: ['お店のドア', 'おみせのドア', 'omise no doa', '店のドア'],
        say: 'カフェのドアで：<b>営業中</b>は開いている、<b>準備中</b>は準備中で今は閉まっている。ドア自体には：<b>押</b> おす、<b>引</b> ひく。',
        v: 'signs', d: { items: [{ s: ['営業中', 'えいぎょうちゅう', 'eigyōchū', '営業中'], st: 'shop' }, { s: ['準備中', 'じゅんびちゅう', 'junbichū', '準備中 (閉まっている)'], st: 'shop' },
          { s: ['押', 'おす', 'osu', '押す'], st: 'door' }, { s: ['引', 'ひく', 'hiku', '引く'], st: 'door' }],
          note: '押 には 扌 (手) がある：手で<b>押す</b>。引 は弓を<b>引いて</b>いる形。' } },
      { at: ['# 安全', '非常口 ひじょうぐち · 禁煙 たばこ禁止'], head: ['安全のサイン', 'あんぜんのサイン', 'anzen no sain', '安全の看板'],
        say: '安全の看板が2つ：<b>非常口</b> (走る人の緑の看板) と<b>禁煙</b> (たばこを吸ってはいけない)。',
        v: 'signs', d: { items: [{ s: ['非常口', 'ひじょうぐち', 'hijōguchi', '非常口'], st: '出口' }, { s: ['禁煙', 'きんえん', 'kin’en', 'たばこ禁止'], st: 'door' }],
          note: '非常 = 緊急 (前に出会った否定が先の熟語) + 口 = 出入り口。' } },
      { at: ['# 同僚からのメッセージ', '西口の改札を出たところで待っています。'], head: ['同僚からのメッセージ', 'どうりょうからのメッセージ', 'dōryō kara no messēji', '同僚からのメッセージ'],
        say: '同僚の健太からメッセージ。看板の言葉2つで行き先がはっきりわかります：<b>西口</b>と<b>改札</b>。',
        v: 'doc', d: { title: '健太 · 8:52', keys: {
          w: ['西口 · にしぐち', 'blue', '西の出口'], g: ['改札 · かいさつ', 'amber', '改札口'], o: ['出たところ · でたところ', 'green', '出てすぐの所'] },
          on: ['w', 'g', 'o'], lines: [[['西口', 'w'], ['の'], ['改札', 'g'], ['を'], ['出たところ', 'o'], ['で待っています。']]],
          note: '「<b>西口</b>の改札を出たところで待っています。」' } },
      { at: ['# 看板の漢字', '上の看板はすべて22字でカバーできる'], head: ['サインの漢字22字', 'サインのかんじにじゅうにじ', 'sain no kanji nijūni-ji', '看板の漢字22字'],
        say: 'このレッスンの看板はすべてこの<b>22字</b>だけ。日本に来たばかりの人の最初のセットにぴったりです。',
        v: 'tiles', d: { h: '看板の漢字', count: '22字', t: 'green', k: SIGN_KANJI,
          note: '表示している読みは、<b>上の看板の言葉</b>で使われる読みです。' } }
    ]
  }));

  /* ======================= 11. A client email ======================= */
  var WORK_WORDS = [
    ['件名', 'けんめい', 'kenmei', '件名'], ['御中', 'おんちゅう', 'onchū', 'あて先 (会社)'], ['様', 'さま', 'sama', 'さん (個人)'],
    ['添付', 'てんぷ', 'tenpu', '添付'], ['確認', 'かくにん', 'kakunin', '確かめる'], ['資料', 'しりょう', 'shiryō', '書類、資料'],
    ['見積書', 'みつもりしょ', 'mitsumorisho', '見積書'], ['請求書', 'せいきゅうしょ', 'seikyūsho', '請求書'], ['納期', 'のうき', 'nōki', '納期'],
    ['会議', 'かいぎ', 'kaigi', '会議'], ['担当', 'たんとう', 'tantō', '担当者'], ['締切', 'しめきり', 'shimekiri', '締切']];
  if (WORK_WORDS.length !== 12) fail('kb-work-email', 'word count');
  var MAIL_KEYS = {
    sub: ['件名 · けんめい', 'purple', '件名'], sama: ['様 · さま', 'blue', '人の名前のあとにつける丁寧な敬称'],
    quote: ['見積書 · みつもりしょ', 'amber', '見積書 (価格の提案)'], att: ['添付 · てんぷ', 'amber', '添付：ファイルを開く'],
    due: ['納期 · のうき', 'red', '納期：3月14日'], chk: ['ご確認 · ごかくにん', 'green', '確認してください'],
    close: ['よろしくお願いいたします', 'gray', '決まった丁寧な結び']
  };
  var MAIL = [
    [['件名', 'sub'], ['：お'], ['見積書', 'quote'], ['送付のご連絡']],
    [['株式会社ソラノワ　営業部']],
    [['山川'], ['様', 'sama']],
    [['いつもお世話になっております。ハナビ工業の佐藤です。']],
    [['ご依頼いただいた'], ['見積書', 'quote'], ['を'], ['添付', 'att'], ['いたします。']],
    [['納期', 'due'], ['は3月14日です。']],
    [['ご確認', 'chk'], ['のほど、'], ['よろしくお願いいたします', 'close'], ['。']]
  ];
  var mail = function (on, extra) { return { title: '差出人：佐藤 (ハナビ工業)', keys: MAIL_KEYS, lines: MAIL, on: on, note: extra }; };
  S.push(lesson({
    level: 'pro', key: 'p2', id: 'kb-work-email', title: '取引先メールの漢字', pillar: '仕事のメール', file: 'kb-work-email.md',
    tag: 'ビジネスメールは<b>同じ漢字の言葉</b>をくり返し使います。取引先からの短いメールを読み、だれが・何を・いつまでにを取り出しましょう。',
    moral: '仕事の漢字は言葉ごと覚える：件名、添付、見積書、納期',
    code: [
      '# 取引先からのメール',
      'ビジネスメールは同じ漢字の言葉をくり返す',
      '',
      '# 宛名と件名',
      '件名 タイトル · 様 個人へ · 御中 会社へ',
      '御中 と 様 は一緒に使わない',
      '',
      '# 本文',
      '見積書 みつもりしょ · 添付 てんぷ',
      '納期 のうき',
      '',
      '# 結び',
      'ご確認のほど、よろしくお願いいたします',
      '',
      '# 仕事の言葉12',
      '件名 御中 様 添付 確認 資料 見積書 請求書 納期 会議 担当 締切',
      '',
      '# やること',
      'だれが・何を・いつまでにを見つける'
    ],
    steps: [
      { at: ['# 取引先からのメール', 'ビジネスメールは同じ漢字の言葉をくり返す'], head: ['取引先からのメール', 'とりひきさきからのメール', 'torihikisaki kara no mēru', '取引先からのメール'],
        say: 'アナは東京の架空のデザイン会社ソラノワで営業をしています。仕入れ先からメールが届きました。最初は漢字の壁のように見えます。',
        v: 'doc', d: mail([], '7行。意味を運ぶのは<b>漢字の言葉6つ</b>だけ。') },
      { at: ['# 宛名と件名', '件名 タイトル · 様 個人へ · 御中 会社へ'], head: ['件名と様', 'けんめいとさま', 'kenmei to sama', '件名と敬称'],
        say: 'まず上の部分から：<b>件名</b>はメールのタイトル、名前のあとの<b>様</b>は丁寧な敬称です。',
        v: 'doc', d: mail(['sub', 'sama']) },
      { at: ['件名 タイトル · 様 個人へ · 御中 会社へ', '御中 と 様 は一緒に使わない'], head: ['御中と様', 'おんちゅうとさま', 'onchū to sama', '会社か個人か'],
        say: '<b>御中</b>は会社や部署のあと、<b>様</b>は個人のあと。どちらか一方で、両方は使いません。',
        v: 'pairs', d: { items: [
          [['株式会社ソラノワ 御中 山川様', '', '', '会社 + 御中 + 個人 + 様'], ['株式会社ソラノワ 営業部 山川様', '', '', '会社、部署、そして個人 + 様'], '個人あて？御中 をとって<b>様</b>を残します。'],
          [['株式会社ソラノワ様', '', '', '会社 + 様 (宛名ではまれ)'], ['株式会社ソラノワ 御中', 'かぶしきがいしゃソラノワ おんちゅう', '', '会社あて'], '会社全体あて？<b>御中</b>を使います。']] } },
      { at: ['# 本文', '見積書 みつもりしょ · 添付 てんぷ'], head: ['見積書と添付', 'みつもりしょとてんぷ', 'mitsumorisho to tenpu', '見積書と添付'],
        say: '本文：依頼した<b>見積書</b>が<b>添付</b>されています。アナはファイルを開けばいいとわかります。',
        v: 'doc', d: mail(['quote', 'att'], '最後の 書 は<b>書類</b>の意味：見積書、請求書、報告書。') },
      { at: ['納期 のうき'], head: ['納期', 'のうき', 'nōki', '納期'],
        say: '<b>納期</b>は納品の期日：納 (おさめる) + 期 (期間)。ここでは3月14日、アナが計画の基準にする日です。',
        v: 'doc', d: mail(['due'], '<b>納期</b>と<b>締切</b> (しめきり) は、すぐカレンダーに入れるべき日付です。') },
      { at: ['# 結び', 'ご確認のほど、よろしくお願いいたします'], head: ['結びのことば', 'むすびのことば', 'musubi no kotoba', '結びのことば'],
        say: '結び：<b>ご確認</b>は確認のお願い、<b>よろしくお願いいたします</b>は決まった丁寧な結びです。',
        v: 'doc', d: mail(['chk', 'close'], 'この結びの文は、ほぼ<b>すべての</b>仕事のメールで見かけます。') },
      { at: ['# 仕事の言葉12', '件名 御中 様 添付 確認 資料 見積書 請求書 納期 会議 担当 締切'], head: ['仕事の言葉12', 'しごとのことば12', 'shigoto no kotoba 12', '仕事の言葉12'],
        say: 'この<b>12の言葉</b>は仕事のメールで何度も出てきます。読み方と一緒に、言葉ごと覚えましょう。',
        v: 'words', d: { cols: 4, t: 'blue', items: WORK_WORDS } },
      { at: ['# やること', 'だれが・何を・いつまでにを見つける'], head: ['だれが・何を・いつまでに', 'だれが・なにを・いつまでに', '', 'だれが・何を・いつまでに'],
        say: 'アナは必要なものをそろえました：<b>だれが</b>送ったか、<b>何を</b>するか、<b>いつまでに</b>か。返信は「ご確認いたしました」から始められます。',
        v: 'cards', d: { items: [
          { h: 'だれが', t: 'blue', big: '佐藤', n: '仕入れ先、ハナビ工業 (架空) の佐藤さん。' },
          { h: '何を', t: 'amber', big: '見積書', n: '添付の<b>見積書</b>を開いて確認する。' },
          { h: 'いつまでに', t: 'red', big: '3月14日', n: '<b>納期</b>：これに合わせて計画を立てる。' }] } }
    ]
  }));

  /* ======================= 12. A kanji plan for working life ======================= */
  var JOYO = 2136;
  var PHASES = [['日常生活：看板、食べ物、数', 300, 'green'], ['仕事とニュース', 700, 'blue'], ['リストの残り', 1136, 'purple']];
  if (PHASES.reduce(function (n, p) { return n + p[1]; }, 0) !== JOYO) fail('kb-plan', 'phase data');
  /* pace: [new per day, study days a week]; weeks to finish = ceil(JOYO / per week); settled reviews = new x 5 */
  var PACE = [[10, 5], [15, 5], [25, 5]];
  var PACE_OUT = PACE.map(function (p) { return [p[0] * p[1], Math.ceil(JOYO / (p[0] * p[1])), p[0] * 5]; });
  if (PACE_OUT.map(function (r) { return r.join('/'); }).join(',') !== '50/43/50,75/29/75,125/18/125') fail('kb-plan', 'pace data');
  var PACE_ROWS = [
    [['1日10字', 'ゆっくり'], '50', '43週', '1日50回'],
    [['1日15字', '着実'], '75', '29週', '1日75回'],
    [['1日25字', '集中'], '125', '18週', '1日125回']];
  PACE_ROWS.forEach(function (r, k) {
    var o = PACE_OUT[k];
    var has = function (t, n) { return new RegExp('(^|\\D)' + n + '(\\D|$)').test(t); };
    if (r[1] !== String(o[0]) || !has(r[2], o[1]) || !has(r[3], o[2])) fail('kb-plan', 'pace labels');
  });
  /* unknown kanji on one page of a company notice (fictional learner) */
  var UNKNOWN = [['4週目', 24], ['12週目', 13], ['24週目', 5]];
  if (UNKNOWN.some(function (u, k) { return k && u[1] >= UNKNOWN[k - 1][1]; })) fail('kb-plan', 'unknown data');
  var UNKNOWN_LBL = ['読めない字 24', '読めない字 13', '読めない字 5'];
  UNKNOWN_LBL.forEach(function (l, k) { if (l.replace(/\D/g, '') !== String(UNKNOWN[k][1])) fail('kb-plan', 'unknown labels'); });
  var PHASE_LBL = ['300字', '700字', '1,136字'];
  PHASE_LBL.forEach(function (l, k) { if (l.replace(/\D/g, '') !== String(PHASES[k][1])) fail('kb-plan', 'phase labels'); });
  S.push(lesson({
    level: 'pro', key: 'p3', id: 'kb-plan', title: '仕事のための漢字計画', pillar: '計画', file: 'kb-plan.md',
    tag: '大阪に引っ越すソフトウェアテスターのレオが漢字の計画を立てます：<b>目標</b>、<b>順番</b>、<b>ペース</b>、そして<b>進み具合の測り方</b>。',
    moral: '続けられる一定のペースは、やめてしまう速いペースに勝つ',
    code: [
      '# 目標',
      '常用漢字：日常の文章のための2,136字 (2010年のリスト)',
      'JLPTに公式の漢字リストはない：公式サイトで確認',
      '',
      '# 順番を決める',
      'まず日常生活、次に仕事、めずらしい漢字は最後',
      '',
      '# ペース',
      '1日15字、週5日',
      '2,136 ÷ 週75字 ≈ 29週',
      '',
      '# 自分の仕事の言葉',
      '不具合 仕様 対応 修正',
      '',
      '# 仕事での入力',
      '入力候補から正しい漢字を選ぶ',
      '',
      '# 測る',
      '本物の文書1ページで読めない漢字を数える'
    ],
    steps: [
      { at: ['# 目標', '常用漢字：日常の文章のための2,136字 (2010年のリスト)', 'JLPTに公式の漢字リストはない：公式サイトで確認'], head: ['常用漢字', 'じょうようかんじ', 'jōyō kanji', '日常で使う漢字'],
        say: '公式の<b>常用漢字</b>表は2010年に最後に改定され、日常の文章のための<b>2,136</b>字があります。長期目標にちょうどよい数です。',
        v: 'cards', d: { items: [
          { h: '常用漢字 · 2010', t: 'purple', big: '2,136', n: '<b>日常</b>の文章のための公式リスト：新聞、お知らせ、書類。' },
          { h: 'JLPT', t: 'amber', big: 'リストなし', n: 'JLPTには<b>公式の漢字リストはありません</b>。何が出題されるかはJLPT公式サイトで確認しましょう。' },
          { h: 'レオの目標', t: 'green', big: '仕事', n: '<b>大阪</b>で仕事のメールやお知らせを辞書なしで読む。' }] } },
      { at: ['# 順番を決める', 'まず日常生活、次に仕事、めずらしい漢字は最後'], head: ['順番を決める', 'じゅんばんをきめる', 'junban o kimeru', '順番を決める'],
        say: '速さより順番が大切。レオは2,136字を3つの段階に分けます：まず<b>日常生活</b>、次に<b>仕事</b>、そして残り。',
        v: 'bars', d: { max: 1200, items: PHASES.map(function (p, k) { return [p[0], p[1], p[2], PHASE_LBL[k]]; }),
          note: '第1段階は<b>初日から</b>役に立つ：看板、メニュー、駅。' } },
      { at: ['# ペース', '1日15字、週5日', '2,136 ÷ 週75字 ≈ 29週'], head: ['ペースを選ぶ', 'ペースをえらぶ', 'pēsu o erabu', 'ペースを選ぶ'],
        say: '週5日勉強する3つのペース。速いほど早く終わりますが、<b>復習の量</b>も増えます。レオは<b>1日15字</b>を選びます。',
        v: 'rows', d: { cols: ['新しい漢字', '1週間', '終わるまで', '落ち着いた復習'], ct: ['blue', 'gray', 'green', 'amber'], w: '1.2fr 1fr 1fr 1.2fr', on: 1, rows: PACE_ROWS,
          note: '落ち着いた復習 = 1日の新出 × 各5回 (間隔反復のレッスンより)。' } },
      { at: ['1日15字、週5日'], head: ['一週間の予定', 'いっしゅうかんのよてい', 'isshūkan no yotei', '1週間の予定'],
        say: 'フルタイムの仕事に合う1週間：平日は短い時間、追いつく日を1日、そして<b>本物を読む</b>日を1日。',
        v: 'rows', d: { cols: ['曜日', '何を', '時間'], ct: ['purple', 'blue', 'gray'], w: '1fr 2.4fr 0.8fr', rows: [
          ['月〜金', 'まず復習、そしてフックつきで新しい15字', '25分'],
          ['土曜日', 'たまった復習に追いつく、新しい漢字はなし', '30分'],
          ['日曜日', '本物を1ページ読む：お知らせ、メニュー、ニュース記事', '20分']],
          note: '電車の通勤時間は復習にぴったりです。' } },
      { at: ['# 自分の仕事の言葉', '不具合 仕様 対応 修正'], head: ['仕事の言葉を先に', 'しごとのことばをさきに', 'shigoto no kotoba o saki ni', '自分の仕事の言葉を先に'],
        say: 'レオは<b>自分の仕事</b>の漢字を前に回します。テスターはこの4つの言葉をバグ報告で毎日見ます。',
        v: 'words', d: { cols: 4, t: 'purple', items: [
          ['不具合', 'ふぐあい', 'fuguai', '不具合、バグ'], ['仕様', 'しよう', 'shiyō', '仕様'],
          ['対応', 'たいおう', 'taiō', '対処、対応'], ['修正', 'しゅうせい', 'shūsei', '修正、直すこと']],
          note: '不具合 は<b>否定が先</b>のパターン：不 (ない) + 具合 (調子)。' } },
      { at: ['# 仕事での入力', '入力候補から正しい漢字を選ぶ'], head: ['入力で選ぶ', 'にゅうりょくでえらぶ', 'nyūryoku de erabu', '入力で選ぶ'],
        say: '仕事ではたいてい<b>入力</b>します。きかん と打つと入力システムがいくつも候補を出すので、正しいものを<b>見分ける</b>必要があります。',
        v: 'cards', d: { cols: 4, on: 0, items: [
          { h: 'きかん ①', t: 'green', big: '期間', n: '<b>期間</b>：契約期間 (契約の期間)' },
          { h: 'きかん ②', t: 'gray', big: '機関', n: '組織、エンジン' },
          { h: 'きかん ③', t: 'gray', big: '気管', n: '気管' },
          { h: 'きかん ④', t: 'gray', big: '帰還', n: '帰ってくること' }],
          note: '仕事では、手で書くことより、見分けて読むことのほうが大切です。' } },
      { at: ['# 測る', '本物の文書1ページで読めない漢字を数える'], head: ['進み具合を測る', 'すすみぐあいをはかる', 'susumi guai o hakaru', '進み具合を測る'],
        say: '数週間ごとに、レオは本物の社内のお知らせを1ページとり、<b>読めない</b>漢字を数えます。続けるほど数は減っていきます。',
        v: 'bars', d: { max: 30, items: UNKNOWN.map(function (u, k) { return [u[0], u[1], k === 2 ? 'green' : 'amber', UNKNOWN_LBL[k]]; }),
          note: '<b>仕事で使える</b>読む力を測るには、どんなテストの点よりも本物の1ページ。' } },
      { at: ['# ペース', '1日15字、週5日'], head: ['続けること', 'つづけること', 'tsuzukeru koto', '続けること'],
        say: '計画は忙しい週を<b>乗り切れて</b>こそ意味があります。いちばん調子のよい週ではなく、最悪の週でも続けられるペースを選びましょう。',
        v: 'cards', d: { items: [
          { h: '順番', t: 'green', big: '生活 → 仕事', n: '<b>今週見る</b>漢字を先に。' },
          { h: 'ペース', t: 'blue', big: '1日15字', n: '全リストまで29週、週末は軽めに。' },
          { h: '測る', t: 'amber', big: '1ページ', n: '毎月、本物の1ページで読めない漢字を数える。' }] } }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'kb-signs': {
      facts: [['出口 · 入口', 'でぐち 出口 · いりぐち 入口'], ['改札 (かいさつ)', '改札口'], ['乗り換え (のりかえ)', '乗り換え、電車を替える'],
        ['営業中 · 準備中', '開いている · 準備中 (閉まっている)'], ['非常口 (ひじょうぐち)', '非常口：走る人の緑の看板']],
      pitfalls: ['出口を決めずに「駅で」と待ち合わせる：北口 と 南口 は遠いことがある。', '準備中 を「もうすぐ開くからどうぞ」と読む：まだ開いていないという意味。'],
      uses: ['日本での最初の数日、正しい出口と乗り換えを見つける。', '店が開いているか、ドアをどちらに開けるかがわかる。'],
      interview: [{ q: '同僚が「東口の改札で」と言いました。どこへ行く？', a: '駅の東口 (東口) にある改札 (改札) へ。' }]
    },
    'kb-work-email': {
      facts: [['件名 (けんめい)', '件名 (タイトル)'], ['御中 / 様', '会社や部署へ / 個人へ。両方は使わない'],
        ['見積書 · 請求書', '見積書 · 請求書'], ['納期 · 締切', '納品の期日 · しめきり']],
      pitfalls: ['1つの宛名に 御中 と 様 を一緒に書く。', '丁寧な言い回しの中にある 納期 を見落とす。'],
      uses: ['仕入れ先や取引先のメールをすばやく読んで対応する。', '自分のメールで正しい宛名を書く。'],
      interview: [{ q: 'メールに「見積書を添付いたします。納期は3月14日です。」とあります。どうしますか？', a: '添付の見積書を開いて確認し、3月14日を納期としてメモします。' }]
    },
    'kb-plan': {
      facts: [['常用漢字 (じょうようかんじ)', '日常の文章のための2,136字。2010年に改定'], ['JLPT', '公式の漢字リストはない。公式サイトで確認'],
        ['ペースの例', '1日15字 × 5日 = 週75字 → 2,136字に29週'], ['入力', '仕事ではたいてい入力候補から漢字を見分けて選ぶ']],
      pitfalls: ['1日30字から始めて5週目にやめてしまう。', '自分の看板や画面の漢字より先に、めずらしい漢字を覚える。'],
      uses: ['フルタイムの仕事に合わせて漢字の勉強を計画する。', '仕事の言葉 (不具合、仕様) を列の前に回す。'],
      interview: [{ q: '1日15字、週5日で常用漢字2,136字を終えるにはどれくらい？', a: '15 × 5 = 週75字。2,136 ÷ 75 = 28.5 なので約29週、それに1日約75回の復習。' }]
    }
  });
})();
