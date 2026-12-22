/* Mindfulness & Wellbeing track — Advanced lessons (level 'adv'): building resilience, digital wellbeing,
 * recognising burnout (and when to get help).
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates, looked up by text with `at(...)` (throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest), so a
 * deep link or fast-forward lands on the same picture as live playback.
 * General education, not medical advice. People are simple schematic SVG figures; all names are fictional.
 * CSS: advanced.css (every class and id prefixed wb3-). */
(function () {
  'use strict';
  var I = LL.item;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 404, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var hm = function (min) { return Math.floor(min / 60) + 'h ' + (min % 60 < 10 ? '0' : '') + (min % 60) + 'm'; };

  /* note line lookup: at('text a', 'text b') -> index (or array of indexes) of the first line containing each text */
  var finder = function (name, lines) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error(name + ': note line not found: ' + arguments[k]);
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
  var FIG = '<svg class="wb3-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="wb3-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<circle class="wb3-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="wb3-eye" cx="27" cy="18.5" r="1.8"/><circle class="wb3-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="wb3-mo wb3-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="wb3-mo wb3-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="wb3-mo wb3-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b>' + (role ? '<small>' + role + '</small>' : ''), { w: 64, cls: 'wb3-fig ' + (cls || 'gray') + ' hidden' });
  };
  var mood = function (a, id, m) { a.rm(id, 'wb3-hap wb3-sad'); if (m) a.add(id, 'wb3-' + m); };
  /* speech bubble above the person, tail pointing down-left */
  var bub = function (id, cls) { return I(id, 16, 170, '', { w: 214, cls: 'wb3-bub ' + (cls || 'gray') + ' hidden' }); };
  /* header strip at the top-left (the top-right corner stays clear for the player badge) */
  var strip = function (id, cls) { return I(id, 30, 16, '', { w: 560, cls: 'wb3-strip ' + (cls || 'blue') + ' hidden' }); };
  var head = function (a, id, title, sub) { a.text(id, '<b>' + title + '</b>' + (sub ? '<span>' + sub + '</span>' : '')); };

  /* the two content slots on the right: upper (y 66) and lower (y 240) */
  var UX = 258, UW = 522, UY = 66, LY = 240;

  /* column chart: values 0..10, one column per label; columns are ids pre+k */
  var cols = function (pre, labels, vals, toneOf) {
    return '<div class="wb3-cols-ch">' + vals.map(function (v, k) {
      return '<div class="wb3-cc ' + toneOf(v) + '" id="' + pre + k + '"><i style="height:' + (v * 10) + '%"><b>' + v + '</b></i><em>' + labels[k] + '</em></div>';
    }).join('') + '</div>';
  };
  var showCols = function (a, pre, n, upto) { range(n).forEach(function (k) { if (k < upto) a.show(pre + k); else a.hide(pre + k); }); };
  var eTone = function (v) { return v >= 6 ? 'green' : v >= 4 ? 'amber' : 'red'; };

  var S = [];

  /* ======================= 1. Building resilience ======================= */
  var rsCode = [
    '# レジリエンスとは',
    '- 曲がっても回復すること（決して折れないことではない）',
    '- 練習できるスキル（生まれつきの性質ではない）',
    '- 落ち込みを感じるのは普通のこと',
    '',
    '# 挫折のあとで',
    '1. 気づいて名前をつける：「これはつらい」',
    '2. 仕分ける：コントロールできること、影響を与えられること、コントロールできないこと',
    '3. 思考の罠をチェック（CBT より）',
    '4. 小さな次の一歩を 1 つ踏み出す',
    '',
    '# 思考の罠',
    '- 全か無か思考：「すべて失敗した」',
    '- 破局的思考：「もう二度とリーダーは務まらない」',
    '- 問いかける：友人なら何と声をかける？',
    '',
    '# レジリエンスの貯金',
    '- つながり：話せる人がいる',
    '- 休息：睡眠、休憩、本当の休み',
    '- 意味：仕事が自分にとって大切な理由',
    '- スキル：落ち着いた呼吸、問題解決',
    '',
    '# 耐えるのではなく、回復する',
    '- ストレス + 回復 → 成長',
    '- 回復のないストレス → 消耗',
    '',
    '# 一人で抱え込まない',
    '- 早めに人を頼る。それは強さ',
    '- 落ち込みが 2 週間以上続く？ 医師に相談を',
    '',
    '（一般的な教育情報であり、医学的助言ではありません）'
  ];
  var rsAt = finder('resilience', rsCode);
  /* Lena's self-rated energy (0-10) week by week after the setback: a dip, then recovery */
  var RS_WK = ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'W8'];
  var RS_E = [7, 3, 3, 4, 5, 5, 6, 7];
  (function () {
    if (RS_E.length !== RS_WK.length) throw new Error('resilience: data');
    var low = Math.min.apply(null, RS_E);
    if (low !== 3 || RS_E[RS_E.length - 1] < RS_E[0]) throw new Error('resilience: data');
    for (var k = 3; k < RS_E.length; k++) if (RS_E[k] < RS_E[k - 1]) throw new Error('resilience: recovery data');
  })();
  var RS_LOW = Math.min.apply(null, RS_E);
  var RS_CTL = [
    ['コントロールできること', 'green', ['今週の自分の努力', 'チームへの話し方']],
    ['影響を与えられること', 'blue', ['次のクライアント向けピッチ', 'チームの士気']],
    ['コントロールできないこと', 'gray', ['クライアントの予算削減', 'すでに下された決定']]
  ];
  var RS_BANK = [
    ['つながり', 'メンターの Sam とコーヒー', 'blue'],
    ['休息', '週末まるごとオフライン', 'purple'],
    ['意味', 'テストユーザーがプロトタイプを気に入ってくれた', 'amber'],
    ['スキル', '難しい話の前にゆっくり呼吸する', 'green']
  ];
  var RS_ALL = ['r1-hd', 'r1-set', 'r1-def', 'r1-ch', 'r1-name', 'r1-ctl', 'r1-trap', 'r1-step', 'r1-bank', 'r1-rec', 'r1-help',
    'r1-lena', 'r1-bl', 'r1-moral'];
  var rsCh = function (a, n) { showCols(a, 'r1-c', RS_E.length, n); };
  S.push({
    level: 'adv', id: 'resilience', title: 'レジリエンスを高める', pillar: 'レジリエンス', file: 'resilience.md',
    tag: 'レジリエンスとは、決して折れないことではなく<b>曲がっても回復すること</b>です。スキル、支えの貯金、そして回復の時間から成り立ちます。',
    code: rsCode.join('\n'),
    html: strip('r1-hd', 'green') +
      I('r1-set', UX, UY, '<div class="hd">挫折</div>' +
        '<div class="wb3-li">ShopCo が、Lena のチームが <b>6 か月</b>かけて作ったアプリを中止しました。</div>' +
        '<div class="wb3-li">チームは動揺しています。Lena は皆の期待を裏切ったと感じています。</div>', { w: UW, cls: 'card amber hidden' }) +
      I('r1-def', UX, LY, '<div class="wb3-two">' +
        '<div class="wb3-col red"><b>✗ 落ち込みを決して感じない</b><small>平気なふりをして突き進む</small></div>' +
        '<div class="wb3-col green"><b>✓ 曲がって、回復する</b><small>感じて、立ち直り、何かを学ぶ</small></div></div>',
        { w: UW, cls: 'hidden' }) +
      I('r1-ch', UX, LY, '<div class="hd">Lena のエネルギー · 自己評価 0–10 · 週ごと</div>' +
        cols('r1-c', RS_WK, RS_E, eTone), { w: UW, cls: 'card gray hidden' }) +
      I('r1-name', UX, UY, '<div class="hd">ステップ 1 · 気づいて名前をつける</div>' +
        '<div class="wb3-li">「これはつらい。がっかりしているし、そう感じるのは当然だ」</div>' +
        '<div class="wb3-li wb3-mut">気持ちを言葉にすると、扱いやすくなることがよくあります。</div>', { w: UW, cls: 'card blue hidden' }) +
      I('r1-ctl', UX, UY, '<div class="hd">ステップ 2 · 手の届く範囲を仕分ける</div><div class="wb3-three">' + RS_CTL.map(function (c) {
        return '<div class="wb3-col ' + c[1] + '"><b>' + c[0] + '</b>' + c[2].map(function (x) { return '<small>' + x + '</small>'; }).join('') + '</div>';
      }).join('') + '</div>', { w: UW, cls: 'card gray hidden' }) +
      I('r1-trap', UX, UY, '<div class="hd">ステップ 3 · 思考の罠をチェック</div>' +
        '<div class="wb3-say red"><b>✗</b> 「すべて失敗した。もう二度とプロジェクトを率いることはできない」<small>全か無か思考 · 破局的思考</small></div>' +
        '<div class="wb3-say green"><b>✓</b> 「このプロジェクトは終わった。学んだことは次のピッチに生かせる」<small>友人にかける言葉</small></div>',
        { w: UW, cls: 'card purple hidden' }) +
      I('r1-step', UX, UY, '<div class="hd">ステップ 4 · 小さな次の一歩</div>' +
        '<div class="wb3-fld"><i>今日</i><b>チームで 20 分の振り返り</b></div>' +
        '<div class="wb3-fld"><i>木曜日</i><b>メンターの Sam とコーヒー</b></div>' +
        '<div class="wb3-fld"><i>来週</i><b>プロトタイプを新しいピッチで再利用</b></div>', { w: UW, cls: 'card green hidden' }) +
      I('r1-bank', UX, UY, '<div class="hd">Lena のレジリエンスの貯金 · 何で満たされるか</div><div class="wb3-four">' + RS_BANK.map(function (b) {
        return '<div class="wb3-tile ' + b[2] + '"><b>' + b[0] + '</b><small>' + b[1] + '</small></div>';
      }).join('') + '</div>', { w: UW, cls: 'card gray hidden' }) +
      I('r1-rec', UX, UY, '<div class="hd">耐えるのではなく、回復する</div>' +
        '<div class="wb3-flow green"><span>ストレス</span><i>→</i><span>回復</span><i>→</i><span>成長</span></div>' +
        '<div class="wb3-flow red"><span>ストレス</span><i>→</i><span>ストレス</span><i>→</i><span>ストレス</span><i>→</i><span>消耗</span></div>',
        { w: UW, cls: 'card gray hidden' }) +
      I('r1-help', UX, UY, '<div class="hd">一人で抱え込まない</div>' +
        '<div class="wb3-li">信頼できる人に話しましょう：友人、メンター、上司など。</div>' +
        '<div class="wb3-li wb3-warn">落ち込みや絶望感が <b>2 週間以上</b>続く、または日常生活がつらい？ 医師やカウンセラーに相談しましょう。</div>',
        { w: UW, cls: 'card purple hidden' }) +
      fig('r1-lena', 78, 272, 'Lena', 'プロダクトリード', 'green') +
      bub('r1-bl', 'green') +
      moral('r1-moral', '曲がって、回復して、貯金を満たす：周りの人と一緒に'),
    steps: [
      { line: rsAt('# レジリエンスとは', '- 曲がっても回復', '- 練習できる'), say: 'Lena に大きな挫折が訪れます。<b>レジリエンス</b>とは、何も感じないことではありません。曲がって、それから<b>回復する</b>ことです。', run: function (a) {
        head(a, 'r1-hd', 'レジリエンスを高める', '曲がって、回復する');
        a.text('r1-bl', '「6 か月の仕事が…中止なんて」');
        paint(a, RS_ALL, 'r1-hd r1-set r1-def r1-lena r1-bl');
        mood(a, 'r1-lena', 'sad');
      }, wait: 4000 },
      { line: rsAt('- 落ち込みを感じる'), say: '彼女のエネルギーが落ち込みます： ' + RS_E[0] + ' → <b>' + RS_LOW + '</b>。この落ち込みは弱さではなく、普通の反応です。', run: function (a) {
        head(a, 'r1-hd', '落ち込みは普通のこと', 'ストレスも物語の一部');
        paint(a, RS_ALL, 'r1-hd r1-set r1-ch r1-lena');
        mood(a, 'r1-lena', 'sad');
        rsCh(a, 1);
        a.later(500, function () { rsCh(a, 2); });
        a.later(1000, function () { rsCh(a, 3); });
      }, wait: 3800 },
      { line: rsAt('1. 気づいて名前をつける'), say: 'ステップ 1：自分の気持ちを押しのけずに、やさしく<b>気づいて名前をつけます</b>。', run: function (a) {
        head(a, 'r1-hd', '挫折のあとで', 'ステップ 1/4');
        a.text('r1-bl', '「これはつらい。<b>がっかりしている</b>し、そう感じるのは当然だ」');
        paint(a, RS_ALL, 'r1-hd r1-name r1-ch r1-lena r1-bl');
        mood(a, 'r1-lena', 'sad');
        rsCh(a, 3);
      }, wait: 3800 },
      { line: rsAt('2. 仕分ける：'), say: 'ステップ 2：コントロールできること、影響を与えられること、できないことを<b>仕分けます</b>。エネルギーは役立つところに注ぎます。', run: function (a) {
        head(a, 'r1-hd', '挫折のあとで', 'ステップ 2/4');
        paint(a, RS_ALL, 'r1-hd r1-ctl r1-ch r1-lena');
        mood(a, 'r1-lena', null);
        rsCh(a, 4);
      }, wait: 4200 },
      { line: rsAt('3. 思考の罠をチェック', '- 全か無か', '- 破局的思考', '- 問いかける：'), say: 'ステップ 3：2 つの<b>思考の罠</b>に気づき、友人ならどう声をかけるかを考えます。', run: function (a) {
        head(a, 'r1-hd', '挫折のあとで', 'ステップ 3/4 · 思考の罠');
        paint(a, RS_ALL, 'r1-hd r1-trap r1-ch r1-lena');
        mood(a, 'r1-lena', null);
        rsCh(a, 4);
      }, wait: 4400 },
      { line: rsAt('4. 小さな次の一歩'), say: 'ステップ 4：<b>小さな次の一歩を 1 つ</b>。小さくても行動することで、コントロールできている感覚が戻ってきます。', run: function (a) {
        head(a, 'r1-hd', '挫折のあとで', 'ステップ 4/4');
        a.text('r1-bl', '「今日は短い振り返りだけ。それだけでいい」');
        paint(a, RS_ALL, 'r1-hd r1-step r1-ch r1-lena r1-bl');
        mood(a, 'r1-lena', null);
        rsCh(a, 5);
      }, wait: 3800 },
      { line: rsAt('# レジリエンスの貯金', '- つながり：', '- 休息：', '- 意味：', '- スキル：'), say: '彼女は<b>レジリエンスの貯金</b>を満たします：つながり、休息、意味、そして対処のスキル。', run: function (a) {
        head(a, 'r1-hd', 'レジリエンスの貯金', '次の嵐の前に積み立てる');
        paint(a, RS_ALL, 'r1-hd r1-bank r1-ch r1-lena');
        mood(a, 'r1-lena', 'hap');
        rsCh(a, 6);
      }, wait: 4200 },
      { line: rsAt('# 耐えるのではなく、回復する', '- ストレス + 回復', '- 回復のないストレス'), say: 'ストレスに<b>回復</b>が伴えば強くなり、回復のないストレスは心身をすり減らします。第 ' + RS_WK.length + ' 週には、エネルギーが元の水準に戻ります： ' + RS_E[RS_E.length - 1] + '.', run: function (a) {
        head(a, 'r1-hd', '耐えるのではなく、回復する', 'トレーニングと同じ：負荷、そして休息');
        paint(a, RS_ALL, 'r1-hd r1-rec r1-ch r1-lena');
        mood(a, 'r1-lena', 'hap');
        rsCh(a, 6);
        a.later(500, function () { rsCh(a, 7); });
        a.later(1000, function () { rsCh(a, 8); });
      }, wait: 4400 },
      { line: rsAt('# 一人で抱え込まない', '- 早めに人を頼る', '- 落ち込みが'), say: 'レジリエンスには周りの人も含まれます。落ち込みが <b>2 週間以上</b>続くなら、医師やカウンセラーに相談しましょう。', run: function (a) {
        head(a, 'r1-hd', '一人で抱え込まない', '助けを求めることもレジリエンスの一部');
        a.text('r1-bl', '「聞いてくれてありがとう、Sam」');
        paint(a, RS_ALL, 'r1-hd r1-help r1-ch r1-lena r1-bl r1-moral');
        mood(a, 'r1-lena', 'hap');
        rsCh(a, 8);
      }, wait: 4400 }
    ]
  });

  /* ======================= 2. Digital wellbeing ======================= */
  var dwCode = [
    '# 注意力には限りがある',
    '- 多くのアプリは、あなたを引き戻すように設計されている',
    '- バッジ、終わりのないフィード、自動再生',
    '',
    '# まず見る。判断はしない',
    '- スクリーンタイムのレポートを確認する',
    '- どの使い方が役立つ？ どれが消耗させる？',
    '',
    '# 切り替えのコスト',
    '- ちょっとした確認のたびに集中が途切れる',
    '- 集中に戻るには余分に数分かかる',
    '',
    '# 環境をデザインする',
    '- 不要な通知をオフにする',
    '- メッセージはまとめて：1 日数回の決まった時間に',
    '- スマホを視界の外に置いて集中する',
    '',
    '# 睡眠を守る',
    '- 寝る前の 30–60 分は画面を見ない',
    '- スマホは寝室の外で充電する',
    '',
    '# 仕事での境界線',
    '- 「オフ」の時間を合意し、周りに見せる',
    '- ステータスメッセージと予約送信を使う',
    '',
    '# 厳しくではなく、やさしく',
    '- 習慣は置き換える。ただ消すだけにしない',
    '- 1 つの変化を 1 週間試し、振り返る'
  ];
  var dwAt = finder('digital-wellbeing', dwCode);
  /* Kenji's daily screen time by use, in minutes: before and after one week; help / drain / mixed */
  var DW_USE = [
    ['メッセージ', 70, 60, 'help'],
    ['地図・ツール', 25, 25, 'help'],
    ['SNS フィード', 110, 35, 'drain'],
    ['ニュース', 60, 20, 'drain'],
    ['動画', 55, 50, 'mixed']
  ];
  var DW_B = sum(DW_USE.map(function (u) { return u[1]; })), DW_A = sum(DW_USE.map(function (u) { return u[2]; }));
  if (DW_B !== 320 || DW_A !== 190) throw new Error('digital-wellbeing: usage data');
  var DW_TONE = { help: 'green', drain: 'red', mixed: 'amber' };
  var DW_MAX = Math.max.apply(null, DW_USE.map(function (u) { return u[1]; }));
  /* notifications per day: before -> after (kept / mentions only / batched / off) */
  var DW_NT = [
    ['通話・家族', 6, 6, '維持'],
    ['カレンダーのリマインダー', 6, 6, '維持'],
    ['仕事のチャット', 40, 10, 'メンションのみ'],
    ['メール', 30, 0, 'まとめて受信'],
    ['SNS・ニュース', 58, 0, 'オフ']
  ];
  var DW_NB = sum(DW_NT.map(function (n) { return n[1]; })), DW_NA = sum(DW_NT.map(function (n) { return n[2]; }));
  if (DW_NB !== 140 || DW_NA !== 22) throw new Error('digital-wellbeing: notification data');
  /* a 2-hour focus block with quick checks (an illustration: real refocus time varies) */
  var DW_BLOCK = 120, DW_CHECKS = 12, DW_CHECK_MIN = 1, DW_BACK_MIN = 3;
  var DW_LOST = DW_CHECKS * (DW_CHECK_MIN + DW_BACK_MIN);
  if (DW_LOST !== 48 || DW_LOST >= DW_BLOCK) throw new Error('digital-wellbeing: focus data');
  var DW_PICK = [96, 41];
  var DW_BATCH = ['10:00', '13:30', '16:30'];
  var DW_ALL = ['d2-hd', 'd2-hook', 'd2-use', 'd2-sw', 'd2-nt', 'd2-bat', 'd2-slp', 'd2-wk', 'd2-res', 'd2-ken', 'd2-ph', 'd2-bk', 'd2-moral'];
  var dwPhone = function (a, n, t) { a.text('d2-pb', String(n)); tone(a, 'd2-ph', t); };
  var dwTone = function (a, on) { DW_USE.forEach(function (u, k) { tone(a, 'd2-u' + k, on ? DW_TONE[u[3]] : 'gray'); }); };
  S.push({
    level: 'adv', id: 'digital-wellbeing', title: 'デジタルウェルビーイング', pillar: 'アテンション', file: 'digital-wellbeing.md',
    tag: 'スクリーンタイムを判断せずに見つめ、そのうえで<b>環境をデザイン</b>して、スマホに使われるのではなく、スマホを役立てましょう。',
    code: dwCode.join('\n'),
    html: strip('d2-hd', 'blue') +
      I('d2-hook', UX, UY, '<div class="hd">引き戻すように作られている</div>' +
        '<div class="wb3-row"><span class="chip red">赤いバッジ</span><span class="chip amber">終わりのないフィード</span><span class="chip purple">自動再生</span><span class="chip blue">引っ張って更新</span></div>' +
        '<div class="wb3-li">Kenji は 1 日に <b>' + DW_PICK[0] + '</b> 回スマホを手に取り、<b>' + DW_NB + '</b> 件の通知を受け取ります。</div>' +
        '<div class="wb3-li wb3-mut">これは意志の弱さではありません。多くはデザインによるものです。</div>', { w: UW, cls: 'card red hidden' }) +
      I('d2-use', UX, UY, '<div class="hd">スクリーンタイム · ふつうの平日</div>' + DW_USE.map(function (u, k) {
        return '<div class="wb3-hb gray" id="d2-u' + k + '"><span>' + u[0] + '</span><span class="wb3-trk"><i style="width:' + Math.round(100 * u[1] / DW_MAX) + '%"></i></span><b>' + u[1] + ' min</b>' +
          '<em>' + u[3] + '</em></div>';
      }).join('') + '<div class="wb3-tot">合計 <b>' + hm(DW_B) + '</b></div>', { w: UW, cls: 'card gray hidden' }) +
      I('d2-sw', UX, UY, '<div class="hd">2 時間の集中ブロック · ' + DW_CHECKS + ' 回の「ちょっとした」確認</div>' +
        '<div class="wb3-blk">' + range(DW_CHECKS).map(function (k) {
          return '<i style="left:' + (100 * (k + 0.5) / DW_CHECKS).toFixed(1) + '%"></i>';
        }).join('') + '</div>' +
        '<div class="wb3-fld"><i>確認</i><b>' + DW_CHECKS + ' × ' + DW_CHECK_MIN + ' min = ' + (DW_CHECKS * DW_CHECK_MIN) + ' min</b></div>' +
        '<div class="wb3-fld"><i>集中に戻る</i><b>' + DW_CHECKS + ' × ' + DW_BACK_MIN + ' min = ' + (DW_CHECKS * DW_BACK_MIN) + ' min</b></div>' +
        '<div class="wb3-fld wb3-hi"><i>失われた集中</i><b>' + DW_LOST + ' / ' + DW_BLOCK + ' min</b></div>' +
        '<div class="wb3-note">あくまで例です。実際に集中を取り戻す時間は人や作業によって異なります。</div>', { w: UW, cls: 'card amber hidden' }) +
      I('d2-nt', UX, UY, '<div class="hd">1 日の通知 · 変更前 → 変更後</div>' + DW_NT.map(function (n) {
        return '<div class="wb3-nt ' + (n[2] === 0 ? 'red' : n[2] < n[1] ? 'amber' : 'green') + '"><span>' + n[0] + '</span><b>' + n[1] + ' → ' + n[2] + '</b><em>' + n[3] + '</em></div>';
      }).join('') + '<div class="wb3-tot">合計 <b>' + DW_NB + ' → ' + DW_NA + '</b></div>', { w: UW, cls: 'card blue hidden' }) +
      I('d2-bat', UX, UY, '<div class="hd">まとめて処理し、距離を置く</div>' +
        '<div class="wb3-row">' + DW_BATCH.map(function (t) { return '<span class="chip blue big">✉ ' + t + '</span>'; }).join('') + '</div>' +
        '<div class="wb3-li">メッセージとメールは <b>' + DW_BATCH.length + ' 回の決まった時間</b>にまとめ、一日中は見ません。</div>' +
        '<div class="wb3-li">集中ブロック中：スマホは引き出しへ。できれば別の部屋に。</div>', { w: UW, cls: 'card green hidden' }) +
      I('d2-slp', UX, UY, '<div class="hd">睡眠を守る · 夜の過ごし方</div>' +
        '<div class="wb3-eve"><span class="gray">20:00<small>夕食</small></span><span class="purple">21:30<small>画面オフ</small></span><span class="blue">21:30–22:30<small>読書 · ストレッチ · 会話</small></span><span class="green">22:30<small>就寝</small></span></div>' +
        '<div class="wb3-li">充電器は廊下に置き、安い目覚まし時計で起きます。</div>', { w: UW, cls: 'card purple hidden' }) +
      I('d2-wk', UX, UY, '<div class="hd">仕事での境界線</div>' +
        '<div class="wb3-status"><i></i><b>Kenji · 19:00 以降はオフ</b><span>9:00 に戻ります · 緊急時は電話を</span></div>' +
        '<div class="wb3-fld"><i>22:10 に思いついたこと</i><b>予約送信 → 明日 08:45</b></div>' +
        '<div class="wb3-li wb3-mut">「緊急」時の連絡手段をチームと合意しておけば、オフの時間を安心して過ごせます。</div>', { w: UW, cls: 'card blue hidden' }) +
      I('d2-res', UX, UY, '<div class="hd">1 週間後</div>' +
        '<div class="wb3-fld"><i>スクリーンタイム</i><b>' + hm(DW_B) + ' → ' + hm(DW_A) + '</b></div>' +
        '<div class="wb3-fld"><i>手に取った回数</i><b>' + DW_PICK[0] + ' → ' + DW_PICK[1] + '</b></div>' +
        '<div class="wb3-fld"><i>通知</i><b>' + DW_NB + ' → ' + DW_NA + '</b></div>' +
        '<div class="wb3-li">消すだけでなく置き換える：夜のフィード → <b>20 分の散歩</b>。</div>', { w: UW, cls: 'card green hidden' }) +
      fig('d2-ken', 60, 272, 'Kenji', '開発者', 'blue') +
      I('d2-ph', 150, 282, '<span class="wb3-scr"></span><span class="wb3-pb" id="d2-pb"></span>', { w: 46, h: 82, cls: 'wb3-phone red hidden' }) +
      bub('d2-bk', 'blue') +
      moral('d2-moral', '環境をデザインしよう。意志の力に頼らない'),
    steps: [
      { line: dwAt('# 注意力には限りがある', '- 多くのアプリは', '- バッジ'), say: 'Kenji のスマホは一日中鳴りっぱなしです。多くのアプリは、注意を引き戻すように<b>設計</b>されています：バッジ、フィード、自動再生。', run: function (a) {
        head(a, 'd2-hd', 'デジタルウェルビーイング', '注意力には限りがある');
        a.text('d2-bk', '「時間を確認するだけのつもりだったのに…」');
        paint(a, DW_ALL, 'd2-hd d2-hook d2-ken d2-ph d2-bk');
        dwPhone(a, DW_NB, 'red'); mood(a, 'd2-ken', 'sad');
      }, wait: 4000 },
      { line: dwAt('# まず見る', '- スクリーンタイム'), say: 'まずは<b>見る</b>だけ。週間レポートによると、1 日 <b>' + hm(DW_B) + '</b> です。まだ判断はしません。', run: function (a) {
        head(a, 'd2-hd', 'まず見る。判断はしない', 'スクリーンタイムのレポート');
        paint(a, DW_ALL, 'd2-hd d2-use d2-ken d2-ph');
        dwPhone(a, DW_NB, 'red'); mood(a, 'd2-ken', null); dwTone(a, false);
      }, wait: 3800 },
      { line: dwAt('- どの使い方が役立つ'), say: '次に仕分けます：どの使い方が彼の<b>役に立ち</b>（メッセージ、地図）、どれが彼を<b>消耗させる</b>（深夜のフィード、ニュース）のでしょうか？', run: function (a) {
        head(a, 'd2-hd', '役立つ？ 消耗する？', 'ルールではなく、彼自身の判断');
        paint(a, DW_ALL, 'd2-hd d2-use d2-ken d2-ph');
        dwPhone(a, DW_NB, 'red'); mood(a, 'd2-ken', null); dwTone(a, false);
        a.later(400, function () { dwTone(a, true); });
      }, wait: 4000 },
      { line: dwAt('# 切り替えのコスト', '- ちょっとした確認', '- 集中に戻る'), say: '「ちょっとした確認」には隠れたコストがあります：仕事に戻るための時間です。この例では、<b>' + DW_LOST + ' / ' + DW_BLOCK + '</b> 分が失われます。', run: function (a) {
        head(a, 'd2-hd', '切り替えのコスト', '注意が落ち着くには時間がかかる');
        paint(a, DW_ALL, 'd2-hd d2-sw d2-ken d2-ph');
        dwPhone(a, DW_NB, 'red'); mood(a, 'd2-ken', 'sad');
      }, wait: 4200 },
      { line: dwAt('# 環境をデザインする', '- 不要な通知'), say: '次に<b>環境をデザイン</b>します。不要な通知をオフにして、1 日 <b>' + DW_NB + ' → ' + DW_NA + '</b> 件になりました。', run: function (a) {
        head(a, 'd2-hd', '環境をデザインする', '通知');
        paint(a, DW_ALL, 'd2-hd d2-nt d2-ken d2-ph');
        dwPhone(a, DW_NB, 'red'); mood(a, 'd2-ken', null);
        a.later(800, function () { dwPhone(a, DW_NA, 'green'); });
      }, wait: 4000 },
      { line: dwAt('- メッセージはまとめて', '- スマホを視界の外'), say: '彼はメッセージを<b>まとめて</b>処理します。1 日 ' + DW_BATCH.length + ' 回の決まった時間だけ確認し、集中ブロックの間はスマホを見えない場所に置きます。', run: function (a) {
        head(a, 'd2-hd', 'まとめて、距離を置く', '楽な行動を、良い行動にする');
        a.text('d2-bk', '「見えなければ、気にならない。効果あり」');
        paint(a, DW_ALL, 'd2-hd d2-bat d2-ken d2-ph d2-bk');
        dwPhone(a, DW_NA, 'green'); mood(a, 'd2-ken', 'hap');
      }, wait: 3800 },
      { line: dwAt('# 睡眠を守る', '- 寝る前の', '- スマホは寝室の外で充電'), say: '彼は<b>睡眠</b>を守ります：寝る 1 時間前には画面を消し、スマホは寝室の外で充電します。', run: function (a) {
        head(a, 'd2-hd', '睡眠を守る', '最後の 1 時間が大切');
        paint(a, DW_ALL, 'd2-hd d2-slp d2-ken');
        mood(a, 'd2-ken', 'hap');
      }, wait: 3800 },
      { line: dwAt('# 仕事での境界線', '- 「オフ」', '- ステータス'), say: '職場では、チームと<b>オフの時間</b>を合意し、ステータスに表示して、予約送信を使います。', run: function (a) {
        head(a, 'd2-hd', '仕事での境界線', '明確に、共有して、緊急時の連絡手段も');
        paint(a, DW_ALL, 'd2-hd d2-wk d2-ken d2-ph');
        dwPhone(a, DW_NA, 'green'); mood(a, 'd2-ken', null);
      }, wait: 4000 },
      { line: dwAt('# 厳しくではなく、やさしく', '- 習慣は置き換える', '- 1 つの変化を'), say: '厳しくではなく、やさしく：彼は夜のフィードを散歩に<b>置き換えました</b>。1 週間後は 1 日 <b>' + hm(DW_A) + '</b>、スマホを手に取る回数は ' + DW_PICK[1] + ' 回。', run: function (a) {
        head(a, 'd2-hd', '厳しくではなく、やさしく', '1 つの実験をして、振り返る');
        a.text('d2-bk', '「前より気が散らなくなった」');
        paint(a, DW_ALL, 'd2-hd d2-res d2-ken d2-ph d2-bk d2-moral');
        dwPhone(a, DW_NA, 'green'); mood(a, 'd2-ken', 'hap');
      }, wait: 4400 }
    ]
  });

  /* ======================= 3. Recognising burnout (and when to get help) ======================= */
  var boCode = [
    '# バーンアウトとは',
    '- WHO (ICD-11)：職業上の現象',
    '- 慢性的な仕事のストレスがうまく管理されていないことから生じる',
    '- ゆっくり進行する：数週間〜数か月かけて',
    '- 医学的診断そのものではない',
    '',
    '# 3 つの兆候（Christina Maslach）',
    '- 消耗感：疲れ切って、何も残っていない',
    '- シニシズム：仕事から距離を置き、否定的になる',
    '- 効力感の低下：「何をしても意味がない」',
    '',
    '# ストレスとバーンアウトの違い',
    '- ストレス：多すぎる、急ぎ、「追いつきさえすれば」',
    '- バーンアウト：空っぽ、無気力、「何の意味があるの？」',
    '',
    '# 早期の警告サイン',
    '- 休んでも疲れている。睡眠の変化',
    '- イライラする、または引きこもる。ミスが増える',
    '- 頭痛、体調を崩しやすくなる',
    '- 憂うつな気持ちで次の週を迎える',
    '',
    '# 職場の 6 つの原因（Maslach & Leiter）',
    '- 仕事量 · コントロール · 報酬',
    '- コミュニティ · 公平性 · 価値観',
    '',
    '# 役立つこと',
    '- 上司に相談する：仕事量について',
    '- 休息を守る。本当の休暇を取る',
    '- つながりを取り戻す：人と意味',
    '',
    '# 専門家の助けを求めるタイミング',
    '- 兆候が 2 週間以上続く',
    '- 睡眠、食事、日常生活に大きな影響がある',
    '- アルコールなどの物質に頼って対処している',
    '- 医師、カウンセラーに相談（かかりつけ医 / GP）',
    '- 多くの企業が無料・秘密厳守の EAP を提供している',
    '',
    '# 緊急：自傷の考えがあるとき',
    '- 今すぐ助けを求める：地域の緊急通報番号に電話する',
    '- または危機相談窓口に電話するか、信頼できる人に伝える',
    '',
    '（一般的な教育情報であり、医学的助言ではありません）'
  ];
  var boAt = finder('burnout-signs', boCode);
  /* Mira's self-rated energy (0-10) over 8 weeks: a slow slide */
  var BO_WK = ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'W8'];
  var BO_E = [8, 7, 7, 6, 5, 4, 4, 3];
  (function () {
    if (BO_E.length !== BO_WK.length) throw new Error('burnout-signs: data');
    for (var k = 1; k < BO_E.length; k++) if (BO_E[k] > BO_E[k - 1]) throw new Error('burnout-signs: energy data');
  })();
  /* three dimensions: a self check-in, 0-10 (not a test). For efficacy, low is the warning sign. */
  var BO_DIM = [
    ['消耗感', 'どれだけ疲れ切っているか', 8, 'red'],
    ['シニシズム', '仕事からどれだけ距離を置いているか', 7, 'amber'],
    ['効力感', 'どれだけ役に立てていると感じるか', 3, 'purple']
  ];
  var BO_SIG = [
    ['週末を挟んでも疲れている', 1], ['よく眠れない', 1], ['チームメイトにきつく当たる', 1], ['小さなミスが増えた', 0],
    ['友人と過ごす時間を避けている', 1], ['ほぼ毎日頭痛がする', 0], ['日曜の夜が憂うつ', 1], ['趣味を楽しめなくなった', 0]
  ];
  var BO_TICK = BO_SIG.filter(function (s) { return s[1]; }).length;
  if (BO_TICK !== 5 || BO_SIG.length !== 8) throw new Error('burnout-signs: signs data');
  /* six drivers: red = a clear mismatch for Mira, amber = some strain, gray = fine */
  var BO_DRV = [['仕事量', 'red', '2 人分の仕事'], ['コントロール', 'red', '優先順位に口を出せない'], ['報酬', 'gray', '公正な報酬'],
    ['コミュニティ', 'gray', '優しいチーム'], ['公平性', 'gray', '明確なルール'], ['価値観', 'amber', '急かされて品質が落ちる']];
  var BO_RED = BO_DRV.filter(function (d) { return d[1] === 'red'; }).length;
  if (BO_DRV.length !== 6 || BO_RED !== 2) throw new Error('burnout-signs: drivers data');
  var BO_LAD = [
    ['自分をいたわる', '休息、睡眠、人とのつながり、運動', 'green'],
    ['職場で相談する', '上司や人事：仕事量、優先順位', 'blue'],
    ['専門家の助け', '医師（GP）、カウンセラー、EAP', 'purple'],
    ['今すぐ緊急の助けを', '緊急通報番号または危機相談窓口', 'red']
  ];
  var BO_ALL = ['b3-hd', 'b3-def', 'b3-ch', 'b3-dim', 'b3-vs', 'b3-chk', 'b3-drv', 'b3-plan', 'b3-when', 'b3-lad', 'b3-urg', 'b3-sum',
    'b3-mira', 'b3-bm', 'b3-moral'];
  var boLad = function (a, n, hot) {
    range(BO_LAD.length).forEach(function (k) {
      if (k < n) a.show('b3-l' + k); else a.hide('b3-l' + k);
      if (k === hot) a.add('b3-l' + k, 'wb3-on'); else a.rm('b3-l' + k, 'wb3-on');
    });
  };
  var boChk = function (a, on) { BO_SIG.forEach(function (s, k) { if (on && s[1]) a.add('b3-s' + k, 'wb3-on'); else a.rm('b3-s' + k, 'wb3-on'); }); };
  var boDim = function (a, on) { BO_DIM.forEach(function (d, k) { a.css('b3-f' + k, 'width', (on ? d[2] * 10 : 0) + '%'); }); };
  S.push({
    level: 'adv', id: 'burnout-signs', title: 'バーンアウトに気づく（そして助けを求めるタイミング）', pillar: 'バーンアウト', file: 'burnout.md',
    tag: '<b>3 つの兆候</b>に早く気づき、職場の原因に目を向け、<b>いつ、どこで専門家の助けを求めるか</b>を知っておきましょう。',
    code: boCode.join('\n'),
    html: strip('b3-hd', 'amber') +
      I('b3-def', UX, UY, '<div class="hd">バーンアウトとは · WHO、ICD-11</div>' +
        '<div class="wb3-li"><b>職業上の現象</b>：うまく管理されていない慢性的な仕事のストレスから生じます。</div>' +
        '<div class="wb3-li wb3-mut">それ自体は医学的な診断ではありません。医師は、うつ病や身体の病気など、ほかの原因がないかを確認します。</div>',
        { w: UW, cls: 'card amber hidden' }) +
      I('b3-ch', UX, LY, '<div class="hd">Mira のエネルギー · 自己評価 0–10 · じわじわ低下</div>' +
        cols('b3-c', BO_WK, BO_E, eTone), { w: UW, cls: 'card gray hidden' }) +
      I('b3-dim', UX, UY, '<div class="hd">3 つの兆候 · Mira 自身のチェックイン（テストではない）</div>' + BO_DIM.map(function (d, k) {
        return '<div class="wb3-hb ' + d[3] + '"><span>' + d[0] + '</span><span class="wb3-trk"><i id="b3-f' + k + '" style="width:0%"></i></span><b>' + d[2] + '/10</b><em>' + d[1] + '</em></div>';
      }).join('') + '<div class="wb3-note">消耗感とシニシズムが高く、効力感が<b>低い</b>：典型的なパターンです。</div>', { w: UW, cls: 'card red hidden' }) +
      I('b3-vs', UX, UY, '<div class="hd">ストレスとバーンアウトの違い</div><div class="wb3-two">' +
        '<div class="wb3-col amber"><b>ストレス · 多すぎる</b><small>切迫、神経が張り詰める、忙しすぎる</small><small>「追いつきさえすれば大丈夫」</small></div>' +
        '<div class="wb3-col red"><b>バーンアウト · 何も残っていない</b><small>空っぽ、無気力、距離を置く</small><small>「何の意味があるの？」</small></div></div>',
        { w: UW, cls: 'card gray hidden' }) +
      I('b3-chk', UX, UY, '<div class="hd">早期の警告サイン · ' + BO_TICK + ' / ' + BO_SIG.length + ' 項目が Mira に該当</div><div class="wb3-chk">' + BO_SIG.map(function (s, k) {
        return '<div class="wb3-ck" id="b3-s' + k + '"><i></i>' + s[0] + '</div>';
      }).join('') + '</div><div class="wb3-note">変化に気づくための振り返りであり、診断ではありません。</div>', { w: UW, cls: 'card amber hidden' }) +
      I('b3-drv', UX, UY, '<div class="hd">職場の 6 つの原因 · Maslach & Leiter</div><div class="wb3-six">' + BO_DRV.map(function (d) {
        return '<div class="wb3-tile ' + d[1] + (d[1] === 'gray' ? '' : ' wb3-on') + '"><b>' + d[0] + '</b><small>' + d[2] + '</small></div>';
      }).join('') + '</div>', { w: UW, cls: 'card gray hidden' }) +
      I('b3-plan', UX, UY, '<div class="hd">上司の Tom と合意したこと</div>' +
        '<div class="wb3-fld"><i>仕事量</i><b>プロジェクトを 1 つ 3 月まで保留</b></div>' +
        '<div class="wb3-fld"><i>コントロール</i><b>タスクの順番は Mira が決める</b></div>' +
        '<div class="wb3-fld"><i>休息</i><b>金曜日は休み · 19:00 以降はチャットなし</b></div>' +
        '<div class="wb3-fld"><i>人</i><b>木曜日に友人とのクライミングを再開</b></div>', { w: UW, cls: 'card blue hidden' }) +
      I('b3-when', UX, UY, '<div class="hd">専門家の助けを求めるタイミング</div>' +
        '<div class="wb3-li">休んでも、兆候が <b>2 週間以上</b>続く</div>' +
        '<div class="wb3-li">睡眠、食事、日常生活に大きな影響がある</div>' +
        '<div class="wb3-li">アルコールなどの物質に頼って対処している</div>' +
        '<div class="wb3-li wb3-mut">相談先：医師（GP）、カウンセラー、または勤務先の無料・秘密厳守の EAP</div>',
        { w: UW, cls: 'card purple hidden' }) +
      I('b3-lad', UX, 254, '<div class="hd">相談先</div>' + BO_LAD.map(function (l, k) {
        return '<div class="wb3-rung ' + l[2] + '" id="b3-l' + k + '"><em>' + (k + 1) + '</em><b>' + l[0] + '</b><span>' + l[1] + '</span></div>';
      }).join(''), { w: UW, cls: 'card gray hidden' }) +
      I('b3-urg', UX, UY, '<div class="hd">緊急：自傷の考えがある、または身の安全が不安なとき</div>' +
        '<div class="wb3-li"><b>今すぐ助けを求めてください。</b>地域の緊急通報番号に電話するか、救急外来に行きましょう。</div>' +
        '<div class="wb3-li">または危機相談窓口に電話するか、信頼できる人に伝えて一緒にいてもらいましょう。</div>',
        { w: UW, cls: 'card red hidden' }) +
      I('b3-sum', UX, UY, '<div class="hd">覚えておきたいこと</div><div class="wb3-four">' +
        '<div class="wb3-tile amber"><b>早めに気づく</b><small>エネルギー、睡眠、気分</small></div>' +
        '<div class="wb3-tile red"><b>原因を特定する</b><small>仕事量、コントロール…</small></div>' +
        '<div class="wb3-tile blue"><b>仕事と休息を見直す</b><small>相談、保留、回復</small></div>' +
        '<div class="wb3-tile purple"><b>助けを求める</b><small>兆候が続くなら</small></div></div>' +
        '<div class="wb3-note">一般的な教育情報であり、医療上の助言ではありません。健康に不安がある場合は、専門家に相談してください。</div>',
        { w: UW, cls: 'card gray hidden' }) +
      fig('b3-mira', 78, 272, 'Mira', 'サポートリーダー', 'amber') +
      bub('b3-bm', 'amber') +
      moral('b3-moral', '早めに気づき、仕事を変え、早めに助けを求める'),
    steps: [
      { line: boAt('# バーンアウトとは', '- WHO (ICD-11)', '- 慢性的な', '- 医学的診断'), say: 'WHO は<b>バーンアウト</b>（燃え尽き症候群）を職業上の現象と位置づけています：うまく管理されていない慢性的な仕事のストレスです。', run: function (a) {
        head(a, 'b3-hd', 'バーンアウトに気づく', 'そして、助けを求めるべきとき');
        paint(a, BO_ALL, 'b3-hd b3-def b3-mira');
        mood(a, 'b3-mira', null);
      }, wait: 4200 },
      { line: boAt('- ゆっくり進行'), say: 'バーンアウトは<b>ゆっくり</b>進行します。 ' + BO_WK.length + ' 週間で Mira のエネルギーはじわじわ下がります： ' + BO_E[0] + ' → <b>' + BO_E[BO_E.length - 1] + '</b>。本人はほとんど気づいていません。', run: function (a) {
        head(a, 'b3-hd', 'じわじわ忍び寄る', '数週間〜数か月。1 日の不調ではない');
        a.text('b3-bm', '「ちょっと疲れているだけ。そのうち治る」');
        paint(a, BO_ALL, 'b3-hd b3-def b3-ch b3-mira b3-bm');
        mood(a, 'b3-mira', null);
        showCols(a, 'b3-c', BO_E.length, 1);
        range(BO_E.length - 1).forEach(function (k) { a.later(300 + k * 300, function () { showCols(a, 'b3-c', BO_E.length, k + 2); }); });
        a.later(300 * BO_E.length, function () { mood(a, 'b3-mira', 'sad'); });
      }, wait: 4600 },
      { line: boAt('# 3 つの兆候', '- 消耗感：', '- シニシズム：', '- 効力感の低下：'), say: '3 つの兆候（Maslach）：<b>消耗感</b>、<b>シニシズム</b>、そして<b>効力感</b>の低下。', run: function (a) {
        head(a, 'b3-hd', '3 つのサイン', 'Christina Maslach');
        a.text('b3-bm', '「何をしても変わらない」');
        paint(a, BO_ALL, 'b3-hd b3-dim b3-ch b3-mira b3-bm');
        showCols(a, 'b3-c', BO_E.length, BO_E.length);
        mood(a, 'b3-mira', 'sad');
        boDim(a, false);
        a.later(300, function () { boDim(a, true); });
      }, wait: 4400 },
      { line: boAt('# ストレスとバーンアウトの違い', '- ストレス：多すぎる', '- バーンアウト：空っぽ'), say: 'ストレスは<b>多すぎる</b>と感じることが多く、バーンアウトは<b>何も残っていない</b>と感じます：空っぽで無気力な状態です。', run: function (a) {
        head(a, 'b3-hd', 'ストレスとバーンアウトの違い', '過剰に関わる vs 距離を置く');
        paint(a, BO_ALL, 'b3-hd b3-vs b3-ch b3-mira');
        showCols(a, 'b3-c', BO_E.length, BO_E.length);
        mood(a, 'b3-mira', 'sad');
      }, wait: 4000 },
      { line: boAt('# 早期の警告サイン', '- 休んでも疲れ', '- イライラ', '- 頭痛', '- 憂うつ'), say: '早期の警告サイン：Mira が当てはまったのは <b>' + BO_TICK + ' / ' + BO_SIG.length + '</b> 項目。診断ではなく、行動を起こすきっかけです。', run: function (a) {
        head(a, 'b3-hd', '早期の警告サイン', '体、気分、行動');
        paint(a, BO_ALL, 'b3-hd b3-chk b3-mira');
        showCols(a, 'b3-c', BO_E.length, BO_E.length);
        mood(a, 'b3-mira', 'sad');
        boChk(a, false);
        a.later(500, function () { boChk(a, true); });
      }, wait: 4200 },
      { line: boAt('# 職場の 6 つの原因', '- 仕事量', '- コミュニティ'), say: 'バーンアウトは主に人ではなく<b>仕事</b>の問題です。Mira の場合、6 つの原因のうち ' + BO_RED + ' つが特に目立ちます：<b>仕事量</b>と<b>コントロール</b>です。', run: function (a) {
        head(a, 'b3-hd', '原因に目を向ける', '人と仕事のミスマッチ');
        paint(a, BO_ALL, 'b3-hd b3-drv b3-mira');
        showCols(a, 'b3-c', BO_E.length, BO_E.length);
        mood(a, 'b3-mira', null);
      }, wait: 4200 },
      { line: boAt('# 役立つこと', '- 上司に相談', '- 休息を守る', '- つながりを取り戻す'), say: '彼女は<b>上司に相談します</b>。一緒に仕事量を見直し、彼女の裁量を増やし、休息を守ります。', run: function (a) {
        head(a, 'b3-hd', '役立つこと', '人だけでなく、仕事を変える');
        a.text('b3-bm', '「仕事量について相談できますか？」');
        paint(a, BO_ALL, 'b3-hd b3-plan b3-mira b3-bm');
        showCols(a, 'b3-c', BO_E.length, BO_E.length);
        mood(a, 'b3-mira', null);
      }, wait: 4200 },
      { line: boAt('# 専門家の助け', '- 兆候が', '- 睡眠、食事', '- アルコール', '- 医師、カウンセラー', '- 多くの企業'), say: '<b>専門家の助け</b>を求めるのは、兆候が 2 週間以上続くとき、日常生活に支障が出ているとき、対処のためにお酒に頼っているときです：医師やカウンセラーに相談するか、EAP を利用しましょう。', run: function (a) {
        head(a, 'b3-hd', '専門家の助けを求めるタイミング', '早いほどよい');
        paint(a, BO_ALL, 'b3-hd b3-when b3-lad b3-mira');
        mood(a, 'b3-mira', null);
        boLad(a, 3, 2);
      }, wait: 4800 },
      { line: boAt('# 緊急', '- 今すぐ助けを求める', '- または危機相談窓口'), say: '<b>自傷の考え</b>がある場合は緊急です：今すぐ地域の緊急通報番号か危機相談窓口に電話するか、信頼できる人に伝えてください。', run: function (a) {
        head(a, 'b3-hd', '緊急の助け', '待たないで');
        paint(a, BO_ALL, 'b3-hd b3-urg b3-lad b3-mira');
        mood(a, 'b3-mira', null);
        boLad(a, 4, 3);
      }, wait: 4800 },
      { line: boAt('（一般的な教育情報'), say: '早めに気づき、仕事を変え、しっかり休み、<b>早めに助けを求めましょう</b>。これは一般的な教育情報であり、医療上の助言ではありません。', run: function (a) {
        head(a, 'b3-hd', 'バーンアウトに気づく', '全体像');
        a.text('b3-bm', '「早めに相談してよかった」');
        paint(a, BO_ALL, 'b3-hd b3-sum b3-mira b3-bm b3-moral');
        mood(a, 'b3-mira', 'hap');
      }, wait: 4600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'resilience': {
      facts: [
        ['レジリエンス', 'ストレスや逆境のあとに適応し、回復する力。研究（例：Ann Masten の「ordinary magic（普通の魔法）」）は、それがありふれたもので、育てられることを示している'],
        ['コントロールの輪', 'コントロールできること、影響を与えられること、できないことを仕分けること（Stephen Covey の輪。ストア哲学の中心的な考えでもある）'],
        ['思考の罠', 'Aaron Beck の認知療法における認知の歪み。全か無か思考や破局的思考など'],
        ['ソーシャルサポート', '挫折後のウェルビーイングを守る、最も一貫した保護要因の 1 つ'],
        ['ストレス + 回復', '筋トレと同じ：負荷のあとに休息をとると力がつき、休息なしの負荷は消耗させる']
      ],
      pitfalls: [
        '「レジリエンス」を「とにかく我慢しろ」と捉えること：落ち込みを隠すと、かえって回復が遅れることが多い。',
        '個人だけの問題として扱うこと：周りの仕事量やサポートも重要。',
        '空っぽになるまで貯金を満たさずに待つこと。',
        '有害なポジティブ思考（トキシック・ポジティビティ）：落胆を感じずに飛ばしてしまうこと。',
        '助けを求めずに、何か月も一人で苦しむこと。'
      ],
      uses: [
        'プロジェクトの中止、試験の不合格、提案の却下のあと。',
        '悪い知らせのあとにチームを支える：名前をつけ、コントロールを仕分け、次の一歩を一緒に。',
        '忙しい時期の前に、毎週の習慣（休息、人、意味）を築く。'
      ],
      interview: [
        { q: '挫折した経験と、そこからどう立ち直ったかを教えてください。', a: '挫折の内容、それをどう受け止めたか、コントロールできることの何に集中したか、どんな小さな一歩を踏み出したか、誰に支えられたか、何を学んだかを説明します。' },
        { q: 'プレッシャーの大きい役割で、どのようにレジリエンスを保っていますか？', a: '回復を仕事と同じくらい真剣に計画します：睡眠と休憩、話せる人、仕事が大切な理由をはっきり持つこと、そして早めに助けを求めることです。' }
      ]
    },

    'digital-wellbeing': {
      facts: [
        ['説得的デザイン', '変動報酬、無限スクロール、バッジなどの機能は注意を引きつけ続けるように作られている。個人の欠点ではなく、デザインによるもの'],
        ['タスクの切り替え', '研究（例：Gloria Mark）によると、中断があると集中した作業に戻るのが遅くなる。正確なコストは状況により異なる'],
        ['近くにあるスマホ', '目に見えるスマホがあるだけで注意が引かれる可能性を示す研究もある。エビデンスはまちまちだが、距離を置くのは手軽な実験になる'],
        ['画面と睡眠', '夜遅くの明るく刺激的なコンテンツは入眠を遅らせることがある。寝る前の 1 時間を画面なしにするのは、よくある睡眠衛生のコツ'],
        ['つながらない権利', '勤務時間外のメッセージについて、ルールや規範を定める国や企業が増えている']
      ],
      pitfalls: [
        '3 日で終わる厳しい「デジタルデトックス」。小さく続く変化のほうが効果的。',
        'スクリーンタイムを 1 分残らず悪いと決めつけること：家族へのメッセージや便利なツールは役に立つ。',
        '習慣を置き換えずに消すだけにすること：空いた時間は同じアプリで埋まってしまう。',
        'チームと緊急時の連絡手段を合意せずに、自分だけでオフの時間を決めること。'
      ],
      uses: [
        '職場で 1 週間の通知の棚卸しを行う。',
        'チャットの時間帯、返信の目安、予約送信についてのチームの取り決め。',
        '睡眠を改善するための夜と寝室の習慣。'
      ],
      interview: [
        { q: 'チャットの多い忙しいチームで、どのように集中を守っていますか？', a: '通知はメンションだけにし、メッセージは決まった時間にまとめて確認し、カレンダーに集中ブロックを入れてステータスを表示し、緊急時の連絡手段を合意しておきます。' },
        { q: '同僚が深夜にメッセージに返信しています。チームとして何ができますか？', a: 'オフの時間についてチームの規範を合意し、予約送信を使い、ステータスを表示し、深夜の返信は求めていないことを明確にします。' }
      ]
    },

    'burnout-signs': {
      facts: [
        ['WHO ICD-11', '慢性的な職場のストレスがうまく管理されていないことによる職業上の現象としてバーンアウトを説明している。医学的な疾患には分類されていない'],
        ['Maslach Burnout Inventory', 'Christina Maslach による 3 つの次元の尺度：消耗感、シニシズム（脱人格化）、効力感の低下'],
        ['仕事生活の 6 つの領域', 'Maslach & Leiter：仕事量、コントロール、報酬、コミュニティ、公平性、価値観'],
        ['重なる時間', 'バーンアウトの兆候は、うつ病、不安、身体の病気と重なる。だからこそ医師の診察が重要'],
        ['EAP', '従業員支援プログラム（Employee Assistance Programme）：多くの雇用主が無料・秘密厳守のカウンセリングを提供している']
      ],
      pitfalls: [
        '専門家に相談せず、チェックリストで自己診断すること。',
        '個人の弱さだけの問題として扱うこと：原因は仕事そのものにあることが多い。',
        '休暇だけで解決しようとすること：仕事量とコントロールが変わらなければ、また戻ってくる。',
        '兆候が悪化しているのに「落ち着くまで」待つこと。',
        '気持ちを切り替えるためにアルコールなどの物質を使うこと。'
      ],
      uses: [
        'エネルギー、睡眠、気分を定期的に自分でチェックする。',
        '上司が成果だけでなく、仕事量やコントロールについても尋ねる 1on1。',
        '必要になる前に、会社の EAP や地域の危機相談窓口の番号を知っておく。'
      ],
      interview: [
        { q: 'チームメイトが何週間も疲れ切って、心ここにあらずに見えます。どうしますか？', a: '個別に話し、気づいたことを伝え、判断せずに耳を傾け、一緒に仕事量を見直し、医師への相談や EAP の利用を勧めます。自傷のおそれが少しでもあれば、緊急の助けを求めます。' },
        { q: 'ストレスとバーンアウトはどう見分けますか？', a: 'ストレスはたいてい「多すぎる」状態です：切迫して過剰に関わり、負荷が減れば和らぎます。バーンアウトは空っぽで距離を置いた状態で、シニシズムと効力感の低下を伴います。いずれにしても、続くようなら専門家の助けが役立ちます。' }
      ]
    }
  });
})();
